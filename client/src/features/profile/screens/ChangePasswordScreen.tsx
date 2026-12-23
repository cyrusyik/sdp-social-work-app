import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { PasswordInput } from "@/components/ui/molecules/PasswordInput";
import { ScreenHeader } from "@/components/ui/molecules/ScreenHeader";
import { changePassword } from "@/features/profile/utils/api";
import { theme } from "@/theme/theme";

export default function ChangePasswordScreen() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentError, setCurrentError] = useState("");
  const [newError, setNewError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    let hasError = false;

    if (!currentPassword) {
      setCurrentError("請輸入目前密碼");
      hasError = true;
    }
    if (!newPassword) {
      setNewError("請輸入新密碼");
      hasError = true;
    } else if (newPassword.length < 6) {
      setNewError("新密碼須至少 6 個字元");
      hasError = true;
    }
    if (!confirmPassword) {
      setConfirmError("請再次輸入新密碼");
      hasError = true;
    } else if (newPassword && newPassword !== confirmPassword) {
      setConfirmError("兩次輸入的新密碼不一致");
      hasError = true;
    }

    if (hasError) return;

    setSaving(true);
    setCurrentError("");
    setNewError("");
    setConfirmError("");
    try {
      await changePassword(currentPassword, newPassword);
      Alert.alert("更改成功", "密碼已更新", [
        { text: "確定", onPress: () => router.back() },
      ]);
    } catch (err) {
      const isWrongCurrent =
        err instanceof Error && (err.message.includes("400") || err.message.includes("401"));
      if (isWrongCurrent) {
        setCurrentError("目前密碼不正確");
      } else {
        Alert.alert("更改失敗", "請稍後再試");
      }
      setSaving(false);
    }
  };

  return (
    <Screen scroll={false}>
      <ScreenHeader onBack={() => router.back()} style={styles.header}>
        <AppText preset="h1">更改密碼</AppText>
      </ScreenHeader>

      <View style={styles.form}>
        <View style={styles.field}>
          <AppText preset="body2">目前密碼</AppText>
          <PasswordInput
            placeholder="輸入目前密碼"
            value={currentPassword}
            onChangeText={(t) => {
              setCurrentPassword(t);
              setCurrentError("");
            }}
            error={!!currentError}
            errorMessage={currentError}
          />
        </View>

        <View style={styles.field}>
          <AppText preset="body2">新密碼（至少 6 個字元）</AppText>
          <PasswordInput
            placeholder="輸入新密碼（至少 6 個字元）"
            value={newPassword}
            onChangeText={(t) => {
              setNewPassword(t);
              setNewError("");
            }}
            error={!!newError}
            errorMessage={newError}
          />
        </View>

        <View style={styles.field}>
          <AppText preset="body2">確認新密碼</AppText>
          <PasswordInput
            placeholder="再次輸入新密碼"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              setConfirmError("");
            }}
            error={!!confirmError}
            errorMessage={confirmError}
          />
        </View>

        <Button
          label="儲存新密碼"
          icon="CheckIcon"
          loading={saving}
          onPress={handleSave}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 0 },
  form: { gap: theme.spacing.md },
  field: { gap: theme.spacing.xs },
});