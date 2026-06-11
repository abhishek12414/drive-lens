import { type AlertType } from "@/constants/alertTypes";

export interface GeoLocation {
  latitude: number;
  longitude: number;
}

export interface AlertData {
  id: string;
  userId: string;
  userDisplayName: string;
  vehiclePlate: string;
  message: string;
  type: AlertType;
  location: GeoLocation;
  radius: number;
  createdAt: Date;
  expiresAt?: Date;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  nickName: string;
  age: number;
  gender: "male" | "female" | "other";
  avatarUrl: string;
  vehiclePlate: string;
  broadcastRadius: number;
  createdAt: Date;
  location?: GeoLocation;
  locationUpdatedAt?: Date;
  isLive?: boolean;
}

export interface SOSData {
  id: string;
  userId: string;
  userDisplayName: string;
  vehiclePlate: string;
  location: GeoLocation;
  message: string;
  active: boolean;
  createdAt: Date;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  participantPlates: Record<string, string>;
  lastMessage: string;
  lastMessageAt: Date;
  lastMessageBy: string;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
}

export interface DrivingEvent {
  id: string;
  vehiclePlate: string;
  reportedBy: string;
  reporterName: string;
  type: "accident" | "rash_driving" | "riding_behavior";
  description: string;
  location: GeoLocation;
  createdAt: Date;
}