import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {failureFromResponse, failureMessage} from '../lib/payments/failure.mjs';
import {PaymentService} from '../lib/payments/runtime.mjs';
const address={firstName:'Buyer',lastName:'Test',address:'98 N 900 W',city:'Provo',state:'UT',zip:'84601',country:'US'};
const catalog=[{id:'p',title:'Garden kit',variants:[{id:'v',title:'Standard',price:79.99,available:true}]}];
function setup(gateway){const dir=mkdtempSync(join(tmpdir(),'failure-test-'));return new PaymentService({databasePath:join(dir,'orders.sqlite'),eventLogPath:join(dir,'events.ndjson'),gateway});}
const input=()=>({requestId:crypto.randomUUID(),cart:[{productId:'p',variantId:'v',quantity:1}],email:'test@example.com',billing:address,shipping:address});
const nonce={dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'one-use-mock-token'};
test('specific decline reasons are translated without leaking raw messages or inventing issuer reasons',()=>{
  for(const [code,reason]of [['8','expired_card'],['27','billing_mismatch'],['78','invalid_security_code'],['6','invalid_card_number'],['11','duplicate_submission']]){
    const f=failureFromResponse({transactionResponse:{responseCode:'2',errors:[{errorCode:code,errorText:'SECRET raw gateway message'}]}});
    assert.equal(f.reason,reason);assert.ok(!failureMessage(f.reason).includes('SECRET'));
  }
  const f=failureFromResponse({transactionResponse:{responseCode:'2',errors:[{errorCode:'2',errorText:'declined'}]}});
  assert.equal(f.reason,'issuer_declined');assert.match(failureMessage(f.reason),/specific reason/);
  assert.equal(failureFromResponse({transactionResponse:{responseCode:'2',cvvResultCode:'N',errors:[{errorCode:'65'}]}}).reason,'security_code_mismatch');
  assert.equal(failureFromResponse({transactionResponse:{responseCode:'4',cvvResultCode:'N',errors:[{errorCode:'252'}]}}).reason,'review');
});
test('an explicit request rejection is not misclassified as an unknown charge',async()=>{
  const s=setup(async()=>({messages:{resultCode:'Error',message:[{code:'E00007',text:'private config error'}]}}));
  const o=s.createOrder(input(),catalog,{freeThreshold:75,standardRate:7.95},'session');
  const result=await s.pay(o.id,'session',nonce);
  assert.equal(result.status,'error');assert.equal(result.failureReason,'payment_unavailable');assert.equal(result.confirmed,false);assert.match(result.message,/temporarily unavailable/);s.close();
});
test('a decline keeps its reason after reload and uses the same persistent order as webhook updates',async()=>{
  let invoice;const s=setup(async(type,body)=>{
    if(type==='createTransactionRequest'){invoice=body.transactionRequest.order.invoiceNumber;return {transactionResponse:{responseCode:'2',transId:'12345',errors:[{errorCode:'27',errorText:'raw'}]}};}
    return {transaction:{transId:'12345',order:{invoiceNumber:invoice},authAmount:'79.99',responseCode:2,responseReasonCode:27,transactionStatus:'declined'}};
  });
  const o=s.createOrder(input(),catalog,{freeThreshold:75,standardRate:7.95},'session');await s.pay(o.id,'session',nonce);
  assert.equal(s.getOrder(o.id,'session').failureReason,'billing_mismatch');
  await s.verifyTransaction('12345',o.reference);
  assert.equal(s.getOrder(o.id,'session').failureReason,'billing_mismatch');assert.match(s.getOrder(o.id,'session').message,/billing address/);s.close();
});
test('duplicate and uncertain transactions do not offer an unsafe retry',async()=>{
  const s=setup(async()=>({transactionResponse:{responseCode:'3',transId:'98765',errors:[{errorCode:'11',errorText:'duplicate'}]}}));
  const o=s.createOrder(input(),catalog,{freeThreshold:75,standardRate:7.95},'session');const result=await s.pay(o.id,'session',nonce);
  assert.equal(result.status,'verification_pending');assert.equal(result.canRetry,false);await assert.rejects(s.pay(o.id,'session',nonce));s.close();
});
test('an unrecognized response does not tell the customer to submit another payment',async()=>{
  const s=setup(async()=>({messages:{resultCode:'Error',message:[{code:'E00001',text:'raw internal error'}]}}));
  const o=s.createOrder(input(),catalog,{freeThreshold:75,standardRate:7.95},'session');const result=await s.pay(o.id,'session',nonce);
  assert.equal(result.status,'verification_pending');assert.equal(result.failureReason,'unknown_result');assert.match(result.message,/do not submit another/);s.close();
});
