// Shared reward previews for a single clear, sweeps, and battle results.
export const dungeonRewardUsage=Object.freeze({
  1:'최고 클리어 단계 기준으로 모든 연구에 적용',
  2:'격납고 → 부하 슬롯에서 사용',
  3:'부하 호출에 사용',
});

export function dungeonRewardParts(info,count=1,actual=null){
  if(!info||info.retired)return [];
  const items=[];
  const add=(label,amount,unit='')=>{if(amount>0)items.push({label,amount:amount*(actual||info.kind===1?1:count),unit});};
  if(info.kind===2){
    const source=actual??info;
    add('부하 슬롯 조각',(source.slot1Amount||0)+(source.slot2Amount||0));
  }else{
    add(info.reward,actual?actual.amount:info.amount,info.kind===1?'s':'');
  }
  return items;
}
