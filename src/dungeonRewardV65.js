// Shared reward previews for a single clear, sweeps, and battle results.
export const dungeonRewardUsage=Object.freeze({
  0:'장비 뽑기에 사용',
  1:'남은 시간은 다음 연구에 자동 적용',
  2:'격납고 → 부하 슬롯에서 사용',
  3:'부하 호출에 사용',
  4:'다음 일반 전투마다 보너스 1개 자동 적용',
});

export function dungeonRewardParts(info,count=1,actual=null){
  if(!info)return [];
  const items=[];
  const add=(label,amount,unit='')=>{if(amount>0)items.push({label,amount:amount*(actual?1:count),unit});};
  if(info.kind===2){
    const source=actual??info;
    add('부하 슬롯 조각',(source.slot1Amount||0)+(source.slot2Amount||0));
  }else{
    const label=info.kind===4?'전투 시작 골드':info.reward;
    if(info.kind===4&&count>1&&actual?.amount>0){
      items.push({label,amount:Math.floor(actual.amount/count),repeat:count});
    }else add(label,actual?actual.amount:info.amount,info.kind===1?'s':'');
  }
  add('골드',actual?actual.bonusCoins:info.bonusCoins);
  return items;
}
