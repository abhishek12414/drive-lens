import React, { useEffect, useState } from "react";
import { StyleSheet, View, FlatList, StatusBar } from "react-native";
import {
  Appbar,
  Text,
  Searchbar,
  List,
  Avatar,
  Chip,
  Surface,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { getAllUsers } from "@/api/users";
import { getOrCreateConversation } from "@/api/chat";
import { useAuth } from "@/context/AuthContext";
import { type UserProfile } from "@/interface/alert";

export default function DirectoryScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const allUsers = await getAllUsers();
      setUsers(allUsers.filter((u) => u.uid !== user?.uid));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.nickName?.toLowerCase().includes(q) ||
      u.displayName?.toLowerCase().includes(q) ||
      u.vehiclePlate?.toLowerCase().includes(q)
    );
  });

  const handleStartChat = async (selectedUser: UserProfile) => {
    if (!user) return;
    try {
      const conversationId = await getOrCreateConversation(
        user.uid,
        user.displayName || user.email?.split("@")[0] || "Driver",
        "",
        selectedUser.uid,
        selectedUser.nickName || selectedUser.displayName || "Driver",
        selectedUser.vehiclePlate || ""
      );
      router.push({
        pathname: "/(main)/chat-detail",
        params: {
          conversationId,
          otherName: selectedUser.nickName || selectedUser.displayName || "Driver",
        },
      });
    } catch {
      // ignore
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const renderUser = ({ item }: { item: UserProfile }) => (
    <List.Item
      title={item.nickName || item.displayName || "Driver"}
      description={
        `${item.gender || ""}${item.gender && item.age ? " · " : ""}${item.age ? `${item.age} yrs` : ""}`
      }
      onPress={() => handleStartChat(item)}
      left={() => (
        <View style={styles.avatarContainer}>
          <Avatar.Text
            size={44}
            label={getInitials(item.nickName || item.displayName || "D")}
            style={{ backgroundColor: theme.colors.primary + "25" }}
            labelStyle={{ color: theme.colors.primary, fontWeight: "700" }}
          />
        </View>
      )}
      right={() => (
        <View style={styles.rightContainer}>
          {item.vehiclePlate ? (
            <Chip
              compact
              style={[styles.plateChip, { backgroundColor: "#E8F5E9" }]}
              textStyle={[styles.plateChipText, { color: "#2E7D32" }]}
            >
              {item.vehiclePlate}
            </Chip>
          ) : null}
          {item.isLive && (
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text variant="labelSmall" style={{ color: "#22C55E" }}>
                Live
              </Text>
            </View>
          )}
        </View>
      )}
      style={[styles.userItem, { backgroundColor: theme.colors.surface }]}
    />
  );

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
        <Appbar.Content title="Directory" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      <Searchbar
        placeholder="Search by name or registration no."
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={[
          styles.searchbar,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
        inputStyle={{ color: theme.colors.onSurface }}
      />

      {loading ? (
        <View style={styles.emptyContainer}>
          <Text
            variant="bodyMedium"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            Loading drivers...
          </Text>
        </View>
      ) : filteredUsers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Surface
            style={[
              styles.emptyIconCircle,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
            elevation={0}
          >
            <MaterialCommunityIcons
              name="account-group-outline"
              size={48}
              color={theme.colors.onSurfaceVariant}
            />
          </Surface>
          <Text
            variant="titleMedium"
            style={[styles.emptyTitle, { color: theme.colors.onSurface }]}
          >
            {searchQuery ? "No drivers found" : "Driver Directory"}
          </Text>
          <Text
            variant="bodyMedium"
            style={[styles.emptySubtext, { color: theme.colors.onSurfaceVariant }]}
          >
            {searchQuery
              ? "Try a different search term"
              : "Browse and connect with drivers in your area"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.uid}
          renderItem={renderUser}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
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
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  userItem: {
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
  plateChip: {
    borderRadius: 13,
  },
  plateChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#22C55E",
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
});