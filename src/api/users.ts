import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  getDocs,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebaseSetup";
import { type UserProfile, type GeoLocation } from "@/interface/alert";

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

export async function updateUserLocation(
  uid: string,
  location: GeoLocation
): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    location,
    locationUpdatedAt: serverTimestamp(),
    isLive: true,
  });
}

export async function setUserOffline(uid: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), { isLive: false });
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const snapshot = await getDocs(collection(db, "users"));
  return snapshot.docs.map((d) => ({
    uid: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate() ?? new Date(),
  })) as UserProfile[];
}

export function subscribeToLiveUsers(
  onData: (users: UserProfile[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "users"),
    where("isLive", "==", true)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: UserProfile[] = snapshot.docs.map((d) => ({
        uid: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate() ?? new Date(),
      })) as UserProfile[];
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function suspendVehicle(uid: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), { vehiclePlate: "" });
}