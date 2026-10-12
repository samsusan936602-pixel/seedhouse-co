import { createHmac, timingSafeEqual } from 'node:crypto';

export class CheckoutError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
export function checkoutOriginAllowed(origin, primary = 'https://ericmavora.com') {
  // The DNS-only audit host serves this same application, not a separate or blank site.
  return origin === primary || origin === 'https://scan.ericmavora.com';
}
const states = new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI AA AE AP'.split(' '));
const countries = new Set('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' '));
const forbidden = new Set(['cardNumber','cardCode','cvv','cvc','pan','creditCard','bankAccount','expirationDate']);
function assertNoCardData(value) {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (forbidden.has(key)) throw new CheckoutError('Please enter payment details only in the secure payment form.');
    assertNoCardData(child);
  }
}
function text(value, max, label) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max || /[\x00-\x1f]/.test(value)) throw new CheckoutError(`Please enter a valid ${label}.`);
  return value.trim();
}
function address(value, kind) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new CheckoutError(`Please enter a ${kind} address.`);
  const a = {
    firstName: text(value.firstName, 50, `${kind} first name`), lastName: text(value.lastName, 50, `${kind} last name`),
    address: text(value.address, 60, `${kind} street address`), city: text(value.city, 40, `${kind} city`),
    state: typeof value.state === 'string' ? value.state.trim() : '', zip: text(value.zip, 20, `${kind} postal code`),
    country: text(value.country, 2, `${kind} country`).toUpperCase(),
  };
  if (!countries.has(a.country)) throw new CheckoutError(`Please select a valid ${kind} country.`);
  if (kind === 'shipping' && a.country !== 'US') throw new CheckoutError('Please provide a separate shipping address in the United States.');
  if (a.country === 'US') {
    a.state = a.state.toUpperCase();
    if (!states.has(a.state)) throw new CheckoutError(`Use a valid two-letter US state abbreviation for your ${kind} address.`);
    if (!/^\d{5}(-\d{4})?$/.test(a.zip) || a.zip.startsWith('00000')) throw new CheckoutError(`Please enter a valid US ZIP code for your ${kind} address.`);
  } else if (a.state.length > 40 || /[\x00-\x1f]/.test(a.state)) throw new CheckoutError('Please enter a valid billing region.');
  return a;
}
export function quoteOrder(input, catalog, rules) {
  if (!input || typeof input !== 'object') throw new CheckoutError('Please review your checkout details.');
  assertNoCardData(input);
  const email = text(input.email, 100, 'email address').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new CheckoutError('Please enter a valid email address.');
  const billing = address(input.billing, 'billing'), shipping = address(input.shipping, 'shipping');
  if (!Array.isArray(input.cart) || input.cart.length < 1 || input.cart.length > 30) throw new CheckoutError('Your cart must contain between 1 and 30 product selections.');
  const lines = new Map();
  for (const item of input.cart) {
    if (!item || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000) throw new CheckoutError('Please use a valid quantity between 1 and 1000.');
    const product = catalog.find(p => p.id === item.productId), variant = product?.variants.find(v => v.id === item.variantId);
    if (!product || !variant || !variant.available) throw new CheckoutError('A selected product is unavailable. Please update your cart.');
    const unitCents = Math.round(variant.price * 100), key = `${product.id}:${variant.id}`;
    if (!Number.isSafeInteger(unitCents) || unitCents < 1) throw new CheckoutError('A selected product could not be priced. Please contact support.');
    const quantity = (lines.get(key)?.quantity || 0) + item.quantity;
    if (quantity > 1000) throw new CheckoutError('Please use a valid quantity between 1 and 1000.');
    lines.set(key, {productId:product.id,variantId:variant.id,title:product.title,variantTitle:variant.title,unitCents,quantity});
  }
  const items = [...lines.values()], subtotalCents = items.reduce((sum,i) => sum + i.unitCents * i.quantity, 0);
  const shippingCents = subtotalCents >= Math.round(rules.freeThreshold * 100) ? 0 : Math.round(rules.standardRate * 100);
  const totalCents = subtotalCents + shippingCents;
  if (!Number.isSafeInteger(totalCents) || totalCents < 1 || totalCents > 10000000) throw new CheckoutError('Please contact support for a purchase of this size.');
  return {email,billing,shipping,items,subtotalCents,shippingCents,taxCents:0,totalCents,currency:'USD'};
}
export function verifySignature(raw, header, key, encoding = 'hex') {
  if (!/^[a-f\d]{128}$/i.test(key || '') || !/^sha512=[a-f\d]{128}$/i.test(header || '')) return false;
  const expected = createHmac('sha512', encoding==='hex-string'?Buffer.from(key,'utf8'):Buffer.from(key, 'hex')).update(raw).digest();
  const supplied = Buffer.from(header.slice(7), 'hex');
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
export function paymentMessage(status) {
  const messages = {
    ready:'Your checkout is ready for secure payment.',
    processing:'Your payment is being processed. Please do not submit another payment.',
    verification_pending:'Your payment status is being verified. Please do not submit another payment.',
    approved_pending:'Payment approved. Your order confirmation is being verified.',
    declined:'Your bank did not approve the payment. Try another card or contact your bank.',
    error:'We could not process the payment. Check your card details and try again.',
    underReview:'Your payment is being reviewed. Please do not submit another payment.',
    capturedPendingSettlement:'Payment approved. Your order is confirmed and settlement is pending.',
    settledSuccessfully:'Your payment has settled and your order is confirmed.',
    authorizedPendingCapture:'Your payment has been authorized and is awaiting capture.',
    voided:'This payment has been cancelled.',
    refundPendingSettlement:'Your refund has been approved and settlement is pending.',
    refundSettledSuccessfully:'Your refund has settled.',
    partiallyRefunded:'A partial refund has been recorded. Please contact support for details.',
    partialRefundPendingSettlement:'Your partial refund has been approved and settlement is pending.',
    partialRefundSettledSuccessfully:'Your partial refund has settled.',
    fraudDeclined:'Your payment was not approved. Please contact support.',
    expired:'Your checkout has expired. Please start checkout again.',
  };
  return messages[status] || 'Your payment status is being verified. Please contact support if it does not update.';
}
