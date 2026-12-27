import { Stack } from "expo-router";
import { useState, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FAB } from "@/components/ui/atoms/FloatingActionButton";
import { ChatModalSheet } from "@/features/chat/components/ChatModalSheet";
import { theme } from "@/theme/theme";
import {
  PendingChatClient,
  ChatContext,
} from "@/features/chat/utils/chat-context";
import { getStaff } from "@/lib/api";

const RootLayout = () => {
  const [pendingClient, setPendingClient] = useState<PendingChatClient | null>(
    null,
  );
  const [chatOpen, setChatOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const openChatWithClient = (client: PendingChatClient) => {
    setPendingClient(client);
    setChatOpen(true);
  };
  const [staffId, setStaffId] = useState<string | null>(null);

  useEffect(() => {
    getStaff().then((s) => setStaffId(s?.staffId ?? null));
  }, []);

  return (
    <ChatContext.Provider value={{ openChatWithClient }}>
      <View style={styles.container}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>

        <FAB
          onPress={() => setChatOpen(true)}
          style={[styles.fab, { bottom: insets.bottom + 84 }]}
        />

        <ChatModalSheet
          key={staffId ?? "anon"}
          visible={chatOpen}
          onClose={() => setChatOpen(false)}
          pendingClient={pendingClient}
          onPendingClientHandled={() => setPendingClient(null)}
        />
      </View>
    </ChatContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  fab: {
    position: "absolute",
    right: theme.spacing.md,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
});

export default RootLayout;
