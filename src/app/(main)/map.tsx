import React, { useState, useRef } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import {
  Appbar,
  Chip,
  Text,
  Card,
  IconButton,
  Searchbar,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker, Circle, PROVIDER_DEFAULT } from "react-native-maps";

import { useLocation } from "@/context/LocationContext";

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

// Placeholder data — will be replaced with Firestore/Google Places data
const SAMPLE_RESOURCES: NearbyResource[] = [];

export default function MapScreen() {
  const theme = useTheme<MD3Theme>();
  const { location, loading, error } = useLocation();
  const [selectedType, setSelectedType] = useState<ResourceType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showList, setShowList] = useState(false);
  const [selectedResource, setSelectedResource] =
    useState<NearbyResource | null>(null);
  const mapRef = useRef<MapView>(null);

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
        <View style={styles.centerContent}>
          <IconButton
            icon="map-marker-off"
            size={64}
            iconColor={theme.colors.error}
          />
          <Text variant="titleMedium" style={{ color: theme.colors.onSurface }}>
            Location Access Required
          </Text>
          <Text
            variant="bodyMedium"
            style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}
          >
            Please enable location permissions to see nearby resources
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
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={[styles.searchbar, { backgroundColor: theme.colors.surfaceVariant }]}
        inputStyle={{ color: theme.colors.onSurface }}
      />

      <View style={styles.chipRow}>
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
      </View>

      {showList ? (
        <View style={styles.listContainer}>
          {filteredResources.length === 0 ? (
            <View style={styles.centerContent}>
              <IconButton
                icon="map-search"
                size={48}
                iconColor={theme.colors.onSurfaceVariant}
              />
              <Text
                variant="bodyLarge"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                No resources found nearby
              </Text>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Try expanding your search or check back later
              </Text>
            </View>
          ) : (
            filteredResources.map((resource) => (
              <Card
                key={resource.id}
                style={[styles.resourceCard, { backgroundColor: theme.colors.surface }]}
                mode="elevated"
                onPress={() => setSelectedResource(resource)}
              >
                <Card.Title
                  title={resource.name}
                  subtitle={resource.distance}
                  left={(props) => (
                    <IconButton
                      {...props}
                      icon={resourceIcon[resource.type] ?? "map-marker"}
                      iconColor={theme.colors.primary}
                    />
                  )}
                />
              </Card>
            ))
          )}
        </View>
      ) : (
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            initialRegion={defaultRegion}
            showsUserLocation
            showsMyLocationButton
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
                subtitle={`${selectedResource.type} ${selectedResource.distance ? `• ${selectedResource.distance}` : ""}`}
                right={(props) => (
                  <IconButton
                    {...props}
                    icon="close"
                    onPress={() => setSelectedResource(null)}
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
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 8,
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
    paddingHorizontal: 16,
    gap: 8,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  subtitle: {
    textAlign: "center",
    paddingHorizontal: 16,
  },
  resourceCard: {
    borderRadius: 12,
  },
  bottomCard: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 16,
  },
});