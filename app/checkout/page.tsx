import type { Metadata } from "next";
import { CheckoutPageClient } from "@/components/checkout/CheckoutPageClient";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order — Cash on Delivery available.",
};

export default function CheckoutPage() {
  return <CheckoutPageClient />;
}
