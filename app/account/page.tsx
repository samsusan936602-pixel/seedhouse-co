"use client";

import Link from "next/link";
import { User, ShoppingBag, LogOut, Package } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth";
import { useCartStore } from "@/lib/store/cart";

export default function AccountPage() {
  const { user, logout, forgetDevice } = useAuthStore();
  const cartItems = useCartStore((s) => s.items);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-24">
        <User size={56} className="text-[var(--text-muted)]" />
        <div className="text-center">
          <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--forest)]">You are not signed in</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Sign in to view your account, or checkout as a guest.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="btn-primary rounded-full px-6 py-3 text-sm">Sign In</Link>
          <Link href="/register" className="btn-ghost rounded-full px-6 py-3 text-sm">Create Account</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[var(--forest)]">My Account</h1>
        <button onClick={logout} className="flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--danger)]">
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      <p className="mt-4 text-sm text-[var(--text-secondary)]">This profile is saved only in this browser. It does not sync across devices. Clearing browser data removes it.</p>
      <button onClick={forgetDevice} className="mt-3 text-sm underline">Delete my profile from this browser</button>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-glow)]">
              <User size={24} className="text-[var(--accent)]" />
            </div>
            <div>
              <p className="font-semibold text-[var(--forest)]">{user.name}</p>
              <p className="text-sm text-[var(--text-muted)]">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-glow)]">
              <ShoppingBag size={24} className="text-[var(--accent)]" />
            </div>
            <div>
              <p className="font-semibold text-[var(--forest)]">{cartItems.length} items in cart</p>
              <Link href="/cart" className="text-sm text-[var(--accent)] hover:underline">View cart</Link>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-glow)]">
              <Package size={24} className="text-[var(--accent)]" />
            </div>
            <div>
              <p className="font-semibold text-[var(--forest)]">Order History</p>
              <p className="text-sm text-[var(--text-muted)]">Local profiles do not sync order history. Your verified order reference is available on the checkout confirmation page. Contact support for order updates.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
