import { writeFileSync } from 'node:fs';
const base='https://api.authorize.net/rest/v1';
const headers={Authorization:'Basic '+Buffer.from(`${process.env.AUTHORIZENET_API_LOGIN_ID}:${process.env.AUTHORIZENET_TRANSACTION_KEY}`).toString('base64'),'Content-Type':'application/json'};
const url='https://ericmavora.com/api/payments/webhook';
const eventTypes=['net.authorize.payment.authcapture.created','net.authorize.payment.void.created','net.authorize.payment.refund.created','net.authorize.payment.fraud.held','net.authorize.payment.fraud.approved','net.authorize.payment.fraud.declined'];
async function request(path,method='GET',body){
  const r=await fetch(base+path,{method,headers,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw new Error(`Webhook API request failed (${r.status})`);
  const raw=await r.text();return raw?JSON.parse(raw):{};
}
const list=await request('/webhooks');
let webhook=list.find(w=>w.url===url);
if(!webhook)webhook=await request('/webhooks','POST',{name:'ERIC MAVORA payments',url,eventTypes,status:'inactive'});
const command=process.argv[2]||'inspect';
if(command==='ping'){
  if(webhook.status!=='inactive')throw new Error('Only an inactive webhook can be pinged.');
  const result=await request(`/webhooks/${webhook.webhookId}/pings`,'POST');
  console.log(JSON.stringify({action:'ping',id:webhook.webhookId,notificationId:result.notificationId,deliveryStatus:result.deliveryStatus}));
}else if(command==='activate'){
  webhook=await request(`/webhooks/${webhook.webhookId}`,'PUT',{eventTypes,status:'active',url});
}
const safe={id:webhook.webhookId,url:webhook.url,status:webhook.status,eventTypes:webhook.eventTypes};
writeFileSync('/etc/ericmavora/webhook.json',JSON.stringify(safe,null,2),{mode:0o600});
console.log(JSON.stringify(safe));
