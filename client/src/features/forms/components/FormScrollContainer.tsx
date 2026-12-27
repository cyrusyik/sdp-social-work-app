import type { ReactNode } from "react";
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet } from "react-native";
import { theme } from "@/theme/theme";

/** Scrollable form body that keeps focused fields visible above the keyboard. */
export function FormScrollContainer({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="none"
      showsVerticalScrollIndicator={false}
    >
      <Pressable onPress={Keyboard.dismiss} accessible={false} style={styles.inner}>
        {children}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: 120 },
  inner: { gap: theme.spacing.lg },
});
