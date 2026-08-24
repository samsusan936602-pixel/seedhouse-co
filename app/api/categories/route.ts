import { NextResponse } from "next/server";
import { categories } from "@/config/site";
import { products } from "@/lib/data/products";

export async function GET() {
  const result = categories.map((cat) => ({
    ...cat,
    productCount: products.filter((p) => p.categorySlug === cat.slug).length,
  }));
  return NextResponse.json(result);
}
