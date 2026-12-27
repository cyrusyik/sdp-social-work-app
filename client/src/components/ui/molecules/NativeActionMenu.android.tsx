import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  DropdownMenu,
  DropdownMenuItem,
  HorizontalDivider,
  Host,
  RNHostView,
  Text,
} from "@expo/ui/jetpack-compose";
import { IconButton } from "@/components/ui/atoms/IconButton";
import { Spinner } from "@/components/ui/atoms/Spinner";
import { theme } from "@/theme/theme";
import type { NativeActionMenuProps } from "./NativeActionMenu.types";

export const NativeActionMenu = ({
  items,
  accessibilityLabel = "更多操作",
  disabled = false,
}: NativeActionMenuProps) => {
  const [expanded, setExpanded] = useState(false);

  if (disabled) {
    return (
      <View style={styles.spinnerBox}>
        <Spinner size="sm" />
      </View>
    );
  }

  const handleSelect = (action: () => void) => {
    setExpanded(false);
    action();
  };

  return (
    <Host matchContents>
      <DropdownMenu
        expanded={expanded}
        onDismissRequest={() => setExpanded(false)}
      >
        <DropdownMenu.Trigger>
          <RNHostView matchContents>
            <IconButton
              icon="EllipsisVerticalIcon"
              size="md"
              accessibilityLabel={accessibilityLabel}
              iconColor={theme.colors.secondaryText}
              onPress={() => setExpanded(true)}
            />
          </RNHostView>
        </DropdownMenu.Trigger>

        <DropdownMenu.Items>
          {items.flatMap((item) => {
            const nodes = [];
            if (item.dividerBefore) {
              nodes.push(<HorizontalDivider key={`${item.id}-divider`} />);
            }
            nodes.push(
              <DropdownMenuItem
                key={item.id}
                elementColors={
                  item.destructive
                    ? { textColor: theme.colors.alert }
                    : undefined
                }
                onClick={() => handleSelect(item.onPress)}
              >
                <DropdownMenuItem.Text>
                  <Text>{item.label}</Text>
                </DropdownMenuItem.Text>
              </DropdownMenuItem>
            );
            return nodes;
          })}
        </DropdownMenu.Items>
      </DropdownMenu>
    </Host>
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