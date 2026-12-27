import { useCallback, useEffect, useState } from "react";
import { Alert, BackHandler, StyleSheet } from "react-native";
import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useForm, type FieldValues } from "react-hook-form";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { Spinner } from "@/components/ui/atoms/Spinner";
import { DynamicFormRenderer } from "@/features/forms/components/DynamicFormRenderer";
import { FormHeader } from "@/features/forms/components/FormHeader";
import { FormScrollContainer } from "@/features/forms/components/FormScrollContainer";
import { getRecord, updateRecord, type RecordDetail } from "@/features/forms/utils/api";
import { getForm } from "@/features/forms/utils/forms";
import { buildDefaultValues, buildItem, stripHiddenAnswers } from "@/features/forms/utils/helpers";
import type { Form } from "@/features/forms/utils/types";
import {RecordDetailSkeleton} from "@/features/forms/components/RecordDetailSkeleton";

const confirmDiscard = () =>
  Alert.alert("放棄修改？", "你所作的修改將不會被儲存。", [
    { text: "繼續編輯", style: "cancel" },
    { text: "離開", style: "destructive", onPress: () => router.back() },
  ]);

const mergeWithDefaults = (form: Form, saved: FieldValues): FieldValues => {
  const defaults = buildDefaultValues(form);
  for (const section of form.flatMap((p) => p.sections)) {
    const val = saved[section.id];
    if (section.repeat) {
      defaults[section.id] =
        Array.isArray(val) && val.length > 0
          ? val.map((item) => ({ ...buildItem(section), ...item }))
          : defaults[section.id];
    } else if (val && typeof val === "object") {
      defaults[section.id] = { ...(defaults[section.id] as object), ...val };
    }
  }
  return defaults;
};

function EditFormContent({ record, form }: { record: RecordDetail; form: Form }) {
  const [pageIndex, setPageIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const page = form[pageIndex];
  const isLast = pageIndex === form.length - 1;

  const {
    control,
    handleSubmit,
    trigger,
    formState: { isDirty },
  } = useForm<FieldValues>({
    defaultValues: mergeWithDefaults(form, record.answers),
  });

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (pageIndex > 0) {
          setPageIndex((i) => i - 1);
          return true;
        }
        if (isDirty) {
          confirmDiscard();
          return true;
        }
        return false;
      });
      return () => sub.remove();
    }, [pageIndex, isDirty])
  );

  const onSave = async (data: FieldValues) => {
    setSaving(true);
    try {
      await updateRecord(record.id, { answers: stripHiddenAnswers(form, data) });
      router.back();
    } catch {
      Alert.alert("儲存失敗", "請稍後再試");
      setSaving(false);
    }
  };

  const goNext = async () => {
    const valid = await trigger(page.sections.map((s) => s.id));
    if (valid) setPageIndex((i) => i + 1);
  };

  const goBack = () => {
    if (pageIndex > 0) return setPageIndex((i) => i - 1);
    if (isDirty) return confirmDiscard();
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ gestureEnabled: pageIndex === 0 && !isDirty }} />
      <Screen key={pageIndex} scroll={false}>
        <FormHeader
          title="編輯表格"
          formTitle={record.formTitle}
          clientName={record.clientName}
          onBack={goBack}
        />

        <FormScrollContainer>
          <DynamicFormRenderer page={page} control={control} />

          <Button
            label={isLast ? "儲存修改" : "下一頁"}
            icon={isLast ? "CheckIcon" : "ArrowRightIcon"}
            loading={saving}
            onPress={isLast ? () => handleSubmit(onSave)() : goNext}
          />
        </FormScrollContainer>
      </Screen>
    </>
  );
}

export default function RecordEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<RecordDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getRecord(id)
      .then(setRecord)
      .catch(() => setRecord(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Screen scroll={false}>
        <RecordDetailSkeleton />
      </Screen>
    );
  }

  const form = getForm(record?.formId);
  if (!record || !form) {
    return (
      <Screen scroll={false}>
        <AppText preset="body1">找不到紀錄</AppText>
        <Button label="返回" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return <EditFormContent record={record} form={form} />;
}

const styles = StyleSheet.create({
  center: { justifyContent: "center", alignItems: "center" },
});