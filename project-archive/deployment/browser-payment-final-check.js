async (page) => {
  const responses=[];
  const listener=response=>{if(response.url().includes('js.authorize.net'))responses.push({url:response.url(),status:response.status()});};
  page.on('response',listener);
  await page.reload();
  await page.getByRole('heading',{name:'Secure payment',exact:true}).waitFor();
  await page.waitForFunction(()=>Array.from(document.scripts).some(s=>s.src.includes('AcceptCore.js')));
  const result=await page.evaluate(()=>({sdkLoaded:typeof window.Accept==='object',sdkCoreScript:!!Array.from(document.scripts).find(s=>s.src.includes('AcceptCore.js')),noFrames:document.querySelectorAll('iframe').length===0,cardInputsBlank:Array.from(document.querySelectorAll('input[autocomplete^="cc-"]')).every(i=>i.value===''),orderId:sessionStorage.getItem('ericmavora-checkout-order'),noAnalyticsScript:!Array.from(document.scripts).some(s=>s.src.includes('cloudflareinsights')),noProcessorNamesInVisibleText:!/Authorize\.net|ZEN/i.test(document.body.innerText),noHorizontalOverflow:document.documentElement.scrollWidth<=innerWidth}));
  page.off('response',listener);
  await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-mobile-20261009.png',fullPage:true});
  await page.setViewportSize({width:1366,height:900});
  await page.screenshot({path:'D:/site-factory/sites/site-010-garden-seeds/deployment/payment-desktop-20261009.png',fullPage:true});
  return {result,sdkResponses:responses};
}
