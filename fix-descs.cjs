const fs = require('fs');
const f = 'lib/data/products.ts';
let c = fs.readFileSync(f, 'utf8');
const m = c.match(/=\s*(\[[\s\S]*\]);/);
const p = JSON.parse(m[1]);
const fix = ['Abrams Broccoli Hybrid','Sweet Arrow Pepper Hybrid','Redbor Kale Hybrid','Obsession DMR Untreated Basil'];
let count = 0;
p.forEach(x => {
  if (fix.includes(x.title)) {
    x.description = x.title + ' is a non-GMO, untreated variety tested for germination rate and growing performance. Planting depth, spacing, and days to maturity are listed in the specifications section above. Suitable for home gardeners in USDA zones 3-10.';
    count++;
  }
});
const out = 'import { Product } from "@/lib/api/types";\n\nexport const products: Product[] = ' + JSON.stringify(p, null, 2) + ';\n\nexport const allProducts = products;\n';
fs.writeFileSync(f, out);
console.log('Fixed ' + count + ' descriptions');
