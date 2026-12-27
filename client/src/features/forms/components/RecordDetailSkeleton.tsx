import { StyleSheet, View } from "react-native";
import { Skeleton } from "@/components/ui/atoms/Skeleton";
import { theme } from "@/theme/theme";

export const RecordDetailSkeleton = () => {
  return (
    <View style={styles.container}>
      {/* Matches ScreenHeader back button + 3-dot menu */}
      <View style={styles.topBar}>
        <Skeleton width={48} height={48} borderRadius={theme.radius.pill} />
        <Skeleton width={48} height={48} borderRadius={theme.radius.pill} />
      </View>

      {/* Matches Form title + 2x2 FormMetaBar */}
      <Skeleton width="68%" height={28} />
      <View style={styles.metaGrid}>
        <View style={styles.metaRow}>
          <Skeleton width="46%" height={16} />
          <Skeleton width="40%" height={16} />
        </View>
        <View style={styles.metaRow}>
          <Skeleton width="44%" height={16} />
          <Skeleton width="44%" height={16} />
        </View>
      </View>

      {/* Matches FormReviewSummary sections */}
      {[1, 2, 3].map((section) => (
        <View key={section} style={styles.section}>
          <Skeleton width="38%" height={20} />
          <View style={styles.card}>
            <Skeleton width="55%" height={14} />
            <Skeleton width="92%" height={16} />
            <Skeleton width="78%" height={16} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: theme.spacing.md,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaGrid: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  section: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  card: {
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.stroke,
    backgroundColor: theme.colors.white,
  },
});

export default RecordDetailSkeleton;