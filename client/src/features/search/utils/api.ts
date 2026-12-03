import type { SearchParams, SearchResult } from "./types";
import { apiFetch } from "@/lib/api";

export const fetchResults = async ({ tab, formId, query }: SearchParams): Promise<SearchResult[]> => {
  const params = new URLSearchParams({ tab });
  if (formId) params.set("formId", formId);
  if (query.trim()) params.set("q", query.trim());

  const res = await apiFetch(`/records?${params.toString()}`);

  return res.json();
};