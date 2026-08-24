"use client";

import Link from "next/link";
import { ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { siteConfig } from "@/config/site";

export default function CartPage() {
  const { items, removeItem, updateQuantity } = useCartStore();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-24">
        <ShoppingBag size={56} className="text-[var(--text-muted)]" />
        <div className="text-center">
          <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--forest)]">Your cart is empty</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Browse our seeds and garden supplies to get started.</p>
        </div>
        <Link href="/shop" className="btn-primary rounded-full px-8 py-3 text-sm">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Shopping Cart</h1>

      <div className="mt-8 space-y-4">
        {items.map((item) => (
          <div key={`${item.productId}-${item.variantId}`} className="flex gap-4 border-b border-[var(--border)] pb-4">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[var(--surface)]">
              <img src={item.image} alt={item.title} className="h-full w-full object-contain p-2" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-[var(--forest)]">{item.title}</h3>
              {item.variantTitle && item.variantTitle !== "Standard" && <p className="text-xs text-[var(--text-muted)]">{item.variantTitle}</p>}
              <p className="text-sm font-bold text-[var(--forest)]">${item.price.toFixed(2)}</p>
              <div className="mt-2 flex items-center gap-4">
                <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-1.5">
                  <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} aria-label="Decrease"><Minus size={14} /></button>
                  <span className="text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)} aria-label="Increase"><Plus size={14} /></button>
                </div>
                <button onClick={() => removeItem(item.productId, item.variantId)} className="flex items-center gap-1 text-sm text-[var(--text-muted)] hover:text-[var(--danger)]">
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[var(--forest)]">${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <div className="flex items-center justify-between">
          <span className="text-base text-[var(--text-secondary)]">Subtotal</span>
          <span className="text-2xl font-bold text-[var(--forest)]">${subtotal.toFixed(2)}</span>
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">Shipping calculated at checkout. Free shipping on orders over ${siteConfig.shipping.freeThreshold}.</p>
        <div className="mt-6 flex gap-3">
          <Link href="/checkout" className="flex-1 btn-primary rounded-full py-3 text-center text-sm">Checkout</Link>
          <Link href="/shop" className="btn-ghost rounded-full px-6 py-3 text-sm">Continue Shopping</Link>
        </div>
        <p className="mt-4 text-center text-xs text-[var(--text-muted)]">No account required — checkout as a guest.</p>
      </div>
    </div>
  );
}
