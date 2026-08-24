/**
 * SITE-010 — Shopify Store Probe
 * Probes 30+ garden/seed Shopify stores for /products.json availability.
 * Only stores returning HTTP 200 with product data are viable for batch fetch.
 */
const https = require('https');
const http = require('http');

const stores = [
  'burpee.com','johnnyseeds.com','parkseed.com','trueleafmarket.com',
  'botanicalinterests.com','rareseeds.com','territorialseed.com',
  'highmowingseeds.com','ferry-morse.com','reneesgarden.com',
  'swallowtailgardenseeds.com','outsidepride.com','edenbrothers.com',
  'downtoearthdistributors.com','growershouse.com','htgsupply.com',
  'gardeners.com','springhillnursery.com','brentandbeckysbulbs.com',
  'amflower.com','seedsofchange.com','westcoastseeds.com','veseys.com',
  'stokeseeds.com','mcgregors.com','agrisupply.com','greenhousemegastore.com',
  'nurserylive.com','greatbiggreenhouse.com','sustainableseeds.com',
  'mysticflowercompany.com','almanac.com',
];

function probeStore(domain) {
  return new Promise((resolve) => {
    const url = `https://${domain}/products.json?limit=1`;
    const req = https.get(url, { timeout: 15000, headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => {
        let productCount = 0;
        try { const j = JSON.parse(data); productCount = Array.isArray(j.products) ? j.products.length : 0; } catch {}
        resolve({ domain, status: res.statusCode, ok: res.statusCode === 200 && productCount > 0, productCount });
      });
    });
    req.on('timeout', () => { req.destroy(); resolve({ domain, status: 'TIMEOUT', ok: false, productCount: 0 }); });
    req.on('error', (e) => resolve({ domain, status: 'ERROR: ' + e.message, ok: false, productCount: 0 }));
  });
}

async function main() {
  console.log(`Probing ${stores.length} Shopify stores...\n`);
  const results = [];
  for (const store of stores) {
    const r = await probeStore(store);
    const tag = r.ok ? '✅' : '❌';
    console.log(`${tag} ${r.domain.padEnd(35)} ${String(r.status).padEnd(8)} products: ${r.productCount}`);
    results.push(r);
    await new Promise(r2 => setTimeout(r2, 1500));
  }
  const viable = results.filter(r => r.ok);
  console.log(`\n=== ${viable.length} viable stores ===`);
  viable.forEach(s => console.log(`  ${s.domain}`));
  require('fs').writeFileSync(__dirname + '/probe-results.json', JSON.stringify(results, null, 2));
}
main();
