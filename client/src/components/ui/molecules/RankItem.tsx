// components/ui/molecules/rank-item.tsx
import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { theme } from "@/theme/theme";
import IconButton from "../atoms/IconButton";

type RankItemProps = {
  rank: number;
  label: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp?: () => void;       // for screen readers, who can't drag
  onMoveDown?: () => void;
};

export const RankItem = ({
  rank,
  label,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
}: RankItemProps) => {
  return (
    <View
      accessible
      accessibilityLabel={`${rank}. ${label}`}
      accessibilityActions={[
        { name: "moveUp", label: "上移" },
        { name: "moveDown", label: "下移" },
      ]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "moveUp") onMoveUp?.();
        if (e.nativeEvent.actionName === "moveDown") onMoveDown?.();
      }}
      style={styles.row}
    >
      <AppText preset="body1" style={styles.rank}>{rank}.</AppText>

      <View style={[styles.card]}>
        <AppText preset="body1" numberOfLines={1} style={styles.label}>
          {label}
        </AppText>
        <View style={styles.actions}>
          <IconButton 
            icon="ChevronUpIcon"
            iconVariant="mini"
            size="sm"
            accessibilityLabel={`將${label}上移`}
            iconColor={theme.colors.primaryText}
            disabled={!canMoveUp}
            onPress={onMoveUp}
          />
          <IconButton 
            icon="ChevronDownIcon"
            iconVariant="mini"
            size="sm"
            accessibilityLabel={`將${label}上移`}
            iconColor={theme.colors.primaryText}
            disabled={!canMoveDown}
            onPress={onMoveDown}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,       // the gap between cards lives here
  },
  rank: {
    fontSize: theme.typography.body1,
    color: theme.colors.primaryText,
    fontVariant: ['tabular-nums'],
  },
  card: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingLeft: theme.spacing.md,
    paddingRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.white,
  },
  label: { flex: 1, fontSize: theme.typography.body1, color: theme.colors.primaryText },
  actions: {flexDirection: "row", alignItems: "center"},
});

export default RankItem;