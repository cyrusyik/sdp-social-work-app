import { Fragment } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as WebBrowser from "expo-web-browser";
import { AppText } from "@/components/ui/atoms/AppText";
import type { ChatMessage } from "@/features/chat/utils/types";
import { theme } from "@/theme/theme";

type ChatMessageBubbleProps = {
  message: ChatMessage;
};

const URL_REGEX = /(https?:\/\/[^\s<>"'\]）」，。、]+)/gi;

const isSafeHttpUrl = (raw: string): boolean => {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const splitTrailingPunctuation = (raw: string): { url: string; trailing: string } => {
  const match = /^(.*?)([.,;:!?)]+)?$/.exec(raw);
  return {
    url: match?.[1] ?? raw,
    trailing: match?.[2] ?? "",
  };
};

const openExternalLink = (url: string) => {
  if (!isSafeHttpUrl(url)) {
    Alert.alert("無法開啟連結", "只支援安全的 http / https 網址。");
    return;
  }

  Alert.alert("開啟外部連結？", `確定要瀏覽以下網址嗎？\n\n${url}`, [
    { text: "取消", style: "cancel" },
    {
      text: "開啟",
      onPress: async () => {
        try {
          await WebBrowser.openBrowserAsync(url);
        } catch {
          try {
            await Linking.openURL(url);
          } catch {
            Alert.alert("無法開啟連結", "請確認網址是否正確。");
          }
        }
      },
    },
  ]);
};

export const ChatMessageBubble = ({ message }: ChatMessageBubbleProps) => {
  const isUser = message.role === "user";
  const parts = message.content.split(URL_REGEX);

  return (
    <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
      <AppText
        preset="body1"
        selectable
        style={isUser ? styles.userText : styles.assistantText}
      >
        {parts.map((part, index) => {
          if (!/^https?:\/\//i.test(part)) {
            return <Fragment key={index}>{part}</Fragment>;
          }

          const { url, trailing } = splitTrailingPunctuation(part);
          if (!isSafeHttpUrl(url)) {
            return <Fragment key={index}>{part}</Fragment>;
          }

          return (
            <Fragment key={index}>
              <Text
                style={isUser ? styles.userLink : styles.assistantLink}
                onPress={() => openExternalLink(url)}
              >
                {url}
              </Text>
              {trailing}
            </Fragment>
          );
        })}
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
);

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
  userLink: {
    color: "#DBEAFE",
    textDecorationLine: "underline",
  },
  assistantLink: {
    color: theme.colors.primary,
    textDecorationLine: "underline",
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