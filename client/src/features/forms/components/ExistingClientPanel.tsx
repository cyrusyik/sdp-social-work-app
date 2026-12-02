// features/forms/components/ExistingClientPanel.tsx
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { SearchInput } from "@/components/ui/molecules/SearchInput";
import { SelectableRow } from "@/components/ui/molecules/SelectableRow";
import { theme } from "@/theme/theme";
import { useClientSearch } from "@/features/forms/hooks/use-client-search";
import type { ExistingClient } from "@/features/forms/utils/types";

const MAX_VISIBLE = 4;

type ExistingClientPanelProps = {
  onSubmit: (client: ExistingClient) => void;
};

export const ExistingClientPanel = ({ onSubmit }: ExistingClientPanelProps) => {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ExistingClient | null>(null);
  const { results, status } = useClientSearch(query);

  const handleChangeText = (text: string) => {
    setQuery(text);
    setSelected(null);           // the list is changing, so an old pick could be off-screen
  };

  const visible = results.slice(0, MAX_VISIBLE);

  return (
    <View style={styles.container}>
      <SearchInput
        placeholder="搜尋案主..."
        value={query}
        onChangeText={handleChangeText}
        autoCorrect={false}
        returnKeyType="search"
      />

      <View style={styles.results}>
        {status === "loading" ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : null}

        {status === "error" ? (
          <AppText preset="body2" style={styles.error}>搜尋失敗,請稍後再試</AppText>
        ) : null}

        {status === "done" && results.length === 0 ? (
          <AppText preset="body2" style={styles.hint}>
            找不到案主。如果是新案主,請切換到「新案主」。
          </AppText>
        ) : null}

        {status === "done"
          ? visible.map((client) => (
              <SelectableRow
                key={client.id}
                title={client.nameZh}
                subtitle={client.nameEn}
                selected={selected?.id === client.id}
                onPress={() => setSelected(client)}
              />
            ))
          : null}

        {status === "done" && results.length > MAX_VISIBLE ? (
          <AppText preset="body2" style={styles.hint}>
            只顯示首 {MAX_VISIBLE} 個結果,請輸入更多字詞縮小範圍
          </AppText>
        ) : null}
      </View>

      <Button
        label="確定"
        accessibilityLabel="確定"
        icon="CheckIcon"
        disabled={!selected}
        onPress={() => selected && onSubmit(selected)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: theme.spacing.md },
  results: { gap: theme.spacing.xs },
  hint: { color: theme.colors.secondaryText },
  error: { color: theme.colors.alert },
});

export default ExistingClientPanel;