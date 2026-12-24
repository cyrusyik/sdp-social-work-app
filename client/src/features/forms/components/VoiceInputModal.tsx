import { useState } from "react";
import { View, StyleSheet, Alert, Modal, Pressable } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { theme } from "@/theme/theme";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import type { FieldValues } from "react-hook-form";
import SegmentedControl, {
  SegmentOption,
} from "@/components/ui/molecules/SegmentedControl";
import type { Form } from "@/features/forms/utils/types";
import { AppText } from "@/components/ui/atoms/AppText";
import IconButton from "@/components/ui/atoms/IconButton";
import Spinner from "@/components/ui/atoms/Spinner";
import { autofillFormFromAudio } from "../utils/api";
import { Button } from "@/components/ui/atoms/Button";

type Mode = "record" | "import";

const MODE_OPTIONS: SegmentOption<Mode>[] = [
  { label: "即時錄音", value: "record" },
  { label: "匯入音檔", value: "import" },
];

type VoiceInputModalProps = {
  visible: boolean;
  form: Form;
  onClose: () => void;
  onSuccess: (result: { transcript: string; answers: FieldValues }) => void;
};

const formatDuration = (ms: number) => {
  const totalSec = Math.floor(ms / 1000);
  const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const sec = String(totalSec % 60).padStart(2, "0");
  return `${min}:${sec}`;
};

export const VoiceInputModal = ({
  visible,
  form,
  onClose,
  onSuccess,
}: VoiceInputModalProps) => {
  const [processing, isProcessing] = useState(false);
  const [mode, setMode] = useState<Mode>("record");
  const [pickedFile, setPickedFile] = useState<{
    uri: string;
    name: string;
    mimeType?: string;
  } | null>(null);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const handleClose = async () => {
    if (processing) return;
    if (recorderState.isRecording) {
      try {
        await recorder.stop();
      } catch {}
    }
    setPickedFile(null);
    onClose();
  };

  const startRecording = async () => {
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) {
      Alert.alert("需要麥克風權限", "請在系統設定中允許此應用程式使用麥克風");
      return;
    }

    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const stopAndProcess = async () => {
    await recorder.stop();
    if (!recorder.uri) {
      Alert.alert("錄音失敗", "找不到錄音檔案，請重新錄音");
      return;
    }
    await processFile({
      uri: recorder.uri,
      name: `recording-${Date.now()}.m4a`,
      mimeType: "audio/mp4",
    });
  };

  const processFile = async (file: {
    uri: string;
    name?: string;
    mimeType?: string;
  }) => {
    isProcessing(true);
    try {
      const result = await autofillFormFromAudio(file, form);
      setPickedFile(null);
      onSuccess(result);
    } catch (err) {
      console.error("Voice upload error:", err);
      Alert.alert("語音辨識失敗", "請確認網路或後端連線後再試");
    } finally {
      isProcessing(false);
    }
  };

  const pickAudioFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "audio/*",
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    setPickedFile({
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.header}>
            <AppText preset="h3">語音自動填表</AppText>
            <IconButton
              icon="XMarkIcon"
              size="md"
              accessibilityLabel="關閉"
              iconColor={theme.colors.primaryText}
              disabled={processing}
              onPress={handleClose}
            />
          </View>
          {processing ? (
            <View style={styles.loadingBox}>
              <Spinner size="lg" />
              <AppText preset="body1">正在轉錄語音並分析表格...</AppText>
            </View>
          ) : (
            <>
              <SegmentedControl
                options={MODE_OPTIONS}
                value={mode}
                onChange={(next) => {
                  if (!recorderState.isRecording) setMode(next);
                }}
              />
              {mode === "record" ? (
                <View style={styles.body}>
                  <IconButton
                    icon={recorderState.isRecording ? "StopIcon" : "MicrophoneIcon"}
                    accessibilityLabel="開始錄音"
                    variant="primary"
                    iconVariant="mini"
                    size="lg"
                    onPress={recorderState.isRecording ? stopAndProcess : startRecording}
                  />
                  <AppText preset="body2" style={styles.hint}>
                    {recorderState.isRecording
                      ? "錄音中，完成後請按停止"
                      : "按下開始錄音並口述個案內容"}
                  </AppText>
                  <AppText preset="h2">
                    {formatDuration(recorderState.durationMillis)}
                  </AppText>
                </View>
              ) : (
                <View style={styles.body}>
                  <Button
                    label={pickedFile ? "重新選擇音檔" : "選擇音檔"}
                    icon="FolderOpenIcon"
                    iconVariant="mini"
                    onPress={pickAudioFile}
                  />
                  {pickedFile ? (
                    <>
                      <AppText
                        preset="body1"
                        numberOfLines={1}
                        style={styles.fileName}
                      >
                        已選擇：{pickedFile.name}
                      </AppText>
                      <Button
                        label="開始辨識並填表"
                        icon="SparklesIcon"
                        iconVariant="solid"
                        variant="secondary"
                        onPress={()=>processFile(pickedFile)}
                      />
                    </>
                  ) : (
                    <AppText preset="body2" style={styles.hint}>
                      支援 .m4a、.mp3、.wav 等錄音檔
                    </AppText>
                  )}
                </View>
              )}
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  card: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  loadingBox: {
    gap: theme.spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    justifyContent: "center",
    gap: theme.spacing.md,
    alignItems: "center",
    paddingVertical: theme.spacing.md,
  },
  hint: {
    color: theme.colors.secondaryText,
    textAlign: "center",
  },
  fileName: {
    color: theme.colors.primaryText,
  },
});

export default VoiceInputModal;
