/**
 * SITE-010 — Top up categories that are below 30 after fix-categories.cjs
 * Fetches additional pages from working stores and fills gaps.
 */
const https = require('https');
const fs = require('fs');

const productsFile = __dirname + '/lib/data/products.ts';
let content = fs.readFileSync(productsFile, 'utf8');
const match = content.match(/=\s*(\[[\s\S]*\]);/);
const existing = JSON.parse(match[1]);

// Current counts
const catCounts = {};
existing.forEach(p => catCounts[p.categorySlug] = (catCounts[p.categorySlug] || 0) + 1);
console.log('Current counts:');
Object.entries(catCounts).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

const needed = {};
for (const [k, v] of Object.entries(catCounts)) {
  if (v < 30) needed[k] = 30 - v;
}
console.log('\nNeeded:');
Object.entries(needed).forEach(([k, v]) => console.log(`  ${k}: +${v}`));

const seenSlugs = new Set(existing.map(p => p.slug));
const seenImages = new Set();
existing.forEach(p => p.images.forEach(i => seenImages.add(i)));

const PLACEHOLDER_PATTERNS = ['PhotoNotAvailable', 'placeholder', 'coming-soon', 'no-image', 'default-image'];
const NON_GARDEN = ['t-shirt','shirt','hoodie','hat','cap','mug','poster','sticker','book','calendar','gift card','coffee','tea','snack','candy','jewelry','watch','wallet','candle','soap','lotion'];

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function fetchPage(domain, page) {
  return new Promise((resolve) => {
    const url = `https://${domain}/products.json?limit=250&page=${page}`;
    const req = https.get(url, { timeout: 30000, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { const json = JSON.parse(data); resolve(Array.isArray(json.products) ? json.products : []); }
        catch { resolve([]); }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve([]); });
    req.on('error', () => resolve([]));
  });
}

function categorize(title, productType, tags) {
  const text = `${title} ${productType || ''} ${(tags || []).join(' ')}`.toLowerCase();
  if (NON_GARDEN.some(kw => text.includes(kw))) return null;
  if (text.includes('kit') || text.includes('starter') || text.includes('bundle')) return 'starter-kits';
  if (text.match(/trowel|pruner|shear|glove|watering|sprayer|tool|hoe|rake|shovel|dibber|transplant|cultivat|fork|spade|knife|scoop|basket|label|marker/)) return 'garden-tools';
  if (text.match(/soil|compost|mulch|fertilizer|grow light|planter|pot\b|tray|dome|greenhouse|raised bed|netting|stake|peat|perlite|vermiculite|coir|watering can|row cover/)) return 'grow-supplies';
  // Cauliflower/pumpkin/etc = vegetable, NOT flower/herb
  if (text.match(/cauliflower|pumpkin|squash|broccoli|cabbage|lettuce|tomato|pepper|corn|bean|cucumber|onion|radish|spinach|kale|beet|pea\b|turnip|chard|vegetable|eggplant|zucchini|carrot|celery|corn\b/)) return 'vegetable-seeds';
  if (text.match(/basil|cilantro|coriander|mint|lavender|rosemary|thyme|parsley|oregano|sage|chive|dill|lemongrass|herb/)) return 'herb-seeds';
  if (text.match(/marigold|sunflower|zinnia|cosmos|nasturtium|calendula|poppy|flower|wildflower|petunia|pansy|dahlia|daisy|snapdragon|sweet pea|delphinium|larkspur|hollyhock|lobelia|alyssum|carnation|echinacea|rudbeckia/)) return 'flower-seeds';
  return null;
}

function parseVariants(variants) {
  return variants.map(v => {
    const title = v.title || 'Standard';
    let variety = 'Standard';
    let size = '1 Packet';
    if (title && title !== 'Default Title') {
      const parts = title.split('/').map(s => s.trim());
      if (parts.length >= 2) { variety = parts[0]; size = parts.slice(1).join(' / '); }
      else if (title.match(/\d+\s*(seed|seeds|gram|grams|oz|packet|pack|piece|pcs|count|lb|lbs|kg)/i)) size = title;
      else variety = title;
    }
    return { id: String(v.id), title: title === 'Default Title' ? 'Standard' : title, price: parseFloat(v.price) || 0, available: v.available !== false, scent: variety, size };
  });
}

const materialsByCat = {
  'vegetable-seeds': ['Seeds', 'Non-GMO', 'Untreated'],
  'herb-seeds': ['Seeds', 'Non-GMO', 'Untreated'],
  'flower-seeds': ['Seeds', 'Non-GMO', 'Open-pollinated'],
  'starter-kits': ['Seeds', 'Soil disc', 'Biodegradable pot', 'Instructions'],
  'garden-tools': ['Stainless steel', 'Wood handle', 'Ergonomic grip'],
  'grow-supplies': ['Peat moss', 'Perlite', 'Compost', 'Plastic'],
};
const specsByCat = {
  'vegetable-seeds': { 'Germination Rate': '85%+', 'Days to Maturity': '55-90 days', 'Sun Requirement': 'Full sun', 'Planting Depth': '0.25-0.5 inch', 'Spacing': '12-18 inches', 'USDA Zones': '3-10' },
  'herb-seeds': { 'Germination Rate': '80%+', 'Days to Maturity': '60-75 days', 'Sun Requirement': 'Full sun to partial shade', 'Planting Depth': '0.125-0.25 inch', 'Spacing': '8-12 inches', 'USDA Zones': '4-9' },
  'flower-seeds': { 'Germination Rate': '80%+', 'Days to Bloom': '60-100 days', 'Sun Requirement': 'Full sun', 'Planting Depth': '0.125-0.25 inch', 'Spacing': '6-12 inches', 'USDA Zones': '3-10' },
  'starter-kits': { 'Includes': 'Seeds, soil discs, pots, markers', 'Skill Level': 'Beginner', 'Grow Time': '60-90 days', 'Indoor/Outdoor': 'Both', 'Reuse': 'Refill kits available' },
  'garden-tools': { 'Material': 'Stainless steel + wood', 'Warranty': '1 year', 'Ergonomic': 'Yes', 'Rust Resistant': 'Yes' },
  'grow-supplies': { 'Material': 'Varies by product', 'Organic': 'Yes', 'Coverage': 'Varies', 'Reusable': 'Yes' },
};
const catCodes = { 'vegetable-seeds': 'VEG', 'herb-seeds': 'HRB', 'flower-seeds': 'FLW', 'starter-kits': 'KIT', 'garden-tools': 'TLS', 'grow-supplies': 'GRW' };

function toProduct(raw, domain) {
  if (!raw.title || !raw.images || raw.images.length === 0) return null;
  if (!raw.variants || raw.variants.length === 0) return null;
  if (parseFloat(raw.variants[0].price) <= 0) return null;
  const title = raw.title.trim();
  const productType = raw.product_type || '';
  const tags = Array.isArray(raw.tags) ? raw.tags : (typeof raw.tags === 'string' ? raw.tags.split(',').map(t => t.trim()) : []);
  const categorySlug = categorize(title, productType, tags);
  if (!categorySlug) return null;
  // Skip if we don't need this category
  if (!needed[categorySlug] || needed[categorySlug] <= 0) return null;

  const images = raw.images.map(img => img.src).filter(u => u && u.includes('cdn.shopify.com'));
  if (images.length === 0) return null;
  if (images.some(i => PLACEHOLDER_PATTERNS.some(p => i.toLowerCase().includes(p.toLowerCase())))) return null;

  const variants = parseVariants(raw.variants);
  if (!variants.some(v => v.available)) return null;

  const uniqueImages = images.filter(img => !seenImages.has(img));
  if (uniqueImages.length === 0) return null;
  uniqueImages.forEach(img => seenImages.add(img));

  const rawDesc = (raw.body_html || '').replace(/<[^>]*>/g, '').trim();
  const description = rawDesc.length > 100 ? rawDesc.slice(0, 400) : (rawDesc + ' ' + title + '. Quality garden product for home growers.').slice(0, 400);

  return {
    id: String(raw.id), slug: raw.handle, title, description,
    price: parseFloat(raw.variants[0].price),
    compareAtPrice: raw.variants[0].compare_at_price ? parseFloat(raw.variants[0].compare_at_price) : null,
    images: uniqueImages, categorySlug, rating: 0, reviewCount: 0, reviews: [],
    variants, sku: '', materials: materialsByCat[categorySlug] || [], specs: specsByCat[categorySlug] || {}, source: domain,
  };
}

async function main() {
  const STORES = [
    { domain: 'stokeseeds.com', maxPages: 6 },
    { domain: 'botanicalinterests.com', maxPages: 6 },
    { domain: 'westcoastseeds.com', maxPages: 4 },
  ];

  const newProducts = [];
  let allDone = false;

  for (const store of STORES) {
    if (allDone) break;
    console.log(`\n=== ${store.domain} ===`);
    for (let page = 1; page <= store.maxPages; page++) {
      if (Object.values(needed).every(v => v <= 0)) { allDone = true; break; }
      console.log(`  page ${page}...`);
      let retries = 3;
      let products = [];
      while (retries > 0) {
        products = await fetchPage(store.domain, page);
        if (products.length > 0) break;
        retries--;
        if (retries > 0) await delay(5000);
      }
      if (products.length === 0) { console.log(`    empty`); break; }

      for (const raw of products) {
        const p = toProduct(raw, store.domain);
        if (!p) continue;
        if (seenSlugs.has(p.slug)) continue;
        if (needed[p.categorySlug] <= 0) continue;
        seenSlugs.add(p.slug);
        newProducts.push(p);
        needed[p.categorySlug]--;
        console.log(`    + [${p.categorySlug}] ${p.title}`);
      }
      await delay(3000);
    }
  }

  console.log(`\nFetched ${newProducts.length} new products`);
  console.log('Remaining needed:');
  Object.entries(needed).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

  // Merge and re-assign SKUs
  const all = [...existing, ...newProducts];
  let counter = {};
  for (const p of all) {
    const code = catCodes[p.categorySlug] || 'GEN';
    if (!counter[code]) counter[code] = 1;
    p.sku = `SDH-${code}-${String(counter[code]++).padStart(4, '0')}`;
  }

  // Final counts
  const final = {};
  all.forEach(p => final[p.categorySlug] = (final[p.categorySlug] || 0) + 1);
  console.log('\nFinal counts:');
  Object.entries(final).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
  console.log(`  Total: ${all.length}`);

  const output = `import { Product } from "@/lib/api/types";\n\nexport const products: Product[] = ` + JSON.stringify(all, null, 2) + `;\n\nexport const allProducts = products;\n`;
  fs.writeFileSync(productsFile, output);
  console.log(`Wrote ${all.length} products`);
}

main().catch(e => { console.error(e); process.exit(1); });
