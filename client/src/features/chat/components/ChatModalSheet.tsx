import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText } from "@/components/ui/atoms/AppText";
import { IconButton } from "@/components/ui/atoms/IconButton";
import {
  createChatSession,
  deleteChatSession,
  listChatMessages,
  listChatSessions,
  sendChatMessage,
} from "@/features/chat/utils/api";
import { ChatHistoryList } from "@/features/chat/components/ChatHistoryList";
import { ChatInputBar } from "@/features/chat/components/ChatInputBar";
import {
  ChatMessageBubble,
  ChatTypingBubble,
} from "@/features/chat/components/ChatMessageBubble";
import type { ChatMessage, ChatSession } from "@/features/chat/utils/types";
import { updateChatSessionClient } from "@/features/chat/utils/api";
import { ChatClientSelector } from "@/features/chat/components/ChatClientSelector";
import { ExistingClient } from "@/features/forms/utils/types";
import { theme } from "@/theme/theme";
import { PendingChatClient } from "@/features/chat/utils/chat-context";
import { ChatMessagesSkeleton } from "@/features/chat/components/ChatSkeleton";
import { useAndroidKeyboardInset } from "@/hooks/use-android-keyboard-inset";

type ChatModalSheetProps = {
  visible: boolean;
  onClose: () => void;
  pendingClient: PendingChatClient | null;
  onPendingClientHandled: () => void;
};

const GENERAL_PROMPTS = [
  "幫我準備實地探訪的開放式問題",
  "如何用優勢模式回應案主？",
  "提供小組活動破冰點子",
];

const CLIENT_PROMPTS = [
  "總結這位案主的優勢與支援網絡",
  "這位案主目前有什麼跟進中的目標？",
  "為下次實地探訪建議重點問題",
];

export const ChatModalSheet = ({ visible, onClose, pendingClient, onPendingClientHandled }: ChatModalSheetProps) => {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const [viewMode, setViewMode] = useState<"chat" | "history">("chat");
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionTitle, setSessionTitle] = useState("AI 社工助手");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState<string | null>(null);
  const [clientPickerOpen, setClientPickerOpen] = useState(false);

  const isIOS = Platform.OS === "ios";
  const { keyboardVisible, extraBottomPadding, onContainerLayout } =
    useAndroidKeyboardInset(visible, insets.bottom);

  // Load the most recent session (or create one) the first time the sheet opens
  useEffect(() => {
    if (!visible || sessionId || pendingClient) return;
    let cancelled = false;
    setLoadingHistory(true);
    setError(null);

    (async () => {
      try {
        const fetched = await listChatSessions();
        const active = fetched[0] ?? (await createChatSession());
        const history = await listChatMessages(active.id);
        if (!cancelled) {
          setSessions(fetched.length > 0 ? fetched : [active]);
          setSessionId(active.id);
          setClientId(active.clientId);
          setClientName(active.clientName ?? null);
          setSessionTitle(
            active.title === "新對話" ? "AI 社工助手" : active.title,
          );
          setMessages(history);
        }
      } catch {
        if (!cancelled) setError("無法載入對話，請檢查伺服器連線");
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visible, sessionId, pendingClient]);

  useEffect(() => {
    if (!visible || !pendingClient) return;
    let cancelled = false;

    (async () => {
      setViewMode("chat");
      setClientPickerOpen(false);
      setError(null);
      setLoadingHistory(true);
      try {
        let currentSessions = sessions;
        if (currentSessions.length === 0) {
          currentSessions = await listChatSessions();
        }
        let targetId = sessionId;
        const shouldCreateNew = !targetId || messages.length > 0;

        if (shouldCreateNew) {
          const created = await createChatSession();
          targetId = created.id;
          currentSessions = [created, ...currentSessions];
          if (!cancelled) {
            setSessionId(created.id);
            setSessionTitle("AI 社工助手");
            setMessages([]);
          }
        }

        const updated = await updateChatSessionClient(
          targetId!,
          pendingClient.id,
        );

        if (!cancelled) {
          setClientId(updated.clientId);
          setClientName(updated.clientName ?? pendingClient.displayName);
          setSessions(
            currentSessions.map((s) =>
            s.id === targetId ? {
              ...s,
              clientId: updated.clientId,
              clientName: updated.clientName ?? pendingClient.displayName,
            } : s,),
          );
        }
      } catch {
        if (!cancelled) setError("無法載入此案主對話，請稍後再試");
      } finally {
        if (!cancelled) {
          setLoadingHistory(false);
          onPendingClientHandled?.();
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visible, pendingClient])

  const refreshSessions = async () => {
    setLoadingSessions(true);
    setError(null);
    try {
      const fetched = await listChatSessions();
      setSessions(fetched);
    } catch {
      setError("無法載入對話紀錄");
    } finally {
      setLoadingSessions(false);
    }
  };

  const handleOpenHistory = () => {
    if (sending) return;
    setViewMode("history");
    refreshSessions();
    setClientPickerOpen(false);
  };

  const handleSelectSession = async (session: ChatSession) => {
    if (sending) return;
    setViewMode("chat");
    setError(null);
    setSessionId(session.id);
    setSessionTitle(session.title === "新對話" ? "AI 社工助手" : session.title);
    setClientPickerOpen(false);
    setClientId(session.clientId);
    setClientName(session.clientName ?? null);

    setLoadingHistory(true);
    try {
      const history = await listChatMessages(session.id);
      setMessages(history);
    } catch {
      setError("無法載入此對話內容");
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleDeleteSession = async (targetId: string) => {
    setError(null);
    try {
      await deleteChatSession(targetId);
      const remaining = sessions.filter((s) => s.id !== targetId);
      setSessions(remaining);

      if (targetId === sessionId) {
        if (remaining.length > 0) {
          const next = remaining[0];
          setSessionId(next.id);
          setSessionTitle(next.title === "新對話" ? "AI 社工助手" : next.title);
          const history = await listChatMessages(next.id);
          setMessages(history);
          setClientId(next.clientId);
          setClientName(next.clientName ?? null);
        } else {
          setSessionId(null);
          setSessionTitle("AI 社工助手");
          setMessages([]);
          setClientId(null);
          setClientName(null);
        }
      }
    } catch {
      setError("刪除對話失敗");
    }
  };

  const handleNewChat = async () => {
    if (sending) return;
    setError(null);
    setClientPickerOpen(false);
    setClientId(null);
    setClientName(null);

    // Avoid creating duplicate blank sessions if already on an empty chat
    if (viewMode === "chat" && sessionId && messages.length === 0) {
      return;
    }

    try {
      const created = await createChatSession();
      setSessions((prev) => [created, ...prev]);
      setSessionId(created.id);
      setSessionTitle("AI 社工助手");
      setMessages([]);
      setViewMode("chat");
    } catch {
      setError("無法建立新對話");
    }
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    setError(null);
    if (!overrideText) setInput("");
    setSending(true);

    const tempId = `temp-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: tempId,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      let activeId = sessionId;
      if (!activeId) {
        const created = await createChatSession();
        activeId = created.id;
        setSessionId(activeId);
        setSessions((prev) => [created, ...prev]);
      }

      const res = await sendChatMessage(activeId, text);
      setSessionTitle(
        res.sessionTitle === "新對話" ? "AI 社工助手" : res.sessionTitle,
      );
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        res.userMessage,
        res.assistantMessage,
      ]);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeId
            ? {
                ...s,
                title: res.sessionTitle,
                lastMessage: res.assistantMessage.content,
                messageCount: (s.messageCount ?? 0) + 2,
                updatedAt: res.assistantMessage.createdAt,
              }
            : s,
        ),
      );
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      if (!overrideText) setInput(text);
      setError("傳送失敗，請稍後再試");
    } finally {
      setSending(false);
    }
  };

  const applyClientLink = async (nextClientId: string | null) => {
    setError(null);
    try {
      let activeId = sessionId;
      if (!activeId) {
        const created = await createChatSession();
        activeId = created.id;
        setSessionId(activeId);
        setSessions((prev) => [created, ...prev]);
      }
      const updated = await updateChatSessionClient(activeId, nextClientId);
      setClientId(updated.clientId);
      setClientName(updated.clientName);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeId
            ? { ...s, clientId: updated.clientId, clientName: updated.clientName }
            : s,
        ),
      );
      setClientPickerOpen(false);
      Keyboard.dismiss();
    } catch {
      setError("更新關聯案主失敗，請稍後再試");
    }
  };

  const handleSelectClient = (client: ExistingClient) => {
    applyClientLink(client.id);
  };

  const handleClearClient = () => {
    applyClientLink(null);
  };


  const sheetContent = (
    <>
      <View style={styles.handle} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {viewMode === "history" ? (
            <IconButton
              icon="ChevronLeftIcon"
              accessibilityLabel="返回對話"
              variant="ghost"
              size="sm"
              onPress={() => setViewMode("chat")}
            />
          ) : (
            <IconButton
              icon="ClockIcon"
              accessibilityLabel="對話紀錄"
              variant="ghost"
              size="sm"
              onPress={handleOpenHistory}
            />
          )}
          <View style={styles.headerTitles}>
            <AppText preset="h3" numberOfLines={1}>
              {viewMode === "history" ? "對話紀錄" : sessionTitle}
            </AppText>
            <AppText preset="tagline" style={styles.subtitle} numberOfLines={1}>
              {viewMode === "history"
                ? "選擇對話以查看或繼續"
                : "AI 建議僅供參考，請以專業判斷為準"}
            </AppText>
          </View>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon="PlusIcon"
            accessibilityLabel="新對話"
            variant="secondary"
            size="sm"
            onPress={handleNewChat}
          />
          <IconButton
            icon="XMarkIcon"
            accessibilityLabel="關閉對話"
            variant="ghost"
            size="sm"
            onPress={onClose}
          />
        </View>
      </View>

      {viewMode === "history" ? (
        <ChatHistoryList
          sessions={sessions}
          activeSessionId={sessionId}
          loading={loadingSessions}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
        />
      ) : loadingHistory ? (
        <ChatMessagesSkeleton />
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            messages.length === 0 && styles.emptyListContent,
          ]}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <AppText preset="body1Bold">有咩可以幫到你？</AppText>
              <AppText preset="body2" style={styles.emptyHint}>
                你可以詢問探訪準備、優勢評估或小組活動建議：
              </AppText>
              <View style={styles.chips}>
                {(clientId ? CLIENT_PROMPTS : GENERAL_PROMPTS).map((prompt) => (
                  <Pressable
                    key={prompt}
                    style={styles.chip}
                    onPress={() => handleSend(prompt)}
                  >
                    <AppText preset="body2">{prompt}</AppText>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          renderItem={({ item }) => <ChatMessageBubble message={item} />}
          ListFooterComponent={sending ? <ChatTypingBubble /> : undefined}
        />
      )}

      {error ? (
        <AppText preset="tagline" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}

      {viewMode === "chat" && clientPickerOpen ? (
        <Pressable
          style={styles.popoverBackdrop}
          onPress={() => {
            setClientPickerOpen(false);
            Keyboard.dismiss();
          }}
        />
      ) : null}

      {viewMode === "chat" ? (
        <View style={styles.composer}>
          <ChatClientSelector
            open={clientPickerOpen}
            onToggle={() => setClientPickerOpen((prev) => !prev)}
            onClose={() => {
              setClientPickerOpen(false);
              Keyboard.dismiss();
            }}
            clientId={clientId}
            clientName={clientName}
            disabled={sending}
            onSelectClient={handleSelectClient}
            onClearClient={handleClearClient}
          />
          <ChatInputBar
            value={input}
            onChangeText={setInput}
            onSend={() => handleSend()}
            sending={sending}
            bottomInset={isIOS || !keyboardVisible ? insets.bottom : 0}
          />
        </View>
      ) : null}
    </>
  );

  const sheetBody = isIOS ? (
    <KeyboardAvoidingView
      style={styles.sheet}
      behavior="padding"
      keyboardVerticalOffset={56}
    >
      {sheetContent}
    </KeyboardAvoidingView>
  ) : (
    <View style={styles.sheet}>{sheetContent}</View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle={isIOS ? "pageSheet" : undefined}
      transparent={!isIOS}
      statusBarTranslucent={!isIOS}
      onRequestClose={onClose}
    >
      {isIOS ? (
        sheetBody
      ) : (
        <View
          style={[styles.androidBackdrop, { paddingBottom: extraBottomPadding }]}
          onLayout={onContainerLayout}
        >
          <Pressable
            style={[styles.androidDismissArea, { height: Math.max(48, insets.top + 12) }]}
            onPress={onClose}
          />
          <View style={styles.androidSheetWrapper}>{sheetBody}</View>
        </View>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  androidBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  androidDismissArea: {
    height: 48,
  },
  androidSheetWrapper: {
    flex: 1,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    overflow: "hidden",
  },
  sheet: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.strokeActive,
    marginTop: theme.spacing.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.stroke,
    backgroundColor: theme.colors.white,
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  headerTitles: {
    flex: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  subtitle: {
    color: theme.colors.secondaryText,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  emptyHint: {
    color: theme.colors.secondaryText,
    textAlign: "center",
  },
  chips: {
    marginTop: theme.spacing.sm,
    gap: theme.spacing.sm,
    width: "100%",
  },
  chip: {
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    borderRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  errorText: {
    color: theme.colors.alert,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.xs,
  },
  popoverBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.12)",
    zIndex: 10,
  },
  composer: {
    position: "relative",
    zIndex: 20,
  },
});

export default ChatModalSheet;