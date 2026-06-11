import React from "react";
import { StyleSheet, View } from "react-native";
import {
  Button,
  Dialog,
  Portal,
  Surface,
  Text,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { router } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

interface FullScreenProps {
  mode?: "screen";
  message: string;
  visible?: never;
  onDismiss?: never;
}

interface DialogProps {
  mode: "dialog";
  message: string;
  visible: boolean;
  onDismiss: () => void;
}

type VehiclePlateGateProps = FullScreenProps | DialogProps;

export default function VehiclePlateGate(props: VehiclePlateGateProps) {
  const theme = useTheme<MD3Theme>();

  const goToProfile = () => {
    if (props.mode === "dialog") {
      props.onDismiss();
    }
    router.push("/(main)/edit-profile");
  };

  if (props.mode === "dialog") {
    return (
      <Portal>
        <Dialog visible={props.visible} onDismiss={props.onDismiss}>
          <Dialog.Title>Vehicle Registration Required</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{props.message}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={props.onDismiss}>Cancel</Button>
            <Button mode="contained" icon="account-edit" onPress={goToProfile}>
              Go to Profile
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    );
  }

  return (
    <View style={styles.container}>
      <Surface
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.errorContainer },
        ]}
        elevation={0}
      >
        <MaterialCommunityIcons
          name="car-off"
          size={48}
          color={theme.colors.error}
        />
      </Surface>
      <Text
        variant="titleMedium"
        style={[styles.title, { color: theme.colors.onSurface }]}
      >
        Vehicle Registration Required
      </Text>
      <Text
        variant="bodyMedium"
        style={{
          color: theme.colors.onSurfaceVariant,
          textAlign: "center",
          lineHeight: 21,
        }}
      >
        {props.message}
      </Text>
      <Button
        mode="contained"
        icon="account-edit"
        onPress={goToProfile}
        style={{ borderRadius: 14, marginTop: 8 }}
      >
        Go to Profile
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: {
    fontWeight: "700",
  },
});