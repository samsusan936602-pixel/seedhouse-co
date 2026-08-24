import type { MetadataRoute } from "next";
import { siteConfig, categories } from "@/config/site";
import { products } from "@/lib/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const staticRoutes = [
    "", "/shop", "/about", "/contact", "/faq", "/garden-guide",
    "/privacy", "/terms", "/shipping", "/returns", "/refund",
    "/warranty", "/cookie-policy", "/prop65", "/accessibility",
    "/login", "/register", "/cart", "/checkout", "/search",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const productRoutes = products.map((p) => ({
    url: `${base}/product/${p.id}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${base}/shop?cat=${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes, ...categoryRoutes];
}
