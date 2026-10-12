async (page) => {
  const output=[];
  const cases=[
    {responseCode:1,status:'approved_pending',message:'Payment approved. Your order confirmation is being verified.'},
    {responseCode:2,status:'declined',message:'Your bank did not approve the payment. Try another card or contact your bank.'},
    {responseCode:3,status:'error',message:'We could not process the payment. Check your card details and try again.'},
    {responseCode:4,status:'underReview',message:'Your payment is being reviewed. Please do not submit another payment.'},
  ];
  for(const sample of cases){
    await page.reload();
    await page.getByRole('button',{name:'Pay $21.19 USD',exact:true}).waitFor();
    const id=await page.evaluate(()=>sessionStorage.getItem('ericmavora-checkout-order'));
    const snapshot=await page.evaluate(async id=>await(await fetch(`/api/payments/orders/${id}`)).json(),id);
    const mocked={...snapshot,...sample,confirmed:false};
    // Every charge/status request is fulfilled locally. No card value is filled or sent.
    await page.route(`**/api/payments/orders/${id}/pay`,route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(mocked)}));
    await page.route(`**/api/payments/orders/${id}`,route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(mocked)}));
    await page.evaluate(()=>{
      window.Accept={dispatchData:(_data,callback)=>callback({messages:{resultCode:'Ok'},opaqueData:{dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'local-browser-mock-only'}})};
      const form=document.querySelector('input[autocomplete="cc-number"]').closest('form');
      form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    });
    const dialog=page.getByRole('dialog');
    await dialog.waitFor();
    if(!await dialog.getByText(sample.message,{exact:true}).isVisible())throw Error('Payment feedback mismatch');
    output.push({responseCode:sample.responseCode,feedbackVerified:true,liveTransactionSubmitted:false});
    await dialog.getByRole('button',{name:'Close',exact:true}).click();
    await page.unroute(`**/api/payments/orders/${id}/pay`);
    await page.unroute(`**/api/payments/orders/${id}`);
  }
  await page.reload();
  await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-desktop-20261009.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-mobile-20261009.png',fullPage:true});
  return {kind:'Browser-only mocked payment feedback; no gateway charge API or card data submitted',cases:output};
}
