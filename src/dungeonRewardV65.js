// Shared reward previews for a single clear, sweeps, and battle results.
export const dungeonRewardUsage=Object.freeze({
  0:'장비 뽑기에 사용',
  1:'남은 시간은 다음 연구에 자동 적용',
  2:'격납고 → 부하 슬롯에서 사용',
  3:'부하 뽑기에 사용',
  4:'다음 일반 전투마다 보너스 1개 자동 적용',
});

export function dungeonRewardParts(info,focus='both',count=1,actual=null){
  if(!info)return [];
  const items=[];
  const add=(label,amount,unit='')=>{if(amount>0)items.push({label,amount:amount*(actual?1:count),unit});};
  if(info.kind===2){
    const outerFocused=focus==='outer'&&info.slot2Amount>0;
    add('1번 슬롯 조각',actual?actual.slot1Amount:outerFocused?0:info.slot1Amount);
    add('2번 슬롯 조각',actual?actual.slot2Amount:outerFocused?info.focusSlot2Amount:info.slot2Amount);
  }else{
    if(info.kind===4&&count>1&&actual?.amount>0){
      items.push({label:info.reward,amount:Math.floor(actual.amount/count),repeat:count});
    }else add(info.reward,actual?actual.amount:info.amount,info.kind===1?'s':'');
  }
  add('골드',actual?actual.bonusCoins:info.bonusCoins);
  return items;
}
