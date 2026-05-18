import React, { useEffect, useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  RefreshControl,
  StatusBar,
} from "react-native";
import {
  Appbar,
  Card,
  Chip,
  Text,
  IconButton,
  Surface,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { db } from "@/lib/firebaseSetup";
import { appName } from "@/constants";
import { ALERT_TYPE_CONFIG, type AlertType } from "@/constants/alertTypes";
import { type AlertData } from "@/interface/alert";
import { formatDistance, getDistanceKm } from "@/helpers/geo";
import { useLocation } from "@/context/LocationContext";
import SkeletonCard from "@/components/SkeletonCard";

export default function HomeScreen() {
  const theme = useTheme<MD3Theme>();
  const { location: userLocation } = useLocation();
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "alerts"),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: AlertData[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() ?? new Date(),
        })) as AlertData[];
        setAlerts(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const renderAlertCard = ({ item }: { item: AlertData }) => {
    const config = ALERT_TYPE_CONFIG[item.type as AlertType];
    const alertColor = config?.color ?? "#6B7280";

    return (
      <Card
        style={[styles.card, { backgroundColor: theme.colors.surface }]}
        mode="elevated"
      >
        <Card.Content style={styles.cardContent}>
          {/* Header row: type chip + time */}
          <View style={styles.cardHeader}>
            <Chip
              icon={config?.icon ?? "information"}
              style={[styles.chip, { backgroundColor: alertColor + "18" }]}
              textStyle={[styles.chipText, { color: alertColor }]}
              compact
            >
              {config?.label ?? "Alert"}
            </Chip>
            <View style={styles.timeRow}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={13}
                color={theme.colors.onSurfaceVariant}
              />
              <Text
                variant="labelSmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                {getTimeAgo(item.createdAt)}
              </Text>
            </View>
          </View>

          {/* Message */}
          <Text
            variant="bodyLarge"
            style={[styles.messageText, { color: theme.colors.onSurface }]}
          >
            {item.message}
          </Text>

          {/* Footer row: sender + distance */}
          <View style={styles.cardFooter}>
            <View style={styles.senderRow}>
              <MaterialCommunityIcons
                name="account-circle-outline"
                size={16}
                color={theme.colors.onSurfaceVariant}
              />
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                {item.userDisplayName || "Anonymous Driver"}
              </Text>
            </View>
            {item.location && userLocation && (
              <View style={styles.distanceRow}>
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={14}
                  color={theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  ~{formatDistance(getDistanceKm(item.location, userLocation))}
                </Text>
              </View>
            )}
          </View>
        </Card.Content>

        {/* Left color accent bar */}
        <View
          style={[styles.accentBar, { backgroundColor: alertColor }]}
        />
      </Card>
    );
  };

  const renderEmpty = () => {
    if (loading) return <SkeletonCard count={4} />;
    return (
      <View style={styles.emptyContainer}>
        <Surface
          style={[
            styles.emptyIconCircle,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
          elevation={0}
        >
          <MaterialCommunityIcons
            name="broadcast-off"
            size={48}
            color={theme.colors.onSurfaceVariant}
          />
        </Surface>
        <Text
          variant="titleMedium"
          style={[styles.emptyTitle, { color: theme.colors.onSurface }]}
        >
          No alerts nearby
        </Text>
        <Text
          variant="bodyMedium"
          style={[styles.emptySubtext, { color: theme.colors.onSurfaceVariant }]}
        >
          When drivers broadcast alerts in your area, they'll show up here
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      {/* AppBar */}
      <View
        style={[
          styles.headerContainer,
          { borderBottomColor: theme.colors.outline + "40" },
        ]}
      >
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons
            name="steering"
            size={28}
            color={theme.colors.primary}
          />
          <Text
            variant="titleLarge"
            style={[styles.appTitle, { color: theme.colors.primary }]}
          >
            {appName}
          </Text>
        </View>
        <IconButton
          icon="bell-outline"
          size={24}
          onPress={() => {}}
          iconColor={theme.colors.onSurface}
        />
      </View>

      {/* Alert count chip */}
      {!loading && alerts.length > 0 && (
        <View style={styles.countRow}>
          <Text
            variant="labelMedium"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            {alerts.length} active alert{alerts.length !== 1 ? "s" : ""} nearby
          </Text>
        </View>
      )}

      <FlatList
        data={alerts}
        renderItem={renderAlertCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  appTitle: {
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  countRow: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
    flexGrow: 1,
  },
  card: {
    marginBottom: 14,
    borderRadius: 16,
    overflow: "hidden",
  },
  cardContent: {
    gap: 10,
    paddingLeft: 20,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chip: {
    height: 28,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  messageText: {
    lineHeight: 22,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  senderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  distanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 12,
    bottom: 12,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontWeight: "700",
  },
  emptySubtext: {
    textAlign: "center",
    lineHeight: 21,
  },
});