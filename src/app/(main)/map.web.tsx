import React, { useState, useEffect } from "react";
import { StyleSheet, View, ScrollView, StatusBar } from "react-native";
import {
  Appbar,
  Chip,
  Text,
  Card,
  IconButton,
  Searchbar,
  Surface,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { useLocation } from "@/context/LocationContext";
import { formatDistance, getDistanceKm } from "@/helpers/geo";

const RESOURCE_TYPES = [
  { key: "all", label: "All", icon: "layers" },
  { key: "gas", label: "Gas", icon: "gas-station" },
  { key: "mechanic", label: "Mechanic", icon: "wrench" },
  { key: "wash", label: "Car Wash", icon: "car-wash" },
  { key: "parking", label: "Parking", icon: "parking" },
] as const;

type ResourceType = (typeof RESOURCE_TYPES)[number]["key"];

interface NearbyResource {
  id: string;
  name: string;
  type: Exclude<ResourceType, "all">;
  latitude: number;
  longitude: number;
  rating?: number;
  distance?: string;
}

const TYPE_LABELS: Record<string, string> = {
  gas: "Gas Station",
  mechanic: "Mechanic",
  wash: "Car Wash",
  parking: "Parking",
};

const SAMPLE_RESOURCES: NearbyResource[] = [];

export default function MapScreenWeb() {
  const theme = useTheme<MD3Theme>();
  const { location, error } = useLocation();
  const [selectedType, setSelectedType] = useState<ResourceType>("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // 300ms debounce on search input (doc 05B §6)
  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const filteredResources = SAMPLE_RESOURCES.filter((r) => {
    const matchesType = selectedType === "all" || r.type === selectedType;
    const matchesSearch =
      searchQuery === "" ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const resourceIcon: Record<string, string> = {
    gas: "gas-station",
    mechanic: "wrench",
    wash: "car-wash",
    parking: "parking",
  };

  if (error && !location) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        edges={["top"]}
      >
        <View style={styles.errorContainer}>
          <Surface
            style={[
              styles.errorIconCircle,
              { backgroundColor: theme.colors.errorContainer },
            ]}
            elevation={0}
          >
            <MaterialCommunityIcons
              name="map-marker-off"
              size={48}
              color={theme.colors.error}
            />
          </Surface>
          <Text
            variant="titleMedium"
            style={[styles.errorTitle, { color: theme.colors.onSurface }]}
          >
            Location Access Required
          </Text>
          <Text
            variant="bodyMedium"
            style={[
              styles.errorSubtitle,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            Please enable location permissions to see nearby resources.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        elevated={false}
      >
        <Appbar.Content title="Nearby" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      <Searchbar
        placeholder="Search nearby..."
        value={searchInput}
        onChangeText={setSearchInput}
        style={[
          styles.searchbar,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
        inputStyle={{ color: theme.colors.onSurface }}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {RESOURCE_TYPES.map((type) => (
          <Chip
            key={type.key}
            icon={type.icon}
            selected={selectedType === type.key}
            onPress={() => setSelectedType(type.key)}
            style={styles.filterChip}
            compact
          >
            {type.label}
          </Chip>
        ))}
      </ScrollView>

      {/* Web: map not available, show list view */}
      <ScrollView
        style={styles.listContainer}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Web notice */}
        <Surface
          style={[
            styles.webNotice,
            { backgroundColor: theme.colors.primaryContainer },
          ]}
          elevation={0}
        >
          <MaterialCommunityIcons
            name="information-outline"
            size={18}
            color={theme.colors.primary}
          />
          <Text
            variant="bodySmall"
            style={{ color: theme.colors.primary, flex: 1 }}
          >
            Map view is available on mobile devices. Showing list view on web.
          </Text>
        </Surface>

        {filteredResources.length === 0 ? (
          <View style={styles.emptyList}>
            <Surface
              style={[
                styles.emptyIconCircle,
                { backgroundColor: theme.colors.surfaceVariant },
              ]}
              elevation={0}
            >
              <MaterialCommunityIcons
                name="map-search"
                size={40}
                color={theme.colors.onSurfaceVariant}
              />
            </Surface>
            <Text
              variant="titleSmall"
              style={[styles.emptyTitle, { color: theme.colors.onSurface }]}
            >
              No resources found nearby
            </Text>
            <Text
              variant="bodySmall"
              style={[
                styles.emptySubtitle,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Try expanding your search or check back later
            </Text>
          </View>
        ) : (
          filteredResources.map((resource) => (
            <Card
              key={resource.id}
              style={[
                styles.resourceCard,
                { backgroundColor: theme.colors.surface },
              ]}
              mode="elevated"
            >
              <Card.Title
                title={resource.name}
                subtitle={location ? `~${formatDistance(getDistanceKm({ latitude: resource.latitude, longitude: resource.longitude }, location))}` : TYPE_LABELS[resource.type] ?? resource.type}
                left={(props) => (
                  <IconButton
                    {...props}
                    icon={resourceIcon[resource.type] ?? "map-marker"}
                    iconColor={theme.colors.primary}
                  />
                )}
                right={(props) => (
                  <IconButton
                    {...props}
                    icon="chevron-right"
                    iconColor={theme.colors.onSurfaceVariant}
                  />
                )}
              />
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: "700",
  },
  searchbar: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    elevation: 0,
  },
  chipRow: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  filterChip: {
    borderRadius: 20,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 10,
  },
  webNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  emptyList: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontWeight: "700",
  },
  emptySubtitle: {
    textAlign: "center",
    paddingHorizontal: 24,
    lineHeight: 20,
  },
  resourceCard: {
    borderRadius: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  errorIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  errorTitle: {
    fontWeight: "700",
  },
  errorSubtitle: {
    textAlign: "center",
    lineHeight: 22,
  },
});