import React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { IconButton } from "@/components/ui/atoms/IconButton";

type FABProps = {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const FAB = ({ onPress, style }: FABProps) => {
  return (
    <IconButton
      icon="ChatBubbleLeftRightIcon"
      accessibilityLabel="AI Chatbot"
      variant="primary"
      iconVariant="solid"
      size="lg"
      onPress={onPress}
      style={style}
    />
  );
};
