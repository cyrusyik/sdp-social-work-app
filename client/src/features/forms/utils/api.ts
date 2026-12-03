import type { FieldValues } from "react-hook-form";
import type { ExistingClient, NewClient } from "./types";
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
}

export type RecordPayload = { formId: string; clientId: string; answers: FieldValues };

export const createRecord = async (payload: RecordPayload): Promise<void> => {
  await apiFetch(`/records`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
