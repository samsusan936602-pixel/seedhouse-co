import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { products } from "@/lib/data/products";
import { categories, siteConfig } from "@/config/site";
import ProductDetailClient from "./ProductDetailClient";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return params.then(({ id }) => {
    const product = products.find((p) => p.id === id);
    if (!product) return { title: "Product Not Found" };
    return {
      title: `${product.title} — ${siteConfig.name}`,
      description: product.description.slice(0, 160),
      openGraph: { title: product.title, description: product.description.slice(0, 160), images: product.images.slice(0, 1), type: "website" },
    };
  });
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = products.find((p) => p.id === id);
  if (!product) notFound();
  const category = categories.find((c) => c.slug === product.categorySlug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    image: product.images,
    offers: {
      "@type": "Offer",
      price: product.price.toFixed(2),
      priceCurrency: "USD",
      availability: product.variants.some((v) => v.available) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetailClient product={product} categoryName={category?.name || ""} />
    </>
  );
}
