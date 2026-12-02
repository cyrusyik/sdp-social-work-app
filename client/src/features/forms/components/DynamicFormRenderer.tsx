import { View, StyleSheet } from "react-native";
import type { Control, FieldValues } from "react-hook-form";
import { SectionHeader } from "@/components/ui/molecules/SectionHeader";
import { theme } from "@/theme/theme";
import { QuestionRows } from "@/features/forms/components/QuestionRows";
import { RepeatableSection } from "@/features/forms/components/RepeatableSection";
import type { FormPage } from "@/features/forms/utils/types";

type DynamicFormRendererProps = {
  page: FormPage;
  control: Control<FieldValues>;
};

export const DynamicFormRenderer = ({
  page,
  control,
}: DynamicFormRendererProps) => (
  <View style={styles.form}>
    {page.sections.map((section) =>
      section.repeat ? (
        <RepeatableSection
          key={section.id}
          section={section}
          config={section.repeat}
          control={control}
          
        />
      ) : section.id === "basic" ? (
        <View key={section.id} style={styles.basic}>
          <QuestionRows
            questions={section.questions}
            control={control}
            namePrefix={section.id}
          />
        </View>
      ) : (
        <View key={section.id} style={styles.section}>
          {section.title ? (
            <SectionHeader>{section.title}</SectionHeader>
          ) : null}
          <QuestionRows
            questions={section.questions}
            control={control}
            namePrefix={section.id}
          />
        </View>
      ),
    )}
  </View>
);

const styles = StyleSheet.create({
  form: {
    gap: theme.spacing.md,
  },
  section: {
    borderWidth: 0.5,
    borderColor: theme.colors.stroke,
    padding: theme.spacing.sm,
    gap: theme.spacing.md,
  },
  basic: {
    gap: theme.spacing.sm,
  },
});

export default DynamicFormRenderer;
