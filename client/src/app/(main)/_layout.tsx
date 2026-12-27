import { Stack } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FAB } from "@/components/ui/atoms/FloatingActionButton";
import { ChatModalSheet } from "@/features/chat/components/ChatModalSheet";
import { theme } from "@/theme/theme";

const RootLayout = () => {
  const [chatOpen, setChatOpen] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>

      <FAB onPress={() => setChatOpen(true)} style={[styles.fab, { bottom: insets.bottom + 84}]}/>

      <ChatModalSheet visible={chatOpen} onClose={() => setChatOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  fab: {
    position: "absolute",
    right: theme.spacing.md,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  }
})

export default RootLayout;
