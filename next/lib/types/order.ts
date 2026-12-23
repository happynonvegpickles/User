import type { CartItem } from "./product";

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderDoc {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  address: ShippingAddress;
  status: OrderStatus;
  paymentMethod: "cod";
  note?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
