# Seed Ledger Homepage Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generic catalog-style Seedhouse homepage with a distinctive, conversion-oriented Seed Ledger experience while preserving the existing product data, routes, compliance copy, and brand constraints.

**Architecture:** The page remains a client component because its garden-path chooser and existing newsletter form need local state. Split the new experience into small home-only components: a data-only content module, an interactive hero/pathfinder, a catalog-index section, and an editorial product rail. `app/page.tsx` becomes composition glue; `globals.css` receives only reusable Seed Ledger utility classes.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind v4, Framer Motion 11, lucide-react, existing Shopify-CDN product data.

**Design decision:** Proceed without an ImageGen concept because the built-in generation endpoint returned repeatable network errors and no `OPENAI_API_KEY` is configured for the local fallback. Implement the approved direct-design fallback: deep Forest opening field, gold catalog index, a three-path garden chooser, linen product index, and product-led editorial modules. No new generated or stock assets are introduced.

---

## File structure

| File | Responsibility |
| --- | --- |
| `app/page.tsx` | Compose homepage sections and retain newsletter success state. |
| `components/home/SeedLedgerHero.tsx` | Accessible interactive hero and three garden paths that point to real category routes. |
| `components/home/SeedIndex.tsx` | Large numbered category index populated from `config/site.ts` and real product images. |
| `components/home/EditorialProductRail.tsx` | Product-led supporting section using existing `ProductCard` and source product data. |
| `components/home/homeContent.ts` | Typed garden-path and guide copy; contains no invented reviews, people, or company history. |
| `app/globals.css` | Token-aligned Seed Ledger layout, texture, focus, and responsive rules. |
| `scripts/audit-homepage.cjs` | Source-level regression checks for required compliance and visual constraints. |

## Constraints to preserve

- Use Forest `#1A3C2E`, Gold `#C9A227`, Spectral, and Plus Jakarta Sans; do not change the root design system.
- Render only existing Shopify CDN product images. Do not add Unsplash, synthetic hero images, testimonials, ratings, founder claims, or new product facts.
- Keep `returnsWindowDays` as the source for the return period and retain guest checkout, US-only shipping, and the $75 free-shipping threshold.
- Do not change `Header`, `Footer`, checkout, policy pages, cart behavior, product-card internals, routes, or product data.
- All interactive navigation must be real `Link` navigation; the path chooser must work with mouse, keyboard, and screen readers.

### Task 1: Establish homepage regression checks

**Files:**
- Create: `scripts/audit-homepage.cjs`
- Modify: `package.json`

- [ ] **Step 1: Write the failing homepage source check**

Create `scripts/audit-homepage.cjs` with the following assertions before adding any new home components:

```js
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'app', 'page.tsx'), 'utf8');
const homeContent = fs.readFileSync(path.join(root, 'components', 'home', 'homeContent.ts'), 'utf8');
const config = fs.readFileSync(path.join(root, 'config', 'site.ts'), 'utf8');
const required = [
  'SeedLedgerHero',
  'SeedIndex',
  'EditorialProductRail',
  'returnsWindowDays',
  'shop?cat=vegetable-seeds',
  'shop?cat=flower-seeds',
  'shop?cat=herb-seeds',
];
const forbidden = ['unsplash.com', 'reviewCount:', '4.8/5', 'verified reviews', 'Founded in'];
const failures = [
  ...required.filter((token) => !(page + homeContent).includes(token)).map((token) => `missing: ${token}`),
  ...forbidden.filter((token) => (page + homeContent).includes(token)).map((token) => `forbidden: ${token}`),
  ...(config.includes('returnsWindowDays: 7') ? [] : ['returnsWindowDays must remain 7']),
];
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('Homepage source audit: PASS');
```

- [ ] **Step 2: Add a runnable command and prove the check fails**

Add this package script, keeping all existing scripts unchanged:

```json
"audit:homepage": "node scripts/audit-homepage.cjs"
```

Run:

```powershell
npm run audit:homepage
```

Expected: exit code `1` and missing component tokens, because the new components do not yet exist.

### Task 2: Define editorial content and garden paths

**Files:**
- Create: `components/home/homeContent.ts`

- [ ] **Step 1: Create a typed, fact-safe content module**

```ts
export type GardenPath = {
  id: 'kitchen' | 'pollinator' | 'windowsill';
  number: string;
  title: string;
  description: string;
  href: string;
  categorySlug: 'vegetable-seeds' | 'flower-seeds' | 'herb-seeds';
};

// Import only as a type in components that receive real product data.
// import type { Product } from '@/lib/api/types';

export const gardenPaths: GardenPath[] = [
  { id: 'kitchen', number: '01', title: 'Kitchen Garden', description: 'Vegetables for everyday meals, from tomatoes to leafy greens.', href: '/shop?cat=vegetable-seeds', categorySlug: 'vegetable-seeds' },
  { id: 'pollinator', number: '02', title: 'Pollinator Patch', description: 'Flower seeds for color, cut stems, and garden visitors.', href: '/shop?cat=flower-seeds', categorySlug: 'flower-seeds' },
  { id: 'windowsill', number: '03', title: 'Windowsill Herbs', description: 'Culinary herbs sized for a bright sill or small container.', href: '/shop?cat=herb-seeds', categorySlug: 'herb-seeds' },
];

export const guideTeasers = [
  { title: 'Starting Tomatoes from Seed', readTime: '6 min read', href: '/garden-guide', categorySlug: 'vegetable-seeds' },
  { title: 'When to Plant Herbs', readTime: '4 min read', href: '/garden-guide', categorySlug: 'herb-seeds' },
  { title: 'Composting Basics', readTime: '8 min read', href: '/garden-guide', categorySlug: 'grow-supplies' },
] as const;
```

- [ ] **Step 2: Check the module is type-safe**

Run:

```powershell
npx tsc --noEmit
```

Expected: exit code `0`; no product data or route is modified.

### Task 3: Build the interactive Seed Ledger hero

**Files:**
- Create: `components/home/SeedLedgerHero.tsx`

- [ ] **Step 1: Build the component around real category imagery and real links**

Implement a client component with this public API:

```ts
type SeedLedgerHeroProps = {
  products: Product[];
  returnsWindowDays: number;
  freeShippingThreshold: number;
};
```

Begin the component file with:

```ts
"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '@/lib/api/types';
import { gardenPaths } from './homeContent';
```

The component must:

1. import `Link`, `ArrowUpRight`, `ArrowRight`, and `motion`;
2. initialize `activePathId` to `'kitchen'`;
3. resolve the artwork with `products.find((product) => product.categorySlug === activePath.categorySlug && product.images[0])`;
4. render the exact H1 `Plant a season worth remembering.`;
5. render each garden path as a native `<button type="button">` using `aria-pressed={activePath.id === path.id}` and an accessible label; selecting it updates only the active product artwork and copy;
6. render exactly one primary `Link` to `activePath.href` with the label `Begin with your garden`;
7. render the existing operational facts in a compact semantic list: `US shipping only`, `{returnsWindowDays}-day eligible returns`, and `Free US shipping over ${freeShippingThreshold}`;
8. guard the image with a conditional and use `alt={activeProduct.title}`; never use a fallback external URL.

Use the following section skeleton to keep the hierarchy stable:

```tsx
<section className="seed-ledger-hero">
  <div className="seed-ledger-hero__index" aria-hidden="true">01 — 03</div>
  <div className="seed-ledger-hero__copy">...</div>
  <div className="seed-ledger-hero__pathfinder" aria-label="Choose a garden starting point">...</div>
  <figure className="seed-ledger-hero__specimen">...</figure>
</section>
```

- [ ] **Step 2: Run the source audit to verify the first expected failure**

Run:

```powershell
npm run audit:homepage
```

Expected: it still fails because `app/page.tsx` has not imported or rendered the component yet.

### Task 4: Replace the accordion with the Seed Index

**Files:**
- Create: `components/home/SeedIndex.tsx`
- Modify: `app/page.tsx:111-175`

- [ ] **Step 1: Implement a non-accordion catalog index**

Create `SeedIndex` with this API:

```ts
type SeedIndexProps = {
  products: Product[];
};
```

Start the component with:

```ts
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { categories } from '@/config/site';
import type { Product } from '@/lib/api/types';
```

Map the existing `categories` array in its defined order. For every category, find the first matching product image and render one full-width `Link` to `/shop?cat=${category.slug}`. Each row must include a two-digit catalog number, name, product count calculated with `products.filter`, description, `ArrowUpRight`, and one conditional product image. Do not create a separate card grid or a collapsible state.

- [ ] **Step 2: Replace state and imports made obsolete by the old accordion**

In `app/page.tsx`, remove `useState`, `AnimatePresence`, `ChevronDown`, `openAccordion`, and the full Section 3 accordion block. Keep `useMemo`, `Link`, the product data imports, and existing navigation routes. Import and render:

```tsx
<SeedIndex products={products} />
```

Expected outcome: the homepage has no expanding category panel, and every category remains visible and one-click accessible.

- [ ] **Step 3: Verify compile-time and source-level behavior**

Run:

```powershell
npx tsc --noEmit
npm run audit:homepage
```

Expected: TypeScript succeeds; audit may still fail until Task 6 composes every required home component.

### Task 5: Create the product-led supporting rail

**Files:**
- Create: `components/home/EditorialProductRail.tsx`
- Modify: `app/page.tsx:177-298`

- [ ] **Step 1: Implement a product rail with no invented proof elements**

Create a server-safe presentational component:

```ts
type EditorialProductRailProps = {
  products: Product[];
};
```

Start the component with:

```ts
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/lib/api/types';
import { guideTeasers } from './homeContent';
```

Render:

- heading: `The field notes.`;
- a `Link` to `/garden-guide` labelled `Read the garden guide`;
- three guide teasers from `guideTeasers`, each using its matching existing product image as a visual lead-in;
- a `carousel-track` containing the first eight input products rendered through the existing `ProductCard` component;
- a full-width Forest note whose copy states only that product pages list growing and material details, with a `Link` to `/about` labelled `How we choose the collection`.

Do not render ratings, review counts, testimonials, supplier-brand claims, delivery promises beyond `siteConfig`, or any new images.

- [ ] **Step 2: Remove the redundant old supporting sections**

In `app/page.tsx`, remove the existing Section 4 carousel, Section 5 guide-card grid, Section 6 brand-story data panel, and Section 7 product gallery. Render one `EditorialProductRail` in their place. Keep the newsletter section and `NewsletterForm` exactly functional.

- [ ] **Step 3: Verify no interactive HTML regression was introduced**

Run:

```powershell
npm run lint
```

Expected: exit code `0`; no nested button/link violations and no unused imports.

### Task 6: Compose the new homepage and add visual-system CSS

**Files:**
- Modify: `app/page.tsx:1-320`
- Modify: `app/globals.css:1-145`

- [ ] **Step 1: Make `app/page.tsx` composition-only**

Retain `NewsletterForm`, but reduce the page component to the following data derivation and section order:

```tsx
const featuredProducts = useMemo(() => products.slice(0, 8), []);

return (
  <>
    <SeedLedgerHero
      products={products}
      returnsWindowDays={siteConfig.returnsWindowDays}
      freeShippingThreshold={siteConfig.shipping.freeThreshold}
    />
    <SeedIndex products={products} />
    <EditorialProductRail products={featuredProducts} />
    <section className="seed-ledger-newsletter">...</section>
  </>
);
```

Import the three new components. Remove all imports that only served the deleted hero, trust bar, accordion, guides, story, and gallery. Preserve `Check`, `Link`, and the `NewsletterForm` semantics.

- [ ] **Step 2: Add reusable Seed Ledger classes at the end of `app/globals.css`**

Add styles with these non-negotiable properties:

```css
.seed-ledger-hero { background: var(--forest); color: var(--bg); display: grid; min-height: min(780px, calc(100svh - 72px)); }
.seed-ledger-hero__copy h1 { font-family: var(--font-display); font-size: clamp(3.8rem, 8vw, 8.5rem); line-height: .86; letter-spacing: -.055em; }
.seed-ledger-path { border-top: 1px solid rgba(245,242,235,.24); text-align: left; }
.seed-ledger-path[aria-pressed='true'] { color: var(--accent); }
.seed-index-row { display: grid; grid-template-columns: 5rem minmax(0,1fr) minmax(16rem,.9fr) 10rem; border-top: 1px solid var(--border); }
.seed-index-row:hover { background: var(--surface-elevated); }
```

Use no gradients, no rounded-card layout for primary sections, and no fixed-position layout other than existing approved utilities. Add a `@media (max-width: 768px)` rule that collapses the hero to one column, turns `seed-index-row` into two columns, preserves a 44px minimum path button height, and prevents horizontal overflow.

- [ ] **Step 3: Run the completed static quality gate**

Run:

```powershell
npm run audit:homepage
npm run lint
npx tsc --noEmit
```

Expected: every command exits `0`; the audit prints `Homepage source audit: PASS`.

### Task 7: Build, browser-verify, and audit the requested experience

**Files:**
- No source changes unless this verification exposes a concrete defect.

- [ ] **Step 1: Build the production bundle**

Run:

```powershell
npm run build
```

Expected: Next.js build exits `0` with no invalid-route or TypeScript errors.

- [ ] **Step 2: Verify HTTP availability using the required Node client**

Run:

```powershell
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3210,path:'/',timeout:120000},res=>{console.log('HOME:',res.statusCode);res.resume();res.on('end',()=>process.exit(res.statusCode===200?0:1));});req.on('error',e=>{console.error(e.message);process.exit(1)});req.on('timeout',()=>{console.error('TIMEOUT');req.destroy();process.exit(1)});"
```

Expected: `HOME: 200`. Do not use PowerShell `Invoke-WebRequest`.

- [ ] **Step 3: Perform desktop and mobile browser checks**

At desktop width `1440px`, confirm: Forest hero is the first surface; the H1, a path selector, primary CTA, actual product image, and operational facts are visible without scrolling; selecting each path changes the selected state and CTA destination.

At mobile width `390px`, confirm: no horizontal overflow; each path is keyboard-focusable and at least 44px high; the hero image is present but does not hide the CTA; catalog rows remain readable and links navigate correctly.

- [ ] **Step 4: Capture and inspect screenshots**

Save the desktop and mobile captures under `output/playwright/seed-ledger-desktop.png` and `output/playwright/seed-ledger-mobile.png`. Inspect both before handoff for clipped headings, duplicate fixed layers, weak contrast, broken images, accidental rounded-card grids, or any new false claim.

### Task 8: Re-run the existing factory audit and record the external ImageGen issue

**Files:**
- Modify: `HANDOFF.md` only if the redesign is accepted and verified.

- [ ] **Step 1: Run the existing audit**

Run:

```powershell
node audit-full.cjs
```

Expected: the existing audit remains at `78/78 PASS`, with no regressions to product image, return window, policy, or route requirements.

- [ ] **Step 2: Record a concise handoff note after all checks pass**

Append only these verifiable facts to `HANDOFF.md`: homepage was redesigned as Seed Ledger; the original eight homepage sections became four composed sections; all verification commands and their dates; built-in ImageGen returned a network error; direct-design fallback was used; no generated asset was shipped. Do not state that ImageGen was fixed unless a successful generation was observed.

## Verification matrix

| Requirement | Proof |
| --- | --- |
| Distinctive homepage | Browser screenshots show Forest Seed Ledger hero, path selector, and numbered Seed Index. |
| Real product imagery only | `audit-full.cjs` plus visual inspection; components use `products[].images[0]`. |
| No fabricated social proof | `audit:homepage` forbidden-token check and browser copy review. |
| 7-day policy consistency | `siteConfig.returnsWindowDays` passes source audit; hero derives its label from the value. |
| Functional conversion routes | Desktop/mobile click checks for each path and primary CTA. |
| Production readiness | `lint`, `tsc --noEmit`, `build`, Node HTTP check, and `audit-full.cjs`. |

## Self-review

- **Coverage:** Tasks 1–2 establish guardrails and factual content; Tasks 3–6 implement the distinct hierarchy and interactions; Tasks 7–8 provide functional, visual, production, and factory-level verification.
- **No placeholders:** Every implementation task names exact files, required component APIs, critical markup/classes, copy, and commands.
- **Consistency:** `SeedLedgerHero`, `SeedIndex`, and `EditorialProductRail` have the same names in file structure, audit, composition, and verification tasks.
