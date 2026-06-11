import {
  doc,
  documentId,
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

// In-memory cache: userId → displayName (cleared on cold start)
const nameCache = new Map<string, string>();

/**
 * Resolve display names for a list of userIds in a single Firestore query.
 * Uses `where(documentId(), 'in', ids)` to batch-fetch (max 30 per query).
 * Results are cached in-memory; only uncached IDs hit Firestore.
 * Missing / disabled accounts resolve to "Anonymous".
 */
export async function resolveUserNames(
  userIds: string[],
): Promise<Record<string, string>> {
  const unique = [...new Set(userIds)];
  const uncached = unique.filter((id) => !nameCache.has(id));

  if (uncached.length > 0) {
    // Firestore 'in' supports max 30 values; chunk if needed
    for (let i = 0; i < uncached.length; i += 30) {
      const batch = uncached.slice(i, i + 30);
      const q = query(
        collection(db, "users"),
        where(documentId(), "in", batch),
      );
      const snapshot = await getDocs(q);
      const found = new Set<string>();
      snapshot.docs.forEach((d) => {
        const name = d.data().displayName || d.data().nickName || "Anonymous";
        nameCache.set(d.id, name);
        found.add(d.id);
      });
      // Mark missing users as Anonymous
      batch.forEach((id) => {
        if (!found.has(id)) nameCache.set(id, "Anonymous");
      });
    }
  }

  const out: Record<string, string> = {};
  for (const id of unique) {
    out[id] = nameCache.get(id) || "Anonymous";
  }
  return out;
}