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
import { Icon } from "@/components/ui/atoms/Icon";

export default function ChangePasswordScreen() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentError, setCurrentError] = useState("");
  const [newError, setNewError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [saving, setSaving] = useState(false);
  const [lengthCheck, setLengthCheck] = useState(false);
  const [stringCheck, setStringCheck] = useState(false);

  const handleSave = async () => {
    let hasError = false;

    if (!currentPassword) {
      setCurrentError("請輸入目前密碼");
      hasError = true;
    }
    if (!newPassword) {
      setNewError("請輸入新密碼");
      hasError = true;
    } else if (newPassword === currentPassword) {
      setNewError("新密碼不可與目前密碼相同");
      hasError = true;
    } else if (!lengthCheck || !stringCheck) {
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
        err instanceof Error &&
        (err.message.includes("400") || err.message.includes("401"));
      if (isWrongCurrent) {
        setCurrentError("目前密碼不正確");
      } else {
        Alert.alert("更改失敗", "請稍後再試");
      }
      setSaving(false);
    }
  };

  const checkNewPassword = (pw: string) => {
    if (pw.length >= 8) {
      setLengthCheck(true);
    } else {
      setLengthCheck(false);
    }
    if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) {
      setStringCheck(true);
    } else {
      setStringCheck(false);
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
          <AppText preset="body2">新密碼</AppText>
          <PasswordInput
            placeholder="輸入新密碼"
            value={newPassword}
            onChangeText={(t) => {
              setNewPassword(t);
              setNewError("");
              checkNewPassword(t);
            }}
            error={!!newError}
            errorMessage={newError}
          />
          <View style={styles.hintRow}>
            <Icon
              name={lengthCheck ? "CheckIcon" : "XMarkIcon"}
              variant="mini"
              color={lengthCheck ? theme.colors.pass : theme.colors.alert}
              size={20}
            />
            <AppText
              preset="body2"
              style={lengthCheck ? styles.hintTextPassed : styles.hintTextError}
            >
              至少八個字元
            </AppText>
          </View>
          <View style={styles.hintRow}>
            <Icon
              name={stringCheck ? "CheckIcon" : "XMarkIcon"}
              variant="mini"
              color={stringCheck ? theme.colors.pass : theme.colors.alert}
              size={20}
            />
            <AppText
              preset="body2"
              style={stringCheck ? styles.hintTextPassed : styles.hintTextError}
            >
              含英文字母及數字
            </AppText>
          </View>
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
  hintTextPassed: { color: theme.colors.pass },
  hintTextError: { color: theme.colors.alert },
  hintRow: { flexDirection: "row", alignItems: 'center'},
});
