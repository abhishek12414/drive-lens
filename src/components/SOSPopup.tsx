import React from "react";
import { StyleSheet, View, Linking, Platform } from "react-native";
import {
  Button,
  Dialog,
  Portal,
  Text,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { type SOSData } from "@/interface/alert";
import { formatDistance, getDistanceKm } from "@/helpers/geo";
import { type GeoLocation } from "@/interface/alert";

interface SOSPopupProps {
  sos: SOSData | null;
  userLocation: GeoLocation | null;
  visible: boolean;
  onDismiss: () => void;
}

export default function SOSPopup({
  sos,
  userLocation,
  visible,
  onDismiss,
}: SOSPopupProps) {
  const theme = useTheme<MD3Theme>();

  if (!sos) return null;

  const distance =
    userLocation && sos.location
      ? getDistanceKm(userLocation, sos.location)
      : null;

  const openRoute = () => {
    const { latitude, longitude } = sos.location;
    // Use OSM-based routing: try OsmAnd on mobile, fall back to OSRM web route
    const osmAndUrl = Platform.select({
      android: `osmand.navigation:q=${latitude},${longitude}`,
      ios: `osmandmaps://navigate?lat=${latitude}&lon=${longitude}`,
      default: null,
    });
    const webUrl = userLocation
      ? `https://www.openstreetmap.org/directions?engine=osrm_car&route=${userLocation.latitude},${userLocation.longitude};${latitude},${longitude}`
      : `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`;

    if (osmAndUrl) {
      Linking.canOpenURL(osmAndUrl).then((supported) => {
        Linking.openURL(supported ? osmAndUrl : webUrl);
      });
    } else {
      Linking.openURL(webUrl);
    }
    onDismiss();
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <View style={styles.iconContainer}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: "#EF444420" },
            ]}
          >
            <MaterialCommunityIcons
              name="alert-circle"
              size={48}
              color="#EF4444"
            />
          </View>
        </View>
        <Dialog.Title style={styles.title}>SOS Alert!</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium" style={styles.message}>
            {sos.userDisplayName || "A driver"} needs emergency help
            {sos.vehiclePlate ? ` (${sos.vehiclePlate})` : ""}!
          </Text>
          {sos.message ? (
            <Text
              variant="bodySmall"
              style={[styles.sosMessage, { color: theme.colors.onSurfaceVariant }]}
            >
              "{sos.message}"
            </Text>
          ) : null}
          {distance !== null && (
            <Text
              variant="labelMedium"
              style={[styles.distance, { color: theme.colors.primary }]}
            >
              {formatDistance(distance)}
            </Text>
          )}
        </Dialog.Content>
        <Dialog.Actions style={styles.actions}>
          <Button onPress={onDismiss}>Dismiss</Button>
          <Button
            mode="contained"
            icon="navigation"
            buttonColor="#EF4444"
            textColor="#fff"
            onPress={openRoute}
          >
            Open Route
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: "center",
    paddingTop: 20,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
    fontWeight: "800",
    color: "#EF4444",
  },
  message: {
    textAlign: "center",
    marginBottom: 8,
  },
  sosMessage: {
    textAlign: "center",
    fontStyle: "italic",
    marginBottom: 8,
  },
  distance: {
    textAlign: "center",
    fontWeight: "700",
  },
  actions: {
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});