# SITE-010 — Garden Seeds & Starter Kits

## 1. Brand Positioning

- **Brand Name**: Seedhouse & Co.
- **Domain**: seedhouse.shop
- **Target Audience**: Home gardeners aged 25-55, suburban/urban, beginner-to-intermediate, interested in edible gardens and sustainability
- **Brand Tone**: Practical, knowledgeable, grounded, encouraging
- **Competitors**: Burpee, Johnny's Seeds, Park Seed, True Leaf Market

## 2. Categories (6)

| # | Slug | Name | Description | Target Products |
|---|------|------|-------------|-----------------|
| 1 | vegetable-seeds | Vegetable Seeds | Heirloom and hybrid seeds for home vegetable gardens — tomatoes, peppers, lettuce, squash | 25 |
| 2 | herb-seeds | Herb Seeds | Culinary and medicinal herb seeds — basil, cilantro, mint, lavender, rosemary | 22 |
| 3 | flower-seeds | Flower Seeds | Annual and perennial flower seeds for cutting gardens and pollinator habitat | 22 |
| 4 | starter-kits | Starter Kits | All-in-one grow kits with seeds, soil discs, and containers for beginners | 20 |
| 5 | garden-tools | Garden Tools | Hand tools, pruners, trowels, and planting accessories | 22 |
| 6 | grow-supplies | Grow Supplies | Potting mix, compost bins, grow lights, and planters | 20 |

**Total target: 131 products (cap 30/category)**

## 3. Product Sourcing Plan

### Shopify Store Candidates (30+ to probe)
1. burpee.com
2. johnnyseeds.com
3. parkseed.com
4. trueleafmarket.com
5. botanicalinterests.com
6. seedsurvivors.com
7. rareseeds.com (Baker Creek)
8. territorialseed.com
9. highmowingseeds.com
10. ferry-morse.com
11. reneesgarden.com
12. swallowtailgardenseeds.com
13. outsidepride.com
14. edenbrothers.com
35. downtoearthdistributors.com
16. growershouse.com
17. htgsupply.com
18. gardeners.com (Gardener's Supply)
19. greatbiggreenhouse.com
20. nurserylive.com
21. springhillnursery.com
22. brentandbeckysbulbs.com
23. amflower.com
24. seedsofchange.com
25. westcoastseeds.com
26. veseys.com
27. stokeseeds.com
28. mcgregors.com
29. agrisupply.com
30. greenhousemegastore.com

### Strategy
- Probe all 30 stores with `/products.json?limit=1` first
- Only batch-fetch from stores returning HTTP 200
- 5s delay between requests, 3 retries
- Strict category filtering — reject non-garden products
- All images must be Shopify CDN

## 4. Design System

### Color Palette: Forest Green + Gold
| Token | Hex | Usage |
|-------|-----|-------|
| `--forest` | #1A3C2E | Primary background (dark sections), text |
| `--forest-light` | #2D5A43 | Hover states, secondary dark |
| `--forest-dark` | #0F2A1F | Deepest dark |
| `--gold` | #C9A227 | Accent, CTA buttons, highlights |
| `--gold-light` | #E0C25A | Hover, soft accent |
| `--gold-glow` | rgba(201,162,39,0.14) | Glow effects |
| `--linen` | #F5F2EB | Page background, warm canvas |
| `--linen-dark` | #E8E3D8 | Secondary background |
| `--surface` | #FFFFFF | Cards, elevated surfaces |
| `--text` | #1A3C2E | Body text (dark green) |
| `--text-secondary` | #4A6B5A | Secondary text |
| `--text-muted` | #7A9080 | Muted text |
| `--border` | rgba(26,60,46,0.12) | Borders |

### Differentiation from 9 existing sites
| Site | Palette |
|------|---------|
| 001 | 暖绿+米白 — different green family, no gold |
| 005 | 橄榄绿+暖白 — olive, not forest; no gold |
| 009 | Dark Teal+Amber — teal not green; amber not gold |
| **010** | **Forest #1A3C2E + Gold #C9A227 + Linen #F5F2EB** — distinct deep green + metallic gold |

### Typography (new fonts, not in 16 used)
- **Display**: Spectral (serif, editorial — Google Fonts)
- **Body**: Plus Jakarta Sans (sans-serif, modern — Google Fonts)

### Layout Rotation Pool Selections
| Dimension | Selected | Status |
|-----------|----------|--------|
| Hero | 极简编辑式 (Minimal Editorial) | ⬜ New |
| Categories | 下拉手风琴 (Dropdown Accordion) | ⬜ New |
| Products | 轮播 (Carousel) | ⬜ New |
| Navigation | 侧边栏 (Sidebar — compact left vertical) | ⬜ New |
| Animation | 磁吸hover (Magnetic Hover) | ⬜ New |

### Signature Design Feature
**Seed Catalog Aesthetic** — numbered entries, botanical editorial layout, specimen-card product display with Latin-style typography. Hero uses massive serif type with a single product specimen image. Categories expand like a seed catalog table of contents.

## 5. Homepage 8 Sections

| # | Section | Content |
|---|---------|---------|
| 1 | Minimal Editorial Hero | Massive Spectral headline "Grow food. Start here." + single product specimen image (right-aligned, large) + CTA "Shop seeds" + scroll indicator. Linen background, lots of whitespace. |
| 2 | Trust Bar | 4 items: US shipping / 7-day returns / Non-GMO seeds / Guest checkout — with lucide icons |
| 3 | Accordion Categories | 6 expandable rows (like seed catalog TOC). Each row: number + name + product count + expand to show description + image + "Shop this category" link |
| 4 | Featured Products Carousel | Horizontal scrolling carousel of 6-8 products with ProductCard. Left/right arrow buttons. Magnetic hover on cards. |
| 5 | Growing Guides | 3 educational articles: "Starting Tomatoes from Seed", "When to Plant Herbs", "Composting Basics" — with reading time, image, hover effect |
| 6 | Brand Story | "Every seed has a story." — 2 paragraphs about seed sourcing, germination testing, and what "non-GMO" means. Real product image. No fabricated founding story. |
| 7 | Product Gallery | 3 real product images in asymmetric layout. Links to product pages. |
| 8 | Newsletter | Gold accent bar. "Growing tips and new arrivals." Email form with success state. |

## 6. Feature Checklist

### Must Have
- [x] 6 categories with ≥20 products each
- [x] Sidebar navigation (left vertical, compact)
- [x] Sticky header (mobile) + sidebar (desktop)
- [x] CartDrawer centered modal
- [x] Guest checkout (no login required for cart/checkout)
- [x] Login/register/account pages (auth store)
- [x] Search page
- [x] 9 policy pages (terms, privacy, shipping, returns, refund, warranty, cookie, prop65, accessibility)
- [x] FAQ page
- [x] Garden guide page
- [x] Contact page
- [x] About page
- [x] 6 SVG payment icon components
- [x] Header User icon (login/account)
- [x] ProductCard h-full + flex-col + mt-auto
- [x] Variants: find(v=>v.available) default
- [x] Variants: scent+size separated (for garden: variety + size)
- [x] CookieBanner necessary-only
- [x] Checkout demo disabled
- [x] reviewCount === reviews.length

### Not Implementing
- Real payment processing
- Real user authentication backend
- Real product reviews
- AWS deployment (waiting for credentials)

## 7. Differentiation Declaration

| Dimension | Site-009 (latest) | SITE-010 |
|-----------|-------------------|----------|
| Hero | Grid Collage (4-tile mosaic) | Minimal Editorial (big serif + single specimen) |
| Categories | Large feature cards stacked | Dropdown Accordion (catalog TOC style) |
| Products | Masonry waterfall | Horizontal Carousel |
| Navigation | Floating capsule | Left Sidebar (desktop) / sticky bar (mobile) |
| Animation | RevealOnScroll + staggered + accordion | RevealOnScroll + Magnetic hover |
| Colors | Dark Teal + Amber | Forest Green + Gold + Linen |
| Fonts | Newsreader + Manrope | Spectral + Plus Jakarta Sans |
| Section order | Hero→Trust→Cat→Feat→Ingredient→Story→Gallery→News | Hero→Trust→Cat→Feat→Guides→Story→Gallery→News |
| Card radius | Mixed (sharp images, rounded controls) | Full rounded (warm, organic) |
| Signature | Grid Collage mosaic | Seed Catalog editorial aesthetic |

## 8. Quality Checklist (BUILD-STANDARDS compliance)
- [x] SITE-PLAN.md created
- [x] Brand name determined (Seedhouse & Co.)
- [x] 6 categories defined with target product counts
- [x] Product sourcing plan with 30 Shopify stores
- [x] Homepage 8 sections with specific copy
- [x] Design system: colors + fonts selected (differentiation >60%)
- [x] No fabricated reviews or founding stories
- [x] All layout selections from rotation pool (unused)
- [x] Signature design feature defined
