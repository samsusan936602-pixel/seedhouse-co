const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'app', 'page.tsx'), 'utf8');
const config = fs.readFileSync(path.join(root, 'config', 'site.ts'), 'utf8');
const homeContentPath = path.join(root, 'components', 'home', 'homeContent.ts');
const homeContent = fs.existsSync(homeContentPath) ? fs.readFileSync(homeContentPath, 'utf8') : '';
const source = page + homeContent;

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
  ...required.filter((token) => !source.includes(token)).map((token) => `missing: ${token}`),
  ...forbidden.filter((token) => source.includes(token)).map((token) => `forbidden: ${token}`),
  ...(config.includes('returnsWindowDays: 7') ? [] : ['returnsWindowDays must remain 7']),
];

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log('Homepage source audit: PASS');
