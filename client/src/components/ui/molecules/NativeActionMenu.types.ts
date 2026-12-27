import type { ButtonProps } from "@expo/ui/swift-ui";

export type NativeActionMenuItem = {
  id: string;
  label: string;
  systemImage?: ButtonProps["systemImage"];
  destructive?: boolean;
  dividerBefore?: boolean;
  onPress: () => void;
};

export type NativeActionMenuProps = {
  items: NativeActionMenuItem[];
  accessibilityLabel?: string;
  disabled?: boolean;
  title?: string;
};