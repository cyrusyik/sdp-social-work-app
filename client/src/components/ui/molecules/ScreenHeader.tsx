// components/ui/molecules/screen-header.tsx
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { IconButton } from "@/components/ui/atoms/IconButton";
import { theme } from "@/theme/theme";

type ScreenHeaderProps = {
  onBack?: () => void; // back button only renders when this is provided
  backLabel?: string;
  children?: ReactNode; // optional content under the title, e.g. FormMetaBar
  style?: StyleProp<ViewStyle>;
  rightAction?: ReactNode;
};

export const ScreenHeader = ({
  onBack,
  backLabel = "返回",
  children,
  style,
  rightAction,
}: ScreenHeaderProps) => {
  return (
    <View style={[styles.container, style]}>
      {onBack || rightAction ? (
        <View style={styles.topBar}>
          {onBack ? (
            <IconButton
              icon="ChevronLeftIcon"
              size="lg"
              accessibilityLabel={backLabel}
              iconColor={theme.colors.primaryText}
              iconVariant="mini"
              onPress={onBack}
              style={styles.back}
            />
          ) : (
            <View />
          )}
          {rightAction ? <View style={styles.right}>{rightAction}</View> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  back: {
    marginLeft: -theme.spacing.sm,
    alignSelf: "flex-start",
    backgroundColor: theme.colors.whiteActive,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  title: {
    flex: 1,
    fontSize: theme.typography.h1,
    fontWeight: "700",
    color: theme.colors.primaryText,
  },
  right: { flexShrink: 0 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});

export default ScreenHeader;
