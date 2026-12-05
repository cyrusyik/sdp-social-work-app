// features/search/screens/search-screen.tsx
import { ResultList } from "@/features/search/components/ResultList";
import { TabScreenLayout } from "@/components/ui/templates/TabScreenLayout";
import { SearchPanel } from "@/features/search/components/SearchPanel";
import { ResultHeader } from "@/features/search/components/ResultHeader";
import { useSearch } from "@/features/search/hooks/use-search";
import { FORM_OPTIONS } from "@/features/forms/utils/forms/index";
import { View } from "react-native";
import Divider from "@/components/ui/atoms/Divider";
import Input from "@/components/ui/atoms/Input";
import DateField from "@/components/ui/molecules/DateField";
import { theme } from "@/theme/theme";
import { useCallback } from "react";
import { router, useFocusEffect } from "expo-router";

export const SearchScreen = () => {
  const s = useSearch();
  const { refresh } = s;

  useFocusEffect(
    useCallback(() => {
      refresh({ silent: true });
    }, [refresh])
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

export default SearchScreen;
