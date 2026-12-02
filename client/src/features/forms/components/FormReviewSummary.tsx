// features/forms/components/FormReviewSummary.tsx
import { StyleSheet, View } from "react-native";
import type { FieldValues } from "react-hook-form";
import { Divider } from "@/components/ui/atoms/Divider";
import {
  ReadOnlyAnswerItem,
  type ReadOnlyAnswerItemProps,
} from "@/components/ui/molecules/ReadOnlyAnswerItem";
import { SectionHeader } from "@/components/ui/molecules/SectionHeader";
import { theme } from "@/theme/theme";
import { chineseNumber, isInputQuestion, isVisible } from "@/features/forms/utils/helpers";
import type { Form, InputQuestion, Question, Section } from "@/features/forms/utils/types";

// One question + its saved value  →  props for ReadOnlyAnswerItem
const toAnswerProps = (q: InputQuestion, value: unknown): ReadOnlyAnswerItemProps => {
  switch (q.type) {
    case "text":
    case "date":
    case "textarea":
      return { type: "text", label: q.label, value: typeof value === "string" ? value : "" };

    case "checkbox": {
      const picked = Array.isArray(value) ? (value as string[]) : [];
      return {
        type: "checkbox",
        label: q.label,
        options: q.options.map((o) => ({ label: o.label, checked: picked.includes(o.value) })),
      };
    }

    case "rating":
      return { type: "rating", label: q.label, value: typeof value === "number" ? value : null };

    case "ranking": {
      const ids = Array.isArray(value) ? (value as string[]) : [];
      return {
        type: "ranking",
        label: q.label,
        items: ids.map((id) => q.items.find((item) => item.id === id)?.label ?? id),
      };
    }

    default: {
      // compile-time check: a new question type without a case here is an error
      const unhandled: never = q;
      console.warn("Unknown question type", unhandled);
      return { type: "text", label: "", value: "" };
    }
  }
};

// One set of answers: a normal section, or one item of a repeatable section
const AnswerList = ({ questions, values }: { questions: Question[]; values: Record<string, unknown> }) => {
  const rows = questions.filter(isInputQuestion).filter((q) => isVisible(q, values));

  return (
    <View>
      {rows.map((q, index) => (
        <View key={q.id}>
          {index > 0 ? <Divider /> : null}
          <ReadOnlyAnswerItem {...toAnswerProps(q, values[q.id])} />
        </View>
      ))}
    </View>
  );
};

const SectionSummary = ({ section, answers }: { section: Section; answers: FieldValues }) => {
  const data = answers[section.id];
  const { repeat } = section;

  if (repeat) {
    const items: Record<string, unknown>[] = Array.isArray(data) ? data : [];
    return (
      <View style={styles.section}>
        {items.map((item, index) => (
          <View key={index} style={styles.section}>
            <SectionHeader>
              {repeat.itemTitle.replace("{n}", chineseNumber(index + 1))}
            </SectionHeader>
            <AnswerList questions={section.questions} values={item} />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.section}>
      {section.title ? <SectionHeader>{section.title}</SectionHeader> : null}
      <AnswerList questions={section.questions} values={data ?? {}} />
    </View>
  );
};

type FormReviewSummaryProps = {
  form: Form;
  answers: FieldValues;       // what saveDraft stored (hidden answers already stripped)
};

export const FormReviewSummary = ({ form, answers }: FormReviewSummaryProps) => (
  <View style={styles.container}>
    {form
      .flatMap((page) => page.sections)
      .map((section) => (
        <SectionSummary key={section.id} section={section} answers={answers} />
      ))}
  </View>
);

const styles = StyleSheet.create({
  container: { gap: theme.spacing.xl },
  section: { gap: theme.spacing.sm },
});

export default FormReviewSummary;