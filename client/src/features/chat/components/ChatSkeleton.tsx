import { StyleSheet, View } from "react-native";
import { Skeleton } from "@/components/ui/atoms/Skeleton";
import { theme } from "@/theme/theme";

const BUBBLE_PRESETS = [
  { align: "flex-end", width: "58%", height: 42 },
  { align: "flex-start", width: "78%", height: 76 },
  { align: "flex-end", width: "46%", height: 40 },
  { align: "flex-start", width: "70%", height: 64 },
] as const;

export const ChatMessagesSkeleton = () => (
  <View style={styles.messagesContainer}>
    {BUBBLE_PRESETS.map((b, index) => (
      <Skeleton
        key={index}
        width={b.width}
        height={b.height}
        borderRadius={theme.radius.lg}
        style={{ alignSelf: b.align }}
      />
    ))}
  </View>
);

export const ChatHistorySkeleton = ({ count = 4 }: { count?: number }) => (
  <View style={styles.historyContainer}>
    {Array.from({ length: count }).map((_, index) => (
      <View key={index} style={styles.historyRow}>
        <Skeleton width="55%" height={18} />
        <Skeleton width="85%" height={14} />
        <Skeleton width="42%" height={12} />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  messagesContainer: {
    flex: 1,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  historyContainer: {
    flex: 1,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  historyRow: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    backgroundColor: theme.colors.white,
    gap: theme.spacing.xs + 2,
  },
});