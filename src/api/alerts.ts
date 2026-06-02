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
import { type AlertData, type GeoLocation } from "@/interface/alert";
import { type AlertType } from "@/constants/alertTypes";

interface CreateAlertData {
  userId: string;
  userDisplayName: string;
  message: string;
  type: AlertType;
  location: GeoLocation;
  radius: number;
}

export async function createAlert(data: CreateAlertData): Promise<string> {
  const ref = await addDoc(collection(db, "alerts"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function subscribeToAlerts(
  count: number,
  onData: (alerts: AlertData[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "alerts"),
    orderBy("createdAt", "desc"),
    fbLimit(count)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: AlertData[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate() ?? new Date(),
      })) as AlertData[];
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}