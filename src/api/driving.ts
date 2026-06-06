import {
  collection,
  addDoc,
  query,
  orderBy,
  limit as fbLimit,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebaseSetup";
import { type DrivingEvent, type GeoLocation } from "@/interface/alert";

interface CreateDrivingEventData {
  vehiclePlate: string;
  reportedBy: string;
  reporterName: string;
  type: "accident" | "rash_driving" | "riding_behavior";
  description: string;
  location: GeoLocation;
}

export async function createDrivingEvent(
  data: CreateDrivingEventData
): Promise<string> {
  const ref = await addDoc(collection(db, "drivingEvents"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function subscribeToDrivingEvents(
  count: number,
  onData: (events: DrivingEvent[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "drivingEvents"),
    orderBy("createdAt", "desc"),
    fbLimit(count)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: DrivingEvent[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate() ?? new Date(),
      })) as DrivingEvent[];
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}