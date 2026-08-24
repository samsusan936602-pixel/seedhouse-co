import Link from "next/link";
import { Sprout, Leaf, FlaskConical, MapPin } from "lucide-react";
import { products } from "@/lib/data/products";
import { siteConfig } from "@/config/site";

export default function AboutPage() {
  const showcase = products.slice(0, 3);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">About</p>
      <h1 className="mt-3 font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)] sm:text-5xl">Seedhouse &amp; Co.</h1>

      <div className="mt-8 space-y-6 text-base leading-8 text-[var(--text-secondary)]">
        <p>
          Seedhouse &amp; Co. is an online store for home gardeners. We source non-GMO seeds, starter kits, garden tools, and grow supplies from multiple suppliers across North America and list them in one place — with full specifications on every product page.
        </p>
        <p>
          Every product page includes germination rates, days to maturity, sun requirements, planting depth, and USDA zone information where applicable. The ingredient list and materials are right there. You decide what works for your garden.
        </p>
        <p>
          We do not make catalog-wide claims about &ldquo;premium quality&rdquo; or &ldquo;the best seeds.&rdquo; The specs tell the story. If a seed has an 85% germination rate, that is what we list. If a tool has a 1-year warranty, that is what we state.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Leaf, title: "Non-GMO Seeds", desc: "Untreated and open-pollinated varieties sourced from North American suppliers." },
          { icon: FlaskConical, title: "Tested Specs", desc: "Germination rates, days to maturity, and planting depth listed on every seed product." },
          { icon: MapPin, title: "US Shipping", desc: "Ships within the United States. Free shipping on orders over $75." },
        ].map((item, i) => (
          <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-glow)]">
              <item.icon size={20} className="text-[var(--accent)]" />
            </div>
            <h2 className="mt-4 font-[var(--font-display)] text-lg font-semibold text-[var(--forest)]">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {showcase.map((p) => (
          <Link key={p.id} href={`/product/${p.id}`} className="group block overflow-hidden rounded-xl bg-[var(--bg-secondary)]">
            <div className="aspect-square p-6"><img src={p.images[0]} alt={p.title} className="h-full w-full object-contain transition group-hover:scale-1.05" /></div>
          </Link>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-4">
        <Link href="/shop" className="btn-primary rounded-full px-7 py-3 text-sm">Shop Products</Link>
        <Link href="/garden-guide" className="btn-ghost rounded-full px-7 py-3 text-sm">Garden Guide</Link>
        <Link href="/contact" className="btn-ghost rounded-full px-7 py-3 text-sm">Contact Us</Link>
      </div>
    </div>
  );
}
