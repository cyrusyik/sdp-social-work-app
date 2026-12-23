import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@/theme/theme';

type ScreenProps = {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
};

export function Screen({ children, contentStyle, scroll = true }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const baseContentStyle = [
    {
      flexGrow: 1,
      gap: theme.spacing.lg,
      padding: 20,
      paddingTop: Math.max(insets.top + 24),
      paddingBottom: Math.max(insets.bottom + 24),
    },
    contentStyle,
  ];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          style={{ flex: 1 }}
          contentContainerStyle={baseContentStyle}
        >
          <Pressable
            onPress={Keyboard.dismiss}
            accessible={false}
            style={{ flexGrow: 1, gap: theme.spacing.lg }}
          >
            {children}
          </Pressable>
        </ScrollView>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View
            onStartShouldSetResponder={() => {
              Keyboard.dismiss();
              return false;
            }}
            style={[{ flex: 1 }, ...baseContentStyle]}
          >
            {children}
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}