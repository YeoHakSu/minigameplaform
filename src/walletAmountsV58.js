const suffixes=['','k','m','b','t','p','e','z','y','r','q'];
const finiteAmount=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
const formatters=new Map();
function formatter(locale,digits){
 const key=locale+':'+digits;
 if(!formatters.has(key))formatters.set(key,new Intl.NumberFormat(locale,{maximumFractionDigits:digits}));
 return formatters.get(key);
}
export function compactAmount(value,locale='ko'){
 const amount=finiteAmount(value);
 if(amount<1000)return null;
 for(let i=suffixes.length-1;i>=1;i--){
  const scale=10**(i*3);
  if(amount>=scale){
   if(i===suffixes.length-1&&amount>=scale*1000){
    const [mantissa,exponent]=amount.toExponential(1).split('e');
    return formatter(locale,1).format(Number(mantissa))+'e'+Number(exponent);
   }
   const tenths=Math.min(9999,Math.floor(amount/scale*10+1e-11));
   return formatter(locale,1).format(tenths/10)+suffixes[i];
  }
 }
}
export function displayAmount(value,locale='ko',digits=1){
 const amount=finiteAmount(value),short=compactAmount(amount,locale);
 if(short!==null)return short;
 const raw=formatter(locale,digits).format(amount);
 // Don't display 1,000 or zero after rounding a real value across either boundary.
 return raw===formatter(locale,digits).format(1000)||(amount>0&&raw===formatter(locale,digits).format(0))
  ?formatter(locale,20).format(amount):raw;
}
export function walletAmount(value,locale='ko'){
 const amount=finiteAmount(value),exact=formatter(locale,20).format(amount);
 return {exact,shown:compactAmount(amount,locale)??exact};
}

// Passive income accrues in fractional steps. Keep the HUD readable without
// changing the balance or rounding it up to an unaffordable whole-gold cost.
export function battleGoldAmount(value,locale='ko'){
 const amount=finiteAmount(value);
 const displayValue=Number.isInteger(amount)?amount:Math.min(amount,Math.ceil(amount)-.01);
 const exact=formatter(locale,2).format(displayValue);
 return {exact,shown:compactAmount(amount,locale)??exact};
}
