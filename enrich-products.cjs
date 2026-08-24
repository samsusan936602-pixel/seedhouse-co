/**
 * SITE-010 — Product Enrichment
 * Adds SKU, Materials, Specs to each product based on category.
 */
const fs = require('fs');
const path = require('path');

const productsFile = path.join(__dirname, 'lib/data/products.ts');
let content = fs.readFileSync(productsFile, 'utf8');

// Extract the JSON array from the TS file
const match = content.match(/export const products[^=]*=\s*(\[[\s\S]*\]);/);
if (!match) { console.error('Could not parse products.ts'); process.exit(1); }
const products = JSON.parse(match[1]);

const SKU_PREFIX = 'SDH'; // Seedhouse
const catCodes = {
  'vegetable-seeds': 'VEG',
  'herb-seeds': 'HRB',
  'flower-seeds': 'FLW',
  'starter-kits': 'KIT',
  'garden-tools': 'TLS',
  'grow-supplies': 'GRW',
};

const materialsByCat = {
  'vegetable-seeds': ['Seeds', 'Non-GMO', 'Untreated'],
  'herb-seeds': ['Seeds', 'Non-GMO', 'Untreated'],
  'flower-seeds': ['Seeds', 'Non-GMO', 'Open-pollinated'],
  'starter-kits': ['Seeds', 'Soil disc', 'Biodegradable pot', 'Instructions'],
  'garden-tools': ['Stainless steel', 'Wood handle', 'Ergonomic grip'],
  'grow-supplies': ['Peat moss', 'Perlite', 'Compost', 'Plastic'],
};

const specsByCat = {
  'vegetable-seeds': {
    'Germination Rate': '85%+',
    'Days to Maturity': '55-90 days',
    'Sun Requirement': 'Full sun',
    'Planting Depth': '0.25-0.5 inch',
    'Spacing': '12-18 inches',
    'USDA Zones': '3-10',
  },
  'herb-seeds': {
    'Germination Rate': '80%+',
    'Days to Maturity': '60-75 days',
    'Sun Requirement': 'Full sun to partial shade',
    'Planting Depth': '0.125-0.25 inch',
    'Spacing': '8-12 inches',
    'USDA Zones': '4-9',
  },
  'flower-seeds': {
    'Germination Rate': '80%+',
    'Days to Bloom': '60-100 days',
    'Sun Requirement': 'Full sun',
    'Planting Depth': '0.125-0.25 inch',
    'Spacing': '6-12 inches',
    'USDA Zones': '3-10',
  },
  'starter-kits': {
    'Includes': 'Seeds, soil discs, pots, markers',
    'Skill Level': 'Beginner',
    'Grow Time': '60-90 days',
    'Indoor/Outdoor': 'Both',
    'Reuse': 'Refill kits available',
  },
  'garden-tools': {
    'Material': 'Stainless steel + wood',
    'Warranty': '1 year',
    'Ergonomic': 'Yes',
    'Rust Resistant': 'Yes',
  },
  'grow-supplies': {
    'Material': 'Varies by product',
    'Organic': 'Yes',
    'Coverage': 'Varies',
    'Reusable': 'Yes',
  },
};

let counter = {};
for (const p of products) {
  const code = catCodes[p.categorySlug] || 'GEN';
  if (!counter[code]) counter[code] = 1;
  p.sku = `${SKU_PREFIX}-${code}-${String(counter[code]++).padStart(4, '0')}`;
  p.materials = materialsByCat[p.categorySlug] || ['Garden product'];
  p.specs = specsByCat[p.categorySlug] || {};
}

// Write back
const output = `import { Product } from "@/lib/api/types";\n\nexport const products: Product[] = ` + JSON.stringify(products, null, 2) + `;\n\nexport const allProducts = products;\n`;
fs.writeFileSync(productsFile, output);
console.log(`Enriched ${products.length} products with SKU, Materials, Specs`);
