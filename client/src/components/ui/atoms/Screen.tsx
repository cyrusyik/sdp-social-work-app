import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAndroidKeyboardInset } from '@/hooks/use-android-keyboard-inset';
import { theme } from '@/theme/theme';

type ScreenProps = {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
  bottomInset?: boolean;
};

export function Screen({ children, contentStyle, scroll = true, bottomInset = true }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { keyboardVisible, extraBottomPadding, onContainerLayout } =
    useAndroidKeyboardInset(true, bottomInset ? insets.bottom : 0);
  const baseContentStyle = [
    {
      flexGrow: 1,
      gap: theme.spacing.lg,
      paddingHorizontal: 20,
      paddingTop: insets.top + theme.spacing.md,
      paddingBottom:
        bottomInset && !keyboardVisible
          ? insets.bottom + theme.spacing.md
          : theme.spacing.md,
    },
    contentStyle,
  ];

  const nonScrollContent = (
    <View
      onStartShouldSetResponder={() => {
        Keyboard.dismiss();
        return false;
      }}
      style={[{ flex: 1 }, ...baseContentStyle]}
    >
      {children}
    </View>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingBottom: extraBottomPadding,
      }}
      onLayout={onContainerLayout}
    >
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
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
      ) : Platform.OS === "ios" ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
          {nonScrollContent}
        </KeyboardAvoidingView>
      ) : (
        nonScrollContent
      )}
    </View>
  );
}