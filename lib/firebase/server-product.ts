/**
 * Server-side product fetch for generateMetadata.
 * Uses the same client Firebase config (NEXT_PUBLIC_*) which is safe for public data.
 */
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { firebaseConfig } from "./config";
import type { ProductDoc } from "@/lib/types/product";

function getServerDb() {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return getFirestore(app);
}

export async function fetchProductMeta(
  productId: string
): Promise<{ name: string; description?: string; image?: string } | null> {
  if (!productId || !firebaseConfig.apiKey) return null;
  try {
    const db = getServerDb();
    const snap = await getDoc(doc(db, "products", productId));
    if (!snap.exists()) return null;
    const data = snap.data() as ProductDoc;
    if (data.isavailable === false) return null;
    return {
      name: data.name || data.longName || "Product",
      description:
        typeof data.description === "string"
          ? data.description.slice(0, 160)
          : undefined,
      image: data.image,
    };
  } catch (err) {
    console.error("[fetchProductMeta]", err);
    return null;
  }
}
