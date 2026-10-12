import { NextRequest } from 'next/server';
import { payments } from '@/lib/payments/runtime.mjs';
import { response,safeError,session } from '@/lib/payments/http';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest,{params}:{params:Promise<{id:string}>}) {
  try { return response(payments().getOrder((await params).id,session(request))); }
  catch(error) { return safeError(error); }
}
