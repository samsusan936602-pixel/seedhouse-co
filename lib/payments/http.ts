import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { CheckoutError, checkoutOriginAllowed } from './core.mjs';
import { payments, digest } from './runtime.mjs';

export const cookieName = '__Host-checkout';
export function response(value: unknown, status = 200) {
  return NextResponse.json(value, {status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
}
export function safeError(error: unknown) {
  if (error instanceof CheckoutError) return response({error:error.message},error.status);
  return response({error:'We could not check your payment status. Please wait and check your order before trying again.'},503);
}
export async function readJson(request: NextRequest) {
  if (!(request.headers.get('content-type') || '').startsWith('application/json')) throw new CheckoutError('Invalid request format.',415);
  const raw = await request.text();
  if (Buffer.byteLength(raw)>32768) throw new CheckoutError('Request is too large.',413);
  try { return JSON.parse(raw); } catch { throw new CheckoutError('Please review your checkout details.'); }
}
export function checkOrigin(request: NextRequest) {
  if (!checkoutOriginAllowed(request.headers.get('origin'),process.env.NEXT_PUBLIC_SITE_URL || 'https://ericmavora.com')) throw new CheckoutError('Please use our checkout page to continue.',403);
}
export function session(request: NextRequest, create = false) {
  const value = request.cookies.get(cookieName)?.value;
  if (value && /^[a-f\d]{64}$/.test(value)) return value;
  if (create) return randomBytes(32).toString('hex');
  throw new CheckoutError('Please restart checkout in this browser.',401);
}
export function throttle(request: NextRequest, action: string) {
  // Nginx overwrites X-Real-IP. Store only a digest in the rate-limit table.
  const ip=request.headers.get('x-real-ip') || 'unknown';
  payments().throttle(`${action}:${digest(ip)}`,action==='pay'?30:60,600);
}
