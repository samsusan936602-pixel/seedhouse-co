import { NextRequest, NextResponse } from "next/server";
import { products } from "@/lib/data/products";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  if (!q.trim()) return NextResponse.json([]);

  const query = q.toLowerCase();
  const results = products.filter(
    (p) => p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
  );
  return NextResponse.json(results);
}
