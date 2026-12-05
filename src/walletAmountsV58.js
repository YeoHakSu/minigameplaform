const units=[[1e15,'P'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']];

export function walletAmount(value,locale='ko'){
 const parsed=Number(value), amount=Number.isFinite(parsed)?Math.max(0,parsed):0;
 const exact=amount.toLocaleString(locale,{maximumFractionDigits:20});
 if(amount<10_000)return {exact,shown:exact};
 if(amount>=1e18){
  const exponent=Math.floor(Math.log10(amount));
  return {exact,shown:Math.floor(amount/10**exponent)+'e'+exponent};
 }
 const [scale,suffix]=units.find(([threshold])=>amount>=threshold);
 return {exact,shown:Math.floor(amount/scale).toLocaleString(locale,{useGrouping:false})+suffix};
}
