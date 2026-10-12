import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, appendFileSync, chmodSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { CheckoutError, quoteOrder, paymentMessage } from './core.mjs';
import {failureFromResponse, failureMessage} from './failure.mjs';

const supportedEvents = new Set([
  'net.authorize.payment.authcapture.created','net.authorize.payment.void.created',
  'net.authorize.payment.refund.created','net.authorize.payment.fraud.held',
  'net.authorize.payment.fraud.approved','net.authorize.payment.fraud.declined',
]);
export const digest = value => createHash('sha256').update(value).digest('hex');
export function configured() {
  return process.env.PAYMENTS_ENABLED === 'true' && Boolean(process.env.AUTHORIZENET_API_LOGIN_ID && process.env.AUTHORIZENET_TRANSACTION_KEY && process.env.AUTHORIZENET_PUBLIC_CLIENT_KEY && /^[a-f\d]{128}$/i.test(process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY || '') && process.env.PAYMENT_EVENT_LOG_PATH);
}
export async function callGateway(type, payload) {
  const merchantAuthentication = {name:process.env.AUTHORIZENET_API_LOGIN_ID,transactionKey:process.env.AUTHORIZENET_TRANSACTION_KEY};
  if (!merchantAuthentication.name || !merchantAuthentication.transactionKey) throw new Error('Payment configuration unavailable');
  const result = await fetch('https://api.authorize.net/xml/v1/request.api', {
    method:'POST',headers:{'content-type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(20000),
    body:JSON.stringify({[type]:{merchantAuthentication,...payload}}),
  });
  if (!result.ok) throw new Error('Payment service unavailable');
  return JSON.parse((await result.text()).replace(/^\uFEFF/, ''));
}
export class PaymentService {
  constructor({databasePath, eventLogPath, gateway = callGateway}) {
    if (!databasePath || !eventLogPath) throw new Error('Payment storage unavailable');
    this.eventLogPath = resolve(eventLogPath);this.gateway = gateway;
    mkdirSync(dirname(databasePath),{recursive:true,mode:0o700});mkdirSync(dirname(this.eventLogPath),{recursive:true,mode:0o700});
    this.db = new DatabaseSync(databasePath);
    chmodSync(databasePath,0o600);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY, reference TEXT UNIQUE NOT NULL, session_hash TEXT NOT NULL,
        request_id TEXT NOT NULL, fingerprint TEXT NOT NULL, created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL, status TEXT NOT NULL, quote_json TEXT NOT NULL,
        transaction_id TEXT, response_code INTEGER, checked_at INTEGER DEFAULT 0, UNIQUE(session_hash,request_id)
      );
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY, received_at INTEGER NOT NULL, event_type TEXT NOT NULL,
        transaction_id TEXT, reference TEXT, response_code INTEGER, amount REAL,
        done INTEGER DEFAULT 0, next_check INTEGER DEFAULT 0, attempts INTEGER DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS events_pending ON events(done,next_check);
      CREATE TABLE IF NOT EXISTS throttles (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS notifications (key TEXT PRIMARY KEY, order_id TEXT NOT NULL, status TEXT NOT NULL, done INTEGER DEFAULT 0, next_check INTEGER DEFAULT 0, attempts INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS refunds (transaction_id TEXT PRIMARY KEY,order_id TEXT NOT NULL,amount_cents INTEGER NOT NULL,status TEXT NOT NULL,checked_at INTEGER NOT NULL);
    `);
    for(const [name,type] of [['transaction_id','TEXT'],['amount_cents','INTEGER']]){
      if(!this.db.prepare('PRAGMA table_info(notifications)').all().some(column=>column.name===name))this.db.exec(`ALTER TABLE notifications ADD COLUMN ${name} ${type}`);
    }
    for(const name of ['failure_reason','reason_code','reason_source','webhook_event_id']){
      if(!this.db.prepare('PRAGMA table_info(orders)').all().some(column=>column.name===name))this.db.exec(`ALTER TABLE orders ADD COLUMN ${name} TEXT`);
    }
  }
  close() { this.db.close(); }
  throttle(key, max, seconds) {
    const now=Date.now();
    this.db.prepare('DELETE FROM throttles WHERE expires_at < ?').run(now);
    const row=this.db.prepare(`INSERT INTO throttles(key,count,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count`).get(key,now+seconds*1000);
    if (row.count>max) throw new CheckoutError('Please wait a moment before trying again.',429);
  }
  createOrder(input,catalog,shipping,session) {
    if (!/^[a-f\d-]{36}$/i.test(input?.requestId || '')) throw new CheckoutError('Please restart checkout.');
    const quote=quoteOrder(input,catalog,shipping),fingerprint=digest(JSON.stringify(quote));
    const existing=this.db.prepare('SELECT * FROM orders WHERE session_hash=? AND request_id=?').get(digest(session),input.requestId);
    if(existing){if(existing.fingerprint!==fingerprint)throw new CheckoutError('Checkout details changed. Please start a new checkout.',409);return this.snapshot(existing);}
    const now=Date.now(),id=crypto.randomUUID(),reference='EM'+randomBytes(9).toString('hex');
    this.db.prepare('INSERT INTO orders(id,reference,session_hash,request_id,fingerprint,created_at,expires_at,status,quote_json) VALUES(?,?,?,?,?,?,?,?,?)').run(id,reference,digest(session),input.requestId,fingerprint,now,now+15*60*1000,'ready',JSON.stringify(quote));
    return this.getOrder(id,session);
  }
  record(id,session) {
    const row=this.db.prepare('SELECT * FROM orders WHERE id=? AND session_hash=?').get(id,digest(session));
    if(!row)throw new CheckoutError('Order not found.',404);
    return row;
  }
  snapshot(row) {
    const q=JSON.parse(row.quote_json),status=row.status==='ready'&&row.expires_at<Date.now()?'expired':row.status;
    return {id:row.id,reference:row.reference,status,responseCode:row.response_code,expiresAt:row.expires_at,
      subtotalCents:q.subtotalCents,shippingCents:q.shippingCents,taxCents:q.taxCents,totalCents:q.totalCents,currency:q.currency,
      items:q.items,failureReason:row.failure_reason||null,statusSource:row.reason_source||'order',webhookVerified:!!row.webhook_event_id,
      canRetry:['error','declined','fraudDeclined'].includes(status)&&!['duplicate_submission','unknown_result'].includes(row.failure_reason),
      message:row.failure_reason&&['error','declined','fraudDeclined','failedReview','verification_pending','underReview'].includes(status)?failureMessage(row.failure_reason):paymentMessage(status),confirmed:['capturedPendingSettlement','settledSuccessfully'].includes(status)};
  }
  getOrder(id,session){return this.snapshot(this.record(id,session));}
  async pay(id,session,opaqueData) {
    if (opaqueData?.dataDescriptor!=='COMMON.ACCEPT.INAPP.PAYMENT' || typeof opaqueData.dataValue!=='string' || opaqueData.dataValue.length<10 || opaqueData.dataValue.length>4096 || Object.keys(opaqueData).some(k=>!['dataDescriptor','dataValue'].includes(k))) throw new CheckoutError('Please enter your payment details again.');
    const row=this.record(id,session);
    if(row.expires_at<Date.now())throw new CheckoutError(paymentMessage('expired'),410);
    const claimed=this.db.prepare("UPDATE orders SET status='processing',checked_at=? WHERE id=? AND status='ready'").run(Date.now(),id);
    if(!claimed.changes)throw new CheckoutError('This payment is already being processed. Please check its status.',409);
    const q=JSON.parse(row.quote_json);
    let response;
    try {
      response=await this.gateway('createTransactionRequest',{refId:row.reference,transactionRequest:{
        transactionType:'authCaptureTransaction',amount:(q.totalCents/100).toFixed(2),payment:{opaqueData},
        order:{invoiceNumber:row.reference,description:'Garden seeds and supplies'},
        lineItems:{lineItem:q.items.map((i,index)=>({itemId:String(index+1),name:i.title.slice(0,31),description:i.variantTitle.slice(0,255),quantity:i.quantity,unitPrice:(i.unitCents/100).toFixed(2),taxable:false}))},
        tax:{amount:'0.00',name:'Tax'},shipping:{amount:(q.shippingCents/100).toFixed(2),name:'Standard shipping'},
        customer:{type:'individual',email:q.email},billTo:q.billing,shipTo:q.shipping,
        transactionSettings:{setting:[{settingName:'duplicateWindow',settingValue:'120'}]},
      }});
    } catch {
      this.db.prepare("UPDATE orders SET status='verification_pending',failure_reason='unknown_result',reason_source='request_interrupted' WHERE id=? AND status='processing'").run(id);
      return this.getOrder(id,session);
    }
    const tr=response.transactionResponse;
    const code=Number(tr?.responseCode),transactionId=/^[1-9]\d*$/.test(String(tr?.transId))?String(tr.transId):null;
    const failure=failureFromResponse(response);
    const explicitReject=!tr&&response.messages?.resultCode==='Error'&&/^E000(0[3-9]|1[0-5]|18|19|22|7[3-8])$/.test(failure.reasonCode||'');
    const status=['duplicate_submission','unknown_result'].includes(failure.reason)?'verification_pending':code===1?'approved_pending':code===2?'declined':code===4?'underReview':code===3||explicitReject?'error':'verification_pending';
    const storedReason=status==='verification_pending'&&failure.reason!=='duplicate_submission'?'unknown_result':failure.reason;
    this.db.prepare('UPDATE orders SET status=?,transaction_id=COALESCE(?,transaction_id),response_code=?,checked_at=0,failure_reason=?,reason_code=?,reason_source=? WHERE id=? AND status=\'processing\'').run(status,transactionId,Number.isInteger(code)?code:null,storedReason,failure.reasonCode,'gateway_response',id);
    this.log({eventType:'payment.response',transactionId,merchantReference:row.reference,responseCode:Number.isInteger(code)?code:null,amount:q.totalCents/100,status});
    if(transactionId){
      try{await this.verifyTransaction(transactionId,row.reference);}catch{ /* Durable reconciliation will retry a read, never the payment. */ }
    }
    return this.getOrder(id,session);
  }
  log(event) {
    const safe={receivedAt:new Date().toISOString(),eventType:event.eventType,transactionId:event.transactionId||null,
      merchantReference:event.merchantReference||null,responseCode:event.responseCode??null,amount:event.amount??null,status:event.status};
    appendFileSync(this.eventLogPath,JSON.stringify(safe)+'\n',{mode:0o600});
  }
  ingestEvent(event) {
    if(!event||typeof event!=='object'||!supportedEvents.has(event.eventType))return;
    const p=event.payload||{},id=typeof event.notificationId==='string'?event.notificationId.slice(0,100):null;
    if(!id||!/^\d{1,30}$/.test(String(p.id)))throw new CheckoutError('Invalid notification.');
    const reference=typeof p.merchantReferenceId==='string'&&/^EM[a-f\d]{18}$/.test(p.merchantReferenceId)?p.merchantReferenceId:null;
    const code=Number(p.responseCode),amount=Number(p.authAmount);
    const inserted=this.db.prepare('INSERT OR IGNORE INTO events(id,received_at,event_type,transaction_id,reference,response_code,amount) VALUES(?,?,?,?,?,?,?)').run(id,Date.now(),event.eventType,String(p.id),reference,Number.isInteger(code)?code:null,Number.isFinite(amount)?amount:null);
    if(inserted.changes)this.log({eventType:event.eventType,transactionId:String(p.id),merchantReference:reference,responseCode:Number.isInteger(code)?code:null,amount:Number.isFinite(amount)?amount:null,status:'received'});
  }
  async verifyTransaction(transactionId,reference,eventId=null) {
    const response=await this.gateway('getTransactionDetailsRequest',{transId:transactionId}),t=response.transaction;
    if(!t||String(t.transId)!==transactionId)throw new Error('Transaction details unavailable');
    let row=this.db.prepare('SELECT * FROM orders WHERE transaction_id=?').get(transactionId);
    const invoice=t.order?.invoiceNumber;
    if(!row&&typeof invoice==='string')row=this.db.prepare('SELECT * FROM orders WHERE reference=?').get(invoice);
    if(!row&&reference)row=this.db.prepare('SELECT * FROM orders WHERE reference=?').get(reference);
    if(!row&&t.refTransId)row=this.db.prepare('SELECT * FROM orders WHERE transaction_id=?').get(String(t.refTransId));
    if(!row)throw new Error('Unmatched transaction');
    const q=JSON.parse(row.quote_json),refund=t.transactionType==='refundTransaction';
    const amountCents=Math.round(Number(refund&&Number(t.settleAmount)>0?t.settleAmount:t.authAmount)*100);
    const zeroUnapproved=amountCents===0&&['declined','fraudDeclined','failedReview'].includes(t.transactionStatus)&&Number(t.responseCode)!==1;
    if(!Number.isFinite(amountCents)||(!refund&&amountCents!==q.totalCents&&!zeroUnapproved)||(refund&&(amountCents<=0||amountCents>q.totalCents))||(!refund&&invoice!==row.reference))throw new Error('Transaction does not match order');
    const allowed=new Set(['capturedPendingSettlement','settledSuccessfully','authorizedPendingCapture','voided','refundPendingSettlement','refundSettledSuccessfully','declined','underReview','fraudDeclined','failedReview']);
    let status=t.transactionStatus;
    if(['FDSPendingReview','FDSAuthorizedPendingReview'].includes(status))status='underReview';
    if(!allowed.has(status))throw new Error('Unrecognized transaction status');
    if(['capturedPendingSettlement','settledSuccessfully','authorizedPendingCapture'].includes(status)&&Number(t.responseCode)!==1)throw new Error('Transaction approval not verified');
    let refundChanged=false;
    if(refund){
      if(!['refundPendingSettlement','refundSettledSuccessfully'].includes(status)||Number(t.responseCode)!==1||String(t.refTransId)!==row.transaction_id)throw new Error('Refund does not match original payment');
      const previous=this.db.prepare('SELECT * FROM refunds WHERE transaction_id=?').get(transactionId);
      const other=this.db.prepare('SELECT COALESCE(SUM(amount_cents),0) AS amount FROM refunds WHERE order_id=? AND transaction_id<>?').get(row.id,transactionId);
      if(other.amount+amountCents>q.totalCents||(previous&&previous.amount_cents!==amountCents))throw new Error('Refund amount does not match order');
      refundChanged=!previous||previous.status!==t.transactionStatus;
      this.db.prepare('INSERT INTO refunds(transaction_id,order_id,amount_cents,status,checked_at) VALUES(?,?,?,?,?) ON CONFLICT(transaction_id) DO UPDATE SET status=excluded.status,checked_at=excluded.checked_at').run(transactionId,row.id,amountCents,t.transactionStatus,Date.now());
      const aggregate=this.db.prepare("SELECT SUM(amount_cents) AS amount,SUM(CASE WHEN status='refundPendingSettlement' THEN 1 ELSE 0 END) AS pending FROM refunds WHERE order_id=?").get(row.id);
      status=aggregate.amount<q.totalCents?(aggregate.pending?'partialRefundPendingSettlement':'partialRefundSettledSuccessfully'):(aggregate.pending?'refundPendingSettlement':'refundSettledSuccessfully');
    }
    if(!refund&&['partiallyRefunded','partialRefundPendingSettlement','partialRefundSettledSuccessfully','refundPendingSettlement','refundSettledSuccessfully'].includes(row.status))status=row.status;
    if(!refund&&row.status==='settledSuccessfully'&&status==='capturedPendingSettlement')status=row.status;
    // Refund callbacks cannot replace the original charge ID; preserve reconciliation of the charge.
    const failed=['declined','fraudDeclined','failedReview','underReview'].includes(status);
    const detailFailure=failed?failureFromResponse({transactionResponse:{responseCode:status==='underReview'?4:t.responseCode||2,responseReasonCode:t.responseReasonCode,cardCodeResponse:t.cardCodeResponse}}):{reason:null,reasonCode:null};
    if(['fraudDeclined','failedReview'].includes(status)&&!t.responseReasonCode)detailFailure.reason='security_declined';
    this.db.prepare('UPDATE orders SET status=?,transaction_id=COALESCE(transaction_id,?),response_code=?,checked_at=?,failure_reason=?,reason_code=?,reason_source=?,webhook_event_id=COALESCE(?,webhook_event_id) WHERE id=?').run(status,refund?String(t.refTransId):transactionId,Number(t.responseCode)||null,Date.now(),failed?detailFailure.reason:null,detailFailure.reasonCode,eventId?'verified_webhook':'verified_transaction_details',eventId,row.id);
    if(row.status!==status||!row.transaction_id||refundChanged)this.log({eventType:refund?'payment.refund.verified':'payment.verified',transactionId,merchantReference:row.reference,responseCode:Number(t.responseCode)||null,amount:amountCents/100,status:refund?t.transactionStatus:status});
    if(refund||['capturedPendingSettlement','underReview','voided','fraudDeclined'].includes(status))this.db.prepare('INSERT OR IGNORE INTO notifications(key,order_id,status,transaction_id,amount_cents) VALUES(?,?,?,?,?)').run(`${row.id}:${transactionId}:${refund?t.transactionStatus:status}`,row.id,refund?t.transactionStatus:status,transactionId,amountCents);
    return true;
  }
  async processEvents() {
    const now=Date.now(),events=this.db.prepare('SELECT * FROM events WHERE done=0 AND next_check<=? ORDER BY received_at LIMIT 30').all(now);
    for(const event of events){
      try{await this.verifyTransaction(event.transaction_id,event.reference,event.id);this.db.prepare('UPDATE events SET done=1 WHERE id=?').run(event.id);}
      catch{this.db.prepare('UPDATE events SET attempts=attempts+1,next_check=? WHERE id=?').run(Date.now()+Math.min(3600000,15000*2**Math.min(event.attempts,8)),event.id);}
    }
    const rows=this.db.prepare("SELECT * FROM orders WHERE transaction_id IS NOT NULL AND status IN ('approved_pending','underReview','verification_pending','capturedPendingSettlement','authorizedPendingCapture') AND checked_at<? LIMIT 30").all(now-60000);
    for(const row of rows){try{await this.verifyTransaction(row.transaction_id,row.reference);}catch{this.db.prepare('UPDATE orders SET checked_at=? WHERE id=?').run(Date.now(),row.id);}}
    const refunds=this.db.prepare("SELECT * FROM refunds WHERE status='refundPendingSettlement' AND checked_at<? LIMIT 30").all(now-60000);
    for(const refund of refunds){try{await this.verifyTransaction(refund.transaction_id,null);}catch{this.db.prepare('UPDATE refunds SET checked_at=? WHERE transaction_id=?').run(Date.now(),refund.transaction_id);}}
    // Recover a lost createTransaction response only from authoritative transaction records.
    const ambiguous=this.db.prepare("SELECT * FROM orders WHERE transaction_id IS NULL AND status IN ('processing','verification_pending') AND created_at<? AND checked_at<? LIMIT 10").all(now-60000,now-60000);
    if(ambiguous.length){
      try{
        const response=await this.gateway('getUnsettledTransactionListRequest',{sorting:{orderBy:'submitTimeUTC',orderDescending:true},paging:{limit:100,offset:1}});
        const transactions=response.transactions?.transaction||[];
        for(const row of ambiguous){
          const matches=(Array.isArray(transactions)?transactions:[transactions]).filter(t=>t.invoiceNumber===row.reference);
          if(matches.length===1)await this.verifyTransaction(String(matches[0].transId),row.reference);
          this.db.prepare('UPDATE orders SET checked_at=? WHERE id=?').run(Date.now(),row.id);
        }
      }catch{ /* Keep uncertain payments locked pending manual review. */ }
    }
    await this.processNotifications();
    return {events:events.length};
  }
  async processNotifications() {
    if(!process.env.BREVO_API_KEY||!process.env.ORDER_NOTIFICATION_EMAIL)return;
    const jobs=this.db.prepare('SELECT * FROM notifications WHERE done=0 AND next_check<=? LIMIT 5').all(Date.now());
    for(const job of jobs){
      const row=this.db.prepare('SELECT * FROM orders WHERE id=?').get(job.order_id);if(!row)continue;
      const q=JSON.parse(row.quote_json);
      try{
        const textContent=`Order ${row.reference}\nStatus: ${job.status}\nOrder total: ${(q.totalCents/100).toFixed(2)} USD\nEvent amount: ${((job.amount_cents??q.totalCents)/100).toFixed(2)} USD\nTransaction reference: ${job.transaction_id||row.transaction_id}\nCustomer: ${q.email}\nShip to: ${q.shipping.firstName} ${q.shipping.lastName}, ${q.shipping.address}, ${q.shipping.city}, ${q.shipping.state} ${q.shipping.zip}, US\nItems:\n${q.items.map(i=>`${i.title} / ${i.variantTitle} x ${i.quantity}`).join('\n')}`;
        const response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'content-type':'application/json','api-key':process.env.BREVO_API_KEY},signal:AbortSignal.timeout(20000),body:JSON.stringify({sender:{name:'ERIC MAVORA INC',email:'support@ericmavora.com'},to:[{email:process.env.ORDER_NOTIFICATION_EMAIL}],subject:`Order ${row.reference}: ${job.status}`,textContent})});
        if(!response.ok)throw new Error('Notification unavailable');
        this.db.prepare('UPDATE notifications SET done=1 WHERE key=?').run(job.key);
      }catch{this.db.prepare('UPDATE notifications SET attempts=attempts+1,next_check=? WHERE key=?').run(Date.now()+Math.min(3600000,60000*2**Math.min(job.attempts,6)),job.key);}
    }
  }
}
let instance;
export function payments() {
  if(!configured())throw new CheckoutError('Secure payment is temporarily unavailable. Please try again later.',503);
  if(!instance){const log=process.env.PAYMENT_EVENT_LOG_PATH;instance=new PaymentService({databasePath:process.env.PAYMENT_DATABASE_PATH||resolve(dirname(log),'orders.sqlite'),eventLogPath:log});}
  return instance;
}
