import { View, StyleSheet, Alert } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { useState } from "react";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { FormField } from "@/components/ui/molecules/FormField";
import { PasswordInput } from "@/components/ui/molecules/PasswordInput";
import { router } from "expo-router";
import { API_URL, saveToken, saveStaff } from "@/lib/api";

export default function LoginScreen() {
  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [staffError, setStaffError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const forgetPasswordAlert = () => {
    Alert.alert(
      '忘記密碼',
      '請聯絡管理員重設密碼',
      [
        {
          text: '確定',
          style: 'cancel'
        },
      ],
      {
        cancelable: true
      }
    );
  }

  const handleLogin = async () => {
    if (!staffId.trim()) {
      setStaffError("請輸入職員編號");
      return;
    }
    if (!password) {
      setPasswordError("請輸入密碼");
      return;
    }

    setLoading(true);
    setStaffError("");
    setPasswordError("");

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: staffId.trim(), password }),
      });
      if (res.status === 429){
        setPasswordError("登入嘗試次數過多，請 15 分鐘後再試");
        return;
      }
      if (!res.ok) {
        setPasswordError("職員編號或密碼不正確");
        return;
      }

      const data = await res.json();
      await saveToken(data.token);
      await saveStaff(data.staff);
      router.replace("/(main)/(tabs)");
    } catch {
      setPasswordError("連線失敗，請稍後再試");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll={false} contentStyle={{ justifyContent: "center" }}>
      <View>
        <View style={styles.inputFormContainer}>
          <AppText preset="h1">登入</AppText>
          <FormField
            id="staffID"
            placeholder="職員編號"
            label="職員編號"
            error={!!staffError}
            errorMessage={staffError}
            value={staffId}
            onChangeText={(text) => {
              setStaffId(text);
              setStaffError("");
            }}
            autoCapitalize="characters"
          />
          <PasswordInput
            id="password"
            title="輸入你的密碼"
            placeholder="輸入你的密碼"
            error={!!passwordError}
            errorMessage={passwordError}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordError("");
            }}
          />
          <View>
            <Button label="忘記密碼" variant="inline" onPress={forgetPasswordAlert}></Button>
          </View>
          <Button
            label="登入"
            variant="primary"
            icon="ArrowLeftEndOnRectangleIcon"
            iconPosition="left"
            iconVariant="micro"
            loading={loading}
            onPress={handleLogin}
          />
        </View>
      </View>
    </Screen>
  );
}

export const styles = StyleSheet.create({
  inputFormContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 16,
    alignSelf: "stretch",
  },
});
