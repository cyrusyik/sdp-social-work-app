// features/forms/components/QuestionRows.tsx
import { StyleSheet, View } from "react-native";
import { useWatch, type Control, type FieldValues } from "react-hook-form";
import { theme } from "@/theme/theme";
import { QuestionRenderer } from "@/features/forms/components/QuestionRenderer";
import { groupIntoRows, isVisible } from "@/features/forms/utils/helpers";
import type { Question } from "@/features/forms/utils/types";

type QuestionRowsProps = {
  questions: Question[];
  control: Control<FieldValues>;
  namePrefix: string;
};

export const QuestionRows = ({ questions, control, namePrefix }: QuestionRowsProps) => {
  const values = useWatch({ control, name: namePrefix });   // this section's answers
  const visible = questions.filter((q) => isVisible(q, values));

  return (
    <View style={styles.rows}>
      {groupIntoRows(visible).map((row) => {
        const shared = row.length > 1;
        return (
          <View key={row.map((q) => q.id).join("|")} style={shared ? styles.row : undefined}>
            {row.map((q) => (
              <View key={q.id} style={shared ? styles.half : undefined}>
                <QuestionRenderer question={q} control={control} name={`${namePrefix}.${q.id}`} />
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  rows: { gap: theme.spacing.md },
  row: { flexDirection: "row", gap: theme.spacing.md },
  half: { flex: 1 },
});