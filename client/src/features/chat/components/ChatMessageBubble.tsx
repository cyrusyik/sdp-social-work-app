import { View, StyleSheet, ActivityIndicator } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import type { ChatMessage } from "@/features/chat/utils/types";
import { theme } from "@/theme/theme";

type ChatMessageBubbleProps = {
  message: ChatMessage;
};

export const ChatMessageBubble = ({ message }: ChatMessageBubbleProps) => {
  const isUser = message.role === "user";

  return (
    <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
      <AppText
        preset="body1"
        style={isUser ? styles.userText : styles.assistantText}
      >
        {message.content}
      </AppText>
    </View>
  );
};

export const ChatTypingBubble = () => (
  <View style={[styles.bubble, styles.assistantBubble, styles.typingRow]}>
    <ActivityIndicator size="small" color={theme.colors.primary} />
    <AppText preset="body2" style={styles.typingText}>
      思考中...
    </AppText>
  </View>
)

const styles = StyleSheet.create({
  bubble: {
    maxWidth: "82%",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
  },
  typingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  userText: {
    color: theme.colors.white,
  },
  assistantText: {
    color: theme.colors.primaryText,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: theme.colors.primary,
  },
  assistantBubble: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
  },
  typingText: {
    color: theme.colors.secondaryText,
  },
});

export default ChatMessageBubble;
