import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import { theme } from "@/theme/theme";
import { ExistingClient } from "@/features/forms/utils/types";
import { useClientSearch } from "@/features/forms/hooks/use-client-search";
import { AppText } from "@/components/ui/atoms/AppText";
import IconButton from "@/components/ui/atoms/IconButton";
import { Icon } from "@/components/ui/atoms/Icon";
import SelectableRow from "@/components/ui/molecules/SelectableRow";

type ChatClientSelectorProps = {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  clientId: string | null;
  clientName: string | null;
  disabled?: boolean;
  onSelectClient: (client: ExistingClient) => void;
  onClearClient: () => void;
};

export const ChatClientSelector = ({
  open,
  onToggle,
  onClose,
  clientId,
  clientName,
  disabled = false,
  onSelectClient,
  onClearClient,
}: ChatClientSelectorProps) => {
  const [query, setQuery] = useState("");
  const { results, status } = useClientSearch(query);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <View style={styles.wrapper}>
      {open ? (
        <View style={styles.popoverCard}>
          <View style={styles.cardHeader}>
            <AppText preset="body1Bold">關聯案主紀錄</AppText>
            <View style={styles.cardHeaderActions}>
              {clientId ? (
                <Pressable onPress={onClearClient} hitSlop={8}>
                  <AppText preset="body2" style={styles.clearText}>
                    取消關聯
                  </AppText>
                </Pressable>
              ) : null}
              <IconButton
                icon="XMarkIcon"
                accessibilityLabel="關閉案主選單"
                variant="ghost"
                size="sm"
                onPress={onClose}
              />
            </View>
          </View>

          <View style={styles.searchBox}>
            <Icon
              name="MagnifyingGlassIcon"
              size={20}
              color={theme.colors.secondaryText}
            />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="輸入案主中文或英文姓名..."
              placeholderTextColor={theme.colors.secondaryText}
              autoFocus
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          {status === "loading" ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
            </View>
          ) : status === "error" ? (
            <AppText preset="body2" style={styles.errorText}>
              搜尋失敗，請稍後再試
            </AppText>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              style={styles.resultsList}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <AppText preset="body2" style={styles.hintText}>
                  {query.trim()
                    ? "找不到符合的案主"
                    : "輸入姓名搜尋，AI將參考該案主的表格記錄"}
                </AppText>
              }
              renderItem={({ item }) => (
                <SelectableRow
                  title={item.nameZh}
                  subtitle={item.nameEn}
                  selected={item.id === clientId}
                  onPress={() => onSelectClient(item)}
                />
              )}
            />
          )}
        </View>
      ) : null}

      <View style={styles.bar}>
        <Pressable
          disabled={disabled}
          onPress={onToggle}
          style={({ pressed }) => [
            styles.pill,
            pressed && styles.pillPressed,
          ]}
        >
          <AppText
            preset="body2"
            numberOfLines={1}
            style={[styles.pillText, clientId && styles.pillTextActive]}
          >
            {clientName ? `案主：${clientName}` : "選擇案主（可選）"}
          </AppText>
          <Icon
            name={open ? "ChevronDownIcon" : "ChevronUpIcon"}
            variant="mini"
            size={16}
            color={clientId ? theme.colors.primary : theme.colors.secondaryText}
          />
        </Pressable>

        {clientId ? (
          <IconButton
            icon="XMarkIcon"
            accessibilityLabel="取消關聯案主"
            variant="ghost"
            size="sm"
            iconColor={theme.colors.secondaryText}
            disabled={disabled}
            onPress={onClearClient}
          />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    backgroundColor: theme.colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.stroke,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xs,
  },
  pill: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  pillPressed: {
    opacity: 0.75,
  },
  pillText: {
    flexShrink: 1,
    color: theme.colors.secondary,
  },
  pillTextActive: {
    color: theme.colors.primary,
    fontFamily: "NotoSansHK-SemiBold",
  },
  popoverCard: {
    position: "absolute",
    bottom: "100%",
    left: theme.spacing.md,
    right: theme.spacing.md,
    marginBottom: theme.spacing.xs,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    paddingBottom: theme.spacing.sm,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 10,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: theme.spacing.md,
    paddingRight: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
  },
  cardHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  clearText: {
    color: theme.colors.alert,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    height: 40,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    backgroundColor: theme.colors.background,
  },
  searchInput: {
    flex: 1,
    color: theme.colors.primaryText,
    fontFamily: "NotoSansHK-Regular",
    paddingVertical: 0,
    includeFontPadding: false,
  },
  resultsList: {
    maxHeight: 200,
  },
  stateBox: {
    paddingVertical: theme.spacing.md,
    alignItems: "center",
  },
  hintText: {
    color: theme.colors.secondaryText,
    textAlign: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  errorText: {
    color: theme.colors.alert,
    textAlign: "center",
    paddingVertical: theme.spacing.md,
  },
});

export default ChatClientSelector;
