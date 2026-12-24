import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdmin } from "@/lib/server/admin";
import { OrderError, priceCart, shippingFeeFor } from "@/lib/pricing";
import type { ProductDoc } from "@/lib/types/product";
import type { ComboDoc } from "@/lib/types/landing";
import type { ShippingAddress } from "@/lib/types/order";

export const runtime = "nodejs";

const fail = (status: number, error: string, extra?: object) =>
  NextResponse.json({ error, ...extra }, { status });

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function readAddress(raw: Record<string, unknown> | undefined): ShippingAddress {
  const a = {
    fullName: text(raw?.fullName),
    phone: text(raw?.phone),
    email: text(raw?.email),
    line1: text(raw?.line1),
    line2: text(raw?.line2),
    city: text(raw?.city),
    state: text(raw?.state),
    pincode: text(raw?.pincode),
  };
  if (!a.fullName || !a.line1 || !a.city || !a.state || !/^\d{10}$/.test(a.phone) || !/^\d{6}$/.test(a.pincode)) {
    throw new OrderError("Please check your shipping address.");
  }
  return a;
}

export async function POST(req: Request) {
  try {
    const admin = getAdmin();
    if (!admin) return fail(503, "Ordering server is not set up.", { code: "server_not_configured" });

    const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
    const user = token ? await admin.auth.verifyIdToken(token).catch(() => null) : null;
    if (!user) return fail(401, "Please sign in to place an order.");

    const body = await req.json().catch(() => null);
    if (!body) return fail(400, "Invalid order.");

    const address = readAddress(body.address);
    const read = async <T,>(collection: string, id: string) => {
      const snap = await admin.db.collection(collection).doc(id).get();
      return snap.exists ? ({ ...snap.data(), id: snap.id } as T) : null;
    };
    const items = await priceCart(body.items, {
      product: (id) => read<ProductDoc>("products", id),
      combo: (id) => read<ComboDoc>("combos", id),
    });

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingFee = shippingFeeFor(subtotal);
    const total = subtotal + shippingFee;

    // Never charge an amount the customer has not seen
    if (body.expectedTotal !== total) {
      return fail(409, "Some prices have changed. Please check the new total and place the order again.", { items });
    }

    const ref = await admin.db.collection("orders").add({
      userId: user.uid,
      userEmail: user.email || "",
      userName: user.name || address.fullName,
      items,
      subtotal,
      shippingFee,
      total,
      address,
      status: "placed",
      paymentMethod: "cod",
      note: text(body.note, 500),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ orderId: ref.id, total, subtotal, shippingFee });
  } catch (err) {
    if (err instanceof OrderError) return fail(400, err.message);
    console.error("[api/orders]", err);
    return fail(500, "Could not place the order. Please try again.");
  }
}
