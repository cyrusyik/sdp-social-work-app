// components/ui/molecules/SelectableRow.tsx
import { Pressable, StyleSheet, View, type PressableProps } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { Icon } from "@/components/ui/atoms/Icon";
import { theme } from "@/theme/theme";

type SelectableRowProps = Omit<PressableProps, "style" | "children"> & {
  title: string;
  subtitle?: string;
  selected?: boolean;
};

export const SelectableRow = ({
  title,
  subtitle,
  selected = false,
  disabled,
  ...props
}: SelectableRowProps) => (
  <Pressable
    {...props}
    disabled={disabled}
    accessibilityRole="radio"
    accessibilityLabel={subtitle ? `${title} ${subtitle}` : title}
    accessibilityState={{ selected, disabled: !!disabled }}
    style={({ pressed }) => [
      styles.row,
      selected && styles.selected,
      pressed && styles.pressed,
    ]}
  >
    <View style={styles.text}>
      <AppText preset="body1">{title}</AppText>
      {subtitle ? (
        <AppText preset="body2" style={styles.subtitle}>{subtitle}</AppText>
      ) : null}
    </View>

    {selected ? (
      <Icon name="CheckCircleIcon" variant="solid" size={24} color={theme.colors.primary} />
    ) : null}
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.white,
  },
  selected: { borderColor: theme.colors.strokeActive },
  pressed: { opacity: 0.7 },
  text: { flex: 1 },
  subtitle: { color: theme.colors.secondaryText },
});

export default SelectableRow;