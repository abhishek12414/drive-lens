import React from "react";
import { View, StyleSheet } from "react-native";
import { Text, useTheme, type MD3Theme } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

interface AuthHeaderProps {
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

const AuthHeader: React.FC<AuthHeaderProps> = ({
  title = "Drive Lens",
  subtitle = "Connect your Commute",
  compact = false,
}) => {
  const theme = useTheme<MD3Theme>();
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[theme.colors.primary, "#1565C0"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        compact ? styles.compact : styles.full,
        { paddingTop: insets.top + 16 },
      ]}
    >
      <View style={styles.logoRow}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons
            name="steering"
            size={compact ? 28 : 36}
            color="#FFFFFF"
          />
        </View>
      </View>
      <Text
        variant={compact ? "headlineSmall" : "headlineMedium"}
        style={styles.title}
      >
        {title}
      </Text>
      <Text variant="bodyMedium" style={styles.subtitle}>
        {subtitle}
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  full: {
    paddingTop: 48,
    minHeight: 220,
  },
  compact: {
    paddingTop: 24,
    minHeight: 170,
  },
  logoRow: {
    marginBottom: 12,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  title: {
    color: "#FFFFFF",
    fontWeight: "800",
    letterSpacing: 1,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
    fontWeight: "500",
  },
});

export default AuthHeader;