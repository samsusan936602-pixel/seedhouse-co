import { configured } from '@/lib/payments/runtime.mjs';
import { response } from '@/lib/payments/http';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export function GET() {
  if (!configured()) return response({available:false},503);
  return response({available:true,apiLoginID:process.env.AUTHORIZENET_API_LOGIN_ID,clientKey:process.env.AUTHORIZENET_PUBLIC_CLIENT_KEY});
}
