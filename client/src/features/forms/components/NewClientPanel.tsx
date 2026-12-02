// features/forms/components/NewClientPanel.tsx
import { StyleSheet, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/atoms/Button";
import { FormField } from "@/components/ui/molecules/FormField";
import { theme } from "@/theme/theme";
import type { NewClient } from "@/features/forms/utils/types";

type FormValues = { nameZh: string; nameEn: string };

const LATIN_NAME = /^[A-Za-z][A-Za-z\s.'-]*$/;

type NewClientPanelProps = {
  onSubmit: (client: NewClient) => void;
};

export const NewClientPanel = ({ onSubmit }: NewClientPanelProps) => {
  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: { nameZh: "", nameEn: "" },
  });

  // tidy the values before handing them over
  const onValid = ({ nameZh, nameEn }: FormValues) =>
    onSubmit({
      kind: "new",
      nameZh: nameZh.trim(),
      nameEn: nameEn.trim().replace(/\s+/g, " ").toUpperCase(),
    });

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
            onChangeText={field.onChange}
            error={!!fieldState.error}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <Button label="確定" accessibilityLabel="確定" icon="CheckIcon" onPress={submit} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: theme.spacing.sm },
});

export default NewClientPanel;