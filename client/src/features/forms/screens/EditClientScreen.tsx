import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { router, useLocalSearchParams } from "expo-router";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { Spinner } from "@/components/ui/atoms/Spinner";
import { FormField } from "@/components/ui/molecules/FormField";
import { ScreenHeader } from "@/components/ui/molecules/ScreenHeader";
import { getClient, updateClient } from "@/features/forms/utils/api";
import type { ExistingClient } from "@/features/forms/utils/types";
import { theme } from "@/theme/theme";

type FormValues = { nameZh: string; nameEn: string };
const LATIN_NAME = /^[A-Za-z][A-Za-z\s.'-]*$/;

function EditClientForm({ client }: { client: ExistingClient }) {
  const [saving, setSaving] = useState(false);
  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: { nameZh: client.nameZh, nameEn: client.nameEn },
  });

  const onSave = async ({ nameZh, nameEn }: FormValues) => {
    setSaving(true);
    try {
      await updateClient(client.id, {
        nameZh: nameZh.trim(),
        nameEn: nameEn.trim().replace(/\s+/g, " ").toUpperCase(),
      });
      router.back();
    } catch (err) {
      const isDuplicate = err instanceof Error && err.message.includes("409");
      Alert.alert(
        "儲存失敗",
        isDuplicate ? "已有相同姓名的案主，請檢查資料" : "請稍後再試"
      );
      setSaving(false);
    }
  };

  const submit = () => handleSubmit(onSave)();

  return (
    <Screen scroll={false}>
      <ScreenHeader onBack={() => router.back()} style={styles.header}>
        <AppText preset="h1">編輯案主資料</AppText>
      </ScreenHeader>

      <View style={styles.form}>
        <Controller
          control={control}
          name="nameZh"
          rules={{ validate: (v) => v.trim() !== "" || "請輸入中文全名" }}
          render={({ field, fieldState }) => (
            <FormField
              label="中文全名"
              placeholder="陳大文"
              value={field.value}
              onChangeText={field.onChange}
              error={!!fieldState.error}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="nameEn"
          rules={{
            validate: (v) => {
              const name = v.trim();
              if (name === "") return "請輸入英文全名";
              return LATIN_NAME.test(name) || "請以英文字母輸入";
            },
          }}
          render={({ field, fieldState }) => (
            <FormField
              label="英文全名"
              placeholder="CHAN TAI MAN"
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={submit}
              value={field.value}
              onChangeText={(text) => field.onChange(text.toUpperCase())}
              error={!!fieldState.error}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        <Button
          label="儲存修改"
          icon="CheckIcon"
          loading={saving}
          onPress={submit}
        />
      </View>
    </Screen>
  );
}

export default function EditClientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [client, setClient] = useState<ExistingClient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getClient(id)
      .then(setClient)
      .catch(() => setClient(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Screen scroll={false} contentStyle={styles.center}>
        <Spinner size="lg" />
      </Screen>
    );
  }

  if (!client) {
    return (
      <Screen scroll={false}>
        <ScreenHeader onBack={() => router.back()} style={styles.header}>
          <AppText preset="h1">找不到案主</AppText>
        </ScreenHeader>
        <Button label="返回" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return <EditClientForm client={client} />;
}

const styles = StyleSheet.create({
  center: { justifyContent: "center", alignItems: "center" },
  header: { paddingHorizontal: 0 },
  form: { gap: theme.spacing.sm },
});