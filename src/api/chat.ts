import {
  collection,
  addDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  getDocs,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebaseSetup";
import { type Conversation, type ChatMessage } from "@/interface/alert";

export async function getOrCreateConversation(
  currentUserId: string,
  currentUserName: string,
  currentUserPlate: string,
  otherUserId: string,
  otherUserName: string,
  otherUserPlate: string
): Promise<string> {
  // Check if conversation already exists
  const q = query(
    collection(db, "conversations"),
    where("participants", "array-contains", currentUserId)
  );
  const snapshot = await getDocs(q);

  for (const d of snapshot.docs) {
    const participants = d.data().participants as string[];
    if (participants.includes(otherUserId)) {
      return d.id;
    }
  }

  // Create new conversation
  const ref = await addDoc(collection(db, "conversations"), {
    participants: [currentUserId, otherUserId],
    participantNames: {
      [currentUserId]: currentUserName,
      [otherUserId]: otherUserName,
    },
    participantPlates: {
      [currentUserId]: currentUserPlate,
      [otherUserId]: otherUserPlate,
    },
    lastMessage: "",
    lastMessageAt: serverTimestamp(),
    lastMessageBy: "",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function subscribeToConversations(
  userId: string,
  onData: (conversations: Conversation[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "conversations"),
    where("participants", "array-contains", userId),
    orderBy("lastMessageAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Conversation[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        lastMessageAt: d.data().lastMessageAt?.toDate() ?? new Date(),
        createdAt: d.data().createdAt?.toDate() ?? new Date(),
      })) as Conversation[];
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function sendMessage(
  conversationId: string,
  senderId: string,
  senderName: string,
  text: string
): Promise<string> {
  const ref = await addDoc(
    collection(db, "conversations", conversationId, "messages"),
    {
      conversationId,
      senderId,
      senderName,
      text,
      createdAt: serverTimestamp(),
    }
  );

  // Update conversation's last message
  await updateDoc(doc(db, "conversations", conversationId), {
    lastMessage: text,
    lastMessageAt: serverTimestamp(),
    lastMessageBy: senderId,
  });

  return ref.id;
}

export function subscribeToMessages(
  conversationId: string,
  onData: (messages: ChatMessage[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "conversations", conversationId, "messages"),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ChatMessage[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate() ?? new Date(),
      })) as ChatMessage[];
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}