import type { Metadata } from "next";
import { WishlistPageClient } from "@/components/wishlist/WishlistPageClient";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved pickles.",
};

export default function WishlistPage() {
  return <WishlistPageClient />;
}
