async(page)=>{
  await page.reload();
  if(await page.getByRole('button',{name:'Got it',exact:true}).isVisible())await page.getByRole('button',{name:'Got it',exact:true}).click();
  await page.getByRole('button',{name:'Add to Cart',exact:true}).click();
  await page.getByRole('link',{name:'Checkout',exact:true}).click();
  await page.getByLabel('First name',{exact:true}).fill('Recheck');
  await page.getByLabel('Last name',{exact:true}).fill('Verification');
  await page.getByLabel('Email address',{exact:true}).fill('recheck@example.com');
  await page.getByRole('button',{name:'Continue to Address'}).click();
  await page.getByLabel('Street address',{exact:true}).fill('98 N 900 W');
  await page.getByLabel('City',{exact:true}).fill('Provo');
  await page.getByLabel('State / region',{exact:true}).fill('UT');
  await page.getByLabel('ZIP / postal code',{exact:true}).fill('84601');
  await page.getByRole('button',{name:'Review Order',exact:true}).click();
  await page.getByRole('button',{name:'Continue to Secure Payment'}).click();
  await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  await page.waitForFunction(()=>Array.from(document.scripts).some(s=>s.src.includes('AcceptCore.js')));
  const id=await page.evaluate(()=>sessionStorage.getItem('ericmavora-checkout-order'));
  const order=await page.evaluate(async id=>await(await fetch(`/api/payments/orders/${id}`)).json(),id);
  if(order.totalCents!==8294||order.subtotalCents!==7499||order.shippingCents!==795)throw Error('New-price checkout mismatch');
  const cases=[
    ['billing_mismatch','declined','The billing address or ZIP code did not match the card records. Use the billing address registered with your bank.'],
    ['expired_card','declined','Your card has expired. Please use a card with a current expiration date.'],
    ['security_code_mismatch','declined','The security code did not match the card. Check the 3- or 4-digit code and try again.'],
    ['issuer_declined','declined','Your bank did not approve the payment and did not share a more specific reason. Try another card or contact your bank.'],
    ['duplicate_submission','verification_pending','A similar payment was detected. We are checking the existing transaction. Please do not submit another payment.'],
  ];
  const results=[];
  for(const [reason,status,message]of cases){
    await page.reload();await page.getByRole('button',{name:'Pay $82.94 USD',exact:true}).waitFor();
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='Pay $82.94 USD'&&!b.disabled));
    const fake={...order,status,message,failureReason:reason,canRetry:status==='declined',confirmed:false,webhookVerified:false};
    await page.route(`**/api/payments/orders/${id}/pay`,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fake)}));
    await page.route(`**/api/payments/orders/${id}`,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fake)}));
    await page.evaluate(()=>{window.Accept={dispatchData:(_data,callback)=>callback({messages:{resultCode:'Ok'},opaqueData:{dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'local-mock-no-charge'}})};document.querySelector('input[autocomplete="cc-number"]').closest('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));});
    const dialog=page.getByRole('dialog');await dialog.getByText(message,{exact:true}).waitFor();
    await dialog.getByRole('button',{name:'Close'}).click();
    if(reason==='duplicate_submission'&&await page.getByRole('button',{name:/Start a new checkout/}).count())throw Error('Unsafe duplicate retry');
    results.push({reason,feedbackPassed:true});
    await page.unroute(`**/api/payments/orders/${id}/pay`);await page.unroute(`**/api/payments/orders/${id}`);
  }
  await page.reload();await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-recheck-20261009.png',fullPage:true});
  return {orderId:id,subtotal:order.subtotalCents,shipping:order.shippingCents,total:order.totalCents,cases:results,noIframe:await page.locator('iframe').count()===0,mobileNoOverflow:await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),mode:'All feedback responses mocked locally; no card data or real charge submitted'};
}
