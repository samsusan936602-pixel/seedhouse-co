import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { categories } from '@/config/site';
import type { Product } from '@/lib/api/types';

type SeedIndexProps = {
  products: Product[];
};

export function SeedIndex({ products }: SeedIndexProps) {
  return (
    <section className="seed-index" aria-labelledby="seed-index-heading">
      <div className="seed-index__intro">
        <p className="seed-ledger-kicker">The Seed Index</p>
        <h2 id="seed-index-heading">Six ways to start a garden.</h2>
        <p>Choose a category, then use the product detail to find the right variety and size.</p>
      </div>
      <div className="seed-index__list">
        {categories.map((category, index) => {
          const categoryProducts = products.filter((product) => product.categorySlug === category.slug);
          const specimen = categoryProducts.find((product) => product.images[0]);
          return (
            <Link key={category.id} href={`/shop?cat=${category.slug}`} className="seed-index-row">
              <span className="seed-index-row__number">{String(index + 1).padStart(2, '0')}</span>
              <span className="seed-index-row__title"><strong>{category.name}</strong><small>{categoryProducts.length} products</small></span>
              <span className="seed-index-row__description">{category.description}</span>
              <span className="seed-index-row__action"><ArrowUpRight size={20} aria-hidden="true" />{specimen && <img src={specimen.images[0]} alt="" />}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
