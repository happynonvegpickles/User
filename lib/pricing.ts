import type { CartItem, ProductDoc } from "./types/product";
import type { ComboDoc } from "./types/landing";

export const MAX_LINES = 50;
export const MAX_QUANTITY = 50;

export const shippingFeeFor = (subtotal: number) =>
  subtotal >= 999 || subtotal === 0 ? 0 : 49;

/** An error whose message is safe to show to the customer. */
export class OrderError extends Error {}

export interface Catalog {
  product(id: string): Promise<ProductDoc | null>;
  combo(id: string): Promise<ComboDoc | null>;
}

const isId = (v: unknown): v is string =>
  typeof v === "string" && v.length > 0 && v.length < 200 && !v.includes("/");

async function availableProduct(catalog: Catalog, id: string) {
  const p = await catalog.product(id);
  if (!p || p.isavailable === false) {
    throw new OrderError("An item in your cart is no longer available. Please remove it.");
  }
  return p;
}

/**
 * Rebuild every cart line from the database. Nothing about price or name is
 * taken from the browser.
 */
export async function priceCart(raw: unknown, catalog: Catalog): Promise<CartItem[]> {
  if (!Array.isArray(raw) || !raw.length) throw new OrderError("Your cart is empty.");
  if (raw.length > MAX_LINES) throw new OrderError("Your cart has too many items.");

  return Promise.all(
    raw.map(async (line): Promise<CartItem> => {
      const quantity = line?.quantity;
      if (!isId(line?.productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
        throw new OrderError(`Each item needs a quantity from 1 to ${MAX_QUANTITY}.`);
      }
      const weight = typeof line.weight === "string" ? line.weight : "";

      if (line.productId.startsWith("combo:")) {
        const comboId = line.productId.split(":")[1];
        const picks: unknown[] = Array.isArray(line.comboItems)
          ? line.comboItems.map((c: { id?: unknown }) => c?.id)
          : [];
        const combo = isId(comboId) ? await catalog.combo(comboId) : null;
        if (!combo || combo.isActive !== true) {
          throw new OrderError("This combo offer has ended. Please remove it from your cart.");
        }
        const size = combo.maxItems ?? 4;
        const chosen = (combo.items ?? []).filter((i) => picks.includes(i.id));
        if (picks.length !== size || new Set(picks).size !== size || chosen.length !== size) {
          throw new OrderError("A combo in your cart has changed. Please remove it and add it again.");
        }
        const products = await Promise.all(chosen.map((i) => availableProduct(catalog, i.id)));
        const price =
          Number(combo.price) ||
          chosen.reduce(
            (s, item, n) =>
              s + (Number(item.price) || Number(products[n].minPrice) || Number(products[n].variants?.[0]?.price) || 0),
            0
          );
        if (!(price > 0)) throw new OrderError("This combo can’t be ordered right now.");
        const lineId = `combo:${comboId}:${chosen.map((i) => i.id).sort().join("+")}`;
        return {
          productId: lineId,
          uniqueId: lineId,
          name: combo.name || "Pickle Combo",
          image: chosen[0].image || products[0].image || "",
          price,
          weight: "combo",
          quantity,
          comboItems: chosen.map((i, n) => ({ id: i.id, name: i.name || products[n].name })),
        };
      }

      // Old carts held combo pickles as separate "combo" lines
      if (weight === "combo") {
        throw new OrderError("Please remove the old combo items from your cart and add the combo again.");
      }

      const product = await availableProduct(catalog, line.productId);
      let price: number;
      if (product.variants?.length) {
        let variant = product.variants.find((v) => v.weight === weight);
        if (!variant && ["", "default", "Default"].includes(weight)) variant = product.variants[0];
        if (!variant) throw new OrderError(`${product.name}: this size is no longer sold.`);
        price = Number(variant.price);
      } else {
        price = Number(product.minPrice);
      }
      if (!(price > 0)) throw new OrderError(`${product.name} can’t be ordered right now.`);
      return {
        productId: line.productId,
        uniqueId: `${line.productId}_${weight || "default"}`,
        name: product.name,
        image: product.image || "",
        price,
        weight,
        quantity,
      };
    })
  );
}
