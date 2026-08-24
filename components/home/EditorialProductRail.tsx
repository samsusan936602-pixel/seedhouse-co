import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/lib/api/types';
import { guideTeasers } from './homeContent';

type EditorialProductRailProps = {
  products: Product[];
  allProducts: Product[];
};

export function EditorialProductRail({ products, allProducts }: EditorialProductRailProps) {
  return (
    <section className="seed-field-notes">
      <div className="seed-field-notes__heading">
        <div>
          <p className="seed-ledger-kicker">A considered edit</p>
          <h2>The field notes.</h2>
        </div>
        <Link href="/garden-guide" className="seed-ledger-text-link">Read the garden guide <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>

      <div className="seed-guide-grid">
        {guideTeasers.map((guide) => {
          const product = allProducts.find((item) => item.categorySlug === guide.categorySlug && item.images[0]);
          return (
            <Link key={guide.title} href={guide.href} className="seed-guide-card">
              <div className="seed-guide-card__visual">{product && <img src={product.images[0]} alt="" loading="lazy" />}</div>
              <p>{guide.readTime}</p>
              <h3>{guide.title}</h3>
              <span>Open guide <ArrowRight size={16} aria-hidden="true" /></span>
            </Link>
          );
        })}
      </div>

      <div className="seed-product-rail__heading">
        <h3>Start with these.</h3>
        <Link href="/shop" className="seed-ledger-text-link">View all products <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="carousel-track seed-product-rail">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>

      <aside className="seed-field-note">
        <p className="seed-ledger-kicker">The details matter</p>
        <h3>Know what goes in the ground.</h3>
        <p>Product pages list growing details, materials, and available options so you can choose with a little more confidence.</p>
        <Link href="/about" className="seed-ledger-light-link">How we choose the collection <ArrowRight size={17} aria-hidden="true" /></Link>
      </aside>
    </section>
  );
}
