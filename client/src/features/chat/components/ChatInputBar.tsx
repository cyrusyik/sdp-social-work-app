import { StyleSheet, TextInput, View } from "react-native";
import { IconButton } from "@/components/ui/atoms/IconButton";
import { theme } from "@/theme/theme";

type ChatInputBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  sending?: boolean;
  bottomInset?: number;
};

export const ChatInputBar = ({
  value,
  onChangeText,
  onSend,
  sending = false,
  bottomInset = 0,
}: ChatInputBarProps) => {
  const canSend = value.trim().length > 0 && !sending;

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(bottomInset, theme.spacing.md) },
      ]}
    >
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="輸入問題..."
        placeholderTextColor={theme.colors.secondaryText}
        multiline
        maxLength={1000}
      />
      <IconButton
        icon="PaperAirplaneIcon"
        accessibilityLabel="傳送"
        variant="primary"
        iconVariant="solid"
        size="md"
        disabled={!canSend}
        onPress={onSend}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xs,
    backgroundColor: theme.colors.white,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 110,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    color: theme.colors.primaryText,
    fontFamily: "NotoSansHK-Regular",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
});