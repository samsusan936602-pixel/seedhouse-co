/**
 * SITE-010 — Shopify Product Fetcher v2
 * Caps 30 per category, uses stokeseeds.com + botanicalinterests.com + westcoastseeds.com
 * 3s delay, writes output on completion.
 */
const https = require('https');
const fs = require('fs');

const STORES = [
  { domain: 'stokeseeds.com', maxPages: 6 },
  { domain: 'botanicalinterests.com', maxPages: 6 },
  { domain: 'westcoastseeds.com', maxPages: 4 },
  { domain: 'territorialseed.com', maxPages: 4 },
  { domain: 'edenbrothers.com', maxPages: 4 },
  { domain: 'growershouse.com', maxPages: 4 },
  { domain: 'gardeners.com', maxPages: 4 },
  { domain: 'greenhousemegastore.com', maxPages: 4 },
];

const CAT_CAP = 30;
const CATS = ['vegetable-seeds','herb-seeds','flower-seeds','starter-kits','garden-tools','grow-supplies'];

const NON_GARDEN = [
  't-shirt','shirt','hoodie','hat','cap','mug','poster','sticker','book','calendar',
  'gift card','coffee','tea','snack','candy','food','jewelry','watch','wallet','bag',
  'candle','soap','lotion','lip balm','perfume',
];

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
  if (text.includes('kit') || text.includes('starter') || text.includes('bundle'))
    return 'starter-kits';
  if (text.match(/trowel|pruner|shear|glove|watering|sprayer|tool|hoe|rake|shovel|dibber|transplant|cultivat|fork|spade|knife|scoop/))
    return 'garden-tools';
  if (text.match(/soil|compost|mulch|fertilizer|grow light|planter|pot\b|tray|dome|greenhouse|raised bed|netting|stake|marker|label|peat|perlite|vermiculite|coir|watering can|row cover|climat/))
    return 'grow-supplies';
  if (text.match(/basil|cilantro|coriander|mint|lavender|rosemary|thyme|parsley|oregano|sage|chive|dill|lemongrass|herb/))
    return 'herb-seeds';
  if (text.match(/marigold|sunflower|zinnia|cosmos|nasturtium|calendula|poppy|flower|wildflower|petunia|pansy|dahlia|gladiolus|daisy|snapdragon|sweet pea|delphinium|larkspur|hollyhock|lobelia|alyssum|carnation|stock|verbena|echinacea|rudbeckia|blanket flower/))
    return 'flower-seeds';
  if (text.match(/tomato|pepper|lettuce|carrot|bean|squash|cucumber|onion|radish|spinach|kale|cabbage|broccoli|corn|pumpkin|melon|watermelon|eggplant|zucchini|beet|pea\b|turnip|chard|vegetable|seed|gourd|okra|celery|fennel|kohlrabi|leek|artichoke|asparagus|brussels|bok choy|arugula|swiss chard/))
    return 'vegetable-seeds';
  return null;
}

function parseVariants(variants) {
  return variants.map(v => {
    const title = v.title || 'Standard';
    let variety = 'Standard';
    let size = '1 Packet';
    if (title && title !== 'Default Title') {
      const parts = title.split('/').map(s => s.trim());
      if (parts.length >= 2) {
        variety = parts[0];
        size = parts.slice(1).join(' / ');
      } else {
        if (title.match(/\d+\s*(seed|seeds|gram|grams|oz|packet|pack|piece|pcs|count|lb|lbs|kg)/i)) {
          size = title;
        } else {
          variety = title;
        }
      }
    }
    return {
      id: String(v.id),
      title: title === 'Default Title' ? 'Standard' : title,
      price: parseFloat(v.price) || 0,
      available: v.available !== false,
      scent: variety,
      size: size,
    };
  });
}

function toProduct(raw, domain) {
  if (!raw.title || !raw.images || raw.images.length === 0) return null;
  if (!raw.variants || raw.variants.length === 0) return null;
  if (parseFloat(raw.variants[0].price) <= 0) return null;

  const title = raw.title.trim();
  const productType = raw.product_type || '';
  const tags = Array.isArray(raw.tags) ? raw.tags : (typeof raw.tags === 'string' ? raw.tags.split(',').map(t => t.trim()) : []);
  const categorySlug = categorize(title, productType, tags);
  if (!categorySlug) return null;

  const images = raw.images.map(img => img.src).filter(u => u && u.includes('cdn.shopify.com'));
  if (images.length === 0) return null;

  const variants = parseVariants(raw.variants);
  const availableVariants = variants.filter(v => v.available);
  if (availableVariants.length === 0) return null;

  const uniqueImages = [...new Set(images)];
  const rawDesc = (raw.body_html || '').replace(/<[^>]*>/g, '').trim();
  const description = rawDesc.length > 100 ? rawDesc.slice(0, 400) : (rawDesc + ' ' + title + '. Quality garden product for home growers.').slice(0, 400);

  return {
    id: String(raw.id),
    slug: raw.handle,
    title: title,
    description: description,
    price: parseFloat(raw.variants[0].price),
    compareAtPrice: raw.variants[0].compare_at_price ? parseFloat(raw.variants[0].compare_at_price) : null,
    images: uniqueImages,
    categorySlug,
    rating: 0,
    reviewCount: 0,
    reviews: [],
    variants,
    sku: '',
    materials: [],
    specs: {},
    source: domain,
  };
}

async function main() {
  const catCounts = {};
  CATS.forEach(c => catCounts[c] = 0);
  const allProducts = [];
  const seenSlugs = new Set();
  const imgSet = new Set();
  let allDone = false;

  for (const store of STORES) {
    if (allDone) break;
    console.log(`\n=== ${store.domain} ===`);
    for (let page = 1; page <= store.maxPages; page++) {
      // Check if all categories are full
      if (CATS.every(c => catCounts[c] >= CAT_CAP)) { allDone = true; break; }

      console.log(`  page ${page}...`);
      let retries = 3;
      let products = [];
      while (retries > 0) {
        products = await fetchPage(store.domain, page);
        if (products.length > 0) break;
        retries--;
        if (retries > 0) await delay(5000);
      }
      if (products.length === 0) { console.log(`    empty, stopping ${store.domain}`); break; }

      for (const raw of products) {
        const p = toProduct(raw, store.domain);
        if (!p) continue;
        if (seenSlugs.has(p.slug)) continue;
        if (catCounts[p.categorySlug] >= CAT_CAP) continue;
        // Dedupe images
        const uniqueImgs = p.images.filter(img => !imgSet.has(img));
        if (uniqueImgs.length === 0) continue;
        uniqueImgs.forEach(img => imgSet.add(img));
        p.images = uniqueImgs;
        seenSlugs.add(p.slug);
        allProducts.push(p);
        catCounts[p.categorySlug]++;
      }

      console.log(`    counts: ${CATS.map(c => `${c}=${catCounts[c]}`).join(' | ')}`);
      await delay(3000);
    }
  }

  console.log('\n=== FINAL ===');
  CATS.forEach(c => console.log(`  ${c}: ${catCounts[c]}`));
  console.log(`Total: ${allProducts.length}`);

  const output = `import { Product } from "@/lib/api/types";\n\nexport const products: Product[] = ` + JSON.stringify(allProducts, null, 2) + `;\n\nexport const allProducts = products;\n`;
  fs.writeFileSync(__dirname + '/lib/data/products.ts', output);
  console.log(`Wrote ${allProducts.length} products to lib/data/products.ts`);
}

main().catch(e => { console.error(e); process.exit(1); });
