import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { NestableScrollContainer } from 'react-native-draggable-flatlist';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@/theme/theme';

type ScreenProps = {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
  nested?: boolean;
};

export function Screen({ children, contentStyle, scroll = true , nested = false}: ScreenProps) {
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

  const Scroller: typeof ScrollView = nested
    ? (NestableScrollContainer as unknown as typeof ScrollView)
    : ScrollView;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background}}>
      {scroll ? (
        <Scroller
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          style={{ flex: 1 }}
          contentContainerStyle={baseContentStyle}>
          {children}
        </Scroller>
      ) : (
        <View style={[{ flex: 1, }, ...baseContentStyle]}>{children}</View>
      )}
    </View>
  );
}