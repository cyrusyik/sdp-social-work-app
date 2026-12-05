import { useState, type ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { AdvancedSearchToggle } from "@/components/ui/molecules/AdvancedSearchToggle";
import { SearchInput } from "@/components/ui/molecules/SearchInput";
import { SegmentedControl } from "@/components/ui/molecules/SegmentedControl";
import { SelectableRow } from "@/components/ui/molecules/SelectableRow";
import { SelectFormDropdown } from "@/components/ui/molecules/SelectFormDropdown";
import { SelectFormDropdownSheet, type SelectFormDropdownSheetOption } from "@/components/ui/molecules/SelectFormDropdownSheet";
import { theme } from "@/theme/theme";
import { TAB_OPTIONS } from "@/features/search/utils/constants";
import type { SearchTab } from "@/features/search/utils/types";
import { useClientSearch } from "@/features/forms/hooks/use-client-search";
import type { ExistingClient } from "@/features/forms/utils/types";

const MAX_VISIBLE_CLIENTS = 4;

type SearchPanelProps = {
  tab: SearchTab;
  onTabChange: (tab: SearchTab) => void;

  formOptions: SelectFormDropdownSheetOption<string>[];
  formId: string | null;
  onFormChange: (id: string) => void;

  query: string;
  onQueryChange: (text: string) => void;
  selectedClient: ExistingClient | null;
  onClientSelect: (client: ExistingClient) => void;

  advancedOpen: boolean;
  onAdvancedToggle: () => void;

  onSearch: () => void;
  loading?: boolean;
  children?: ReactNode;
};

export const SearchPanel = ({
  tab,
  onTabChange,
  formOptions,
  formId,
  onFormChange,
  query,
  onQueryChange,
  selectedClient,
  onClientSelect,
  advancedOpen,
  onAdvancedToggle,
  onSearch,
  loading = false,
  children,
}: SearchPanelProps) => {
  const [sheetOpen, setSheetOpen] = useState(false);

  const { results: clientResults, status: clientStatus } = useClientSearch(
    tab === "client" && !selectedClient ? query : ""
  );
  const visibleClients = clientResults.slice(0, MAX_VISIBLE_CLIENTS);
  const searchDisabled = tab === "client" ? !selectedClient : !formId;

  return (
    <View style={styles.container}>
      <SegmentedControl options={TAB_OPTIONS} value={tab} onChange={onTabChange} />

      {tab === "form" ? (
        <View>
          <SelectFormDropdown
            placeholder="選擇表格"
            valueLabel={formOptions.find((o) => o.value === formId)?.label}
            open={sheetOpen}
            onPress={() => setSheetOpen(true)}
          />
          <SelectFormDropdownSheet
            visible={sheetOpen}
            title="選擇表格"
            options={formOptions}
            value={formId}
            onSelect={onFormChange}
            onClose={() => setSheetOpen(false)}
          />
        </View>
      ) : (
        <View style={styles.clientBox}>
          <SearchInput
            placeholder="搜尋案主姓名或英文名..."
            value={query}
            onChangeText={onQueryChange}
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={() => {
              if (selectedClient) onSearch();
            }}
          />

          {!selectedClient && clientStatus !== "idle" ? (
            <View style={styles.suggestions}>
              {clientStatus === "loading" ? (
                <ActivityIndicator color={theme.colors.primary} />
              ) : null}

              {clientStatus === "error" ? (
                <AppText preset="body2" style={styles.error}>搜尋失敗，請稍後再試</AppText>
              ) : null}

              {clientStatus === "done" && clientResults.length === 0 ? (
                <AppText preset="body2" style={styles.hint}>找不到案主</AppText>
              ) : null}

              {clientStatus === "done"
                ? visibleClients.map((client) => (
                    <SelectableRow
                      key={client.id}
                      title={client.nameZh}
                      subtitle={client.nameEn}
                      onPress={() => onClientSelect(client)}
                    />
                  ))
                : null}

              {clientStatus === "done" && clientResults.length > MAX_VISIBLE_CLIENTS ? (
                <AppText preset="body2" style={styles.hint}>
                  只顯示首 {MAX_VISIBLE_CLIENTS} 個結果，請輸入更多字詞縮小範圍
                </AppText>
              ) : null}
            </View>
          ) : null}
        </View>
      )}

      <AdvancedSearchToggle expanded={advancedOpen} onPress={onAdvancedToggle} />

      {advancedOpen ? <View style={styles.advanced}>{children}</View> : null}

      <Button
        label="搜尋"
        icon="MagnifyingGlassIcon"
        loading={loading}
        disabled={searchDisabled}
        onPress={onSearch}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    zIndex: 20, // sits above Divider and ResultHeader below SearchPanel
  },
  clientBox: {
    position: "relative",
    zIndex: 20, // sits above AdvancedSearchToggle and the Search button
  },
  suggestions: {
    position: "absolute",
    top: "100%",   // anchors right at the bottom edge of SearchInput
    marginTop: theme.spacing.xs,
    left: 0,
    right: 0,
    zIndex: 30,
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    gap: theme.spacing.xs,
    // Drop shadow so it clearly floats over elements underneath
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
  },
  hint: { color: theme.colors.secondaryText, paddingHorizontal: theme.spacing.xs },
  error: { color: theme.colors.alert, paddingHorizontal: theme.spacing.xs },
  advanced: { gap: theme.spacing.md },
});

export default SearchPanel;