import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  doc,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebaseSetup";
import { type SOSData, type GeoLocation } from "@/interface/alert";
import { resolveUserNames } from "@/api/users";

interface CreateSOSData {
  userId: string;
  userDisplayName: string;
  vehiclePlate: string;
  location: GeoLocation;
  message: string;
}

export async function createSOS(data: CreateSOSData): Promise<string> {
  const ref = await addDoc(collection(db, "sos"), {
    ...data,
    active: true,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deactivateSOS(sosId: string): Promise<void> {
  await updateDoc(doc(db, "sos", sosId), { active: false });
}

export function subscribeToActiveSOS(
  onData: (items: SOSData[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "sos"),
    where("active", "==", true),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SOSData[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate() ?? new Date(),
      })) as SOSData[];

      const userIds = items.map((s) => s.userId).filter(Boolean);
      if (userIds.length > 0) {
        resolveUserNames(userIds)
          .then((names) => {
            const resolved = items.map((s) => ({
              ...s,
              userDisplayName: names[s.userId] || s.userDisplayName || "Anonymous",
            }));
            onData(resolved);
          })
          .catch(() => onData(items));
      } else {
        onData(items);
      }
    },
    (error) => {
      onError?.(error);
    }
  );
}