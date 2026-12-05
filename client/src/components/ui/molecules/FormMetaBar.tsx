import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { theme } from "@/theme/theme";

export type FormMetaBarItem = {
  label: string;
  value: string;
}

type FormMetaBarProps = {
  items: FormMetaBarItem[];
  style?: StyleProp<ViewStyle>;
}

export const FormMetaBar = ({ items, style }: FormMetaBarProps) => {
  const visible = items.filter((item) => !!item.value);
  const rows: FormMetaBarItem[][] = [];
  for (let i = 0; i < visible.length; i += 2) {
    rows.push(visible.slice(i, i + 2));
  }
  return (
    <View style={[styles.container, style]}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((item) => (
            <View key={item.label} style={styles.item}>
              <AppText preset="tagline" style={styles.label}>{item.label}</AppText>
              <AppText preset="tagline" style={styles.value}>{item.value}</AppText>
            </View>
          ))}
          {row.length === 1 ? <View style={styles.item} /> : null}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: theme.spacing.sm },
  row: { flexDirection: "row", gap: theme.spacing.lg },
  item: { flex: 1, gap: theme.spacing.xs },
  label: { fontSize: theme.typography.tagline, color: theme.colors.secondaryText },
  value: { fontSize: theme.typography.tagline, color: theme.colors.secondaryText },
});
