// features/forms/components/NewClientPanel.tsx
import { useState } from "react";
import { StyleSheet, View, Alert } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/atoms/Button";
import { FormField } from "@/components/ui/molecules/FormField";
import { theme } from "@/theme/theme";
import { findDuplicateClient } from "@/features/forms/utils/api";
import type { Client } from "@/features/forms/utils/types";

type NewClientPanelProps = {
  onSubmit: (client: Client) => void;
};

type FormValues = { nameZh: string; nameEn: string };

const LATIN_NAME = /^[A-Za-z][A-Za-z\s.'-]*$/;

export const NewClientPanel = ({ onSubmit }: NewClientPanelProps) => {
  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: { nameZh: "", nameEn: "" },
  });

  const [checking, setChecking] = useState(false);

  // tidy the values before handing them over
  const onValid =  async({ nameZh, nameEn }: FormValues) => {
    const cleanZh = nameZh.trim();
    const cleanEn = nameEn.trim().replace(/\s+/g, " ").toUpperCase();

    setChecking(true);
    try{
      const duplicate = await findDuplicateClient(cleanZh, cleanEn);
      if (duplicate) {
        Alert.alert (
          "案主已存在",
          `系統已有「${duplicate.nameZh} ${duplicate.nameEn}」，不能重複建立相同姓名的案主。`,
          [
            { text: "修改輸入", style: "cancel" },
            { text: "改用現有案主", onPress: () => onSubmit(duplicate) },
          ]
        );
        return;
      }

      onSubmit({kind: "new", nameZh: cleanZh, nameEn: cleanEn});
    } catch {
      Alert.alert("檢查失敗", "無法確認案主資料，請稍後再試");
    } finally {
      setChecking(false);
    }
  };

  // arrow wrapper: handleSubmit's event type doesn't match Pressable's
  const submit = () => handleSubmit(onValid)();

  return (
    <View style={styles.container}>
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

      <Button label="確定" accessibilityLabel="確定" icon="CheckIcon" onPress={submit} loading={checking}/>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: theme.spacing.sm },
});

export default NewClientPanel;