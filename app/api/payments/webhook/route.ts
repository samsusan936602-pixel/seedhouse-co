import { NextRequest } from 'next/server';
import { verifySignature } from '@/lib/payments/core.mjs';
import { configured,payments } from '@/lib/payments/runtime.mjs';
import { response } from '@/lib/payments/http';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: NextRequest) {
  if(!configured())return response({received:false},503);
  const raw=Buffer.from(await request.arrayBuffer());
  if(raw.length>32768)return response({received:false},413);
  const signature=request.headers.get('x-anet-signature'),key=process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY;
  if(!verifySignature(raw,signature,key,process.env.AUTHORIZENET_WEBHOOK_KEY_ENCODING)){
    // Only the encoding result is logged; never the signature, key, or notification body.
    if(verifySignature(raw,signature,key,'hex-string'))console.warn('payment.webhook.signature_encoding=hex-string');
    return response({received:false},401);
  }
  try {
    // Only a minimal authenticated event is durably queued. A worker queries authoritative details.
    payments().ingestEvent(JSON.parse(raw.toString('utf8')));
    return response({received:true});
  } catch { return response({received:false},503); }
}
