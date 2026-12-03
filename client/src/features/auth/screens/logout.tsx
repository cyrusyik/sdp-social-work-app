import { router } from "expo-router";
import { Screen } from "@/components/ui/atoms/Screen";
import { Button } from "@/components/ui/atoms/Button";
import { clearToken } from "@/lib/api";

export default function Profile() {
  const handleLogout = async () => {
    await clearToken();
    router.replace("/(auth)/login");
  };

  return (
    <Screen scroll={false} contentStyle={{ justifyContent: "center" }}>
      <Button label="登出" variant="alert-outline" onPress={handleLogout} />
    </Screen>
  );
}