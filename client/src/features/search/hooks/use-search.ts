// features/search/hooks/use-search.ts
import { useCallback, useMemo, useRef, useState } from "react";
import { Keyboard } from "react-native";
import { fetchResults } from "@/features/search/utils/api";
import type {
  SearchParams,
  SearchResult,
  SearchTab,
  SortKey,
  Status,
} from "@/features/search/utils/types";
import { filterByStatus, sortResults } from "@/features/search/utils/util";
import type { ExistingClient } from "@/features/forms/utils/types";
import { getClient } from "@/features/forms/utils/api";

export const useSearch = () => {
  // search inputs
  const [tab, setTab] = useState<SearchTab>("form");
  const [formId, setFormId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<ExistingClient | null>(
    null,
  );
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advancedKeyword, setAdvancedKeyword] = useState("");
  const [advancedStartDate, setAdvancedStartDate] = useState("");
  const [advancedEndDate, setAdvancedEndDate] = useState("");

  // results + display options
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<Status | null>(null);
  const [sort, setSort] = useState<SortKey>("updated-desc");

  // request state
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState(false);
  const lastParamsRef = useRef<SearchParams | null>(null);

  const changeTab = useCallback((next: SearchTab) => {
    setTab(next);
    setResults([]);
    lastParamsRef.current = null;
    setHasSearched(false);
    setError(false);
  }, []);

  const updateQuery = useCallback((text: string) => {
    setQuery(text);
    setSelectedClient(null);
  }, []);

  const selectClient = useCallback((client: ExistingClient) => {
    setSelectedClient(client);
    setQuery(`${client.nameZh} ${client.nameEn}`);
  }, []);

  const toggleAdvanced = useCallback(() => {
    setAdvancedOpen((prev) => {
      if (prev) {
        setAdvancedKeyword("");
        setAdvancedStartDate("");
        setAdvancedEndDate("");
      }
      return !prev;
    });
  }, []);

  const search = useCallback(async () => {
    if (tab === "client" && !selectedClient) return;
    Keyboard.dismiss();

    const params: SearchParams = {
      tab,
      formId,
      clientId: selectedClient?.id ?? null,
      query,
      ...(advancedOpen ? {
        keyword: advancedKeyword,
        startDate: advancedStartDate,
        endDate: advancedEndDate,
      } : {}),
    };
    lastParamsRef.current = params;

    setLoading(true);
    setError(false);
    try {
      setResults(await fetchResults(params));
      setHasSearched(true);
    } catch {
      setResults([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [tab, formId, selectedClient, query, advancedOpen, advancedKeyword, advancedStartDate, advancedEndDate]);

  const refresh = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      const params = lastParamsRef.current;
      if (!params) return;

      if (!silent) setRefreshing(true);
      try {
        const [nextResults, freshClient] = await Promise.all([
          fetchResults(params),
          params.tab === "client" && params.clientId
            ? getClient(params.clientId)
            : Promise.resolve(null),
        ]);
        setResults(nextResults);
        if (freshClient) {
          setSelectedClient(freshClient);
          setQuery(`${freshClient.nameZh} ${freshClient.nameEn}`);
        }
      } catch {
        if (!silent) setError(true);
      } finally {
        if (!silent) setRefreshing(false);
      }
    },
    [],
  );

  // derived: never stored, so it can't go out of sync
  const visible = useMemo(
    () => sortResults(filterByStatus(results, status), sort),
    [results, status, sort],
  );

  return {
    tab,
    changeTab,
    formId,
    setFormId,
    query,
    updateQuery,
    selectedClient,
    selectClient,
    advancedOpen,
    toggleAdvanced,
    status,
    setStatus,
    sort,
    setSort,
    visible,
    loading,
    refreshing,
    hasSearched,
    error,
    advancedKeyword,
    setAdvancedKeyword,
    advancedStartDate,
    setAdvancedStartDate,
    advancedEndDate,
    setAdvancedEndDate,
    search,
    refresh,
  };
};
