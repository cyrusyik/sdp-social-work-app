import { useCallback, useEffect, useState } from "react";
import { Alert, BackHandler, Pressable, StyleSheet, View } from "react-native";
import { Redirect, router, Stack, useLocalSearchParams, useFocusEffect} from "expo-router";
import { useForm, type FieldValues } from "react-hook-form";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Icon } from "@/components/ui/atoms/Icon";
import { Screen } from "@/components/ui/atoms/Screen";
import { theme } from "@/theme/theme";
import { DynamicFormRenderer } from "@/features/forms/components/DynamicFormRenderer";
import { FormScrollContainer } from "@/features/forms/components/FormScrollContainer";
import { clearDraft, isSubmitted, saveDraft } from "@/features/forms/utils/draft-store";
import { getForm } from "@/features/forms/utils/forms";
import { buildDefaultValues, stripHiddenAnswers, clientDisplayName} from "@/features/forms/utils/helpers";
import type { Form, Client } from "@/features/forms/utils/types";
import {FormHeader} from "@/features/forms/components/FormHeader";
import { getSelectedClient } from "@/features/forms/utils/client-store";
import { getStaff } from "@/lib/api";
import { todaySlashDate } from "@/lib/date";
import { VoiceInputModal } from "@/features/forms/components/VoiceInputModal";

const confirmLeave = () =>
  Alert.alert("離開表格?", "你填寫的內容將不會被儲存。", [
    { text: "繼續填寫", style: "cancel" },
    { text: "離開", style: "destructive", onPress: () => router.back() },
  ]);

type FormContentProps = { formId: string; form: Form; client: Client; workerName: string };

const buildNewFormDefaults = (form: Form, workerName: string): FieldValues => {
  const defaults = buildDefaultValues(form);
  if (defaults.basic && typeof defaults.basic === "object") {
    defaults.basic = {
      ...(defaults.basic as Record<string, unknown>),
      worker: workerName,
      date: todaySlashDate(),
    };
  }
  return defaults;
};

const FormContent = ({ formId, form, client, workerName}: FormContentProps) => {
  const [pageIndex, setPageIndex] = useState(0);
  const page = form[pageIndex];
  const isLast = pageIndex === form.length - 1;

  const {
    control,
    handleSubmit,
    trigger,
    getValues,
    setValue,
    formState: { isDirty },
  } = useForm<FieldValues>({
    defaultValues: buildNewFormDefaults(form, workerName),
  });

  const needsConfirm = isDirty && !isSubmitted();

  // A newly opened form starts with no leftover draft or "submitted" flag
  useEffect(() => {
    clearDraft();
  }, []);

  // Android back button
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        if (pageIndex > 0) {
          setPageIndex((i) => i - 1);
          return true;
        }
        if (needsConfirm) {
          confirmLeave();
          return true;
        }
        return false;
      });
      return () => subscription.remove();
  }, [pageIndex, needsConfirm])
);

  const onValid = (data: FieldValues) => {
    saveDraft({ formId, client, answers: stripHiddenAnswers(form, data) });
    router.push("/forms/review");
  };

  // wrapped in an arrow function: handleSubmit's event type doesn't match Pressable's
  const submit = () => handleSubmit(onValid)();

  // validate only the current page's sections before moving on
  const goNext = async () => {
    const valid = await trigger(page.sections.map((s) => s.id));
    if (valid) setPageIndex((i) => i + 1);
  };

  // header back arrow
  const goBack = () => {
    if (pageIndex > 0) return setPageIndex((i) => i - 1);
    if (needsConfirm) return confirmLeave();
    router.back();
  };

  const buttonLabel = isLast ? "確認" : "下一頁";

  //audio transcription context

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [showTranscript, setShowTranscript] = useState(false);

  const applyVoiceAnswers = (extracted: FieldValues) => {
    const current = getValues();

    for (const section of form.flatMap((p) => p.sections)) {
      if (section.id === "basic") continue;
      const incoming = extracted[section.id];
      if (!incoming) continue;

      if (section.repeat && Array.isArray(incoming) && incoming.length > 0) {
        setValue(section.id, incoming, { shouldDirty: true });
        continue;
      }

      if (typeof incoming === "object") {
        for (const [qId, val] of Object.entries(incoming as Record<string, unknown>)) {
          if (val === null || val === undefined || val === "") continue;
          const existingVal = current?.[section.id]?.[qId];
          const isEmpty =
            existingVal === "" ||
            existingVal === null ||
            existingVal === undefined ||
            (Array.isArray(existingVal) && existingVal.length === 0);

          if (isEmpty) {
            setValue(`${section.id}.${qId}`, val, { shouldDirty: true });
          }
        }
      }
    }
  };
  return (
    <>
      {/* iOS swipe-back would leave the form, so disable it when that could lose answers */}
      <Stack.Screen options={{ gestureEnabled: pageIndex === 0 && !needsConfirm }} />

      {/* key: a new page remounts Screen, so it starts scrolled to the top */}
      
      <Screen key={pageIndex} scroll={false}>
        <FormHeader 
          formTitle={form[0].title}
          clientName={clientDisplayName(client)}
          onBack={goBack}
          onMicPress={() => setVoiceOpen(true)}
        />

        <VoiceInputModal 
          visible={voiceOpen}
          form={form}
          onClose = {() => setVoiceOpen(false)}
          onSuccess={({ transcript: text, answers }) => {
            setTranscript(text);
            setVoiceOpen(false);
            applyVoiceAnswers(answers);
            Alert.alert("自動填表完成", "已將語音內容填入空白欄位，請核對內容後再提交。");
          }}
        />

        <FormScrollContainer>
          {transcript ? (
            <View style={styles.transcriptCard}>
              <Pressable
                style={styles.transcriptHeader}
                onPress={() => setShowTranscript((prev) => !prev)}
                accessibilityRole="button"
                accessibilityState={{ expanded: showTranscript }}
              >
                <View style={styles.transcriptTitleRow}>
                  <Icon
                    name="DocumentTextIcon"
                    size={18}
                    color={theme.colors.primary}
                  />
                  <AppText preset="body2Bold" style={styles.transcriptTitle}>
                    語音逐字稿
                  </AppText>
                </View>
                <Icon
                  name={showTranscript ? "ChevronUpIcon" : "ChevronDownIcon"}
                  variant="mini"
                  size={18}
                  color={theme.colors.secondaryText}
                />
              </Pressable>

              {showTranscript ? (
                <AppText
                  preset="body2"
                  selectable
                  style={styles.transcriptBody}
                >
                  {transcript}
                </AppText>
              ) : null}
            </View>
          ) : null}

          <DynamicFormRenderer page={page} control={control} />

          <Button
            label={buttonLabel}
            accessibilityLabel={buttonLabel}
            icon="ArrowRightIcon"
            onPress={isLast ? submit : goNext}
          />
        </FormScrollContainer>
      </Screen>
    </>
  );
};

export default function FormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const form = getForm(id);
  const client = getSelectedClient();
  const [workerName, setWorkerName] = useState<string | null>(null);

  useEffect(() => {
    getStaff().then((staff) => setWorkerName(staff?.name ?? ""))
  }, []);

  if (!form) {
    return (
      <Screen>
        <AppText preset="body1">找不到表格: {id}</AppText>
      </Screen>
    );
  }

  // opened without going through 選擇案主 (a deep link, or the app restarted)
  if (!client) return <Redirect href="/create" />;
  if (workerName === null) return null;

  // key: opening a different form resets the form state
  return <FormContent key={id} formId={id} form={form} client={client} workerName={workerName}/>;
}

const styles = StyleSheet.create({
  transcriptCard: {
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  transcriptHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  transcriptTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  transcriptTitle: {
    color: theme.colors.primary,
  },
  transcriptBody: {
    color: theme.colors.secondary,
    lineHeight: 20,
  },
});