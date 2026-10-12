async (page) => {
  if (await page.getByRole('button',{name:'Got it',exact:true}).isVisible()) await page.getByRole('button',{name:'Got it',exact:true}).click();
  await page.getByRole('button',{name:'Add to Cart',exact:true}).click();
  await page.getByRole('link',{name:'Checkout',exact:true}).click();
  await page.waitForURL('**/checkout');
  await page.getByLabel('First name',{exact:true}).fill('Payment');
  await page.getByLabel('Last name',{exact:true}).fill('Verification');
  await page.getByLabel('Email address',{exact:true}).fill('payment-verification@example.com');
  await page.getByRole('button',{name:'Continue to Address'}).click();
  await page.getByLabel('Street address',{exact:true}).fill('98 N 900 W');
  await page.getByLabel('City',{exact:true}).fill('Provo');
  await page.getByLabel('State / region',{exact:true}).fill('UT');
  await page.getByLabel('ZIP / postal code',{exact:true}).fill('84601');
  await page.getByRole('button',{name:'Review Order',exact:true}).click();
  await page.getByRole('button',{name:'Continue to Secure Payment'}).click();
  await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  console.log(await page.evaluate(()=>({loaded:typeof window.Accept==='object',frames:document.querySelectorAll('iframe').length,cardFields:document.querySelectorAll('input[autocomplete^="cc-"]').length,visibleProcessorNames:/Authorize\.net|ZEN/i.test(document.body.innerText),orderId:sessionStorage.getItem('ericmavora-checkout-order')})));
}
