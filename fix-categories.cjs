/**
 * SITE-010 — Fix category misclassifications + placeholder images
 * 1. Reclassify misclassified products (cauliflower in flowers, peppers/tomatoes in grow-supplies, pumpkin in herbs)
 * 2. Remove products with "PhotoNotAvailable" placeholder images
 */
const fs = require('fs');
const path = require('path');

const productsFile = path.join(__dirname, 'lib/data/products.ts');
let content = fs.readFileSync(productsFile, 'utf8');
const match = content.match(/=\s*(\[[\s\S]*\]);/);
const products = JSON.parse(match[1]);

console.log('Before fix:');
const catsBefore = {};
products.forEach(p => catsBefore[p.categorySlug] = (catsBefore[p.categorySlug] || 0) + 1);
Object.entries(catsBefore).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
console.log(`  Total: ${products.length}`);

// Remove products with placeholder images
const PLACEHOLDER_PATTERNS = ['PhotoNotAvailable', 'placeholder', 'coming-soon', 'no-image', 'default-image'];
const filtered = products.filter(p => {
  return !p.images.some(img => PLACEHOLDER_PATTERNS.some(pat => img.toLowerCase().includes(pat.toLowerCase())));
});
console.log(`\nRemoved ${products.length - filtered.length} placeholder-image products`);

// Fix misclassifications
let fixed = 0;
const fixedProducts = filtered.map(p => {
  const t = p.title.toLowerCase();
  let correctCat = p.categorySlug;

  // Cauliflower is vegetable, not flower
  if (t.includes('cauliflower')) correctCat = 'vegetable-seeds';
  // Pumpkin is vegetable, not herb
  if (t.includes('pumpkin')) correctCat = 'vegetable-seeds';
  // Pepper/tomato hybrids with "(grhs)" or "(cms)" greenhouse tag are still vegetable seeds, not grow-supplies
  if (t.includes('pepper') && !t.includes('spray') && !t.includes('tool')) correctCat = 'vegetable-seeds';
  if (t.includes('tomato') && !t.includes('spray') && !t.includes('stake')) correctCat = 'vegetable-seeds';
  // Corn is vegetable
  if (t.includes('corn') && !t.includes('popcorn maker')) correctCat = 'vegetable-seeds';
  // Squash, bean, cucumber, broccoli, cabbage, lettuce etc. that ended up wrong
  if (t.includes('squash') || t.includes('cucumber') || t.includes('broccoli') || t.includes('cabbage') || t.includes('lettuce')) correctCat = 'vegetable-seeds';

  if (correctCat !== p.categorySlug) {
    fixed++;
    console.log(`  RECLASSIFY: [${p.categorySlug} → ${correctCat}] ${p.title}`);
  }

  return { ...p, categorySlug: correctCat };
});

console.log(`\nReclassified: ${fixed} products`);

// Cap each category at 30, redistribute extras
const CATS = ['vegetable-seeds', 'herb-seeds', 'flower-seeds', 'starter-kits', 'garden-tools', 'grow-supplies'];
const catCounts = {};
CATS.forEach(c => catCounts[c] = 0);
const finalProducts = [];
const overflow = [];

for (const p of fixedProducts) {
  if (catCounts[p.categorySlug] < 30) {
    catCounts[p.categorySlug]++;
    finalProducts.push(p);
  } else {
    overflow.push(p);
  }
}

// Try to place overflow into underfilled categories
for (const p of overflow) {
  for (const c of CATS) {
    if (catCounts[c] < 30) {
      // Only if product reasonably fits
      const t = p.title.toLowerCase();
      let canGo = false;
      if (c === 'grow-supplies' && (t.includes('tray') || t.includes('pot') || t.includes('soil') || t.includes('compost'))) canGo = true;
      if (c === 'garden-tools' && (t.includes('tool') || t.includes('glove') || t.includes('basket') || t.includes('pruner'))) canGo = true;
      if (canGo) {
        p.categorySlug = c;
        catCounts[c]++;
        finalProducts.push(p);
        break;
      }
    }
  }
}

console.log(`\nAfter fix:`);
Object.entries(catCounts).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
console.log(`  Total: ${finalProducts.length}`);
console.log(`  Overflow removed: ${filtered.length - finalProducts.length}`);

// Re-assign SKUs
const catCodes = {
  'vegetable-seeds': 'VEG', 'herb-seeds': 'HRB', 'flower-seeds': 'FLW',
  'starter-kits': 'KIT', 'garden-tools': 'TLS', 'grow-supplies': 'GRW',
};
let counter = {};
for (const p of finalProducts) {
  const code = catCodes[p.categorySlug] || 'GEN';
  if (!counter[code]) counter[code] = 1;
  p.sku = `SDH-${code}-${String(counter[code]++).padStart(4, '0')}`;
}

const output = `import { Product } from "@/lib/api/types";\n\nexport const products: Product[] = ` + JSON.stringify(finalProducts, null, 2) + `;\n\nexport const allProducts = products;\n`;
fs.writeFileSync(productsFile, output);
console.log(`\nWrote ${finalProducts.length} products to lib/data/products.ts`);
