import React, { useState, useRef, useEffect } from "react";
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
import MapView, { Marker, Circle } from "react-native-maps";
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

// Placeholder data — will be replaced with Firestore/Google Places data
const SAMPLE_RESOURCES: NearbyResource[] = [];

export default function MapScreen() {
  const theme = useTheme<MD3Theme>();
  const { location, error } = useLocation();
  const [selectedType, setSelectedType] = useState<ResourceType>("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showList, setShowList] = useState(false);
  const [selectedResource, setSelectedResource] =
    useState<NearbyResource | null>(null);
  const mapRef = useRef<MapView>(null);

  // 300ms debounce on search input (doc 05B §6)
  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Animate map camera when a resource is selected (doc 05C §7)
  useEffect(() => {
    if (selectedResource && mapRef.current && !showList) {
      mapRef.current.animateToRegion(
        {
          latitude: selectedResource.latitude - 0.005,
          longitude: selectedResource.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500
      );
    }
  }, [selectedResource, showList]);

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
            style={[styles.errorSubtitle, { color: theme.colors.onSurfaceVariant }]}
          >
            Please enable location permissions in your device settings to see
            nearby resources.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const defaultRegion = {
    latitude: location?.latitude ?? -1.2921,
    longitude: location?.longitude ?? 36.8219,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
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

      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        elevated={false}
      >
        <Appbar.Content title="Nearby" titleStyle={styles.headerTitle} />
        <Appbar.Action
          icon={showList ? "map" : "format-list-bulleted"}
          onPress={() => setShowList(!showList)}
          iconColor={theme.colors.onSurface}
        />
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

      {showList ? (
        <ScrollView
          style={styles.listContainer}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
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
                style={[styles.emptySubtitle, { color: theme.colors.onSurfaceVariant }]}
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
                onPress={() => setSelectedResource(resource)}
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
      ) : (
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={defaultRegion}
            showsUserLocation
            showsMyLocationButton
            onPress={() => setSelectedResource(null)}
          >
            {location && (
              <Circle
                center={location}
                radius={10000}
                fillColor="rgba(32, 138, 239, 0.08)"
                strokeColor="rgba(32, 138, 239, 0.3)"
                strokeWidth={1}
              />
            )}
            {filteredResources.map((resource) => (
              <Marker
                key={resource.id}
                coordinate={{
                  latitude: resource.latitude,
                  longitude: resource.longitude,
                }}
                title={resource.name}
                description={resource.type}
                onPress={() => setSelectedResource(resource)}
              />
            ))}
          </MapView>

          {selectedResource && (
            <Card
              style={[
                styles.bottomCard,
                { backgroundColor: theme.colors.surface },
              ]}
              mode="elevated"
            >
              <Card.Title
                title={selectedResource.name}
                subtitle={`${TYPE_LABELS[selectedResource.type] ?? selectedResource.type}${location ? ` • ~${formatDistance(getDistanceKm({ latitude: selectedResource.latitude, longitude: selectedResource.longitude }, location))}` : ""}`}
                right={(props) => (
                  <IconButton
                    {...props}
                    icon="close"
                    onPress={() => setSelectedResource(null)}
                    accessibilityLabel="Close resource details"
                  />
                )}
              />
            </Card>
          )}
        </View>
      )}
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
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 10,
  },
  emptyList: {
    flex: 1,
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
  bottomCard: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 16,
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