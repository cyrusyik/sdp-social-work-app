// features/forms/screens/FormScreen.tsx
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useForm, type FieldValues } from "react-hook-form";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { ScreenHeader } from "@/components/ui/molecules/ScreenHeader";
import { DynamicFormRenderer } from "@/features/forms/components/DynamicFormRenderer";
import { getForm } from "@/features/forms/utils/forms";
import { buildDefaultValues } from "@/features/forms/utils/helpers";
import type { Form } from "@/features/forms/utils/types";

const FormContent = ({ form }: { form: Form }) => {
  const [pageIndex, setPageIndex] = useState(0);
  const page = form[pageIndex];
  const isLast = pageIndex === form.length - 1;

  const { control, handleSubmit, trigger } = useForm<FieldValues>({
    defaultValues: buildDefaultValues(form),   // every page's answers, up front
  });

  const onValid = (data: FieldValues) => {
    console.log(JSON.stringify(data, null, 2));
    // TODO: keep the answers (context or store), then router.push to /forms/review
  };

  // wrapped in an arrow function: handleSubmit's event type doesn't match Pressable's
  const submit = () => handleSubmit(onValid)();

  // validate only the current page's sections before moving on
  const goNext = async () => {
    const valid = await trigger(page.sections.map((s) => s.id));
    if (valid) setPageIndex((i) => i + 1);
  };

  const goBack = () => (pageIndex > 0 ? setPageIndex((i) => i - 1) : router.back());

  const buttonLabel = isLast ? "確認" : "下一頁";

  return (
    <Screen key={pageIndex} nested>
      <ScreenHeader onBack={goBack}>
        <AppText preset="h2">{page.title}</AppText>
      </ScreenHeader>

      <DynamicFormRenderer page={page} control={control} />

      <Button
        label={buttonLabel}
        accessibilityLabel={buttonLabel}
        icon="ArrowRightIcon"
        onPress={isLast ? submit : goNext}
      />
    </Screen>
  );
};

export default function FormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const form = getForm(id);

  if (!form) {
    return (
      <Screen>
        <AppText preset="body1">找不到表格</AppText>
      </Screen>
    );
  }

  // key: opening a different form resets the form state
  return <FormContent key={id} form={form} />;
}