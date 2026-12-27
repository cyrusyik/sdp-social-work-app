import { View, StyleSheet } from "react-native";
import { theme } from "@/theme/theme";
import type { NativeActionMenuProps } from "./NativeActionMenu.types";
import { Spinner } from "@/components/ui/atoms/Spinner";
import { Button, Divider, Host, Image, Menu } from "@expo/ui/swift-ui";
import { contentShape, frame, shapes } from "@expo/ui/swift-ui/modifiers";

export const NativeActionMenu = ({
  items,
  accessibilityLabel = "更多操作",
  disabled = false,
}: NativeActionMenuProps) => {
  if (disabled) {
    return (
      <View style={styles.triggerBox}>
        <Spinner size="sm" />
      </View>
    );
  }
  return (
    <View
      style={styles.triggerBox}
      accessible={false}
      accessibilityLabel={accessibilityLabel}
    >
      <Host matchContents alignment="center">
        <Menu
          label={
            <Image
              systemName="ellipsis"
              size={16}
              color={theme.colors.primaryText}
              modifiers={[
                frame({ width: 48, height: 48, alignment: "center" }),
                contentShape(shapes.circle()),
              ]}
            />
          }
          modifiers={[
            frame({ width: 48, height: 48, alignment: "center" }),
            contentShape(shapes.circle()),
          ]}
        >
          {items.flatMap((item) => {
            const nodes = [];
            if (item.dividerBefore) {
              nodes.push(<Divider key={`${item.id}-divider`} />);
            }
            nodes.push(
              <Button
                key={item.id}
                label={item.label}
                systemImage={item.systemImage}
                role={item.destructive ? "destructive" : undefined}
                onPress={item.onPress}
              />,
            );
            return nodes;
          })}
        </Menu>
      </Host>
    </View>
  );
};

const styles = StyleSheet.create({
  triggerBox: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default NativeActionMenu;
