import React, { useCallback, useState } from "react";
import { View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { theme } from "@/theme/theme";
import { ProfileRow } from "@/features/profile/components/ProfileRow";
import { getMe } from "@/features/profile/utils/api";
import { Screen } from "@/components/ui/atoms/Screen";
import { Button } from "@/components/ui/atoms/Button";
import { AppText } from "@/components/ui/atoms/AppText";
import { Divider } from "@/components/ui/atoms/Divider";
import { clearToken, getStaff, type StaffUser } from "@/lib/api";

export const ProfileScreen = () => {
  const [staff, setStaff] = useState<StaffUser | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getStaff().then((cached) => {
        if (!cancelled && cached) setStaff(cached);
      });
      getMe()
        .then((fresh) => {
          if (!cancelled) setStaff(fresh);
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const handleLogout = async () => {
    await clearToken();
    router.replace("/(auth)/login");
  };

  return (
    <Screen scroll={false} bottomInset={false} contentStyle={{ gap: theme.spacing.lg }}>
      <AppText preset="h1">我的個人檔案</AppText>
      <View>
        <ProfileRow title="名稱" content={staff?.name ?? "—"} />
        <Divider />
        <ProfileRow title="職員編號" content={staff?.staffId ?? "—"} />
        <Divider />
        <ProfileRow
          title="更改密碼"
          onPress={() => router.push("/profile/password")}
        />
      </View>
      <Button label="登出" variant="alert-outline" onPress={handleLogout} />
    </Screen>
  );
};

export default ProfileScreen;