"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search as SearchIcon } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { products } from "@/lib/data/products";

function SearchContent() {
  const params = useSearchParams();
  const initialQ = params.get("q") || "";
  const [query, setQuery] = useState(initialQ);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products.filter((p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Search</h1>
      <div className="mt-6 flex items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3">
        <SearchIcon size={20} className="text-[var(--text-muted)]" />
        <input autoFocus type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search seeds, tools, kits..." className="flex-1 bg-transparent text-sm outline-none" />
      </div>
      {query && (
        <p className="mt-4 text-sm text-[var(--text-secondary)]">{results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;</p>
      )}
      {query && results.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm text-[var(--text-secondary)]">No products found. Try a different search term.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((p) => (<ProductCard key={p.id} product={p} />))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-[var(--text-muted)]">Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}
