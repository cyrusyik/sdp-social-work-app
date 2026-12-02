import type { Draft } from "@/features/forms/utils/draft-store";
import type { FieldValues } from "react-hook-form";
import { MOCK_CLIENTS } from "./mock-clients";
import type { ExistingClient, NewClient } from "./types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const createClient = async (client: NewClient): Promise<ExistingClient> => {
  await delay(500);
  const created: ExistingClient = {
    kind: "existing",
    id: `c${Date.now()}`,
    nameZh: client.nameZh,
    nameEn: client.nameEn,
  };
  MOCK_CLIENTS.push(created);              // lets you find the new client in searches while testing
  console.log("createClient", created);
  return created;
};

export type RecordPayload = { formId: string; clientId: string; answers: FieldValues };

export const createRecord = async (payload: RecordPayload): Promise<void> => {
  await delay(500);
  console.log("record saved", JSON.stringify(payload, null, 2));
};

export const searchClients = async (query: string): Promise<ExistingClient[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300));   // fake latency
  const q = query.trim().toLowerCase();
  if (!q) return [];                                           // no list until the user types
  return MOCK_CLIENTS.filter(
    (c) => c.nameZh.includes(q) || c.nameEn.toLowerCase().includes(q)
  );
};