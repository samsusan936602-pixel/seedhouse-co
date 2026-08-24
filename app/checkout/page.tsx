"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { siteConfig } from "@/config/site";

export default function CheckoutPage() {
  const { items, clear } = useCartStore();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [orderNum] = useState(() => "SDH-" + Date.now().toString().slice(-8));
  const [form, setForm] = useState({ email: "", firstName: "", lastName: "", phone: "", address: "", city: "", state: "", zip: "" });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal >= siteConfig.shipping.freeThreshold ? 0 : siteConfig.shipping.standardRate;
  const total = subtotal + shipping;

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-glow)]">
          <Check size={32} className="text-[var(--accent)]" />
        </div>
        <h1 className="mt-6 font-[var(--font-display)] text-3xl font-semibold text-[var(--forest)]">Order Placed</h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">Order number: <strong>{orderNum}</strong></p>
        <p className="mt-2 text-sm text-[var(--text-muted)]">A confirmation email has been sent to {form.email || "your email"}.</p>
        <Link href="/shop" className="mt-8 inline-block btn-primary rounded-full px-8 py-3 text-sm">Continue Shopping</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-24">
        <p className="text-sm text-[var(--text-secondary)]">Your cart is empty.</p>
        <Link href="/shop" className="btn-primary rounded-full px-8 py-3 text-sm">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Checkout</h1>

      <div className="mt-4 flex items-center gap-2 text-sm">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step >= s ? "bg-[var(--forest)] text-white" : "bg-[var(--bg-secondary)] text-[var(--text-muted)]"}`}>{s}</span>
            <span className={step >= s ? "text-[var(--forest)]" : "text-[var(--text-muted)]"}>{s === 1 ? "Contact" : s === 2 ? "Shipping" : "Review"}</span>
            {s < 3 && <ChevronRight size={14} className="text-[var(--text-muted)]" />}
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div>
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Contact Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input placeholder="First name" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} className="input-brand rounded-lg px-4 py-3" />
                <input placeholder="Last name" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} className="input-brand rounded-lg px-4 py-3" />
              </div>
              <input type="email" placeholder="Email address" value={form.email} onChange={(e) => set("email", e.target.value)} className="w-full input-brand rounded-lg px-4 py-3" />
              <input placeholder="Phone number" value={form.phone} onChange={(e) => set("phone", e.target.value)} className="w-full input-brand rounded-lg px-4 py-3" />
              <button onClick={() => setStep(2)} className="btn-primary rounded-full px-6 py-3 text-sm">Continue to Shipping</button>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Shipping Address</h2>
              <input placeholder="Street address" value={form.address} onChange={(e) => set("address", e.target.value)} className="w-full input-brand rounded-lg px-4 py-3" />
              <div className="grid gap-4 sm:grid-cols-3">
                <input placeholder="City" value={form.city} onChange={(e) => set("city", e.target.value)} className="input-brand rounded-lg px-4 py-3" />
                <input placeholder="State" value={form.state} onChange={(e) => set("state", e.target.value)} className="input-brand rounded-lg px-4 py-3" />
                <input placeholder="ZIP" value={form.zip} onChange={(e) => set("zip", e.target.value)} className="input-brand rounded-lg px-4 py-3" />
              </div>
              <p className="text-xs text-[var(--text-muted)]">US addresses only. We ship within the United States.</p>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-ghost rounded-full px-6 py-3 text-sm">Back</button>
                <button onClick={() => setStep(3)} className="btn-primary rounded-full px-6 py-3 text-sm">Review Order</button>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Review Your Order</h2>
              <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.variantId}`} className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-[var(--bg-secondary)]"><img src={item.image} alt={item.title} className="h-full w-full object-contain p-1" /></div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[var(--forest)]">{item.title}</p>
                      <p className="text-xs text-[var(--text-muted)]">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-[var(--forest)]">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm">
                <p className="font-semibold text-[var(--forest)]">Ship to: {form.firstName} {form.lastName}</p>
                <p className="text-[var(--text-secondary)]">{form.address}, {form.city}, {form.state} {form.zip}</p>
                <p className="text-[var(--text-secondary)]">{form.email} · {form.phone}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-ghost rounded-full px-6 py-3 text-sm">Back</button>
                <button onClick={() => { clear(); setSubmitted(true); }} className="flex-1 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--forest)] transition hover:bg-[var(--accent-bright)]">Place Order</button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-20 h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="font-[var(--font-display)] text-lg font-semibold text-[var(--forest)]">Order Summary</h3>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Subtotal</span><span className="font-medium">${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Shipping</span><span className="font-medium">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span></div>
            <div className="border-t border-[var(--border)] pt-2 flex justify-between text-base font-bold"><span className="text-[var(--forest)]">Total</span><span className="text-[var(--forest)]">${total.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
