/**
 * Firebase configuration for Happy NonVeg Pickles.
 * Values must be provided via environment variables (see .env.local.example).
 * Never hardcode secrets in source.
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

export const CART_STORAGE_KEY = "hnvp_cart";
/** uid the local cart was last synced with */
export const CART_OWNER_KEY = "hnvp_cart_owner";
/** set while the local cart has changes not yet saved to the cloud */
export const CART_DIRTY_KEY = "hnvp_cart_dirty";
