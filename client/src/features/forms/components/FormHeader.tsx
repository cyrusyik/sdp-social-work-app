// features/forms/components/FormHeader.tsx
import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/atoms/AppText";
import { IconButton } from "@/components/ui/atoms/IconButton";
import { FormMetaBar, type FormMetaBarItem } from "@/components/ui/molecules/FormMetaBar";
import { ScreenHeader } from "@/components/ui/molecules/ScreenHeader";
import { theme } from "@/theme/theme";

type FormHeaderProps = {
  title?: string;               // "填寫表格" by default; the review page passes "確認資料"
  formTitle: string;            // shown after 已選擇
  clientName?: string;          // hidden when empty
  onBack: () => void;
  onMicPress?: () => void;      // the mic only renders when this is provided
};

export const FormHeader = ({
  title = "填寫表格",
  formTitle,
  clientName,
  onBack,
  onMicPress,
}: FormHeaderProps) => {
  const items: FormMetaBarItem[] = [
    { label: "已選擇", value: `「${formTitle}」` },
    { label: "案主", value: clientName ?? "" },     // FormMetaBar filters out empty values
  ];

  return (
    <ScreenHeader onBack={onBack} style={styles.header}>
      <View style={styles.titleRow}>
        <AppText preset="h1" style={styles.title}>{title}</AppText>
        {onMicPress ? (
          <IconButton
            icon="MicrophoneIcon"
            variant="primary"
            size="lg"
            iconVariant="solid"
            accessibilityLabel="語音輸入"
            onPress={onMicPress}
          />
        ) : null}
      </View>

      <FormMetaBar items={items} />
    </ScreenHeader>
  );
};

const styles = StyleSheet.create({
  // Screen already pads the sides, so don't pad twice
  header: { paddingHorizontal: 0 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  title: { flex: 1 },           // a long title wraps instead of pushing the mic off-screen
});

export default FormHeader;