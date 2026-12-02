// components/ui/molecules/ReadOnlyAnswerItem.tsx
import { StyleSheet, View } from "react-native";
import { AppCheckbox } from "@/components/ui/atoms/AppCheckBox";
import { AppText } from "@/components/ui/atoms/AppText";
import { RatingScale } from "@/components/ui/molecules/RatingScale";
import { theme } from "@/theme/theme";

export type ReadOnlyAnswerItemProps =
  | { type: "text"; label?: string; value: string }
  | { type: "checkbox"; label?: string; options: { label: string; checked: boolean }[] }
  | { type: "rating"; label: string; value: number | null }
  | { type: "ranking"; label?: string; items: string[] };

const RATING_VALUES = [1, 2, 3, 4, 5];
const EMPTY = "—";

const renderBody = (props: ReadOnlyAnswerItemProps) => {
  switch (props.type) {
    case "text":
      return (
        <AppText preset="body1" style={!props.value ? styles.empty : undefined}>
          {props.value || EMPTY}
        </AppText>
      );

    case "checkbox":
      return (
        <View style={[styles.list, { pointerEvents: "none" }]}>
          {props.options.map((o) => (
            <AppCheckbox
              key={o.label}
              label={o.label}
              checked={o.checked}
              disabledBox={!o.checked}   // grey box only when unticked; a ticked box stays navy
            />
          ))}
        </View>
      );

    case "rating":
      return (
        <RatingScale
          label={props.label}
          options={RATING_VALUES.map((v) => ({ value: v, selected: v === props.value }))}
          disabled
        />
      );

    case "ranking":
      return (
        <View style={styles.list}>
          {props.items.map((item, index) => (
            <AppText key={item} preset="body1">
              {index + 1}. {item}
            </AppText>
          ))}
        </View>
      );
  }
};

export const ReadOnlyAnswerItem = (props: ReadOnlyAnswerItemProps) => (
  <View style={styles.container}>
    {/* RatingScale draws its own label, so the other types draw theirs here */}
    {props.type !== "rating" && props.label ? (
      <AppText preset="tagline" style={styles.label}>{props.label}</AppText>
    ) : null}
    {renderBody(props)}
  </View>
);

const styles = StyleSheet.create({
  container: { paddingVertical: theme.spacing.md },
  label: { paddingBottom: theme.spacing.sm },
  list: { gap: theme.spacing.sm },
  empty: { color: theme.colors.secondaryText },
});

export default ReadOnlyAnswerItem;