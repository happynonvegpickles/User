import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/** Returns null until FIREBASE_SERVICE_ACCOUNT is set on the server. */
export function getAdmin() {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!json) return null;
  const app = getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(json)) });
  return { auth: getAuth(app), db: getFirestore(app) };
}
