import { NextRequest, NextResponse } from "next/server";
import { products } from "@/lib/data/products";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const sort = searchParams.get("sort") || "featured";
  const category = searchParams.get("category");
  const limit = searchParams.get("limit");

  if (id) {
    const product = products.find((p) => p.id === id);
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(product);
  }

  let list = category ? products.filter((p) => p.categorySlug === category) : [...products];

  if (sort === "price-low") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-high") list.sort((a, b) => b.price - a.price);
  else if (sort === "rated") list.sort((a, b) => b.rating - a.rating);

  if (limit) list = list.slice(0, parseInt(limit, 10));

  return NextResponse.json(list);
}
