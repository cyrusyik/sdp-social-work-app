// features/search/screens/search-screen.tsx
import { ResultList } from "@/features/search/components/ResultList";
import { TabScreenLayout } from "@/components/ui/templates/TabScreenLayout";
import { SearchPanel } from "@/features/search/components/SearchPanel";
import { ResultHeader } from "@/features/search/components/ResultHeader";
import { useSearch } from "@/features/search/hooks/use-search";
import { FORM_OPTIONS } from "@/features/forms/utils/forms/index";
import { View, StyleSheet } from "react-native";
import Divider from "@/components/ui/atoms/Divider";
import Input from "@/components/ui/atoms/Input";
import DateField from "@/components/ui/molecules/DateField";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { theme } from "@/theme/theme";
import { useCallback } from "react";
import { router, useFocusEffect } from "expo-router";
import { useChatLauncher } from "@/features/chat/utils/chat-context";
import { NativeActionMenu } from "@/components/ui/molecules/NativeActionMenu";

export const SearchScreen = () => {
  const s = useSearch();
  const { refresh } = s;
  const { openChatWithClient } = useChatLauncher();

  useFocusEffect(
    useCallback(() => {
      refresh({ silent: true });
    }, [refresh]),
  );

  const emptyText = s.error
    ? "搜尋失敗,請稍後再試"
    : s.hasSearched
      ? "沒有找到結果"
      : "請輸入條件後按搜尋";

  return (
    <TabScreenLayout>
      <ResultList
        items={s.visible}
        loading={s.loading}
        refreshing={s.refreshing}
        onRefresh={s.hasSearched ? () => refresh() : undefined}
        emptyText={emptyText}
        searchType={s.tab}
        onItemPress={(item) =>
          router.push({ pathname: "/records/[id]", params: { id: item.id } })
        }
        header={
          <>
            <SearchPanel
              tab={s.tab}
              onTabChange={s.changeTab}
              formOptions={FORM_OPTIONS}
              formId={s.formId}
              onFormChange={s.setFormId}
              query={s.query}
              onQueryChange={s.updateQuery}
              selectedClient={s.selectedClient}
              onClientSelect={s.selectClient}
              advancedOpen={s.advancedOpen}
              onAdvancedToggle={s.toggleAdvanced}
              onSearch={s.search}
              loading={s.loading}
            >
              {s.advancedOpen ? (
                <View style={{ gap: theme.spacing.md }}>
                  <Input
                    placeholder="輸入關鍵字..."
                    label="關鍵字"
                    value={s.advancedKeyword}
                    onChange={(e) => s.setAdvancedKeyword(e.nativeEvent.text)}
                  />
                  <DateField
                    startDate={s.advancedStartDate}
                    endDate={s.advancedEndDate}
                    onStartDateChange={s.setAdvancedStartDate}
                    onEndDateChange={s.setAdvancedEndDate}
                  />
                </View>
              ) : null}
            </SearchPanel>
            <Divider />
            {s.tab === "client" && s.hasSearched && s.selectedClient ? (
              <View style={styles.clientCard}>
                <View style={styles.clientInfo}>
                  <AppText preset="body1Bold">
                    {s.selectedClient.nameZh}
                  </AppText>
                  <AppText preset="body2" style={styles.clientEn}>
                    {s.selectedClient.nameEn}
                  </AppText>
                </View>
                <NativeActionMenu
                  items={[
                    {
                      id: "ask-ai",
                      label: "向AI查詢此案主",
                      systemImage: "sparkles",
                      onPress: () =>
                        openChatWithClient({
                          id: s.selectedClient!.id,
                          displayName: `${s.selectedClient!.nameZh} (${s.selectedClient!.nameEn})`,
                        }),
                    },
                    {
                      id: "edit-client",
                      label: "編輯案主資料",
                      systemImage: "pencil",
                      onPress: () =>
                        router.push({
                          pathname: "/clients/[id]/edit",
                          params: { id: s.selectedClient!.id},
                        }),
                    },
                  ]}
                />
              </View>
            ) : null}
            {s.hasSearched ? (
              <ResultHeader
                status={s.status}
                onStatusChange={s.setStatus}
                sort={s.sort}
                onSortChange={s.setSort}
                count={s.visible.length}
              />
            ) : null}
          </>
        }
      />
    </TabScreenLayout>
  );
};

const styles = StyleSheet.create({
  clientCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.white,
  },
  clientInfo: { flex: 1, gap: theme.spacing.sm, flexDirection: 'row', alignItems: 'center'},
  clientEn: { color: theme.colors.secondaryText },
});

export default SearchScreen;
