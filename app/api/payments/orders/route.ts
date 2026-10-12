import { NextRequest } from 'next/server';
import { products } from '@/lib/data/products';
import { siteConfig } from '@/config/site';
import { payments } from '@/lib/payments/runtime.mjs';
import { response,safeError,readJson,checkOrigin,session,cookieName,throttle } from '@/lib/payments/http';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);throttle(request,'order');
    const value=session(request,true),body=await readJson(request);
    const result=response(payments().createOrder(body,products,siteConfig.shipping,value),201);
    result.cookies.set(cookieName,value,{httpOnly:true,secure:true,sameSite:'strict',path:'/',maxAge:86400});
    return result;
  } catch(error) { return safeError(error); }
}
