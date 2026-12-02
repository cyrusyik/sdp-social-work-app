// features/forms/hooks/use-client-search.ts
import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/features/forms/hooks/use-debounced-value";
import { searchClients } from "@/features/forms/utils/api";
import type { ExistingClient } from "@/features/forms/utils/types";

export type SearchStatus = "idle" | "loading" | "done" | "error";

export const useClientSearch = (query: string) => {
  const trimmed = query.trim();
  const debounced = useDebouncedValue(trimmed, 300);
  const [results, setResults] = useState<ExistingClient[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");

  useEffect(() => {
    if (debounced === "") {
      setResults([]);
      setStatus("idle");
      return;
    }

    let cancelled = false;
    setStatus("loading");

    searchClients(debounced)
      .then((found) => {
        if (cancelled) return;             // a newer search has started: ignore this answer
        setResults(found);
        setStatus("done");
      })
      .catch(() => {
        if (cancelled) return;
        setResults([]);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [debounced]);

  // nothing typed: idle at once. Still typing (debounce pending): show loading.
  if (trimmed === "") return { results: [], status: "idle" as SearchStatus };
  return { results, status: (trimmed !== debounced ? "loading" : status) as SearchStatus };
};