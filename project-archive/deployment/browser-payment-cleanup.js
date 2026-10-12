async (page) => {
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
  return {verificationBrowserDataCleared:true};
}
