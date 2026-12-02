// features/forms/hooks/use-flow-guard.ts
import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { isFlowActive } from "@/features/forms/utils/client-store";

// Returns true when the screen belongs to a finished flow (it then removes itself)
export const useFlowGuard = () => {
  const [stale, setStale] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (isFlowActive()) {
        setStale(false);
        return;
      }
      setStale(true);
      if (router.canGoBack()) router.back();
      else router.replace("/create");
    }, [])
  );

  return stale;
};