import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { quoteOrder, verifySignature, paymentMessage } from '../lib/payments/core.mjs';
import { PaymentService } from '../lib/payments/runtime.mjs';

const catalog = [{id:'p1',title:'Seeds',variants:[{id:'v1',title:'Packet',price:13.24,available:true}]}];
const shipping = {freeThreshold:75,standardRate:7.95};
const address = {firstName:'Garden',lastName:'Buyer',address:'98 N 900 W',city:'Provo',state:'UT',zip:'84601',country:'US'};
const input = () => ({requestId:crypto.randomUUID(),cart:[{productId:'p1',variantId:'v1',quantity:2,price:0.01}],email:'buyer@example.com',billing:{...address},shipping:{...address}});
const fixture = (gateway) => {
  const dir=mkdtempSync(join(tmpdir(),'payments-test-'));
  return new PaymentService({databasePath:join(dir,'orders.sqlite'),eventLogPath:join(dir,'events.ndjson'),gateway});
};
const nonce = {dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'opaque-test-value'};

test('server uses catalogue prices, USD, existing shipping and zero tax', () => {
  const q=quoteOrder(input(),catalog,shipping);
  assert.equal(q.subtotalCents,2648);assert.equal(q.shippingCents,795);assert.equal(q.totalCents,3443);assert.equal(q.taxCents,0);
  const f=input();f.cart[0].quantity=6;assert.equal(quoteOrder(f,catalog,shipping).shippingCents,0);
});
test('address errors are specific; invalid quantities and raw card fields are rejected', () => {
  const a=input();a.shipping.state='Utah';assert.throws(()=>quoteOrder(a,catalog,shipping),/two-letter/);
  const b=input();b.shipping.zip='00000';assert.throws(()=>quoteOrder(b,catalog,shipping),/ZIP/);
  const c=input();c.shipping.country='CA';assert.throws(()=>quoteOrder(c,catalog,shipping),/United States/);
  const d=input();d.cart[0].quantity=-1;assert.throws(()=>quoteOrder(d,catalog,shipping),/quantity/);
  const e=input();e.cardNumber='4111111111111111';assert.throws(()=>quoteOrder(e,catalog,shipping),/payment details/);
  const f=input();f.billing.country='GB';f.billing.state='London';f.billing.zip='SW1A 1AA';assert.equal(quoteOrder(f,catalog,shipping).billing.country,'GB');
});
test('webhook signature authenticates exact raw bytes with decoded hexadecimal key', () => {
  const key='ab'.repeat(64),body=Buffer.from('{"eventType":"test","payload":{}}');
  const signature='sha512='+createHmac('sha512',Buffer.from(key,'hex')).update(body).digest('hex');
  assert.equal(verifySignature(body,signature,key),true);
  assert.equal(verifySignature(Buffer.from(body+' '),signature,key),false);
  assert.equal(verifySignature(body,'sha512='+'0'.repeat(128),key),false);
});
test('literal hexadecimal-string signing is accepted only when explicitly configured', () => {
  const key='ab'.repeat(64),body=Buffer.from('{"eventType":"test"}');
  const signature='sha512='+createHmac('sha512',key).update(body).digest('hex');
  assert.equal(verifySignature(body,signature,key),false);
  assert.equal(verifySignature(body,signature,key,'hex-string'),true);
});
test('order creation is idempotent and authenticated by its checkout session', () => {
  const s=fixture(async()=>({})),i=input();const a=s.createOrder(i,catalog,shipping,'session-one');
  assert.equal(s.createOrder(i,catalog,shipping,'session-one').id,a.id);
  assert.throws(()=>s.getOrder(a.id,'session-two'),/not found/);
  const changed={...i,email:'other@example.com'};assert.throws(()=>s.createOrder(changed,catalog,shipping,'session-one'),/changed/);
  s.close();
});
test('duplicate concurrent payment clicks submit only one transaction', async () => {
  let chargeCount=0,invoice;
  const s=fixture(async(type,body)=>{
    if(type==='createTransactionRequest'){chargeCount++;invoice=body.transactionRequest.order.invoiceNumber;await new Promise(r=>setTimeout(r,25));return {transactionResponse:{responseCode:'1',transId:'123'},messages:{resultCode:'Ok'}};}
    return {transaction:{transId:'123',order:{invoiceNumber:invoice},authAmount:'34.43',responseCode:1,transactionStatus:'capturedPendingSettlement'}};
  });
  const order=s.createOrder(input(),catalog,shipping,'session');
  await Promise.allSettled([s.pay(order.id,'session',nonce),s.pay(order.id,'session',nonce)]);
  assert.equal(chargeCount,1);assert.equal(s.getOrder(order.id,'session').status,'capturedPendingSettlement');s.close();
});
test('ambiguous timeouts never claim success or automatically charge again', async () => {
  let count=0;const s=fixture(async()=>{count++;throw Error('network timeout');});
  const order=s.createOrder(input(),catalog,shipping,'session');
  const result=await s.pay(order.id,'session',nonce);assert.equal(result.status,'verification_pending');
  await assert.rejects(s.pay(order.id,'session',nonce));assert.equal(count,1);s.close();
});
test('approval is not confirmed when transaction amount or invoice does not match', async () => {
  const s=fixture(async(type)=>type==='createTransactionRequest'?{transactionResponse:{responseCode:'1',transId:'123'}}:{transaction:{transId:'123',order:{invoiceNumber:'other'},authAmount:'34.43',responseCode:1,transactionStatus:'capturedPendingSettlement'}});
  const order=s.createOrder(input(),catalog,shipping,'session');const result=await s.pay(order.id,'session',nonce);assert.equal(result.status,'approved_pending');assert.equal(result.confirmed,false);s.close();
});
test('signed-event ingestion is durable, deduplicated, minimal and requires details confirmation', async () => {
  let invoice;const s=fixture(async()=>({transaction:{transId:'456',order:{invoiceNumber:invoice},authAmount:'34.43',responseCode:1,transactionStatus:'settledSuccessfully'}}));
  const order=s.createOrder(input(),catalog,shipping,'session');invoice=order.reference;
  const event={notificationId:'event-one',eventType:'net.authorize.payment.authcapture.created',payload:{id:'456',merchantReferenceId:invoice,responseCode:1,authAmount:34.43,cardNumber:'must-not-persist'}};
  s.ingestEvent(event);s.ingestEvent(event);
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM events').get().n,1);
  assert.equal(s.getOrder(order.id,'session').status,'ready');
  await s.processEvents();assert.equal(s.getOrder(order.id,'session').status,'settledSuccessfully');
  const log=readFileSync(s.eventLogPath,'utf8');assert.ok(!log.includes('must-not-persist'));assert.ok(!log.includes('cardNumber'));s.close();
});
test('customer messages distinguish declined, error, review and verification', () => {
  assert.match(paymentMessage('declined'),/bank did not approve/);
  assert.match(paymentMessage('error'),/Check your card details/);
  assert.match(paymentMessage('underReview'),/do not submit another payment/);
  assert.match(paymentMessage('verification_pending'),/being verified/);
});
test('expired checkout cannot submit a payment', async () => {
  let calls=0;const s=fixture(async()=>{calls++;return {};});
  const order=s.createOrder(input(),catalog,shipping,'session');
  s.db.prepare('UPDATE orders SET expires_at=? WHERE id=?').run(Date.now()-1,order.id);
  await assert.rejects(s.pay(order.id,'session',nonce),/expired/);assert.equal(calls,0);s.close();
});
test('an amount mismatch stays unconfirmed', async () => {
  let invoice;const s=fixture(async(type,body)=>{
    if(type==='createTransactionRequest'){invoice=body.transactionRequest.order.invoiceNumber;return {transactionResponse:{responseCode:'1',transId:'777'}};}
    return {transaction:{transId:'777',order:{invoiceNumber:invoice},authAmount:'1.00',responseCode:1,transactionStatus:'capturedPendingSettlement'}};
  });
  const order=s.createOrder(input(),catalog,shipping,'session');assert.equal((await s.pay(order.id,'session',nonce)).confirmed,false);s.close();
});
test('a pending refund with zero settleAmount records its authorized refund amount', async () => {
  let invoice;const s=fixture(async()=>({transaction:{transId:'refund123',refTransId:'charge123',transactionType:'refundTransaction',order:{invoiceNumber:invoice},authAmount:'34.43',settleAmount:'0.00',responseCode:1,transactionStatus:'refundPendingSettlement'}}));
  const order=s.createOrder(input(),catalog,shipping,'session');invoice=order.reference;
  s.db.prepare("UPDATE orders SET transaction_id='charge123',status='settledSuccessfully' WHERE id=?").run(order.id);
  await s.verifyTransaction('refund123',invoice);
  assert.equal(s.getOrder(order.id,'session').status,'refundPendingSettlement');s.close();
});
test('refund settlement is reconciled later without requiring a second webhook', async () => {
  let invoice,settled=false;const s=fixture(async()=>({transaction:{transId:'refund456',refTransId:'charge456',transactionType:'refundTransaction',order:{invoiceNumber:invoice},authAmount:'34.43',settleAmount:settled?'34.43':'0.00',responseCode:1,transactionStatus:settled?'refundSettledSuccessfully':'refundPendingSettlement'}}));
  const order=s.createOrder(input(),catalog,shipping,'session');invoice=order.reference;
  s.db.prepare("UPDATE orders SET transaction_id='charge456',status='settledSuccessfully' WHERE id=?").run(order.id);
  await s.verifyTransaction('refund456',invoice);settled=true;
  s.db.prepare('UPDATE refunds SET checked_at=0').run();await s.processEvents();
  assert.equal(s.getOrder(order.id,'session').status,'refundSettledSuccessfully');s.close();
});
test('multiple partial refunds aggregate without changing the original charge reference', async () => {
  let invoice,secondSettled=false;
  const s=fixture(async(_type,body)=>({transaction:{transId:body.transId,refTransId:'charge999',transactionType:'refundTransaction',order:{invoiceNumber:invoice},authAmount:body.transId==='refund1'?'10.00':'24.43',settleAmount:body.transId==='refund1'?'10.00':secondSettled?'24.43':'0.00',responseCode:1,transactionStatus:body.transId==='refund1'||secondSettled?'refundSettledSuccessfully':'refundPendingSettlement'}}));
  const order=s.createOrder(input(),catalog,shipping,'session');invoice=order.reference;
  s.db.prepare("UPDATE orders SET transaction_id='charge999',status='settledSuccessfully' WHERE id=?").run(order.id);
  await s.verifyTransaction('refund1',invoice);assert.equal(s.getOrder(order.id,'session').status,'partialRefundSettledSuccessfully');
  await s.verifyTransaction('refund2',invoice);assert.equal(s.getOrder(order.id,'session').status,'refundPendingSettlement');
  secondSettled=true;s.db.prepare('UPDATE refunds SET checked_at=0').run();await s.processEvents();
  assert.equal(s.getOrder(order.id,'session').status,'refundSettledSuccessfully');
  assert.equal(s.db.prepare('SELECT transaction_id FROM orders WHERE id=?').get(order.id).transaction_id,'charge999');
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM notifications').get().n,3);s.close();
});
