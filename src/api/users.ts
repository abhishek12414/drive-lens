import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebaseSetup";
import { type UserProfile } from "@/interface/alert";

interface CreateProfileData {
  email: string;
  nickName: string;
  age: number;
  gender: string;
  displayName: string;
}

export async function createUserProfile(
  uid: string,
  data: CreateProfileData
): Promise<void> {
  await setDoc(doc(db, "users", uid), {
    email: data.email,
    nickName: data.nickName,
    age: data.age,
    gender: data.gender,
    displayName: data.displayName,
    avatarUrl: "",
    vehiclePlate: "",
    broadcastRadius: 10,
    createdAt: serverTimestamp(),
  });
}

export async function getUserProfile(
  uid: string
): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { uid, ...snap.data() } as UserProfile;
}

export async function updateUserProfile(
  uid: string,
  data: Partial<Pick<UserProfile, "displayName" | "nickName" | "age" | "gender" | "vehiclePlate" | "broadcastRadius">>
): Promise<void> {
  await updateDoc(doc(db, "users", uid), data);
}

export async function updatePushToken(
  uid: string,
  token: string
): Promise<void> {
  await updateDoc(doc(db, "users", uid), { pushToken: token });
}