import React, { useEffect, useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  RefreshControl,
} from "react-native";
import {
  Appbar,
  Card,
  Chip,
  Text,
  IconButton,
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

    return (
      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
        <Card.Content style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Chip
              icon={config?.icon ?? "information"}
              style={[
                styles.chip,
                { backgroundColor: (config?.color ?? "#6B7280") + "20" },
              ]}
              textStyle={[styles.chipText, { color: config?.color ?? "#6B7280" }]}
              compact
            >
              {config?.label ?? "Alert"}
            </Chip>
            <Text
              variant="bodySmall"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              {getTimeAgo(item.createdAt)}
            </Text>
          </View>

          <Text variant="bodyLarge" style={{ color: theme.colors.onSurface }}>
            {item.message}
          </Text>

          <View style={styles.cardFooter}>
            <Text
              variant="bodySmall"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              {item.userDisplayName || "Anonymous Driver"}
            </Text>
            {item.location && userLocation && (
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                ~{formatDistance(
                  getDistanceKm(item.location, userLocation)
                )}
              </Text>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderEmpty = () => {
    if (loading) return <SkeletonCard count={4} />;
    return (
      <View style={styles.emptyContainer}>
        <IconButton
          icon="broadcast-off"
          size={64}
          iconColor={theme.colors.onSurfaceVariant}
        />
        <Text
          variant="titleMedium"
          style={{ color: theme.colors.onSurfaceVariant }}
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
      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        elevated={false}
      >
        <Appbar.Content
          title={appName}
          titleStyle={[styles.appTitle, { color: theme.colors.primary }]}
        />
        <Appbar.Action
          icon="bell-outline"
          onPress={() => {}}
          iconColor={theme.colors.onSurface}
        />
      </Appbar.Header>

      <FlatList
        data={alerts}
        renderItem={renderAlertCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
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
  appTitle: {
    fontWeight: "700",
    fontSize: 22,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexGrow: 1,
  },
  card: {
    marginBottom: 12,
    borderRadius: 16,
  },
  cardContent: {
    gap: 10,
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
    fontWeight: "600",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 4,
  },
  emptySubtext: {
    textAlign: "center",
    marginTop: 4,
  },
});