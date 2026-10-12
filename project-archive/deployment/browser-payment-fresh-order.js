async (page) => {
  await page.getByRole('button',{name:/Start a new checkout|Edit checkout details/}).click();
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
  return {orderId:await page.evaluate(()=>sessionStorage.getItem('ericmavora-checkout-order'))};
}
