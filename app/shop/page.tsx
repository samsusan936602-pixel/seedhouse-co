"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { categories } from "@/config/site";
import { products } from "@/lib/data/products";

function ShopContent() {
  const params = useSearchParams();
  const cat = params.get("cat") || "";
  const sort = params.get("sort") || "featured";

  const filtered = useMemo(() => {
    const list = cat ? products.filter((p) => p.categorySlug === cat) : [...products];
    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    else if (sort === "rated") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [cat, sort]);

  const activeCat = categories.find((c) => c.slug === cat);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav className="text-sm text-[var(--text-muted)]">
        <Link href="/" className="hover:text-[var(--forest)]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--forest)]">{activeCat ? activeCat.name : "Shop All"}</span>
      </nav>

      <h1 className="mt-4 font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)] sm:text-5xl">
        {activeCat ? activeCat.name : "All Products"}
      </h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        {filtered.length} {filtered.length === 1 ? "product" : "products"}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/shop" className={`rounded-full px-4 py-2 text-sm font-medium transition ${!cat ? "bg-[var(--forest)] text-white" : "border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/shop?cat=${c.slug}`} className={`rounded-full px-4 py-2 text-sm font-medium transition ${cat === c.slug ? "bg-[var(--forest)] text-white" : "border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]"}`}>{c.name}</Link>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-sm text-[var(--text-muted)]">Sort:</span>
        <select value={sort} onChange={(e) => { const u = new URL(window.location.href); u.searchParams.set("sort", e.target.value); window.location.href = u.toString(); }} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm">
          <option value="featured">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rated">Top Rated</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <p className="text-sm text-[var(--text-secondary)]">No products found.</p>
          <Link href="/shop" className="btn-primary rounded-full px-6 py-3 text-sm">View All Products</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (<ProductCard key={p.id} product={p} />))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-[var(--text-muted)]">Loading...</div>}>
      <ShopContent />
    </Suspense>
  );
}
