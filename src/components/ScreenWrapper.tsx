import React from "react";
import { StyleSheet, ScrollView, View, type ViewStyle } from "react-native";
import { useTheme, type MD3Theme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

interface ScreenWrapperProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  padded?: boolean;
}

const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  scrollable = true,
  style,
  contentContainerStyle,
  padded = true,
}) => {
  const theme = useTheme<MD3Theme>();

  const containerStyle = [
    styles.container,
    { backgroundColor: theme.colors.background },
    style,
  ];

  const content = padded ? (
    <View style={[styles.padded, contentContainerStyle]}>{children}</View>
  ) : (
    children
  );

  if (scrollable) {
    return (
      <SafeAreaView style={containerStyle} edges={["top", "left", "right"]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={containerStyle} edges={["top", "left", "right"]}>
      {content}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: 20,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default ScreenWrapper;