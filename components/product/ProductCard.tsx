"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Star } from "lucide-react";
import { Product } from "@/lib/api/types";
import { useCartStore } from "@/lib/store/cart";
import { useToast } from "@/components/ui/Toast";

export function ProductCard({ product }: { product: Product }) {
  const addToCart = useCartStore((s) => s.addToCart);
  const { addToast } = useToast();

  const availableVariant = product.variants.find((v) => v.available);
  const isSoldOut = !availableVariant;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!availableVariant) return;
    addToCart(product, availableVariant, 1);
    addToast(`${product.title} added to cart`);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="h-full"
    >
      <Link href={`/product/${product.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 hover:border-[var(--accent-soft)] hover:shadow-lg">
        <div className="relative aspect-square overflow-hidden bg-[var(--bg-secondary)] p-4">
          <img
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-1.05"
            loading="lazy"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt={product.title}
              className="absolute inset-0 h-full w-full object-contain p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              loading="lazy"
            />
          )}
          {isSoldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <span className="rounded-full bg-[var(--danger)] px-4 py-1.5 text-xs font-bold text-white">Sold Out</span>
            </div>
          )}
          {!isSoldOut && (
            <button
              onClick={handleQuickAdd}
              className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--forest)] text-white opacity-0 shadow-lg transition-all duration-300 hover:bg-[var(--forest-light)] group-hover:opacity-100"
              aria-label={`Quick add ${product.title}`}
            >
              <Plus size={18} />
            </button>
          )}
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="absolute top-3 left-3 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10px] font-bold text-[var(--forest)]">Sale</span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="min-h-[18px]">
            {product.rating > 0 ? (
              <div className="flex items-center gap-1">
                <Star size={12} className="fill-[var(--accent)] text-[var(--accent)]" />
                <span className="text-xs text-[var(--text-muted)]">{product.rating.toFixed(1)} ({product.reviewCount})</span>
              </div>
            ) : (
              <span className="text-xs text-[var(--text-muted)]">New</span>
            )}
          </div>
          <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-[var(--forest)]">{product.title}</h3>
          <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs text-[var(--text-secondary)]">{product.description}</p>
          <div className="mt-auto flex items-center gap-2 pt-3">
            <span className="text-base font-bold text-[var(--forest)]">${product.price.toFixed(2)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[var(--text-muted)] line-through">${product.compareAtPrice.toFixed(2)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
