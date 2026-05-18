import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme, type MD3Theme } from "react-native-paper";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface SkeletonCardProps {
  count?: number;
}

function SingleSkeleton() {
  const theme = useTheme<MD3Theme>();
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: theme.colors.surfaceVariant },
        animatedStyle,
      ]}
    >
      <View style={styles.row}>
        <View
          style={[styles.chip, { backgroundColor: theme.colors.outline }]}
        />
        <View
          style={[styles.time, { backgroundColor: theme.colors.outline }]}
        />
      </View>
      <View
        style={[styles.line, styles.lineLong, { backgroundColor: theme.colors.outline }]}
      />
      <View
        style={[styles.line, styles.lineShort, { backgroundColor: theme.colors.outline }]}
      />
      <View style={styles.row}>
        <View
          style={[styles.name, { backgroundColor: theme.colors.outline }]}
        />
        <View
          style={[styles.distance, { backgroundColor: theme.colors.outline }]}
        />
      </View>
    </Animated.View>
  );
}

const SkeletonCard: React.FC<SkeletonCardProps> = ({ count = 3 }) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, i) => (
        <SingleSkeleton key={i} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chip: {
    width: 80,
    height: 24,
    borderRadius: 12,
  },
  time: {
    width: 50,
    height: 14,
    borderRadius: 7,
  },
  line: {
    height: 14,
    borderRadius: 7,
  },
  lineLong: {
    width: "90%",
  },
  lineShort: {
    width: "60%",
  },
  name: {
    width: 100,
    height: 12,
    borderRadius: 6,
  },
  distance: {
    width: 70,
    height: 12,
    borderRadius: 6,
  },
});

export default SkeletonCard;