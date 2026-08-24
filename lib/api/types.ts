export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: number;
  available: boolean;
  scent: string;
  size: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  categorySlug: string;
  rating: number;
  reviewCount: number;
  reviews: Review[];
  variants: ProductVariant[];
  sku: string;
  materials: string[];
  specs: Record<string, string>;
  source: string;
}
