import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { categories } from "@/config/site";
import { products } from "@/lib/data/products";

const GUIDES = [
  { cat: "vegetable-seeds", title: "Starting Vegetables from Seed", readTime: "8 min read", tips: ["Start tomatoes and peppers indoors 6-8 weeks before last frost date.", "Use seed starting mix, not garden soil, for germination.", "Maintain soil temperature at 70-80°F for optimal germination.", "Harden off seedlings for 7-10 days before transplanting outdoors.", "Transplant on a cloudy day to reduce transplant shock." ] },
  { cat: "herb-seeds", title: "Growing Culinary Herbs", readTime: "6 min read", tips: ["Basil and cilantro prefer warm soil — direct sow after last frost.", "Mint is invasive — grow in containers to prevent spreading.", "Most herbs need 6+ hours of direct sun.", "Harvest herbs in the morning when oils are most concentrated.", "Dry herbs by hanging in small bunches in a well-ventilated area." ] },
  { cat: "flower-seeds", title: "Flower Gardening for Pollinators", readTime: "7 min read", tips: ["Plant a mix of annuals and perennials for continuous bloom.", "Group flowers in clusters of 3-5 for better pollinator visibility.", "Avoid pesticides — even organic ones can harm bees.", "Include native species whenever possible.", "Leave some bare soil for ground-nesting bees." ] },
  { cat: "starter-kits", title: "Getting Started with Grow Kits", readTime: "5 min read", tips: ["Follow the included instructions — each kit is calibrated for specific seeds.", "Keep soil consistently moist but not waterlogged during germination.", "Place kits in a warm, bright location or under grow lights.", "Thin seedlings once they develop true leaves.", "Transplant to larger containers or garden beds once roots fill the kit." ] },
  { cat: "garden-tools", title: "Essential Garden Tools for Beginners", readTime: "4 min read", tips: ["A hand trowel, pruners, and watering can cover most beginner needs.", "Choose tools with comfortable grips to reduce hand fatigue.", "Clean and dry tools after each use to prevent rust.", "Sharpen pruners regularly for clean cuts that heal quickly.", "Store tools indoors to extend their lifespan." ] },
  { cat: "grow-supplies", title: "Soil, Compost, and Fertilizer Basics", readTime: "9 min read", tips: ["Test your soil pH before planting — most vegetables prefer 6.0-7.0.", "Add compost annually to improve soil structure and fertility.", "Use balanced fertilizer (NPK 10-10-10) for general garden use.", "Compost needs a 30:1 carbon-to-nitrogen ratio for optimal decomposition.", "Avoid over-fertilizing — more is not better." ] },
];

export default function GardenGuidePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)] sm:text-5xl">Garden Guide</h1>
      <p className="mt-4 text-base leading-7 text-[var(--text-secondary)]">Practical growing advice for each product category — no fluff, just what works.</p>

      <div className="mt-12 space-y-12">
        {GUIDES.map((guide, i) => {
          const cat = categories.find((c) => c.slug === guide.cat);
          const catProduct = products.find((p) => p.categorySlug === guide.cat);
          return (
            <RevealOnScroll key={guide.cat} delay={i * 0.05}>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
                <div className="grid gap-6 sm:grid-cols-[1fr_2fr]">
                  {catProduct && (
                    <div className="bg-[var(--bg-secondary)] p-8"><img src={catProduct.images[0]} alt={guide.title} className="h-full w-full object-contain" loading="lazy" /></div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">{cat?.name}</span>
                      <span className="flex items-center gap-1 text-xs text-[var(--text-muted)]"><Clock size={12} /> {guide.readTime}</span>
                    </div>
                    <h2 className="mt-3 font-[var(--font-display)] text-2xl font-semibold text-[var(--forest)]">{guide.title}</h2>
                    <ul className="mt-4 space-y-2">
                      {guide.tips.map((tip, j) => (
                        <li key={j} className="flex gap-2 text-sm leading-6 text-[var(--text-secondary)]">
                          <span className="catalog-number text-[var(--accent)]/50 font-semibold">{j + 1}.</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                    <Link href={`/shop?cat=${guide.cat}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--forest)] hover:text-[var(--accent)]">
                      Shop {cat?.name} <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          );
        })}
      </div>
    </div>
  );
}
