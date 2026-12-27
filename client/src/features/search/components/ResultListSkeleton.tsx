import { StyleSheet, View } from "react-native";
import { Skeleton } from "@/components/ui/atoms/Skeleton";
import { theme } from "@/theme/theme";

type ResultListSkeletonProps = {
  count?: number;
};

export const ResultListSkeleton = ({ count = 5 }: ResultListSkeletonProps) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index}>
          {index > 0 ? <View style={styles.separator} /> : null}
          <View style={styles.row}>
            <View style={styles.topRow}>
              <Skeleton width="52%" height={18} />
              <Skeleton width={56} height={24} borderRadius={theme.radius.sm} />
            </View>
            <View style={styles.bottomRow}>
              <Skeleton width="42%" height={12} />
              <Skeleton width="34%" height={12} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  row: {
    height: 72,
    justifyContent: "center",
    gap: theme.spacing.sm,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.stroke,
  },
});

export default ResultListSkeleton;
