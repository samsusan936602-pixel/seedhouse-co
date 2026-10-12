import { configured,payments } from '@/lib/payments/runtime.mjs';
import { response } from '@/lib/payments/http';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export function GET() {
  try {
    const available=configured();
    if(available)payments().db.prepare('SELECT 1').get();
    return response({status:'ok',payments:available?'available':'unavailable'});
  }catch{return response({status:'unavailable'},503);}
}
