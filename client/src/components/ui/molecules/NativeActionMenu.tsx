import { Alert, StyleSheet, View } from "react-native";
import { IconButton } from "@/components/ui/atoms/IconButton";
import { Spinner } from "@/components/ui/atoms/Spinner";
import { theme } from "@/theme/theme";
import type { NativeActionMenuProps } from "./NativeActionMenu.types";

export const NativeActionMenu = ({
  items,
  accessibilityLabel = "更多操作",
  disabled = false,
  title = "操作選項",
}: NativeActionMenuProps) => {
  if (disabled) {
    return (
      <View style={styles.spinnerBox}>
        <Spinner size="sm" />
      </View>
    );
  }

  const openFallbackMenu = () => {
    Alert.alert(title, undefined, [
      ...items.map((item) => ({
        text: item.label,
        style: (item.destructive ? "destructive" : "default") as
          | "destructive"
          | "default",
        onPress: item.onPress,
      })),
      { text: "取消", style: "cancel" },
    ]);
  };

  return (
    <IconButton
      icon="EllipsisHorizontalIcon"
      size="lg"
      accessibilityLabel={accessibilityLabel}
      iconColor={theme.colors.primaryText}
      onPress={openFallbackMenu}
    />
  );
};

const styles = StyleSheet.create({
  spinnerBox: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default NativeActionMenu;
export type { NativeActionMenuItem, NativeActionMenuProps } from "./NativeActionMenu.types";