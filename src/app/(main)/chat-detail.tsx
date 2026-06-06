import React, { useEffect, useState, useRef } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import {
  Appbar,
  Text,
  TextInput,
  IconButton,
  Surface,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { subscribeToMessages, sendMessage } from "@/api/chat";
import { useAuth } from "@/context/AuthContext";
import { type ChatMessage } from "@/interface/alert";

export default function ChatDetailScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    conversationId: string;
    otherName: string;
  }>();
  const { conversationId, otherName } = params;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (!conversationId) return;
    return subscribeToMessages(
      conversationId,
      (msgs) => {
        setMessages(msgs);
        // Scroll to bottom on new messages
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      },
      () => {}
    );
  }, [conversationId]);

  const handleSend = async () => {
    if (!text.trim() || !user || !conversationId) return;
    const msgText = text.trim();
    setText("");
    try {
      setSending(true);
      await sendMessage(
        conversationId,
        user.uid,
        user.displayName || user.email?.split("@")[0] || "Driver",
        msgText
      );
    } catch {
      setText(msgText); // restore on failure
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date: Date) => {
    const h = date.getHours();
    const m = date.getMinutes();
    const ampm = h >= 12 ? "PM" : "AM";
    return `${h % 12 || 12}:${m.toString().padStart(2, "0")} ${ampm}`;
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isMe = item.senderId === user?.uid;
    return (
      <View
        style={[
          styles.messageBubbleRow,
          isMe ? styles.myMessageRow : styles.otherMessageRow,
        ]}
      >
        <Surface
          style={[
            styles.messageBubble,
            isMe
              ? { backgroundColor: theme.colors.primary }
              : { backgroundColor: theme.colors.surfaceVariant },
          ]}
          elevation={0}
        >
          <Text
            variant="bodyMedium"
            style={{
              color: isMe ? "#fff" : theme.colors.onSurface,
            }}
          >
            {item.text}
          </Text>
          <Text
            variant="labelSmall"
            style={{
              color: isMe ? "rgba(255,255,255,0.7)" : theme.colors.onSurfaceVariant,
              alignSelf: "flex-end",
              marginTop: 4,
            }}
          >
            {formatTime(item.createdAt)}
          </Text>
        </Surface>
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top", "bottom"]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        elevated
      >
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content
          title={otherName || "Chat"}
          titleStyle={styles.headerTitle}
        />
      </Appbar.Header>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons
              name="chat-outline"
              size={48}
              color={theme.colors.onSurfaceVariant}
            />
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Start a conversation
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: false })
            }
          />
        )}

        <View
          style={[
            styles.inputBar,
            { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.outlineVariant },
          ]}
        >
          <TextInput
            mode="outlined"
            placeholder="Type a message..."
            value={text}
            onChangeText={setText}
            style={styles.textInput}
            outlineStyle={styles.inputOutline}
            dense
            right={
              <TextInput.Icon
                icon="send"
                disabled={!text.trim() || sending}
                onPress={handleSend}
                color={theme.colors.primary}
              />
            }
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  messageBubbleRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  myMessageRow: {
    justifyContent: "flex-end",
  },
  otherMessageRow: {
    justifyContent: "flex-start",
  },
  messageBubble: {
    maxWidth: "78%",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  inputBar: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
  },
  inputOutline: {
    borderRadius: 24,
  },
});