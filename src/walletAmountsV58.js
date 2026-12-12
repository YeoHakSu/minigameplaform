const suffixes=['','K','M','B','T','P','E','Z','Y','R','Q'];
const finiteAmount=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;

export function compactAmount(value){
 const amount=finiteAmount(value);
 if(amount<1000)return null;
 for(let i=suffixes.length-1;i>=1;i--){
  const scale=10**(i*3);
  if(amount>=scale){
   if(i===suffixes.length-1&&amount>=scale*1000)return amount.toExponential(1).replace('.0e','e').replace('e+','e');
   return String(Math.floor(amount/scale*10+1e-9)/10)+suffixes[i];
  }
 }
}

export function walletAmount(value,locale='ko'){
 const amount=finiteAmount(value),exact=amount.toLocaleString(locale,{maximumFractionDigits:20});
 return {exact,shown:compactAmount(amount)??exact};
}
