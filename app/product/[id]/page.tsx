import type { Metadata } from "next";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { fetchProductMeta } from "@/lib/firebase/server-product";

type Props = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const meta = await fetchProductMeta(id);

  if (!meta) {
    return {
      title: "Product",
      description: "Authentic non-veg pickle details from Happy NonVeg Pickles.",
    };
  }

  return {
    title: meta.name,
    description:
      meta.description ||
      `${meta.name} — authentic non-veg pickle from Happy NonVeg Pickles.`,
    openGraph: {
      title: `${meta.name} | Happy NonVeg Pickles`,
      description: meta.description,
      images: meta.image ? [{ url: meta.image }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  return <ProductDetailClient productId={id} />;
}
