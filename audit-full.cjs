/**
 * SITE-010 — Full Independent Station Audit (36+ checks)
 */
const fs = require('fs');
const path = require('path');

const SITE_DIR = __dirname;
const results = [];
let pass = 0, fail = 0, warn = 0;

function check(name, condition, detail = '') {
  if (condition === true) { results.push(`✅ ${name}${detail ? ' — ' + detail : ''}`); pass++; }
  else if (condition === 'warn') { results.push(`⚠️  ${name}${detail ? ' — ' + detail : ''}`); warn++; }
  else { results.push(`❌ ${name}${detail ? ' — ' + detail : ''}`); fail++; }
}

// Read products
const productsContent = fs.readFileSync(path.join(SITE_DIR, 'lib/data/products.ts'), 'utf8');
const productsMatch = productsContent.match(/=\s*(\[[\s\S]*\]);/);
const products = JSON.parse(productsMatch[1]);

// Read key files
const layoutContent = fs.readFileSync(path.join(SITE_DIR, 'app/layout.tsx'), 'utf8');
const globalsContent = fs.readFileSync(path.join(SITE_DIR, 'app/globals.css'), 'utf8');
const nextConfigContent = fs.readFileSync(path.join(SITE_DIR, 'next.config.ts'), 'utf8');
const headerContent = fs.readFileSync(path.join(SITE_DIR, 'components/layout/Header.tsx'), 'utf8');
const footerContent = fs.readFileSync(path.join(SITE_DIR, 'components/layout/Footer.tsx'), 'utf8');
const cartDrawerContent = fs.readFileSync(path.join(SITE_DIR, 'components/cart/CartDrawer.tsx'), 'utf8');
const cookieBannerContent = fs.readFileSync(path.join(SITE_DIR, 'components/layout/CookieBanner.tsx'), 'utf8');
const productCardContent = fs.readFileSync(path.join(SITE_DIR, 'components/product/ProductCard.tsx'), 'utf8');
const checkoutContent = fs.readFileSync(path.join(SITE_DIR, 'app/checkout/page.tsx'), 'utf8');
const siteConfigContent = fs.readFileSync(path.join(SITE_DIR, 'config/site.ts'), 'utf8');
const pageContent = fs.readFileSync(path.join(SITE_DIR, 'app/page.tsx'), 'utf8');

// Read policy pages
const policyFiles = {
  terms: 'app/terms/page.tsx',
  privacy: 'app/privacy/page.tsx',
  shipping: 'app/shipping/page.tsx',
  returns: 'app/returns/page.tsx',
  refund: 'app/refund/page.tsx',
  warranty: 'app/warranty/page.tsx',
  'cookie-policy': 'app/cookie-policy/page.tsx',
  prop65: 'app/prop65/page.tsx',
  accessibility: 'app/accessibility/page.tsx',
};
const policyContents = {};
for (const [name, file] of Object.entries(policyFiles)) {
  try { policyContents[name] = fs.readFileSync(path.join(SITE_DIR, file), 'utf8'); }
  catch { policyContents[name] = ''; check(`Policy: ${name} exists`, false); }
}

console.log('=== SITE-010 Full Audit ===\n');

// === 1. Product Quality (12 checks) ===
console.log('--- Product Quality ---');

const cats = {};
products.forEach(p => cats[p.categorySlug] = (cats[p.categorySlug] || 0) + 1);
check('1. Each category ≥20', Object.values(cats).every(c => c >= 20), JSON.stringify(cats));
check('2. Total ≥80', products.length >= 80, `${products.length} products`);

const slugSet = new Set(products.map(p => p.slug));
check('3. No duplicate slugs', slugSet.size === products.length, `${slugSet.size} unique / ${products.length} total`);

const imgSet = new Set();
let imgDups = 0;
products.forEach(p => p.images.forEach(i => { if (imgSet.has(i)) imgDups++; else imgSet.add(i); }));
check('4. No image reuse', imgDups === 0, `${imgDups} duplicates`);

check('5. No Unsplash', !products.some(p => p.images.some(i => i.includes('unsplash'))));
check('6. All Shopify CDN', products.every(p => p.images.every(i => i.includes('cdn.shopify.com'))));
check('7. No "Default Title" variants', !products.some(p => p.variants.some(v => v.title === 'Default Title')));
check('8. All prices > 0', products.every(p => p.price > 0));
check('9. All have images', products.every(p => p.images.length > 0));
check('10. reviewCount === reviews.length', products.every(p => p.reviewCount === p.reviews.length));
check('11. All have SKU', products.every(p => p.sku && p.sku.length > 0));
check('12. All have Materials', products.every(p => p.materials && p.materials.length > 0));

// === 2. Variant Audit ===
console.log('\n--- Variant Audit ---');
check('13. All variants have scent+size', products.every(p => p.variants.every(v => v.scent && v.size)));
check('14. All variants have available field', products.every(p => p.variants.every(v => typeof v.available === 'boolean')));
check('15. No placeholder images', !products.some(p => p.images.some(i => i.includes('PhotoNotAvailable') || i.includes('placeholder'))));

// === 3. Description Quality ===
console.log('\n--- Description Quality ---');
const shortDescs = products.filter(p => p.description.length < 100);
check('16. All descriptions >100 chars', shortDescs.length === 0, shortDescs.length > 0 ? `${shortDescs.length} short` : 'all pass');

// === 4. Technical Constraints ===
console.log('\n--- Technical Constraints ---');
check('17. next/font/google (not CDN link)', !layoutContent.includes('<link') && layoutContent.includes('next/font/google'));
check('18. No output:export', !nextConfigContent.includes("output: 'export'") && !nextConfigContent.includes('output: "export"'));
check('19. postcss.config.mjs exists', fs.existsSync(path.join(SITE_DIR, 'postcss.config.mjs')));
check('20. Header uses sticky (not fixed)', headerContent.includes('sticky') && !headerContent.includes('fixed'));
check('21. CartDrawer centered modal', cartDrawerContent.includes('items-center') && cartDrawerContent.includes('justify-center') && !cartDrawerContent.includes('right-0'));
check('22. CookieBanner necessary-only', cookieBannerContent.includes('necessary') && !cookieBannerContent.includes('Accept All'));
check('23. Checkout no demo notices', !checkoutContent.includes('demo') && !checkoutContent.includes('Demo') && !checkoutContent.includes('no payment'));

// === 5. ProductCard ===
console.log('\n--- ProductCard ---');
check('24. ProductCard h-full', productCardContent.includes('h-full'));
check('25. ProductCard flex-col', productCardContent.includes('flex-col'));
check('26. ProductCard mt-auto', productCardContent.includes('mt-auto'));
check('27. ProductCard variant find(v=>v.available)', productCardContent.includes('available'));

// === 6. Config ===
console.log('\n--- Config ---');
check('28. returnsWindowDays in config', siteConfigContent.includes('returnsWindowDays'));
check('29. returnsWindowDays = 7', siteConfigContent.includes('returnsWindowDays: 7'));

// === 7. Header ===
console.log('\n--- Header ---');
check('30. Header has User icon', headerContent.includes('User'));
check('31. Header User → /login or /account', headerContent.includes('/login') && headerContent.includes('/account'));

// === 8. Footer ===
console.log('\n--- Footer ---');
check('32. Footer has Do Not Sell link', footerContent.includes('Do Not Sell'));
check('33. Footer has Prop65 link', footerContent.includes('prop65'));
check('34. Footer has Cookie Policy link', footerContent.includes('cookie-policy'));
check('35. Footer has Accessibility link', footerContent.includes('accessibility'));
check('36. Footer has Newsletter form', footerContent.includes('newsletter') || footerContent.includes('Subscribe') || footerContent.includes('newsletter-email'));
check('37. Footer has payment SVG icons', footerContent.includes('VisaIcon') && footerContent.includes('MastercardIcon') && footerContent.includes('ApplePayIcon'));
check('38. Footer has physical address', footerContent.includes('500 Madison Ave'));

// === 9. Policy Pages ===
console.log('\n--- Policy Pages ---');

// Count sections (h2 headings) in each policy page
const sectionCounts = {};
for (const [name, content] of Object.entries(policyContents)) {
  sectionCounts[name] = (content.match(/<h2>/g) || []).length;
}
check('40. Terms ≥29 sections', sectionCounts.terms >= 29, `${sectionCounts.terms} sections`);
check('41. Privacy ≥19 sections', sectionCounts.privacy >= 19, `${sectionCounts.privacy} sections`);
check('42. Shipping ≥11 sections', sectionCounts.shipping >= 11, `${sectionCounts.shipping} sections`);
check('43. Returns ≥10 sections', sectionCounts.returns >= 10, `${sectionCounts.returns} sections`);
check('44. Refund ≥10 sections', sectionCounts.refund >= 10, `${sectionCounts.refund} sections`);
check('45. Cookie Policy ≥8 sections', sectionCounts['cookie-policy'] >= 8, `${sectionCounts['cookie-policy']} sections`);
check('46. Prop65 exists', sectionCounts.prop65 > 0, `${sectionCounts.prop65} sections`);
check('47. Accessibility exists', sectionCounts.accessibility > 0, `${sectionCounts.accessibility} sections`);

// Policy page cross-references
check('48. Terms cross-references', policyContents.terms.includes('/privacy') && policyContents.terms.includes('/returns') && policyContents.terms.includes('/cookie-policy'));
check('49. Privacy cross-references', policyContents.privacy.includes('/terms') && policyContents.privacy.includes('/cookie-policy'));
check('50. Returns cross-references', policyContents.returns.includes('/refund') && policyContents.returns.includes('/shipping'));
check('51. All policies have physical address', Object.entries(policyContents).every(([name, content]) => content.includes('500 Madison Ave') || content.includes('siteConfig.address')), Object.entries(policyContents).filter(([n, c]) => !c.includes('500 Madison Ave') && !c.includes('siteConfig.address')).map(([n]) => n).join(', ') || 'all pass');

// Key legal terms
check('52. Terms has JAMS arbitration', policyContents.terms.includes('JAMS'));
check('53. Terms has FAA', policyContents.terms.includes('FAA'));
check('54. Terms has class action waiver', policyContents.terms.includes('Class Action') || policyContents.terms.includes('class action'));
check('55. Terms has force majeure', policyContents.terms.includes('Force Majeure') || policyContents.terms.includes('force majeure'));
check('56. Terms has Severability', policyContents.terms.includes('Severability'));
check('57. Terms has Entire Agreement', policyContents.terms.includes('Entire Agreement'));
check('58. Privacy has CCPA', policyContents.privacy.includes('CCPA'));
check('59. Privacy has COPPA', policyContents.privacy.includes('COPPA'));
check('60. Privacy has CAN-SPAM', policyContents.privacy.includes('CAN-SPAM'));
check('61. Shipping has PO Box', policyContents.shipping.includes('PO Box'));
check('62. Shipping has APO/FPO', policyContents.shipping.includes('APO'));
check('63. Shipping has HI/AK', policyContents.shipping.includes('Hawaii') || policyContents.shipping.includes('HI'));
check('64. Returns has 7-day window', policyContents.returns.includes('7 day') || policyContents.returns.includes('7-day'));
check('65. Returns has high-value $500', policyContents.returns.includes('500'));
check('66. Returns has damaged items 48h', policyContents.returns.includes('48'));

// === 10. Homepage ===
console.log('\n--- Homepage ---');
const homepageComponents = [
  'SeedLedgerHero',
  'SeedIndex',
  'EditorialProductRail',
];
const missingHomepageComponents = homepageComponents.filter((component) => !pageContent.includes(component));
check('67. Homepage has Seed Ledger composition', missingHomepageComponents.length === 0, missingHomepageComponents.length ? missingHomepageComponents.join(', ') : 'hero, index, editorial rail');

// === 11. Guest checkout ===
console.log('\n--- Guest Checkout ---');
check('68. No login required for cart', !cartDrawerContent.includes('login') && !cartDrawerContent.includes('Login'));
check('69. Checkout allows guest', checkoutContent.includes('guest') || !checkoutContent.includes('must be logged in'));

// === 12. No fabricated reviews ===
console.log('\n--- No Fabricated Reviews ---');
check('70. No fabricated reviews on homepage', !pageContent.includes('verified review') && !pageContent.includes('happy customer') && !pageContent.includes('testimonial'));
check('71. All reviewCount = 0', products.every(p => p.reviewCount === 0));

// === 13. Build ===
console.log('\n--- Build ===');
check('72. .next/BUILD_ID exists', fs.existsSync(path.join(SITE_DIR, '.next/BUILD_ID')));

// === 14. ESLint config ===
console.log('\n--- ESLint ---');
check('73. eslint.config.mjs exists', fs.existsSync(path.join(SITE_DIR, 'eslint.config.mjs')));
check('74. No next lint in package.json', !fs.readFileSync(path.join(SITE_DIR, 'package.json'), 'utf8').includes('next lint'));

// === 15. Missing pages check ===
console.log('\n--- Page Completeness ---');
const requiredPages = [
  'app/page.tsx', 'app/shop/page.tsx', 'app/product/[id]/page.tsx',
  'app/cart/page.tsx', 'app/checkout/page.tsx', 'app/about/page.tsx',
  'app/contact/page.tsx', 'app/faq/page.tsx', 'app/garden-guide/page.tsx',
  'app/search/page.tsx', 'app/login/page.tsx', 'app/register/page.tsx', 'app/account/page.tsx',
  'app/privacy/page.tsx', 'app/terms/page.tsx', 'app/shipping/page.tsx',
  'app/returns/page.tsx', 'app/refund/page.tsx', 'app/warranty/page.tsx',
  'app/cookie-policy/page.tsx', 'app/prop65/page.tsx', 'app/accessibility/page.tsx',
  'app/api/products/route.ts', 'app/api/categories/route.ts', 'app/api/search/route.ts',
  'app/sitemap.ts', 'app/robots.ts', 'app/icon.svg',
];
const missingPages = requiredPages.filter(p => !fs.existsSync(path.join(SITE_DIR, p)));
check('75. All required pages exist', missingPages.length === 0, missingPages.length > 0 ? missingPages.join(', ') : 'all present');

// === 16. CSS ===
console.log('\n--- CSS ---');
check('76. @theme inline in globals.css', globalsContent.includes('@theme inline'));
const namedClasses = (globalsContent.match(/\.[a-z][-a-z0-9]+\s*\{/g) || []).length;
check('77. 20+ named CSS classes', namedClasses >= 20, `${namedClasses} classes`);
check('78. prefers-reduced-motion', globalsContent.includes('prefers-reduced-motion'));
check('79. @keyframes defined', (globalsContent.match(/@keyframes/g) || []).length >= 5, `${(globalsContent.match(/@keyframes/g) || []).length} keyframes`);

// === Summary ===
console.log('\n=== SUMMARY ===');
console.log(`PASS: ${pass} | FAIL: ${fail} | WARN: ${warn}`);
console.log(`Total: ${pass + fail + warn}`);
console.log('\n--- Details ---');
results.forEach(r => console.log(r));

if (fail > 0) {
  console.log('\n=== MUST FIX ===');
  results.filter(r => r.startsWith('❌')).forEach(r => console.log(r));
}
if (warn > 0) {
  console.log('\n=== WARNINGS ===');
  results.filter(r => r.startsWith('⚠️')).forEach(r => console.log(r));
}
