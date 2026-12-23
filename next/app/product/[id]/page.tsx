import type { Metadata } from "next";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: "Product",
    description: "Authentic non-veg pickle details from Happy NonVeg Pickles.",
    openGraph: {
      title: "Product | Happy NonVeg Pickles",
    },
    // Client-loaded product; richer metadata can be added with a server Firebase fetch later
    other: {
      "product-id": id,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  return <ProductDetailClient productId={id} />;
}
