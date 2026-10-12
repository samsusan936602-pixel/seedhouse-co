import { NextRequest } from 'next/server';
import { payments } from '@/lib/payments/runtime.mjs';
import { CheckoutError } from '@/lib/payments/core.mjs';
import { response,safeError,readJson,checkOrigin,session,throttle } from '@/lib/payments/http';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: NextRequest,{params}:{params:Promise<{id:string}>}) {
  try {
    checkOrigin(request);throttle(request,'pay');
    const body=await readJson(request);
    if(Object.keys(body).some(key=>key!=='opaqueData'))throw new CheckoutError('Please submit payment through the secure payment form.');
    return response(await payments().pay((await params).id,session(request),body.opaqueData));
  } catch(error) { return safeError(error); }
}
