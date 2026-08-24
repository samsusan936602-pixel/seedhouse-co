"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, ArrowRight, Star } from "lucide-react";
import { Product } from "@/lib/api/types";
import { products } from "@/lib/data/products";
import { useCartStore } from "@/lib/store/cart";
import { useToast } from "@/components/ui/Toast";
import { ProductCard } from "@/components/product/ProductCard";

export default function ProductDetailClient({ product, categoryName }: { product: Product; categoryName: string }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(() => {
    const idx = product.variants.findIndex((v) => v.available);
    return idx >= 0 ? idx : 0;
  });
  const [quantity, setQuantity] = useState(1);
  const addToCart = useCartStore((s) => s.addToCart);
  const { addToast } = useToast();

  const selectedVariant = product.variants[selectedVariantIdx];
  const isAvailable = selectedVariant?.available;

  const related = products.filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id).slice(0, 4);

  // Unique varieties and sizes
  const varieties = [...new Set(product.variants.map((v) => v.scent))];
  const sizes = [...new Set(product.variants.map((v) => v.size))];

  const handleAdd = () => {
    if (!isAvailable) return;
    addToCart(product, selectedVariant, quantity);
    addToast(`${product.title} added to cart`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav className="text-sm text-[var(--text-muted)]">
        <Link href="/" className="hover:text-[var(--forest)]">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?cat=${product.categorySlug}`} className="hover:text-[var(--forest)]">{categoryName}</Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--forest)]">{product.title}</span>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-16">
        {/* Image Gallery */}
        <div>
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="aspect-square p-10">
              <img src={product.images[selectedImage]} alt={product.title} className="h-full w-full object-contain" />
            </div>
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.slice(0, 5).map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} className={`h-20 w-20 overflow-hidden rounded-lg border-2 bg-[var(--surface)] ${selectedImage === i ? "border-[var(--accent)]" : "border-[var(--border)]"}`}>
                  <img src={img} alt={`${product.title} ${i + 1}`} className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">{categoryName}</p>
          <h1 className="mt-2 font-[var(--font-display)] text-3xl font-semibold text-[var(--forest)] sm:text-4xl">{product.title}</h1>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-2xl font-bold text-[var(--forest)]">${selectedVariant?.price.toFixed(2) || product.price.toFixed(2)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-[var(--text-muted)] line-through">${product.compareAtPrice.toFixed(2)}</span>
            )}
          </div>

          {product.rating > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <div className="flex">{Array.from({ length: 5 }).map((_, i) => (<Star key={i} size={14} className={i < Math.round(product.rating) ? "fill-[var(--accent)] text-[var(--accent)]" : "text-[var(--border)]"} />))}</div>
              <span className="text-sm text-[var(--text-muted)]">{product.rating.toFixed(1)} ({product.reviewCount} reviews)</span>
            </div>
          )}

          <p className="mt-6 text-sm leading-7 text-[var(--text-secondary)]">{product.description}</p>

          {/* Variants */}
          {varieties.length > 1 && (
            <div className="mt-6">
              <p className="text-sm font-semibold text-[var(--forest)]">Variety</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {varieties.map((v) => {
                  const vIdx = product.variants.findIndex((vr) => vr.scent === v);
                  return (
                    <button key={v} onClick={() => setSelectedVariantIdx(vIdx)} className={`rounded-lg border px-4 py-2 text-sm transition ${selectedVariant?.scent === v ? "border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--forest)]" : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]"}`}>{v}</button>
                  );
                })}
              </div>
            </div>
          )}

          {sizes.length > 1 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-[var(--forest)]">Size</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const sIdx = product.variants.findIndex((vr) => vr.size === s);
                  return (
                    <button key={s} onClick={() => setSelectedVariantIdx(sIdx)} className={`rounded-lg border px-4 py-2 text-sm transition ${selectedVariant?.size === s ? "border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--forest)]" : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]"}`}>{s}</button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] px-3 py-2">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus size={16} /></button>
              <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} aria-label="Increase quantity"><Plus size={16} /></button>
            </div>
            <button onClick={handleAdd} disabled={!isAvailable} className="flex-1 rounded-full bg-[var(--forest)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--forest-light)] disabled:cursor-not-allowed disabled:opacity-50">
              {isAvailable ? "Add to Cart" : "Sold Out"}
            </button>
          </div>

          {/* Specs */}
          {Object.keys(product.specs).length > 0 && (
            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--forest)]">Specifications</h2>
              <dl className="mt-4 divide-y divide-[var(--border)]">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-[10rem_1fr] gap-4 py-3 text-sm">
                    <dt className="text-[var(--text-muted)]">{key}</dt>
                    <dd className="font-medium text-[var(--forest)]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* SKU + Materials */}
          <div className="mt-6 space-y-2 text-sm">
            {product.sku && <p className="text-[var(--text-muted)]">SKU: <span className="font-medium text-[var(--forest)]">{product.sku}</span></p>}
            {product.materials.length > 0 && <p className="text-[var(--text-muted)]">Materials: <span className="font-medium text-[var(--forest)]">{product.materials.join(", ")}</span></p>}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-20 border-t border-[var(--border)] pt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--forest)]">You might also like</h2>
            <Link href={`/shop?cat=${product.categorySlug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--forest)] hover:text-[var(--accent)]">View all <ArrowRight size={16} /></Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (<ProductCard key={p.id} product={p} />))}
          </div>
        </div>
      )}
    </div>
  );
}
