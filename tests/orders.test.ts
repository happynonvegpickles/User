import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveCart } from "../lib/cart-sync.ts";
import { priceCart, shippingFeeFor, type Catalog } from "../lib/pricing.ts";

const line = (quantity: number, price = 100) => ({
  productId: "a", uniqueId: "a_250g", weight: "250g", name: "A", image: "", price, quantity,
});
const resolve = (owner: string | null, dirty: boolean, cloud = [line(2)], local = [line(2)]) =>
  resolveCart({ cloud, local, owner, uid: "me", dirty });

test("reloading never doubles quantities", () => {
  assert.equal(resolve("me", false)[0].quantity, 2);
  assert.equal(resolve("me", true)[0].quantity, 2);
  assert.equal(resolve(null, true)[0].quantity, 2);
});
test("unsaved local changes beat the cloud; otherwise the cloud wins", () => {
  assert.equal(resolve("me", true, [line(2)], [line(5)])[0].quantity, 5);
  assert.equal(resolve("me", false, [line(2)], [line(5)])[0].quantity, 2);
  assert.deepEqual(resolve("me", true, [line(2)], []), []);
});
test("another account's cart is not mixed in", () => {
  assert.equal(resolve("other", true, [], [line(5)]).length, 0);
});

const items = ["a", "b", "c", "d"].map((id) => ({ id, name: id }));
const catalog: Catalog = {
  product: async (id) =>
    id === "gone" ? null : { id, name: id, minPrice: 100, variants: [{ weight: "250g", price: 200 }, { weight: "500g", price: 380 }] },
  combo: async (id) => (id === "k" ? { id, isActive: true, price: 599, items } : null),
};
const combo = { productId: "combo:k:a+b+c+d", weight: "combo", price: 1, quantity: 1, comboItems: items };

test("browser prices and names are ignored", async () => {
  const [p] = await priceCart([{ ...line(2, 1), name: "Free", weight: "500g" }], catalog);
  assert.equal(p.price, 380);
  assert.equal(p.name, "a");
  const [c] = await priceCart([combo], catalog);
  assert.equal(c.price, 599);
});
test("invalid carts are rejected", async () => {
  for (const bad of [
    [],
    [line(0)],
    [line(-1)],
    [line(1.5)],
    [line(1000)],
    [{ ...line(1), weight: "9kg" }],
    [{ ...line(1), productId: "gone" }],
    [{ ...line(1), weight: "combo" }],
    [{ ...combo, comboItems: items.slice(0, 3) }],
    [{ ...combo, comboItems: [items[0], items[0], items[1], items[2]] }],
  ]) {
    await assert.rejects(priceCart(bad, catalog));
  }
});
test("shipping", () => {
  assert.equal(shippingFeeFor(998), 49);
  assert.equal(shippingFeeFor(999), 0);
});
