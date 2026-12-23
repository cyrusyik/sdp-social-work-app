import { Controller, type Control, type FieldValues } from "react-hook-form";
import { CheckboxGroup } from "@/components/ui/molecules/CheckboxGroup";
import { FormField } from "@/components/ui/molecules/FormField";
import { RatingScale } from "@/components/ui/molecules/RatingScale";
import { TextAreaField } from "@/components/ui/molecules/TextAreaField";
import { RankingField } from "@/features/forms/components/RankingQuestion";
import { AppText } from "@/components/ui/atoms/AppText";
import { formatDateInput, isValidSlashDate, todaySlashDate } from "@/lib/date";
import type { Question } from "@/features/forms/utils/types";

type QuestionRendererProps = {
  question: Question;
  control: Control<FieldValues>;
  name: string;
};

const RATING_OPTIONS = [1,2,3,4,5].map((value) => ({ value, selected: false}));

export const QuestionRenderer = ({ question, control, name}: QuestionRendererProps) => {
  if (question.type === "info") {
    return <AppText preset="body2">{question.content}</AppText>
  }
  return (
    <Controller 
      control = {control}
      name={name}
      rules={{
        required: question.required ? "此欄位必填" : false,
        validate:
          question.type === "date"
            ? (v) => !v || isValidSlashDate(String(v)) || "請輸入有效日期 (YYYY/MM/DD)"
            : undefined,
      }}
      render={({ field, fieldState}) => {
        const error = fieldState.error?.message;

        switch (question.type) {
          case "text":
          case "date":
            return (
              <FormField 
                label={question.label}
                placeholder={question.placeholder ?? (question.type === "date" ? todaySlashDate() : "")}
                keyboardType={question.type === "date" ? "number-pad" : "default"}
                maxLength={question.type === "date" ? 10 : undefined}
                value={field.value}
                onChangeText={
                  question.type === "date"
                    ? (text) => field.onChange(formatDateInput(text))
                    : field.onChange
                }
                error={!!error}
                errorMessage={error}
              />
            );
          
          case "textarea":
            return (
              <TextAreaField 
                label={question.label}
                hint={question.hint}
                placeholder={question.placeholder}
                minRows={question.minRows}
                value={field.value}
                onChangeText={field.onChange}
                error={error}
              />
            );
          
          case "checkbox":
            return (
              <CheckboxGroup 
                label={question.label}
                options={question.options}
                value={field.value}
                onChange={field.onChange}
                error={error}
              />
            );

          case "rating":
            return (
              <RatingScale 
                label={question.label}
                options={RATING_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                defaultValue={3}
              />
            );

          case "ranking":
            return (
              <RankingField 
                label={question.label}
                items={question.items}
                value={field.value}
                onChange={field.onChange}
              />
            );

          default: {
            const unhandled: never = question;
            console.warn("Unknown question type", unhandled);
            return <></>;
          }
        }
      }}
    />
  )
}