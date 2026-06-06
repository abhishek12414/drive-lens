import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  StatusBar,
} from "react-native";
import {
  Appbar,
  Text,
  Searchbar,
  List,
  Avatar,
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

export default function NewChatScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const allUsers = await getAllUsers();
      // Filter out current user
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

  const handleSelectUser = async (selectedUser: UserProfile) => {
    if (!user || creating) return;
    try {
      setCreating(true);
      const myProfile = users.find((u) => u.uid === user.uid);
      const conversationId = await getOrCreateConversation(
        user.uid,
        user.displayName || user.email?.split("@")[0] || "Driver",
        myProfile?.vehiclePlate || "",
        selectedUser.uid,
        selectedUser.nickName || selectedUser.displayName || "Driver",
        selectedUser.vehiclePlate || ""
      );
      router.replace({
        pathname: "/(main)/chat-detail",
        params: {
          conversationId,
          otherName: selectedUser.nickName || selectedUser.displayName || "Driver",
        },
      });
    } catch {
      // ignore
    } finally {
      setCreating(false);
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
      description={item.vehiclePlate || item.email}
      onPress={() => handleSelectUser(item)}
      left={() => (
        <View style={styles.avatarContainer}>
          <Avatar.Text
            size={40}
            label={getInitials(item.nickName || item.displayName || "D")}
            style={{ backgroundColor: theme.colors.primary + "30" }}
            labelStyle={{ color: theme.colors.primary, fontWeight: "700" }}
          />
        </View>
      )}
      right={() => (
        <MaterialCommunityIcons
          name="chevron-right"
          size={24}
          color={theme.colors.onSurfaceVariant}
          style={{ alignSelf: "center" }}
        />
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
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="New Chat" titleStyle={styles.headerTitle} />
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
        <View style={styles.loadingContainer}>
          <Text
            variant="bodyMedium"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            Loading users...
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
              name="account-search-outline"
              size={48}
              color={theme.colors.onSurfaceVariant}
            />
          </Surface>
          <Text
            variant="titleMedium"
            style={[styles.emptyTitle, { color: theme.colors.onSurface }]}
          >
            No users found
          </Text>
          <Text
            variant="bodyMedium"
            style={{ color: theme.colors.onSurfaceVariant, textAlign: "center" }}
          >
            Try a different search term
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
});