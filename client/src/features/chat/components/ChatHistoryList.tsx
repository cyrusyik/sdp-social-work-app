import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { Icon } from "@/components/ui/atoms/Icon";
import { IconButton } from "@/components/ui/atoms/IconButton";
import type { ChatSession } from "@/features/chat/utils/types";
import { formatLocalDate } from "@/lib/date";
import { theme } from "@/theme/theme";
import { ChatHistorySkeleton } from "@/features/chat/components/ChatSkeleton";

type ChatHistoryListProps = {
  sessions: ChatSession[];
  activeSessionId: string | null;
  loading: boolean;
  onSelectSession: (session: ChatSession) => void;
  onDeleteSession: (sessionId: string) => void;
};

export const ChatHistoryList = ({
  sessions,
  activeSessionId,
  loading,
  onSelectSession,
  onDeleteSession,
}: ChatHistoryListProps) => {
  const [query, setQuery] = useState("");

  const filteredSessions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.lastMessage ?? "").toLowerCase().includes(q) ||
        (s.clientName ?? "").toLowerCase().includes(q),
    );
  }, [sessions, query]);

  const confirmDelete = (session: ChatSession) => {
    Alert.alert(
      "刪除對話紀錄？",
      `刪除後將無法復原「${session.title}」。`,
      [
        { text: "取消", style: "cancel" },
        {
          text: "刪除",
          style: "destructive",
          onPress: () => onDeleteSession(session.id),
        },
      ],
    );
  };

  if (loading) {
    return <ChatHistorySkeleton />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Icon
          name="MagnifyingGlassIcon"
          size={18}
          color={theme.colors.secondaryText}
        />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="搜尋對話標題、內容或案主..."
          placeholderTextColor={theme.colors.secondaryText}
          clearButtonMode="while-editing"
        />
      </View>

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          filteredSessions.length === 0 && styles.emptyListContent,
        ]}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <AppText preset="body1Bold">
              {query.trim() ? "找不到符合的對話紀錄" : "暫時未有對話紀錄"}
            </AppText>
            <AppText preset="body2" style={styles.mutedText}>
              {query.trim()
                ? "請嘗試其他關鍵字"
                : "按右上角「+」即可開始新對話"}
            </AppText>
          </View>
        }
        renderItem={({ item }) => {
          const isActive = item.id === activeSessionId;
          return (
            <Pressable
              style={({ pressed }) => [
                styles.row,
                isActive && styles.activeRow,
                pressed && styles.pressedRow,
              ]}
              onPress={() => onSelectSession(item)}
            >
              <View style={styles.rowBody}>
                <View style={styles.titleRow}>
                  <AppText
                    preset="body1Bold"
                    numberOfLines={1}
                    style={styles.titleText}
                  >
                    {item.title}
                  </AppText>
                  {isActive ? (
                    <View style={styles.activeBadge}>
                      <AppText preset="tagline" style={styles.activeBadgeText}>
                        目前
                      </AppText>
                    </View>
                  ) : null}
                </View>

                <AppText
                  preset="body2"
                  numberOfLines={1}
                  style={styles.previewText}
                >
                  {item.lastMessage?.trim() || "尚未有訊息"}
                </AppText>

                {item.clientName ? (
                  <AppText
                    preset="tagline"
                    numberOfLines={1}
                    style={styles.clientText}
                  >
                    案主：{item.clientName}
                  </AppText>
                ) : null}

                <AppText preset="tagline" style={styles.metaText}>
                  {formatLocalDate(item.updatedAt)}
                  {typeof item.messageCount === "number"
                    ? ` ・ ${item.messageCount} 則訊息`
                    : ""}
                </AppText>
              </View>

              <IconButton
                icon="TrashIcon"
                accessibilityLabel={`刪除 ${item.title}`}
                variant="ghost"
                size="sm"
                iconColor={theme.colors.secondaryText}
                onPress={() => confirmDelete(item)}
              />
            </Pressable>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    height: 40,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    backgroundColor: theme.colors.white,
  },
  searchInput: {
    flex: 1,
    color: theme.colors.primaryText,
    fontFamily: "NotoSansHK-Regular",
    paddingVertical: 0,
    includeFontPadding: false,
  },
  listContent: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  mutedText: {
    color: theme.colors.secondaryText,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    backgroundColor: theme.colors.white,
  },
  activeRow: {
    borderColor: theme.colors.primary,
  },
  pressedRow: {
    backgroundColor: theme.colors.whiteActive,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  titleText: {
    flexShrink: 1,
  },
  activeBadge: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  activeBadgeText: {
    color: theme.colors.white,
  },
  previewText: {
    color: theme.colors.secondary,
  },
  clientText: {
    color: theme.colors.primary,
    marginTop: 2,
  },
  metaText: {
    color: theme.colors.secondaryText,
    marginTop: 2,
  },
});
