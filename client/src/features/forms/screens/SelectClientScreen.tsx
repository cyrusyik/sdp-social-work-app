// features/forms/screens/SelectClientScreen.tsx
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { ScreenHeader } from "@/components/ui/molecules/ScreenHeader";
import { SegmentedControl, type SegmentOption } from "@/components/ui/molecules/SegmentedControl";
import { ExistingClientPanel } from "@/features/forms/components/ExistingClientPanel";
import { NewClientPanel } from "@/features/forms/components/NewClientPanel";
import { setSelectedClient } from "@/features/forms/utils/client-store";
import { getForm } from "@/features/forms/utils/forms";
import type { Client } from "@/features/forms/utils/types";
import { useFlowGuard } from "@/features/forms/hooks/use-flow-guard";

type Mode = "existing" | "new";

const MODE_OPTIONS: SegmentOption<Mode>[] = [
  { label: "現有案主", value: "existing" },
  { label: "新案主", value: "new" },
];

export default function SelectClientScreen() {
  const { formId } = useLocalSearchParams<{ formId: string }>();
  const [mode, setMode] = useState<Mode>("existing");
  const stale = useFlowGuard();
  if (stale) return null;

  if (!getForm(formId)) {
    return (
      <Screen bottomInset={false}>
        <AppText preset="body1">找不到表格</AppText>
        <Button label="返回" accessibilityLabel="返回" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  const handleSelect = (client: Client) => {
    setSelectedClient(client);
    router.push({ pathname: "/forms/[id]", params: { id: formId } });
  };

  return (
    <Screen scroll={false} bottomInset={false}>
      <ScreenHeader onBack={() => router.back()} style={styles.header}>
        <AppText preset="h1">選擇案主</AppText>
      </ScreenHeader>

      <SegmentedControl options={MODE_OPTIONS} value={mode} onChange={setMode} />

      {/* both panels stay mounted and one is hidden, so switching tabs keeps what was typed */}
      <View style={{ display: mode === "existing" ? "flex" : "none" }}>
        <ExistingClientPanel onSubmit={handleSelect} />
      </View>
      <View style={{ display: mode === "new" ? "flex" : "none" }}>
        <NewClientPanel onSubmit={handleSelect} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Screen already pads the sides, so don't pad twice (same as FormHeader)
  header: { paddingHorizontal: 0 },
});