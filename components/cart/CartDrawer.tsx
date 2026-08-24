"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, X, Trash2, Plus, Minus } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/lib/store/cart";

export function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity } = useCartStore();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeCart} />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-[var(--bg)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Your Cart ({items.length})</h2>
              <button onClick={closeCart} aria-label="Close cart"><X size={22} className="text-[var(--text-secondary)]" /></button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                <ShoppingBag size={48} className="text-[var(--text-muted)]" />
                <p className="text-sm text-[var(--text-secondary)]">Your cart is empty</p>
                <Link href="/shop" onClick={closeCart} className="btn-primary rounded-full px-6 py-3 text-sm">Start Shopping</Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-5">
                  <div className="space-y-4">
                    {items.map((item) => (
                      <div key={`${item.productId}-${item.variantId}`} className="flex gap-3 border-b border-[var(--border-light)] pb-4">
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--surface)]">
                          <img src={item.image} alt={item.title} className="h-full w-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="line-clamp-2 text-sm font-semibold text-[var(--forest)]">{item.title}</p>
                          {item.variantTitle && item.variantTitle !== "Standard" && (
                            <p className="text-xs text-[var(--text-muted)]">{item.variantTitle}</p>
                          )}
                          <p className="text-sm font-bold text-[var(--forest)]">${item.price.toFixed(2)}</p>
                          <div className="mt-2 flex items-center gap-3">
                            <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-2 py-1">
                              <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} aria-label="Decrease"><Minus size={14} /></button>
                              <span className="text-sm font-medium">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)} aria-label="Increase"><Plus size={14} /></button>
                            </div>
                            <button onClick={() => removeItem(item.productId, item.variantId)} className="text-[var(--text-muted)] hover:text-[var(--danger)]" aria-label="Remove"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[var(--border)] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-[var(--text-secondary)]">Subtotal</span>
                    <span className="text-xl font-bold text-[var(--forest)]">${subtotal.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mb-4">Shipping calculated at checkout</p>
                  <div className="flex gap-3">
                    <Link href="/checkout" onClick={closeCart} className="flex-1 btn-primary rounded-full py-3 text-center text-sm">Checkout</Link>
                    <button onClick={closeCart} className="btn-ghost rounded-full px-5 py-3 text-sm">Continue</button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
