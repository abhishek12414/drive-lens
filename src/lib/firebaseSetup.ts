import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  // @ts-expect-error RN-only export; present at runtime, omitted from default web typings
  getReactNativePersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { Platform } from "react-native";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyAT1_tFqsWhsbkYCB8kG_Bgp_ISoacHn8M",
  authDomain: "drive-lens.firebaseapp.com",
  projectId: "drive-lens",
  storageBucket: "drive-lens.firebasestorage.app",
  messagingSenderId: "71757514163",
  appId: "1:71757514163:web:6dc33784bed747781ff7c6",
  measurementId: "G-CXCL5M0WGE",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

function createAuth() {
  if (Platform.OS === "web") {
    return getAuth(app);
  }

  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
  } catch {
    // Already initialized (Fast Refresh) — reuse existing instance
    return getAuth(app);
  }
}

export const auth = createAuth();
export const db = getFirestore(app);
export default app;
