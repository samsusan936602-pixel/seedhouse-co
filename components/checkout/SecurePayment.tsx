"use client";
import { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import Link from 'next/link';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useCartStore } from '@/lib/store/cart';
import { VisaIcon, MastercardIcon, AmexIcon, DiscoverIcon } from '@/components/ui/PaymentIcons';

export interface PaymentOrder {
  id:string;reference:string;status:string;responseCode:number|null;expiresAt:number;
  subtotalCents:number;shippingCents:number;taxCents:number;totalCents:number;
  message:string;confirmed:boolean;
  failureReason?:string|null;canRetry?:boolean;webhookVerified?:boolean;
}
interface Nonce {dataDescriptor:string;dataValue:string}
interface AcceptResponse {messages:{resultCode:string};opaqueData?:Nonce}
declare global {
  interface Window {
    Accept?:{dispatchData:(data:{authData:{apiLoginID:string;clientKey:string};cardData:{cardNumber:string;month:string;year:string;cardCode:string}},callback:(response:AcceptResponse)=>void)=>void};
  }
}
const awaiting = new Set(['processing','verification_pending','approved_pending','underReview','refundPendingSettlement','partialRefundPendingSettlement']);
const dollars=(cents:number)=>`$${(cents/100).toFixed(2)}`;

export function SecurePayment({initialOrder,onRestart}:{initialOrder:PaymentOrder;onRestart:()=>void}) {
  const [order,setOrder]=useState(initialOrder);
  const [config,setConfig]=useState<{apiLoginID:string;clientKey:string}|null>(null);
  const [scriptReady,setScriptReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [modal,setModal]=useState<{title:string;message:string}|null>(null);
  const [expired,setExpired]=useState(false);
  const card=useRef<HTMLInputElement>(null),month=useRef<HTMLInputElement>(null),year=useRef<HTMLInputElement>(null),cvv=useRef<HTMLInputElement>(null);
  const dialog=useRef<HTMLDialogElement>(null),lock=useRef(false);
  const clearCart=useCartStore(s=>s.clear);
  const cleared=useRef(false);
  const lastFeedback=useRef('');
  const showResult=useCallback((result:PaymentOrder)=>{
    const key=`${result.id}:${result.status}:${result.message}`;
    if(lastFeedback.current===key)return;
    lastFeedback.current=key;
    setModal({title:result.confirmed?'Order confirmed':result.status==='declined'?'Payment declined':result.status==='underReview'?'Payment under review':'Payment update',message:result.message});
  },[]);
  useEffect(()=>{
    let mounted=true;
    fetch('/api/payments/config',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json();}).then(c=>{if(mounted)setConfig(c);}).catch(()=>{if(mounted)setModal({title:'Payment unavailable',message:'Secure payment is temporarily unavailable. Please try again later.'});});
    return()=>{mounted=false;};
  },[]);
  useEffect(()=>{
    const check=()=>setExpired(Date.now()>=order.expiresAt);
    check();const timer=setInterval(check,1000);return()=>clearInterval(timer);
  },[order.expiresAt]);
  useEffect(()=>{
    if(modal&&!dialog.current?.open)dialog.current?.showModal();
  },[modal]);
  useEffect(()=>{
    if(order.confirmed&&!cleared.current){cleared.current=true;clearCart();}
  },[order.confirmed,clearCart]);
  useEffect(()=>{
    if(!awaiting.has(order.status))return;
    let stopped=false,running=false;
    const poll=async()=>{
      if(running)return;running=true;
      try{
        const r=await fetch(`/api/payments/orders/${order.id}`,{cache:'no-store',signal:AbortSignal.timeout(15000)});
        if(r.ok){
          const next:PaymentOrder=await r.json();
          // An immediate poll can precede the payment request's durable claim. Never regress
          // to "ready" while awaiting a result or invite another payment after a timeout.
          if(next.id!==order.id||next.status==='ready')return;
          if(!stopped){setOrder(next);if(next.status!==order.status||next.message!==order.message)showResult(next);}
        }
      }catch{ /* Continue showing the stored pending state; never invite another payment. */ }
      finally{running=false;}
    };
    const timer=setInterval(poll,4000);void poll();return()=>{stopped=true;clearInterval(timer);};
  },[order.id,order.status,order.message,showResult]);

  const clearFields=()=>{for(const ref of [card,month,year,cvv])if(ref.current)ref.current.value='';};
  const pay=async(e:React.FormEvent)=>{
    e.preventDefault();
    if(lock.current||busy||order.status!=='ready')return;
    if(expired){setModal({title:'Checkout expired',message:'Your checkout has expired. Please start checkout again.'});return;}
    if(!config||!window.Accept||!scriptReady){setModal({title:'Please wait',message:'The secure payment form is still loading. Please try again in a moment.'});return;}
    lock.current=true;setBusy(true);
    try{
      const nonce=await new Promise<Nonce>((resolve,reject)=>{
        let finished=false;
        const timer=setTimeout(()=>{finished=true;reject(Error('token'));},25000);
        window.Accept!.dispatchData({authData:config,cardData:{cardNumber:(card.current?.value||'').replace(/\s/g,''),month:(month.current?.value||'').padStart(2,'0'),year:(year.current?.value||'').slice(-2),cardCode:cvv.current?.value||''}},r=>{
          if(finished)return;finished=true;clearTimeout(timer);clearFields();
          if(r.messages.resultCode==='Ok'&&r.opaqueData)resolve(r.opaqueData);else reject(Error('token'));
        });
      });
      // Card fields have been cleared. The website receives only a one-time opaque token.
      setOrder(o=>({...o,status:'processing',message:'Your payment is being processed. Please do not submit another payment.'}));
      try{
        const r=await fetch(`/api/payments/orders/${order.id}/pay`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({opaqueData:nonce}),signal:AbortSignal.timeout(50000)});
        if(!r.ok){
          const data=await r.json();
          if([400,401,403,410,429].includes(r.status)){
            setOrder(o=>({...o,status:r.status===410?'expired':'ready',message:data.error}));
            setModal({title:'Payment could not continue',message:data.error});
          }else{
            setOrder(o=>({...o,status:'verification_pending',message:'Your payment status is being verified. Please do not submit another payment.'}));
            setModal({title:'Checking payment',message:'Your payment status is being verified. Please do not submit another payment.'});
          }
          return;
        }
        const next:PaymentOrder=await r.json();setOrder(next);
        showResult(next);
      }catch{
        setOrder(o=>({...o,status:'verification_pending',message:'Your payment status is being verified. Please do not submit another payment.'}));
        setModal({title:'Checking payment',message:'The connection was interrupted. Please wait while we check your order. Do not submit another payment.'});
      }
    }catch{
      clearFields();setModal({title:'Check payment details',message:'We could not process the payment. Check your card details and try again.'});
    }finally{lock.current=false;setBusy(false);}
  };
  const canRestart=['ready','expired'].includes(order.status)||(order.canRetry??['error','declined','fraudDeclined'].includes(order.status));
  return (
    <section className="space-y-5" aria-labelledby="secure-payment-title">
      <Script src="https://js.authorize.net/v1/Accept.js" strategy="afterInteractive" onReady={()=>setScriptReady(true)} onError={()=>setModal({title:'Payment unavailable',message:'The secure payment form could not load. Please try again later.'})}/>
      <h2 id="secure-payment-title" className="flex items-center gap-2 font-[var(--font-display)] text-2xl font-semibold text-[var(--forest)]"><ShieldCheck size={24}/>Secure payment</h2>
      <p className="text-sm text-[var(--text-secondary)]">Your payment details are encrypted and processed securely.</p>
      <div className="flex gap-2" aria-label="Supported credit cards"><VisaIcon/><MastercardIcon/><AmexIcon/><DiscoverIcon/></div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm space-y-2">
        <p>Order reference: <strong>{order.reference}</strong></p>
        <p>Subtotal: {dollars(order.subtotalCents)} · Shipping: {dollars(order.shippingCents)} · Tax: {dollars(order.taxCents)}</p>
        <p className="text-lg font-semibold">Total: {dollars(order.totalCents)} USD</p>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-[var(--text-secondary)]">{expired&&order.status==='ready'?'Your checkout has expired. Please start checkout again.':order.message}</p>
      {order.status==='ready'&&!expired&&(
        <form onSubmit={pay} className="space-y-4" autoComplete="off">
          <div><label htmlFor="payment-card" className="block text-sm font-medium">Card number</label><input ref={card} id="payment-card" type="text" inputMode="numeric" autoComplete="cc-number" required minLength={13} maxLength={23} pattern="[0-9 ]{13,23}" className="mt-1 w-full input-brand rounded-lg px-4 py-3"/></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label htmlFor="payment-month" className="block text-sm font-medium">Month</label><input ref={month} id="payment-month" inputMode="numeric" autoComplete="cc-exp-month" required pattern="(0?[1-9]|1[0-2])" maxLength={2} placeholder="MM" className="mt-1 w-full min-w-0 input-brand rounded-lg px-3 py-3"/></div>
            <div><label htmlFor="payment-year" className="block text-sm font-medium">Year</label><input ref={year} id="payment-year" inputMode="numeric" autoComplete="cc-exp-year" required pattern="[0-9]{2}|[0-9]{4}" maxLength={4} placeholder="YYYY" className="mt-1 w-full min-w-0 input-brand rounded-lg px-3 py-3"/></div>
            <div><label htmlFor="payment-cvv" className="block text-sm font-medium">Security code</label><input ref={cvv} id="payment-cvv" type="password" inputMode="numeric" autoComplete="cc-csc" required pattern="[0-9]{3,4}" maxLength={4} className="mt-1 w-full min-w-0 input-brand rounded-lg px-3 py-3"/></div>
          </div>
          <button type="submit" disabled={busy||!scriptReady||!config} className="btn-primary flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm disabled:opacity-50">{busy&&<Loader2 size={18} className="animate-spin"/>}{busy?'Processing payment…':`Pay ${dollars(order.totalCents)} USD`}</button>
        </form>
      )}
      {canRestart&&!busy&&<button onClick={onRestart} className="btn-ghost rounded-full px-6 py-3 text-sm">{order.status==='ready'?'Edit checkout details':'Start a new checkout'}</button>}
      {order.confirmed&&<Link href="/shop" className="btn-primary inline-block rounded-full px-6 py-3 text-sm">Continue Shopping</Link>}
      {order.failureReason&&<p className="text-sm">Need help? Contact <a href={`mailto:support@ericmavora.com?subject=${encodeURIComponent(`Payment help: ${order.reference}`)}`} className="underline">support@ericmavora.com</a> and include your order reference.</p>}
      {awaiting.has(order.status)&&<p className="text-sm">Keep this page open. If the status does not update, contact <a href="mailto:support@ericmavora.com" className="underline">support@ericmavora.com</a> with your order reference.</p>}
      <dialog ref={dialog} onClose={()=>setModal(null)} className="m-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6 text-[var(--text)] shadow-xl backdrop:bg-black/50" aria-labelledby="payment-feedback-title">
        <h3 id="payment-feedback-title" className="font-[var(--font-display)] text-2xl font-semibold">{modal?.title}</h3>
        <p className="mt-3 text-sm leading-6">{modal?.message}</p>
        <button onClick={()=>dialog.current?.close()} className="btn-primary mt-5 rounded-full px-6 py-3 text-sm">Close</button>
      </dialog>
    </section>
  );
}
