import {
  FlatList,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import type { ReactNode } from "react";
import {
  ResultListItem,
  type ResultProps,
} from "@/components/ui/molecules/ResultListItem";
import { theme } from "@/theme/theme";
import { ResultListSkeleton } from "@/features/search/components/ResultListSkeleton";

type ResultListProps = {
  items: ResultProps[];
  header?: ReactNode;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  onItemPress?: (item: ResultProps) => void;
  emptyText?: string;
  contentStyle?: StyleProp<ViewStyle>;
  searchType: "form" | "client";
};

export const ResultList = ({
  items,
  header,
  loading = false,
  refreshing = false,
  onRefresh,
  onEndReached,
  onItemPress,
  contentStyle,
  searchType,
}: ResultListProps) => {
  return (
    <View style={styles.container}>
      {header ? <View style={styles.header}>{header}</View> : null}
      <FlatList
        data={loading ? [] : items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ResultListItem
            item={item}
            onPress={() => onItemPress?.(item)}
            searchType={searchType}
          />
        )}
        ListEmptyComponent={loading ? <ResultListSkeleton /> : undefined}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, contentStyle]}
        style={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: theme.spacing.md, zIndex: 10 },
  list: { flex: 1 },
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.stroke,
  },
  center: { paddingVertical: theme.spacing.lg, alignItems: "center" },
});

export default ResultList;
