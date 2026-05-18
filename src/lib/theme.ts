import {
  MD3LightTheme,
  MD3DarkTheme,
  type MD3Theme,
} from "react-native-paper";

const brandColors = {
  primary: "#208AEF",
  primaryContainer: "#D4E8FC",
  secondary: "#1A6FC4",
  secondaryContainer: "#C8E0F9",
  tertiary: "#4BA3F5",
  tertiaryContainer: "#E0F0FF",
  error: "#DC3545",
  errorContainer: "#FCDEDE",
};

export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    ...brandColors,
    background: "#FFFFFF",
    surface: "#FFFFFF",
    surfaceVariant: "#F0F0F3",
    onBackground: "#000000",
    onSurface: "#000000",
    onSurfaceVariant: "#60646C",
    outline: "#E0E1E6",
  },
};

export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    ...brandColors,
    primaryContainer: "#1A4A7A",
    secondaryContainer: "#153D66",
    tertiaryContainer: "#1A5A9E",
    errorContainer: "#5C1A1A",
    background: "#000000",
    surface: "#121212",
    surfaceVariant: "#212225",
    onBackground: "#FFFFFF",
    onSurface: "#FFFFFF",
    onSurfaceVariant: "#B0B4BA",
    outline: "#2E3135",
  },
};
