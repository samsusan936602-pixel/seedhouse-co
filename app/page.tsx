"use client";

import { useState } from 'react';
import { Check } from 'lucide-react';
import { SeedLedgerHero } from '@/components/home/SeedLedgerHero';
import { SeedIndex } from '@/components/home/SeedIndex';
import { EditorialProductRail } from '@/components/home/EditorialProductRail';
import { siteConfig } from '@/config/site';
import { products } from '@/lib/data/products';

function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  if (subscribed) {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-[var(--forest)]">
        <Check size={18} aria-hidden="true" />
        You are on the list. Check your inbox for 15% off.
      </div>
    );
  }

  return (
    <form className="flex w-full max-w-md flex-col gap-3 sm:flex-row" onSubmit={(event) => { event.preventDefault(); if (email) setSubscribed(true); }}>
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="min-w-0 flex-1 border border-[var(--forest)]/20 bg-white px-5 py-3 text-sm outline-none transition focus:border-[var(--forest)] focus:ring-2 focus:ring-[var(--accent-glow)]" />
      <button type="submit" className="btn-primary whitespace-nowrap px-6 py-3 text-sm">Join the list</button>
    </form>
  );
}

export default function Home() {
  return (
    <>
      <SeedLedgerHero
        returnsWindowDays={siteConfig.returnsWindowDays}
        freeShippingThreshold={siteConfig.shipping.freeThreshold}
      />
      <SeedIndex products={products} />
      <EditorialProductRail products={products.slice(0, 8)} allProducts={products} />
      <section className="seed-ledger-newsletter">
        <div>
          <p className="seed-ledger-kicker">Seasonal dispatch</p>
          <h2>Growing tips, now and then.</h2>
          <p>Seasonal planting guides and new arrivals, sent with a first-order offer.</p>
        </div>
        <NewsletterForm />
      </section>
    </>
  );
}
