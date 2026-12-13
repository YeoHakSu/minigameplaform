import {basicFollowerId,formationFollower,BASIC,FOLLOWER_BY_ID,MAX_FOLLOWER_RANK,areaFollowerUpgradeCost,areaFollowerMaterialStock,areaFollowerUpgrade,canSetFollowerSlot,followerTraining} from './games/star-breaker/core/growthV31.js';

const followerIdCollator=new Intl.Collator('en',{numeric:true});
export const strongestFollower=(a,b)=>b.stars-a.stars||((a.levelXp||b.levelXp)?followerTraining(b).total-followerTraining(a).total:0)||b.xp-a.xp||followerIdCollator.compare(a.id,b.id);
const strongest=strongestFollower;

// Render one row per known type, without replacing any saved individual unit.
export function groupedFollowers(p){
 const groups=new Map();
 for(const unit of p.followers){
  const g=groups.get(unit.type)??{type:unit.type,quantity:0,units:[]};
  g.quantity++;g.units.push(unit);groups.set(unit.type,g);
 }
 return [...BASIC.map(m=>groups.get(m.id)),...Array.from(groups.values()).filter(g=>!BASIC.some(x=>x.id===g.type))]
  .filter(Boolean).map(g=>({...g,units:[...g.units].sort(strongest)}));
}

export function followerSlotChoices(p,slot,trainingFollower){
 const area=Math.floor(slot/3),start=area*3;
 const unit=id=>formationFollower(p,id),active=unit(p.formation[slot]);
 return BASIC.map(type=>{
  const other=p.formation.slice(start,start+3).findIndex((id,i)=>start+i!==slot&&unit(id)?.type===type.id);
  const training=p.followers.find(u=>u.id===trainingFollower&&u.type===type.id);
  const selected=training?active?.id===training.id:active?.type===type.id;
  const id=training?.id??(selected?active.id:p.followers.filter(u=>u.type===type.id&&!p.equipped.includes(u.id)).sort(strongest)[0]?.id??basicFollowerId(type.id,area));
  return {type,id,selected,other,enabled:other===-1&&canSetFollowerSlot(p,id,slot)};
 });
}

export function materialAllocation(p,type,area){
 if(!FOLLOWER_BY_ID[type])return null;
 const progress=areaFollowerUpgrade(p,type,area),available=areaFollowerMaterialStock(p,type).length;
 const cost=areaFollowerUpgradeCost(progress.rank);
 return {...progress,cost,amount:progress.rank>=MAX_FOLLOWER_RANK?0:Math.min(available,cost-progress.progress),available};
}

// Choosing never removes a unit from another slot.
export function slotFollowerCandidates(p,slot,type,promotedOnly=false){
 return p.followers.filter(u=>u.type===type&&(!promotedOnly||followerTraining(u).rank>0)).sort((a,b)=>{
  const priority=u=>{const i=p.formation.indexOf(u.id);return i===slot?0:i<0?1:2;};
  return priority(a)-priority(b)||strongest(a,b);
 }).map(unit=>{
  const fitted=p.formation.indexOf(unit.id),training=followerTraining(unit);
  return {id:unit.id,rank:training.rank,level:training.level,fitted,enabled:fitted<0&&canSetFollowerSlot(p,unit.id,slot)};
 });
}

export const promotedSlotCandidates=(p,slot,type)=>slotFollowerCandidates(p,slot,type,true);
