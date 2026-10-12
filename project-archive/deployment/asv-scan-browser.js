async(page)=>{
  if(await page.getByRole('button',{name:'Got it',exact:true}).isVisible())await page.getByRole('button',{name:'Got it',exact:true}).click();
  await page.getByRole('button',{name:'Add to Cart',exact:true}).click();
  await page.getByRole('link',{name:'Checkout',exact:true}).click();
  await page.getByLabel('First name',{exact:true}).fill('Scan');
  await page.getByLabel('Last name',{exact:true}).fill('Verification');
  await page.getByLabel('Email address',{exact:true}).fill('scan-verification@example.com');
  await page.getByRole('button',{name:'Continue to Address'}).click();
  await page.getByLabel('Street address',{exact:true}).fill('98 N 900 W');
  await page.getByLabel('City',{exact:true}).fill('Provo');
  await page.getByLabel('State / region',{exact:true}).fill('UT');
  await page.getByLabel('ZIP / postal code',{exact:true}).fill('84601');
  await page.getByRole('button',{name:'Review Order',exact:true}).click();
  await page.getByRole('button',{name:'Continue to Secure Payment'}).click();
  await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='Pay $82.94 USD'&&!b.disabled));
  const id=await page.evaluate(()=>sessionStorage.getItem('ericmavora-checkout-order'));
  const order=await page.evaluate(async id=>await(await fetch(`/api/payments/orders/${id}`)).json(),id);
  return {host:new URL(page.url()).hostname,orderId:id,orderReference:order.reference,total:order.totalCents,noIframe:await page.locator('iframe').count()===0,sdkLoaded:await page.evaluate(()=>typeof window.Accept==='object'),noRealChargeSubmitted:true};
}
