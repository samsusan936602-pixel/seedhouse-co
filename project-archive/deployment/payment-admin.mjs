import { DatabaseSync } from 'node:sqlite';
import { callGateway } from '/srv/ericmavora/current/lib/payments/runtime.mjs';
const action=process.argv[2]||'list';
if(action==='list'){
  const db=new DatabaseSync(process.env.PAYMENT_DATABASE_PATH,{readOnly:true});
  const rows=db.prepare('SELECT reference,created_at,status,transaction_id,response_code,quote_json FROM orders ORDER BY created_at DESC LIMIT 20').all();
  console.log(JSON.stringify(rows.map(r=>({reference:r.reference,createdAt:new Date(r.created_at).toISOString(),status:r.status,transactionId:r.transaction_id,responseCode:r.response_code,amount:JSON.parse(r.quote_json).totalCents/100,currency:'USD'})),null,2));db.close();
}else if(action==='transaction'){
  const id=process.argv[3];if(!/^[1-9]\d{0,29}$/.test(id||''))throw new Error('A transaction ID is required.');
  const response=await callGateway('getTransactionDetailsRequest',{transId:id}),t=response.transaction;
  if(!t)throw new Error('Transaction details unavailable.');
  console.log(JSON.stringify({transactionId:String(t.transId),time:t.submitTimeUTC,status:t.transactionStatus,responseCode:t.responseCode,reasonCode:t.responseReasonCode,reason:t.responseReasonDescription,avs:t.AVSResponse,cvvStatus:t.cardCodeResponse,fraudFlags:t.FDSFilterAction,amount:t.authAmount,settledAmount:t.settleAmount},null,2));
}else throw new Error('Use list or transaction <id>.');
