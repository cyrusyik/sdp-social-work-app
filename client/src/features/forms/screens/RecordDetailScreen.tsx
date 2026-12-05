import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { AppText } from '@/components/ui/atoms/AppText';
import { Button } from '@/components/ui/atoms/Button';
import { Screen } from '@/components/ui/atoms/Screen';
import { Spinner } from "@/components/ui/atoms/Spinner";
import { FormMetaBar } from '@/components/ui/molecules/FormMetaBar';
import { ScreenHeader } from '@/components/ui/molecules/ScreenHeader';
import { FormReviewSummary } from "@/features/forms/components/FormReviewSummary";
import { getRecord, updateRecord, type RecordDetail } from '@/features/forms/utils/api';
import { getForm } from '@/features/forms/utils/forms';
import { formatLocalDate } from '@/lib/date';
import { theme } from '@/theme/theme';

export default function RecordDetailScreen() {

  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<RecordDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      let cancelled = false;
      setLoading(true);
      setError(false);

      getRecord(id).then((data) => {
        if (!cancelled) setRecord(data);
      }).catch(() => {
        if (!cancelled) setError(true);
      }).finally(() => {
        if (!cancelled) setLoading(false);
      });

      return () => {
        cancelled = true;
      };
    }, [id])
  );

  if (loading && !record) {
    return (
      <Screen scroll={false} contentStyle={styles.center}>
        <Spinner size='lg' />
      </Screen>
    );
  }

  const form = getForm(record?.formId);

  if (error || !record || !form) {
    return (
      <Screen scroll={false}>
        <ScreenHeader onBack={() => router.back()} >
          <AppText preset="h1">找不到紀錄</AppText>
        </ScreenHeader>
        <Button label="返回" variant="secondary" onPress={() => router.back()} />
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
        prev ? { ...prev, status: updated.status, updatedAt: updated.updatedAt } : prev
      );
    } catch {
      Alert.alert("更新失敗", "請稍後再試");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const isOngoing = record.status === "ongoing";
  const metaItems = [
    { label: "案主", value: record.clientName }, 
    { label: "狀態", value: isOngoing ? "跟進中" : "已結案" },
    { label: "建立日期", value: formatLocalDate(record.createdAt) },
    { label: "最後修改日期", value: formatLocalDate(record.updatedAt) },
  ];

  return (
    <Screen scroll={false} nested>
      <ScreenHeader onBack={() => router.back()}>
        <AppText preset="h2">{record.formTitle}</AppText>
        <FormMetaBar items={metaItems} />
        <View style={styles.actionRow}>
          <Button
            label="編輯"
            icon="PencilSquareIcon"
            iconVariant="micro"
            onPress={() =>
              router.push({ pathname: "/records/[id]/edit", params: { id: record.id } })
            }
          />
          <Button
            label={isOngoing ? "設為已結案" : "重新開啟"}
            variant="secondary"
            icon={isOngoing ? "CheckCircleIcon" : "ArrowPathIcon"}
            iconVariant="micro"
            loading={updatingStatus}
            onPress={handleToggleStatus}
          />
        </View>
      </ScreenHeader>

      <ScrollView contentContainerStyle={styles.scrollContent} style={styles.scroll} showsVerticalScrollIndicator={false}>
        <FormReviewSummary form={form} answers={record.answers} />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  center: {
    justifyContent: 'center', alignItems: 'center'
  },
  actionRow: {
    flexDirection: 'column',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
  },
  scroll: {flex: 1},
  scrollContent: { gap: theme.spacing.lg, paddingBottom: theme.spacing.xl },
});
