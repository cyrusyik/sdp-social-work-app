// features/forms/screens/FormPickerScreen.tsx
import { useState, useCallback } from "react";
import { StyleSheet, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { SelectableRow } from "@/components/ui/molecules/SelectableRow";
import { theme } from "@/theme/theme";
import { FORMS } from "@/features/forms/utils/forms";
import { isFlowActive, startFlow } from "@/features/forms/utils/client-store";



export default function FormPickerScreen() {
  const [formId, setFormId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!isFlowActive()) setFormId(null);   // a finished flow leaves a fresh picker
    }, [])
  );

  return (
    <Screen scroll={false} bottomInset={false}>
      <AppText preset="h1">選擇表格</AppText>

      <View accessibilityRole="radiogroup" style={styles.list}>
        {Object.keys(FORMS).map((id) => (
          <SelectableRow
            key={id}
            title={id}
            selected={formId === id}
            onPress={() => setFormId(id)}
          />
        ))}
      </View>

      <Button
        label="新增紀錄"
        accessibilityLabel="新增紀錄"
        icon="PlusIcon"
        disabled={!formId}
        onPress={() => {
          if (!formId) return;
          startFlow();
          router.push({ pathname: "/create/client", params: { formId } });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: theme.spacing.sm },
});