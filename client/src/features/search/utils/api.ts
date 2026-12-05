import type { SearchParams, SearchResult } from "./types";
import { apiFetch } from "@/lib/api";
import { localDateRangeToUtc } from "@/lib/date";

export const fetchResults = async ({
  tab,
  formId,
  clientId,
  query,
  keyword,
  startDate,
  endDate,
}: SearchParams): Promise<SearchResult[]> => {
  const params = new URLSearchParams({ tab });
  if (formId) params.set("formId", formId);
  if (clientId) params.set("clientId", clientId);
  if (query.trim()) params.set("q", query.trim());
  if (keyword?.trim()) params.set("keyword", keyword.trim());

  const { createdFrom, createdBefore } = localDateRangeToUtc(startDate, endDate);
  if (createdFrom) params.set("createdFrom", createdFrom);
  if (createdBefore) params.set("createdBefore", createdBefore);

  const res = await apiFetch(`/records?${params.toString()}`);
  return res.json();
};