import { StyleSheet, View } from "react-native";
import {
  Field,
  useFieldArray,
  type Control,
  type FieldValues,
} from "react-hook-form";
import { Button } from "@/components/ui/atoms/Button";
import { SectionHeader } from "@/components/ui/molecules/SectionHeader";
import { theme } from "@/theme/theme";
import { QuestionRows } from "@/features/forms/components/QuestionRows";
import { buildItem, chineseNumber } from "@/features/forms/utils/helpers";
import type { RepeatConfig, Section } from "@/features/forms/utils/types";

type RepeatableSectionProps = {
  section: Section;
  config: RepeatConfig;
  control: Control<FieldValues>;
};

export const RepeatableSection = ({
  section,
  config,
  control,
}: RepeatableSectionProps) => {
  const { fields, append } = useFieldArray({ control, name: section.id });
  return (
    <View style={styles.container}>
      {fields.map((field, index) => (
        <View key={field.id} style={styles.item}>
          <SectionHeader>
            {config.itemTitle.replace("{n}", chineseNumber(index + 1))}
          </SectionHeader>
          <QuestionRows
            questions={section.questions}
            control={control}
            namePrefix={`${section.id}.${index}`}
          />
        </View>
      ))}
      <View style={styles.addBtn}>
        <Button
          label={config.addLabel}
          accessibilityLabel={config.addLabel}
          variant="secondary"
          icon="PlusIcon"
          fullWidth={false}
          onPress={() => append(buildItem(section))}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: theme.spacing.md ,
    borderWidth: 0.5,
    borderColor: theme.colors.stroke,
    padding: theme.spacing.sm,},
  item: { gap: theme.spacing.md },
  addBtn: {alignItems: "flex-end"},
});

export default RepeatableSection;
