async (page) => {
  await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  await page.waitForFunction(()=>typeof window.Accept==='object');
  const desktop=await page.evaluate(()=>({sdkLoaded:typeof window.Accept==='object',frames:document.querySelectorAll('iframe').length,cardFields:document.querySelectorAll('input[autocomplete^="cc-"]').length,visibleProcessorNames:/Authorize\.net|ZEN/i.test(document.body.innerText),orderId:sessionStorage.getItem('ericmavora-checkout-order'),buttonEnabled:!Array.from(document.querySelectorAll('button')).find(b=>b.textContent.startsWith('Pay $'))?.disabled,blankCardInputs:Array.from(document.querySelectorAll('input[autocomplete^="cc-"]')).every(i=>i.value==='')}));
  await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-desktop-20261009.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-mobile-20261009.png',fullPage:true});
  const mobile=await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,noHorizontalOverflow:document.documentElement.scrollWidth<=innerWidth}));
  return {desktop,mobile};
}
