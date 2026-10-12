"use client";

import Link from "next/link";
import { MapPin, Mail, Sprout } from "lucide-react";
import { siteConfig, categories } from "@/config/site";
import { VisaIcon, MastercardIcon, AmexIcon, DiscoverIcon, PaypalIcon, ApplePayIcon } from "@/components/ui/PaymentIcons";

export function Footer() {

  return (
    <footer className="forest-section mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr_1.3fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]">
                <Sprout size={18} className="text-[var(--forest)]" />
              </span>
              <span className="font-[var(--font-display)] text-xl font-semibold text-[var(--bg)]">ERIC MAVORA INC</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-white/60 max-w-xs">{siteConfig.description}</p>
            <div className="mt-6 space-y-2 text-sm text-white/70">
              <p className="flex items-center gap-2"><MapPin size={16} className="text-[var(--accent)]" /> 98 N 900 W, Provo, UT 84601</p>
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
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">Here to help</h3>
            <p className="mt-4 text-sm text-white/60">Questions about our seeds and garden supplies?</p>
            <a href={`mailto:${siteConfig.email}`} className="mt-4 inline-block text-sm text-white underline">{siteConfig.email}</a>
            <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Payment brand marks">
              <VisaIcon />
              <MastercardIcon />
              <AmexIcon />
              <DiscoverIcon />
              <PaypalIcon />
              <ApplePayIcon />
            </div>
            <p className="mt-2 text-xs text-white/60">Visa, Mastercard, American Express and Discover are available for card payments. Other brand marks are shown for reference only.</p>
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
