"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Sprout, Check } from "lucide-react";
import { siteConfig, categories } from "@/config/site";
import { VisaIcon, MastercardIcon, AmexIcon, DiscoverIcon, PaypalIcon, ApplePayIcon } from "@/components/ui/PaymentIcons";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="forest-section mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr_1.3fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]">
                <Sprout size={18} className="text-[var(--forest)]" />
              </span>
              <span className="font-[var(--font-display)] text-xl font-semibold text-[var(--bg)]">Seedhouse & Co.</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-white/60 max-w-xs">{siteConfig.description}</p>
            <div className="mt-6 space-y-2 text-sm text-white/70">
              <p className="flex items-center gap-2"><MapPin size={16} className="text-[var(--accent)]" /> 500 Madison Ave, Suite 18, New York, NY 10022</p>
              <p className="flex items-center gap-2"><Phone size={16} className="text-[var(--accent)]" /> {siteConfig.phone}</p>
              <p className="flex items-center gap-2"><Mail size={16} className="text-[var(--accent)]" /> {siteConfig.email}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">Shop</h3>
            <ul className="mt-4 space-y-2">
              {categories.map((cat) => (
                <li key={cat.id}><Link href={`/shop?cat=${cat.slug}`} className="text-sm text-white/70 hover:text-white transition-colors">{cat.name}</Link></li>
              ))}
              <li><Link href="/shop" className="text-sm text-white/70 hover:text-white transition-colors">All Products</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">Support</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/contact" className="text-sm text-white/70 hover:text-white">Contact Us</Link></li>
              <li><Link href="/faq" className="text-sm text-white/70 hover:text-white">FAQ</Link></li>
              <li><Link href="/garden-guide" className="text-sm text-white/70 hover:text-white">Garden Guide</Link></li>
              <li><Link href="/shipping" className="text-sm text-white/70 hover:text-white">Shipping</Link></li>
              <li><Link href="/returns" className="text-sm text-white/70 hover:text-white">Returns</Link></li>
              <li><Link href="/warranty" className="text-sm text-white/70 hover:text-white">Warranty</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">Newsletter</h3>
            <p className="mt-4 text-sm text-white/60">Growing tips and new arrivals. Get 15% off your first order.</p>
            {subscribed ? (
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
                <Check size={18} /> You are on the list.
              </div>
            ) : (
              <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (email) setSubscribed(true); }}>
                <label className="sr-only" htmlFor="footer-email">Email address</label>
                <input id="footer-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-white/40 focus:border-[var(--accent)]" />
                <button type="submit" className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--forest)] transition hover:bg-[var(--accent-bright)]">Subscribe</button>
              </form>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Payment brand marks">
              <VisaIcon />
              <MastercardIcon />
              <AmexIcon />
              <DiscoverIcon />
              <PaypalIcon />
              <ApplePayIcon />
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-white/50">&copy; {new Date().getFullYear()} {siteConfig.legal.companyName}. All rights reserved.</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <Link href="/privacy" className="text-xs text-white/50 hover:text-white">Privacy</Link>
              <Link href="/terms" className="text-xs text-white/50 hover:text-white">Terms</Link>
              <Link href="/cookie-policy" className="text-xs text-white/50 hover:text-white">Cookie Policy</Link>
              <Link href="/accessibility" className="text-xs text-white/50 hover:text-white">Accessibility</Link>
              <Link href="/prop65" className="text-xs text-white/50 hover:text-white">Prop 65 Warning</Link>
              <Link href="/privacy#ccpa" className="text-xs text-white/50 hover:text-white">Do Not Sell My Info</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
