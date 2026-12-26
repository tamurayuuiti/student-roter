import { FirebaseError } from "firebase/app";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore/lite";
import { auth, db, provider } from "../lib/firebase";
import {
  type Backend,
  RosterFetchError,
  type RosterFetchFailure,
  SignInError,
  type SignInFailure,
} from "../backend";

const signInFailures: Record<string, SignInFailure> = {
  "auth/popup-closed-by-user": "cancelled",
  "auth/cancelled-popup-request": "cancelled",
  "auth/user-cancelled": "cancelled",
  "auth/popup-blocked": "popup-blocked",
  "auth/unauthorized-domain": "unauthorized-domain",
  "auth/network-request-failed": "network",
};

const fetchFailures: Record<string, RosterFetchFailure> = {
  "permission-denied": "denied",
  unavailable: "network",
  // firestore/lite は、サーバーに届かなかった通信の失敗を unknown として返す
  unknown: "network",
};

function classify<T>(error: unknown, table: Record<string, T>): T | "unknown" {
  return (error instanceof FirebaseError && table[error.code]) || "unknown";
}

export const firebaseBackend: Backend = {
  observeUser: (onChange) =>
    onAuthStateChanged(auth, (user) => onChange(user && { uid: user.uid, email: user.email })),

  async signIn() {
    try {
      await signInWithPopup(auth, provider);
    } catch (cause) {
      throw new SignInError(classify(cause, signInFailures), { cause });
    }
  },

  signOut: () => signOut(auth),

  async fetchRoster() {
    try {
      const snapshot = await getDoc(doc(db, "roster", "current"));
      return snapshot.exists() ? snapshot.data() : null;
    } catch (cause) {
      throw new RosterFetchError(classify(cause, fetchFailures), { cause });
    }
  },
};
