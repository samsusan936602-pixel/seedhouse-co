"use client";

import { SeedLedgerHero } from '@/components/home/SeedLedgerHero';
import { SeedIndex } from '@/components/home/SeedIndex';
import { EditorialProductRail } from '@/components/home/EditorialProductRail';
import { siteConfig } from '@/config/site';
import { products } from '@/lib/data/products';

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
          <p className="seed-ledger-kicker">From seed to garden</p>
          <h2>A little guidance to get growing.</h2>
          <p>Explore practical planting advice for your next growing season.</p>
        </div>
        <a href="/garden-guide" className="btn-primary whitespace-nowrap px-6 py-3 text-sm">Read the garden guide</a>
      </section>
    </>
  );
}
