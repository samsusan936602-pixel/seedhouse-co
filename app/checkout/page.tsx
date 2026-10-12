"use client";
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Loader2 } from 'lucide-react';
import { useCartStore } from '@/lib/store/cart';
import { siteConfig } from '@/config/site';
import { SecurePayment, type PaymentOrder } from '@/components/checkout/SecurePayment';

const addressFields=[['address','Street address'],['city','City'],['state','State / region'],['zip','ZIP / postal code']] as const;
export default function CheckoutPage() {
  const items=useCartStore(s=>s.items);
  const [step,setStep]=useState(1),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [order,setOrder]=useState<PaymentOrder|null>(null);
  const [sameAddress,setSameAddress]=useState(true);
  const requestId=useRef<string|null>(null);
  const [form,setForm]=useState({email:'',firstName:'',lastName:'',address:'',city:'',state:'',zip:'',country:'US',shippingFirstName:'',shippingLastName:'',shippingAddress:'',shippingCity:'',shippingState:'',shippingZip:''});
  const set=(key:string,value:string)=>setForm(f=>({...f,[key]:value}));
  useEffect(()=>{
    const id=sessionStorage.getItem('ericmavora-checkout-order');
    if(id&&/^[a-f\d-]{36}$/i.test(id))fetch(`/api/payments/orders/${id}`,{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json();}).then((o:PaymentOrder)=>{setOrder(o);setStep(4);}).catch(()=>sessionStorage.removeItem('ericmavora-checkout-order'));
  },[]);
  const subtotal=items.reduce((sum,i)=>sum+Math.round(i.price*100)*i.quantity,0);
  const shipping=subtotal>=siteConfig.shipping.freeThreshold*100?0:Math.round(siteConfig.shipping.standardRate*100);
  const total=subtotal+shipping;
  const shippingAddress=sameAddress&&form.country==='US'?{firstName:form.firstName,lastName:form.lastName,address:form.address,city:form.city,state:form.state,zip:form.zip,country:'US'}:{firstName:form.shippingFirstName,lastName:form.shippingLastName,address:form.shippingAddress,city:form.shippingCity,state:form.shippingState,zip:form.shippingZip,country:'US'};
  const restart=()=>{sessionStorage.removeItem('ericmavora-checkout-order');requestId.current=null;setOrder(null);setError('');setStep(1);};
  const prepare=async()=>{
    if(busy)return;setBusy(true);setError('');
    if(!requestId.current)requestId.current=crypto.randomUUID();
    try{
      const r=await fetch('/api/payments/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId:requestId.current,cart:items.map(i=>({productId:i.productId,variantId:i.variantId,quantity:i.quantity})),email:form.email,billing:{firstName:form.firstName,lastName:form.lastName,address:form.address,city:form.city,state:form.state,zip:form.zip,country:form.country},shipping:shippingAddress}),signal:AbortSignal.timeout(20000)});
      const data=await r.json();if(!r.ok){setError(data.error||'We could not prepare checkout. Please try again.');return;}
      setOrder(data);sessionStorage.setItem('ericmavora-checkout-order',data.id);setStep(4);
    }catch{setError('We could not prepare checkout. Please check your connection and try again.');}
    finally{setBusy(false);}
  };
  if(items.length===0&&!order)return <div className="flex flex-col items-center justify-center gap-6 py-24"><p>Your cart is empty.</p><Link href="/shop" className="btn-primary rounded-full px-8 py-3 text-sm">Start Shopping</Link></div>;
  const money=(cents:number)=>`$${(cents/100).toFixed(2)}`;
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Checkout</h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">All prices are in USD. Shipping is calculated below. Tax: $0.00.</p>
      <ol className="mt-4 flex flex-wrap items-center gap-2 text-sm" aria-label="Checkout progress">
        {['Contact','Address','Review','Payment'].map((label,index)=><li key={label} className="flex items-center gap-2"><span aria-current={step===index+1?'step':undefined} className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step>=index+1?'bg-[var(--forest)] text-white':'bg-[var(--bg-secondary)] text-[var(--text-muted)]'}`}>{index+1}</span>{label}{index<3&&<ChevronRight size={14}/>}</li>)}
      </ol>
      {error&&<p role="alert" className="mt-5 rounded-lg bg-[var(--danger)]/10 p-4 text-sm text-[var(--danger)]">{error}</p>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          {step===1&&<form onSubmit={e=>{e.preventDefault();setStep(2);setError('');}} className="space-y-4">
            <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Contact information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="first-name" className="text-sm">First name</label><input id="first-name" autoComplete="given-name" required maxLength={50} value={form.firstName} onChange={e=>set('firstName',e.target.value)} className="mt-1 w-full input-brand rounded-lg px-4 py-3"/></div>
              <div><label htmlFor="last-name" className="text-sm">Last name</label><input id="last-name" autoComplete="family-name" required maxLength={50} value={form.lastName} onChange={e=>set('lastName',e.target.value)} className="mt-1 w-full input-brand rounded-lg px-4 py-3"/></div>
            </div>
            <div><label htmlFor="contact-email" className="text-sm">Email address</label><input id="contact-email" type="email" autoComplete="email" required maxLength={100} value={form.email} onChange={e=>set('email',e.target.value)} className="mt-1 w-full input-brand rounded-lg px-4 py-3"/></div>
            <button type="submit" className="btn-primary rounded-full px-6 py-3 text-sm">Continue to Address</button>
          </form>}
          {step===2&&<form onSubmit={e=>{e.preventDefault();requestId.current=null;setStep(3);setError('');}} className="space-y-4">
            <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Billing address</h2>
            <div><label htmlFor="billing-country" className="text-sm">Country (two-letter code)</label><input id="billing-country" required pattern="[A-Za-z]{2}" maxLength={2} autoComplete="billing country" value={form.country} onChange={e=>{set('country',e.target.value.toUpperCase());if(e.target.value.toUpperCase()!=='US')setSameAddress(false);}} className="mt-1 w-full input-brand rounded-lg px-4 py-3"/><p className="mt-1 text-xs text-[var(--text-muted)]">For example: US, CA, GB, AU. A US shipping address is required.</p></div>
            {addressFields.map(([key,label])=><div key={key}><label htmlFor={`billing-${key}`} className="text-sm">{label}</label><input id={`billing-${key}`} required={key!=='state'||form.country==='US'} maxLength={key==='state'&&form.country==='US'?2:key==='address'?60:40} autoComplete={`billing ${key==='address'?'street-address':key==='zip'?'postal-code':key==='city'?'address-level2':'address-level1'}`} value={form[key]} onChange={e=>set(key,e.target.value)} className="mt-1 w-full input-brand rounded-lg px-4 py-3"/>{key==='state'&&form.country==='US'&&<p className="mt-1 text-xs text-[var(--text-muted)]">Use a two-letter US state abbreviation, such as UT.</p>}</div>)}
            {form.country==='US'&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sameAddress} onChange={e=>setSameAddress(e.target.checked)}/>Ship to this billing address</label>}
            {(!sameAddress||form.country!=='US')&&<fieldset className="space-y-4 border-t border-[var(--border)] pt-5"><legend className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">US shipping address</legend>
              {([['shippingFirstName','Recipient first name'],['shippingLastName','Recipient last name'],['shippingAddress','Street address'],['shippingCity','City'],['shippingState','State (two letters)'],['shippingZip','ZIP code']] as const).map(([key,label])=><div key={key}><label htmlFor={key} className="text-sm">{label}</label><input id={key} required maxLength={key==='shippingState'?2:60} value={form[key]} onChange={e=>set(key,e.target.value)} className="mt-1 w-full input-brand rounded-lg px-4 py-3"/></div>)}
            </fieldset>}
            <div className="flex gap-3"><button type="button" onClick={()=>setStep(1)} className="btn-ghost rounded-full px-6 py-3 text-sm">Back</button><button type="submit" className="btn-primary rounded-full px-6 py-3 text-sm">Review Order</button></div>
          </form>}
          {step===3&&<div className="space-y-4">
            <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Review your order</h2>
            <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">{items.map(item=><div key={`${item.productId}-${item.variantId}`} className="flex gap-3"><img src={item.image} alt={item.title} className="h-16 w-16 shrink-0 object-contain"/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{item.title}</p><p className="text-xs text-[var(--text-muted)]">{item.variantTitle} · Qty: {item.quantity}</p></div><p className="text-sm font-bold">{money(Math.round(item.price*100)*item.quantity)}</p></div>)}</div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm"><p className="font-semibold">Ship to: {shippingAddress.firstName} {shippingAddress.lastName}</p><p>{shippingAddress.address}, {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}, US</p><p>{form.email}</p></div>
            <div className="flex gap-3"><button onClick={()=>{setStep(2);requestId.current=null;}} disabled={busy} className="btn-ghost rounded-full px-6 py-3 text-sm">Back</button><button onClick={prepare} disabled={busy} className="btn-primary flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm disabled:opacity-50">{busy&&<Loader2 size={18} className="animate-spin"/>}{busy?'Preparing checkout…':'Continue to Secure Payment'}</button></div>
          </div>}
          {step===4&&order&&<SecurePayment key={order.id} initialOrder={order} onRestart={restart}/>}
        </div>
        <aside className="h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:sticky lg:top-20">
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--forest)]">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">{[['Subtotal',order?.subtotalCents??subtotal],['Shipping',order?.shippingCents??shipping],['Tax',0],['Total',order?.totalCents??total]].map(([label,value])=><div key={label} className={`flex justify-between ${label==='Total'?'border-t border-[var(--border)] pt-2 text-base font-bold':''}`}><dt>{label}</dt><dd>{money(Number(value))}</dd></div>)}</dl>
          <p className="mt-3 text-xs text-[var(--text-muted)]">USD · Standard US shipping</p>
        </aside>
      </div>
    </div>
  );
}
