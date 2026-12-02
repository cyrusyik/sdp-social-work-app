// features/forms/hooks/use-debounced-value.ts
import { useEffect, useState } from "react";

export const useDebouncedValue = <T,>(value: T, delay = 300): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);       // typing again cancels the pending update
  }, [value, delay]);

  return debounced;
};