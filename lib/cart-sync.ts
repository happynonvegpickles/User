import type { CartItem } from "./types/product";

const keyOf = (i: CartItem) => i.uniqueId || `${i.productId}_${i.weight || "default"}`;

/**
 * Decide which cart to keep when a signed-in user's page loads.
 * owner = uid the local cart was last synced with (null = guest cart).
 * dirty = local cart has changes not yet saved to the cloud.
 */
export function resolveCart(args: {
  cloud: CartItem[];
  local: CartItem[];
  owner: string | null;
  uid: string;
  dirty: boolean;
}): CartItem[] {
  const { cloud, local, owner, uid, dirty } = args;
  if (owner === uid) return dirty ? local : cloud;
  if (owner) return cloud; // local cart belongs to another account
  // Guest cart: combine, taking the larger quantity so nothing is ever doubled
  const map = new Map<string, CartItem>();
  for (const item of [...cloud, ...local]) {
    const key = keyOf(item);
    const prev = map.get(key);
    map.set(key, {
      ...item,
      uniqueId: key,
      quantity: Math.max(prev?.quantity ?? 0, item.quantity),
    });
  }
  return Array.from(map.values());
}
