async(page)=>{
  await page.unrouteAll();await page.reload();
  const id=await page.evaluate(()=>sessionStorage.getItem('ericmavora-checkout-order'));
  const order=await page.evaluate(async id=>await(await fetch(`/api/payments/orders/${id}`)).json(),id);
  const cases=[
    ['billing_mismatch','declined','The billing address or ZIP code did not match the card records. Use the billing address registered with your bank.'],
    ['expired_card','declined','Your card has expired. Please use a card with a current expiration date.'],
    ['security_code_mismatch','declined','The security code did not match the card. Check the 3- or 4-digit code and try again.'],
    ['issuer_declined','declined','Your bank did not approve the payment and did not share a more specific reason. Try another card or contact your bank.'],
    ['duplicate_submission','verification_pending','A similar payment was detected. We are checking the existing transaction. Please do not submit another payment.'],
  ];
  const results=[];
  for(const [reason,status,message]of cases){
    await page.reload();await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='Pay $82.94 USD'&&!b.disabled));
    const fake={...order,status,message,failureReason:reason,canRetry:status==='declined',confirmed:false};
    await page.route(`**/api/payments/orders/${id}/pay`,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fake)}));
    await page.route(`**/api/payments/orders/${id}`,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fake)}));
    await page.evaluate(()=>{window.Accept={dispatchData:(_data,callback)=>callback({messages:{resultCode:'Ok'},opaqueData:{dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'local-mock-no-charge'}})};document.querySelector('input[autocomplete="cc-number"]').closest('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));});
    const dialog=page.getByRole('dialog');await dialog.getByText(message,{exact:true}).waitFor();await dialog.getByRole('button',{name:'Close'}).click();
    results.push({reason,passed:true});await page.unrouteAll();
  }
  await page.reload();await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-recheck-20261009.png',fullPage:true});
  return {orderId:id,subtotal:order.subtotalCents,shipping:order.shippingCents,total:order.totalCents,cases:results,mobileNoOverflow:await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),liveChargeSubmitted:false};
}
