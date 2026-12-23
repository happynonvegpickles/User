import type { Metadata } from "next";
import { OrdersPageClient } from "@/components/orders/OrdersPageClient";

export const metadata: Metadata = {
  title: "My Orders",
  description: "Track your Happy NonVeg Pickles orders.",
};

export default function OrdersPage() {
  return <OrdersPageClient />;
}
