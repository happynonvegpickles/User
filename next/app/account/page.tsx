import type { Metadata } from "next";
import { AccountPageClient } from "@/components/account/AccountPageClient";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your Happy NonVeg Pickles account.",
};

export default function AccountPage() {
  return <AccountPageClient />;
}
