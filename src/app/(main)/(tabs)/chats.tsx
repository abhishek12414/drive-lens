import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, View, FlatList, StatusBar } from "react-native";
import {
  Appbar,
  Text,
  Surface,
  FAB,
  Avatar,
  List,
  useTheme,
  type MD3Theme,
} from "react-native-paper";

import { router } from "expo-router";
import { useFocusEffect } from "expo-router/react-navigation";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { subscribeToConversations } from "@/api/chat";
import { getUserProfile } from "@/api/users";
import VehiclePlateGate from "@/components/VehiclePlateGate";
import { useAuth } from "@/context/AuthContext";
import { type Conversation } from "@/interface/alert";

export default function ChatsScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehiclePlate, setVehiclePlate] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUserProfile(user.uid)
        .then((profile) => {
          setVehiclePlate(profile?.vehiclePlate || "");
        })
        .catch(() => {});
    }, [user]),
  );

  useEffect(() => {
    if (!user) return;
    return subscribeToConversations(
      user.uid,
      (items) => {
        setConversations(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
  }, [user]);

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getOtherName = (conv: Conversation) => {
    if (!user) return "Driver";
    const otherId = conv.participants.find((p) => p !== user.uid);
    if (!otherId) return "Driver";
    return conv.participantNames?.[otherId] || "Driver";
  };

  const getOtherPlate = (conv: Conversation) => {
    if (!user) return "";
    const otherId = conv.participants.find((p) => p !== user.uid);
    if (!otherId) return "";
    return conv.participantPlates?.[otherId] || "";
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleOpenChat = (conv: Conversation) => {
    router.push({
      pathname: "/(main)/chat-detail",
      params: {
        conversationId: conv.id,
        otherName: getOtherName(conv),
      },
    });
  };

  const renderConversation = ({ item }: { item: Conversation }) => {
    const otherName = getOtherName(item);
    const otherPlate = getOtherPlate(item);

    return (
      <List.Item
        title={otherName}
        description={
          item.lastMessage
            ? item.lastMessage.length > 40
              ? item.lastMessage.slice(0, 40) + "..."
              : item.lastMessage
            : "No messages yet"
        }
        onPress={() => handleOpenChat(item)}
        left={() => (
          <View style={styles.avatarContainer}>
            <Avatar.Text
              size={46}
              label={getInitials(otherName)}
              style={{ backgroundColor: theme.colors.primary + "25" }}
              labelStyle={{ color: theme.colors.primary, fontWeight: "700" }}
            />
          </View>
        )}
        right={() => (
          <View style={styles.rightContainer}>
            <Text
              variant="labelSmall"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              {getTimeAgo(item.lastMessageAt)}
            </Text>
            {otherPlate ? (
              <Text
                variant="labelSmall"
                style={[styles.plateLabel, { color: theme.colors.primary }]}
              >
                {otherPlate}
              </Text>
            ) : null}
          </View>
        )}
        style={[styles.chatItem, { backgroundColor: theme.colors.surface }]}
      />
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        statusBarHeight={0}
        elevated={false}
      >
        <Appbar.Content title="Chats" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      {vehiclePlate === "" ? (
        <VehiclePlateGate message="Add your vehicle registration number in your profile to start chatting with other drivers." />
      ) : loading ? (
        <View style={styles.emptyContainer}>
          <Text
            variant="bodyMedium"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            Loading conversations...
          </Text>
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Surface
            style={[
              styles.emptyIconCircle,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
            elevation={0}
          >
            <MaterialCommunityIcons
              name="chat-outline"
              size={48}
              color={theme.colors.onSurfaceVariant}
            />
          </Surface>
          <Text
            variant="titleMedium"
            style={[styles.emptyTitle, { color: theme.colors.onSurface }]}
          >
            No conversations yet
          </Text>
          <Text
            variant="bodyMedium"
            style={[styles.emptySubtext, { color: theme.colors.onSurfaceVariant }]}
          >
            Start chatting with nearby drivers to coordinate on the road
          </Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          renderItem={renderConversation}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {vehiclePlate ? (
        <FAB
          icon="plus"
          style={[styles.fab, { backgroundColor: theme.colors.primary }]}
          color="#fff"
          onPress={() => router.push("/(main)/new-chat")}
          label="New Chat"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 80,
  },
  chatItem: {
    borderRadius: 12,
    marginBottom: 4,
  },
  avatarContainer: {
    justifyContent: "center",
    paddingLeft: 8,
  },
  rightContainer: {
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 4,
  },
  plateLabel: {
    fontWeight: "700",
    fontSize: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontWeight: "700",
  },
  emptySubtext: {
    textAlign: "center",
    lineHeight: 21,
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
    borderRadius: 28,
  },
});