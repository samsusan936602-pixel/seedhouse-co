async (page) => {
  await page.reload();
  await page.getByRole('button',{name:'Pay $21.19 USD',exact:true}).waitFor();
  const id=await page.evaluate(()=>sessionStorage.getItem('ericmavora-checkout-order'));
  const order=await page.evaluate(async id=>await(await fetch(`/api/payments/orders/${id}`)).json(),id);
  const declined={...order,status:'declined',responseCode:2,confirmed:false,message:'Your bank did not approve the payment. Try another card or contact your bank.'};
  await page.route(`**/api/payments/orders/${id}/pay`,async route=>{await new Promise(resolve=>setTimeout(resolve,2000));await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(declined)});});
  await page.evaluate(()=>{
    window.Accept={dispatchData:(_data,callback)=>callback({messages:{resultCode:'Ok'},opaqueData:{dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'local-browser-mock-only'}})};
    document.querySelector('input[autocomplete="cc-number"]').closest('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  });
  let earlyMessage='';
  try{earlyMessage=await page.getByRole('dialog').textContent({timeout:1000});}catch{}
  await page.getByRole('dialog').getByText(declined.message,{exact:true}).waitFor();
  await page.getByRole('dialog').getByRole('button',{name:'Close',exact:true}).click();
  await page.unroute(`**/api/payments/orders/${id}/pay`);
  await page.reload();
  return {kind:'Browser-only delayed response test; no real payment request',unexpectedReadyPopup:earlyMessage.includes('checkout is ready'),earlyPopupPresent:!!earlyMessage};
}
