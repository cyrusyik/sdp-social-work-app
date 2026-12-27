import {
  StyleSheet,
  TextInput,
  View,
  ViewStyle,
  type TextInputProps,
} from "react-native";
import { theme } from "@/theme/theme";
import { Icon, type IconName } from "@/components/ui/atoms/Icon";
import { useState } from "react";
import { AppText } from "./AppText";

type InputProps = TextInputProps & {
  placeholder: string;
  value?: string;
  onChangeText?: (text: string) => void;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
  error?: boolean;
  label?: string;
  disabled?: boolean;
  icon?: IconName;
  iconPosition?: string;
  iconColor?: string;
  iconSize?: number;
  iconVariant?: "outline" | "solid" | "mini" | "micro";
  pressableIcon?: boolean;
  multiline?: boolean;
};

export const Input = ({
  placeholder,
  value,
  onChangeText,
  label,
  containerStyle,
  isPassword,
  error,
  icon,
  iconPosition,
  iconColor,
  iconVariant,
  iconSize=24,
  pressableIcon,
  disabled,
  multiline,
  ...props
}: InputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  const isFilled = value;

  return (
    <View style={{gap: theme.spacing.sm}}>
      {label ? (<AppText preset="body2">{label}</AppText>) : (null)}
      <View
        style={[
          styles.container,
          (isFilled || isFocused) && styles.active,
          isFocused && styles.focused,
          error && styles.errorStyle,
        ]}
      >
        {icon && iconPosition === "left" ? (
          <Icon name={icon} color={iconColor} variant={iconVariant} size={iconSize} />
        ) : null}
        <TextInput
          {...props}
          style={[styles.textInput]}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={isPassword ? true : false}
          editable={disabled}
          placeholderTextColor={disabled ? theme.colors.placeholderInactive : theme.colors.placeholderActive}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
        />
        {icon && iconPosition === "right" ? (
          <Icon name={icon} color={iconColor} variant={iconVariant} size={iconSize} />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  active: { backgroundColor: theme.colors.white },
  focused: { borderColor: theme.colors.strokeActive },
  error: { borderColor: theme.colors.alert },
  disabled: { opacity: 0.5 },
  container: {
    minHeight: 48,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    borderColor: theme.colors.stroke,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.inputFieldInactive,
  },
  textInput: {
    flex: 1,
    minWidth: 0,
    fontSize: theme.typography.body1,
    padding: 0,
    includeFontPadding: false,
  },
  errorStyle: {
    borderColor: theme.colors.alert,
    borderWidth: 1,
  },
});

export default Input;