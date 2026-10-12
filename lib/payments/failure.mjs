const messages={
  expired_card:'Your card has expired. Please use a card with a current expiration date.',
  invalid_expiration:'The expiration date is invalid. Check the month and year on your card.',
  invalid_card_number:'The card number is invalid. Check the number or try another card.',
  billing_mismatch:'The billing address or ZIP code did not match the card records. Use the billing address registered with your bank.',
  security_code_mismatch:'The security code did not match the card. Check the 3- or 4-digit code and try again.',
  invalid_security_code:'The security code is invalid. Enter the 3- or 4-digit code printed on your card.',
  unsupported_card:'This card type is not supported. Please use Visa, Mastercard, American Express or Discover.',
  issuer_declined:'Your bank did not approve the payment and did not share a more specific reason. Try another card or contact your bank.',
  payment_unavailable:'Secure payment is temporarily unavailable. Please try again later or contact support with your order reference.',
  duplicate_submission:'A similar payment was detected. We are checking the existing transaction. Please do not submit another payment.',
  security_declined:'The payment did not pass a security check. Please contact support with your order reference.',
  review:'Your payment is being reviewed. Please do not submit another payment.',
  invalid_details:'We could not process the payment. Check your card details and try again.',
  unknown_result:'We could not confirm whether the payment completed. Its status is being checked. Please do not submit another payment.',
};
export function failureMessage(reason){return messages[reason]||messages.invalid_details;}
export function reasonForCode(code,responseCode){
  const map={'6':'invalid_card_number','7':'invalid_expiration','8':'expired_card','11':'duplicate_submission','17':'unsupported_card','28':'unsupported_card','27':'billing_mismatch','127':'billing_mismatch','78':'invalid_security_code','250':'security_declined','251':'security_declined','254':'security_declined','36':'unknown_result','52':'unknown_result','152':'unknown_result'};
  if(map[String(code)])return map[String(code)];
  if(['13','19','20','21','22','28','29','30','31','35','56','57','58','59','60','61','62','66','67','68','69','70','74','75','E00003','E00005','E00006','E00007','E00008','E00009','E00010','E00011','E00012','E00013','E00014','E00015','E00018','E00019','E00022'].includes(String(code)))return 'payment_unavailable';
  if(Number(responseCode)===4)return 'review';
  return Number(responseCode)===2?'issuer_declined':'invalid_details';
}
export function failureFromResponse(response){
  const tr=response?.transactionResponse,code=Number(tr?.responseCode);
  const errors=tr?.errors?.error||tr?.errors||[];
  const first=Array.isArray(errors)?errors[0]:errors;
  const apiMessages=response?.messages?.message||[];
  const apiFirst=Array.isArray(apiMessages)?apiMessages[0]:apiMessages;
  const reasonCode=first?.errorCode||tr?.responseReasonCode||(code>1?tr?.messages?.[0]?.code:null)||(!tr&&response?.messages?.resultCode==='Error'?apiFirst?.code:null);
  if(code===1)return {reason:null,reasonCode:null};
  if(code===4)return {reason:'review',reasonCode:reasonCode?String(reasonCode).slice(0,20):null};
  const knownApiReject=!tr&&response?.messages?.resultCode==='Error';
  const cvvMismatch=tr?.cvvResultCode==='N'||tr?.cardCodeResponse==='N';
  return {reason:cvvMismatch&&code>1?'security_code_mismatch':reasonCode?reasonForCode(reasonCode,code):code===4?'review':code===2?'issuer_declined':knownApiReject?'payment_unavailable':'invalid_details',reasonCode:reasonCode?String(reasonCode).slice(0,20):null};
}
