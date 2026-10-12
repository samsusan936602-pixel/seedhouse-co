import test from 'node:test';
import assert from 'node:assert/strict';
import {checkoutOriginAllowed} from '../lib/payments/core.mjs';
test('only the real storefront and DNS-only audit alias can submit checkout',()=>{
  assert.equal(checkoutOriginAllowed('https://ericmavora.com'),true);
  assert.equal(checkoutOriginAllowed('https://scan.ericmavora.com'),true);
  for(const origin of [null,'http://scan.ericmavora.com','https://scan.ericmavora.com.attacker.test','https://attacker.test','null'])assert.equal(checkoutOriginAllowed(origin),false);
});
