export const BOSS_BUFFS=Object.freeze({damage:{name:'공격력',amount:.10},speed:{name:'공격속도',amount:.05},gold:{name:'골드 획득량',amount:.10},hp:{name:'최대 체력',amount:.10},crit:{name:'치명타 확률',amount:.02},critDamage:{name:'치명타 피해',amount:.10}});
export function emptyBossBuffs(){return Object.fromEntries(Object.keys(BOSS_BUFFS).map(k=>[k,0]));}
export function rollBossReward(color,random=Math.random){const pool=Object.keys(BOSS_BUFFS),options=[];while(options.length<3){options.push(pool.splice(Math.min(pool.length-1,Math.floor(random()*pool.length)),1)[0]);}return {options,multiplier:color==='purple'?3:1,color};}
export function applyBossBuff(previous,id,multiplier=1){if(!Object.hasOwn(BOSS_BUFFS,id))return previous;return {...previous,[id]:(previous[id]||0)+BOSS_BUFFS[id].amount*(multiplier===3?3:1)};}
export function bossBuffLabel(id,multiplier=1){const b=BOSS_BUFFS[id];return b?b.name+' +'+Math.round(b.amount*100*multiplier)+(id==='crit'?'%p':'%'):'';}
