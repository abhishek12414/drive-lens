import React from "react";
import { Tabs } from "expo-router";
import { useTheme, type MD3Theme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type TabIconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

export default function TabsLayout() {
  const theme = useTheme<MD3Theme>();

  const tabIcon = (name: TabIconName, focusedName?: TabIconName) => {
    return ({
      color,
      focused,
    }: {
      color: string;
      focused: boolean;
    }) => (
      <MaterialCommunityIcons
        name={focused ? (focusedName ?? name) : name}
        size={24}
        color={color}
      />
    );
  };

  return (
    <Tabs
      sceneContainerStyle={{ backgroundColor: theme.colors.background }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outline,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: tabIcon("home-outline", "home"),
        }}
      />
      <Tabs.Screen
        name="broadcast"
        options={{
          title: "Broadcast",
          tabBarIcon: tabIcon("broadcast", "broadcast"),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: "Chats",
          tabBarIcon: tabIcon("chat-outline", "chat"),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: "Map",
          tabBarIcon: tabIcon("map-outline", "map"),
        }}
      />
      <Tabs.Screen
        name="directory"
        options={{
          title: "Directory",
          tabBarIcon: tabIcon("account-group-outline", "account-group"),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: tabIcon("account-outline", "account"),
        }}
      />
    </Tabs>
  );
}