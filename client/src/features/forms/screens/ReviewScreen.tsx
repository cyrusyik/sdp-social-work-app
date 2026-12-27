// app/(main)/forms/review.tsx
import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import { AppCheckbox } from "@/components/ui/atoms/AppCheckBox";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { FormHeader } from "@/features/forms/components/FormHeader";
import { FormReviewSummary } from "@/features/forms/components/FormReviewSummary";
import { getForm } from "@/features/forms/utils/forms";
import { ScrollView } from "react-native";
import { theme } from "@/theme/theme";
import { createClient, createRecord } from "@/features/forms/utils/api";
import { getDraft, markSubmitted, saveDraft } from "@/features/forms/utils/draft-store";
import { clientDisplayName } from "@/features/forms/utils/helpers";

export default function Review() {
  const draft = getDraft();
  const form = getForm(draft?.formId);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!draft || !form) {
    return (
      <Screen>
        <AppText preset="body1">沒有可檢視的內容</AppText>
        <Button
          label="返回"
          accessibilityLabel="返回"
          variant="secondary"
          onPress={() => router.back()}
        />
      </Screen>
    );
  }

  // const handleConfirm = () => {
  //   // TODO: send draft.answers to your API
  //   markSubmitted();            // stops the form screen's "leave without saving?" prompt
  //   // TODO: navigate to the success page
  // };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      let client = draft.client;

      if (client.kind === "new") {
        client = await createClient(client);
        // remember it: if the next step fails, a retry reuses this client
        // instead of creating a duplicate
        saveDraft({ ...draft, client });
      }

      await createRecord({ formId: draft.formId, clientId: client.id, answers: draft.answers });
      markSubmitted();
      router.replace("/forms/success");
    } catch {
      Alert.alert("提交失敗", "請稍後再試");
      setSubmitting(false);               // re-renders, which re-reads the updated draft
    }
  };

  return (
    <Screen scroll={false}>
      <FormHeader
        title="確認資料"
        formTitle={form[0].title}
        clientName={clientDisplayName(draft.client)}
        onBack={() => router.back()}
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: theme.spacing.lg, paddingBottom: theme.spacing.xl}}
        showsVerticalScrollIndicator={false}
      >
        <FormReviewSummary form={form} answers={draft.answers} />

        <AppCheckbox
          label="我已核對以上資料,並確認無誤"
          checked={confirmed}
          onPress={() => setConfirmed((prev) => !prev)}
        />

        <Button
          label="確認提交"
          accessibilityLabel="確認提交"
          icon="CheckIcon"
          iconVariant="micro"
          disabled={!confirmed || submitting}
          onPress={handleConfirm}
        />
      </ScrollView>
    </Screen>
  );
}
