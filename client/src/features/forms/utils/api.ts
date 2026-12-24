import { File } from "expo-file-system";
import type { FieldValues } from "react-hook-form";
import type { Client, ExistingClient, NewClient, Form } from "./types";
import { isInputQuestion } from "./helpers";
import { apiFetch } from "@/lib/api";

type ClientDTO = { id: string; nameZh: string; nameEn: string };

const toExistingClient = (c: ClientDTO): ExistingClient => ({
  kind: "existing",
  id: c.id,
  nameZh: c.nameZh,
  nameEn: c.nameEn,
})

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const createClient = async (client: NewClient): Promise<ExistingClient> => {
  const res = await apiFetch("/clients", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nameZh: client.nameZh, nameEn: client.nameEn }),
  });

  const created: ClientDTO = await res.json();
  return toExistingClient(created);
};

export const searchClients = async (query: string): Promise<ExistingClient[]> => {
  const q = query.trim();
  if (!q) return [];

  const res = await apiFetch(`/clients?q=${encodeURIComponent(q)}`);

  const list: ClientDTO[] = await res.json();
  return list.map(toExistingClient);
};

export const findDuplicateClient = async (
  nameZh: string,
  nameEn: string
): Promise <ExistingClient | null> => {
  const params = new URLSearchParams({ nameZh, nameEn });
  const res = await apiFetch(`/clients/duplicate?${params.toString()}`);
  const data: { duplicate: ClientDTO | null } = await res.json();
  return data.duplicate ? toExistingClient(data.duplicate) : null;
};

export const getClient = async (id: string): Promise<ExistingClient> => {
  const res = await apiFetch(`/clients/${encodeURIComponent(id)}`);
  const client: ClientDTO = await res.json();
  return toExistingClient(client);
};

export const updateClient = async (
  id: string,
  payload: { nameZh: string; nameEn: string}
): Promise<ExistingClient> => {
  const res = await apiFetch(`/clients/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  const updated: ClientDTO = await res.json();
  return toExistingClient(updated);
}

export type RecordPayload = { formId: string; clientId: string; answers: FieldValues };

export const createRecord = async (payload: RecordPayload): Promise<void> => {
  await apiFetch(`/records`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type RecordDetail = {
  id: string;
  formId: string;
  formTitle: string;
  clientId: string;
  clientName: string;
  status: "ongoing" | "closed";
  answers: FieldValues;
  createdAt: string;
  updatedAt: string;
};

export const getRecord = async (id: string): Promise<RecordDetail> => {
  const res = await apiFetch(`/records/${encodeURIComponent(id)}`);
  return res.json();
};

export const updateRecord = async (
  id: string,
  payload: { answers?: FieldValues; status?: "ongoing" | "closed" }
): Promise<{ id: string; status: "ongoing" | "closed"; updatedAt: string }> => {
  const res = await apiFetch(`/records/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.json();
};

export const deleteRecord = async (id: string) : Promise<void> => {
  await apiFetch(`/records/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
};

const buildFormDescriptor = (form: Form) =>
  form
    .flatMap((page) => page.sections)
    .filter((s) => s.id !== "basic")
    .map((s) => ({
      id: s.id,
      repeat: !!s.repeat,
      questions: s.questions.filter(isInputQuestion).map((q) => ({
        id: q.id,
        type: q.type,
        label: q.label,
        ...(q.type === "checkbox" ? { options: q.options } : {}),
        ...(q.type === "ranking" ? { items: q.items } : {}),
      })),
    }));

export const autofillFormFromAudio = async (
  file: { uri: string; name?: string; mimeType?: string },
  form: Form
): Promise<{ transcript: string; answers: FieldValues }> => {
  const localFile = new File(file.uri);
  const formData = new FormData();
  formData.append("audio", {
    bytes: () => localFile.bytes(),
    name: file.name || localFile.name || "recording.m4a",
    type: file.mimeType || localFile.type || "audio/mp4",
  } as unknown as Blob);
  formData.append("sections", JSON.stringify(buildFormDescriptor(form)));

  const res = await apiFetch("/voice/autofill", {
    method: "POST",
    body: formData,
  });

  return res.json();
};