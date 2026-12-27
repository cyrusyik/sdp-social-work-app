import { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, View, Share } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { AppText } from "@/components/ui/atoms/AppText";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { Spinner } from "@/components/ui/atoms/Spinner";
import { FormMetaBar } from "@/components/ui/molecules/FormMetaBar";
import { ScreenHeader } from "@/components/ui/molecules/ScreenHeader";
import { FormReviewSummary } from "@/features/forms/components/FormReviewSummary";
import {
  getRecord,
  updateRecord,
  type RecordDetail,
  deleteRecord,
} from "@/features/forms/utils/api";
import { formatRecordSummaryText } from "@/features/forms/utils/helpers";
import { getForm } from "@/features/forms/utils/forms";
import { formatLocalDate } from "@/lib/date";
import {
  NativeActionMenu,
  type NativeActionMenuItem,
} from "@/components/ui/molecules/NativeActionMenu";
import { theme } from "@/theme/theme";
import { useChatLauncher } from "@/features/chat/utils/chat-context";
import {RecordDetailSkeleton} from "@/features/forms/components/RecordDetailSkeleton";

export default function RecordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<RecordDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { openChatWithClient } = useChatLauncher();

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      let cancelled = false;
      setLoading(true);
      setError(false);

      getRecord(id)
        .then((data) => {
          if (!cancelled) setRecord(data);
        })
        .catch(() => {
          if (!cancelled) setError(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });

      return () => {
        cancelled = true;
      };
    }, [id]),
  );

  if (loading && !record) {
    return (
      <Screen scroll={false}>
        <RecordDetailSkeleton />
      </Screen>
    );
  }

  const form = getForm(record?.formId);

  if (error || !record || !form) {
    return (
      <Screen scroll={false}>
        <ScreenHeader onBack={() => router.back()}>
          <AppText preset="h1">找不到紀錄</AppText>
        </ScreenHeader>
        <Button
          label="返回"
          variant="secondary"
          onPress={() => router.back()}
        />
      </Screen>
    );
  }

  const handleToggleStatus = async () => {
    if (!record || updatingStatus) return;
    const nextStatus = record.status === "ongoing" ? "closed" : "ongoing";
    setUpdatingStatus(true);
    try {
      const updated = await updateRecord(record.id, { status: nextStatus });
      setRecord((prev) =>
        prev
          ? { ...prev, status: updated.status, updatedAt: updated.updatedAt }
          : prev,
      );
    } catch {
      Alert.alert("更新失敗", "請稍後再試");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!record || deleting) return;
    setDeleting(true);
    try {
      await deleteRecord(record.id);
      router.back();
    } catch {
      Alert.alert("刪除失敗", "只有建立者可以刪除此紀錄，或請稍後再試");
      setDeleting(false);
    }
  };

  const handleShare = async () => {
    const message = formatRecordSummaryText(
      form,
      {
        formTitle: record.formTitle,
        clientName: record.clientName,
        status: record.status,
        createdDate: formatLocalDate(record.createdAt),
        updatedDate: formatLocalDate(record.updatedAt),
      },
      record.answers,
    );
    await Share.share({ title: record.formTitle, message });
  };

  const confirmDelete = () => {
    if (!record || updatingStatus || deleting) return;
    Alert.alert(
      "確定刪除此紀錄？",
      `刪除後將無法復原「${record.formTitle}」的紀錄。`,
      [
        { text: "取消", style: "cancel" },
        { text: "刪除", style: "destructive", onPress: handleDelete },
      ],
    );
  };

  const isOngoing = record.status === "ongoing";
  const metaItems = [
    { label: "案主", value: record.clientName },
    { label: "狀態", value: isOngoing ? "跟進中" : "已結案" },
    { label: "建立日期", value: formatLocalDate(record.createdAt) },
    { label: "最後修改日期", value: formatLocalDate(record.updatedAt) },
  ];

  const menuItems: NativeActionMenuItem[] = [
    {
      id: "edit",
      label: "編輯",
      systemImage: "pencil",
      onPress: () =>
        router.push({
          pathname: "/records/[id]/edit",
          params: { id: record.id },
        }),
    },
    {
      id: "toggle-status",
      label: isOngoing ? "設為已結案" : "重新開啟",
      systemImage: isOngoing ? "checkmark.circle" : "arrow.clockwise",
      onPress: handleToggleStatus,
    },
    {
      id: "share",
      label: "分享 / 複製摘要",
      systemImage: "square.and.arrow.up",
      onPress: handleShare,
    },
    {
      id: "ask-ai",
      label: "向 AI 查詢此案主",
      systemImage: "sparkles",
      onPress: () =>
        openChatWithClient({
          id: record.clientId,
          displayName: record.clientName,
        }),
    },
    {
      id: "delete",
      label: "刪除",
      systemImage: "trash",
      destructive: true,
      onPress: confirmDelete,
    },
  ];

  return (
    <Screen scroll={false}>
      <ScreenHeader
        onBack={() => router.back()}
        style={styles.header}
      >
        <View style={styles.titleBar}>
          <AppText preset="h2" style={styles.title}>
            {record.formTitle}
          </AppText>
          <View style={styles.menuButton}>
            <NativeActionMenu
              items={menuItems}
              disabled={updatingStatus || deleting}
            />
          </View>
        </View>
        <FormMetaBar items={metaItems} />
      </ScreenHeader>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <FormReviewSummary form={form} answers={record.answers} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  actionRow: {
    flexDirection: "column",
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
  },
  scroll: { flex: 1 },
  scrollContent: { gap: theme.spacing.lg, paddingBottom: theme.spacing.xl },
  header: { paddingHorizontal: 0 },
  titleBar: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
  },
  title: {
    flex: 1,
    flexShrink: 1,
    paddingBottom: theme.spacing.md,
  },
  menuButton: {
    flexShrink: 0,
  },
});
