import { type AlertType } from "@/constants/alertTypes";

export interface GeoLocation {
  latitude: number;
  longitude: number;
}

export interface AlertData {
  id: string;
  userId: string;
  userDisplayName: string;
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
}