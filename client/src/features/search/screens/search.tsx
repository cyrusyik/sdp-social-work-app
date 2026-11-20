// features/search/screens/search-screen.tsx
import {ResultList} from "@/features/search/components/ResultList";
import { TabScreenLayout } from "@/components/ui/templates/TabScreenLayout";
import { SearchPanel } from "@/features/search/components/SearchPanel";
import { ResultHeader } from "@/features/search/components/ResultHeader";
import { useSearch } from "@/features/search/hooks/use-search";
import { MOCK_FORM_OPTIONS } from "@/features/search/utils/mock-data";
import { View } from "react-native";
import Divider from "@/components/ui/atoms/Divider";
import Input from "@/components/ui/atoms/Input";
import DateField from "@/components/ui/molecules/DateField";
import { theme } from "@/theme/theme";

export const SearchScreen = () => {
  const s = useSearch();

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
        emptyText={emptyText}
        searchType={s.tab}
        onItemPress={(item) => console.log("open", item.id)}   // TODO: router.push to the record
        header={
          <>
            <SearchPanel
              tab={s.tab}
              onTabChange={s.changeTab}
              formOptions={MOCK_FORM_OPTIONS}
              formId={s.formId}
              onFormChange={s.setFormId}
              query={s.query}
              onQueryChange={s.setQuery}
              advancedOpen={s.advancedOpen}
              onAdvancedToggle={s.toggleAdvanced}
              onSearch={s.search}
              loading={s.loading}
            >
              {s.advancedOpen ? (<View style={{gap: theme.spacing.md}}>
                <Input
                  placeholder="輸入關鍵字..."
                  label="關鍵字"
                  value={s.advancedKeyword}
                  onChange={(e) => s.setAdvancedKeyword(e.nativeEvent.text)}
                />
                <DateField currentDate=""/>
              </View>) : (null)}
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