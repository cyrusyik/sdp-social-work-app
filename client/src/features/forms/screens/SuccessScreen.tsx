// features/forms/screens/SuccessScreen.tsx
import { useCallback } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { router, Stack, useFocusEffect } from "expo-router";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Icon } from "@/components/ui/atoms/Icon";
import { Screen } from "@/components/ui/atoms/Screen";
import { theme } from "@/theme/theme";
import { clearDraft } from "@/features/forms/utils/draft-store";
import { endFlow } from "@/features/forms/utils/client-store";

// Leave the whole form flow (form + success) and land on a tab
const goSearch = () => {
  router.dismissAll();
  router.navigate("/search");
};
const addAnother = () => {
  router.dismissAll();
  router.navigate("/create");
};

export default function SuccessScreen() {
  // Android back should not return to the filled-in form underneath
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        goSearch();
        return true;
      });
      return () => subscription.remove();
    }, [])
  );

  const finish = () => {
    endFlow();
    clearDraft();
    router.dismissAll();
  };

  const goSearch = () => {
    finish();
    router.navigate("/search");
  };

  const addAnother = finish; 

  return (
    <>
      {/* no iOS swipe-back either */}
      <Stack.Screen options={{ gestureEnabled: false }} />

      <Screen scroll={false} contentStyle={styles.center}>
        <Icon name="CheckCircleIcon" variant="outline" size={64} color={theme.colors.pass} />
        <AppText preset="h2">完成新增紀錄</AppText>

        <View style={styles.actions}>
          <Button
            label="回到搜尋"
            accessibilityLabel="回到搜尋"
            variant="secondary"
            icon="ArrowLeftIcon"
            onPress={goSearch}
          />
          <Button
            label="再次新增紀錄"
            accessibilityLabel="再次新增紀錄"
            icon="PlusIcon"
            onPress={addAnother}
          />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: "center", alignItems: "center" },
  actions: { width: "100%", gap: theme.spacing.md },
});