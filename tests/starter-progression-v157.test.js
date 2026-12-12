import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {drawFollowerEggs,drawRingLayouts,setFollowerSlot,equipSlotLayout} from '../src/games/star-breaker/core/growthV31.js';
import {activeLayoutSlots,GACHA_COST,getSlotLayout} from '../src/games/star-breaker/core/slotLayouts.js';
import {STARTER_FIELD,STARTER_MILESTONES,starterAction,starterLocked,enrollStarter,researchLabLocked} from '../src/starterProgressionV157.js';

test('starter unlocks persist by sequential campaign clears; established accounts stay open',()=>{
 for(const [id,last] of Object.entries(STARTER_MILESTONES)){
  const clear=Array.from({length:last},(_,i)=>i+1);
  assert.equal(starterLocked('complete',clear.slice(1),id),true);
  assert.equal(starterLocked('hangar',clear.slice(0,-1),id),true);
  assert.equal(starterLocked('complete',clear,id),false);
  assert.equal(starterLocked(null,[],id),false);
 }
 const old={campaign:normalizeCampaign({clear:[1,2]})};
 assert.equal(enrollStarter(old,old.campaign),old);
});
test('beginner funds two draws once, follows actual collection/placement, and resumes without duplicate draws',()=>{
 const base=normalizeCampaign({growth:{slotGachaV65:true}});
 const profile=enrollStarter({},base);
 assert.equal(profile[STARTER_FIELD],'hangar');
 const first=profile.campaign.growth;
 assert.ok(first.followerEggShards>=GACHA_COST&&first.slotShards>=GACHA_COST);
 assert.equal(enrollStarter(profile,profile.campaign),profile);
 const action=(growth,facility,section,open=true,selected=false,lobbyVisits)=>starterAction({growth,facility,section,active:true,open,selected,lobbyVisits});
 assert.equal(action(first,null,null,false),'menu');
 assert.equal(action(first,null,null),'hangar');
 assert.equal(action(first,'followers',null),'followers');
 assert.equal(action(first,'followers','followers'),'followerDraw');
 const follower=drawFollowerEggs(first,1,()=>0,Date.now(),{autoEquip:false});
 assert.equal(follower.items.length,1);
 follower.growth.starterFollowerV157=follower.items[0].id;
 assert.equal(action(follower.growth,'followers','followers'),'slots');
 assert.equal(action(follower.growth,'followers',null),'slots');
 const slot=drawRingLayouts(follower.growth,1,()=>0);
 assert.equal(slot.outcomes.length,1);
 slot.growth.starterSlotDrawV157=true;
 assert.equal(action(slot.growth,'followers','slots'),'slotBack');
 assert.equal(action(slot.growth,'followers',null),'chooseSector');
 assert.equal(action(slot.growth,'followers',null,true,true),'chooseFollower');
 const placed=setFollowerSlot(slot.growth,follower.items[0].id,activeLayoutSlots(slot.growth.ringLayouts)[0]);
 assert.equal(action(placed,'followers',null),'lobbyBack');
 assert.equal(action(placed,null,null,false),'menu');
 assert.equal(action(placed,null,null),'achievements');
 assert.equal(action(placed,null,null,true,false,{achievements:true}),'mission');
 assert.equal(action(placed,'mission',null,true,false,{achievements:true,mission:true}),null);
 assert.equal(action(placed,null,null,true,false,{achievements:true,mission:true}),'start');
});

test('first tutorial draw guarantees exactly one ricochet and require fitting the fixed twin layout before the next fight',()=>{
 const at=Date.UTC(2026,11,11);
 const first=enrollStarter({},normalizeCampaign({})).campaign.growth;
 for(const random of [()=>0,()=>.25,()=>.5,()=>.75,()=>.999]){
  const follower=drawFollowerEggs(first,1,random,at,{autoEquip:false,starterDraw:true,extraLevel:30});
  assert.equal(follower.items.length,1);
  assert.equal(follower.items[0].received,'yellow');
  assert.equal(follower.growth.equipped.length,0);
  const ring=drawRingLayouts(follower.growth,1,random,at,0,{starterDraw:true,extraLevel:30});
  assert.deepEqual(ring.ids,['twin']);
  assert.deepEqual(getSlotLayout(ring.ids[0]).cells,[[2,2],[8,2]]);
  const growth={...ring.growth,starterFollowerV157:follower.items[0].id,starterSlotDrawV157:true,starterSlotLayoutV159:'twin'};
  const guide=(g,facility='followers',section='slots')=>starterAction({active:true,facility,section,growth:g,selected:false,open:true});
  assert.equal(guide(growth),'slotEquip');
  const fitted=equipSlotLayout(growth,0,'twin',at);
  assert.equal(guide(fitted),'slotBack');
  assert.equal(guide(fitted,'followers',null),'chooseSector');
  const equipped=setFollowerSlot(fitted,follower.items[0].id,activeLayoutSlots(fitted.ringLayouts)[0],at);
  assert.equal(guide(equipped,null,null),'achievements');
 }
 const alreadyDrew={...first,starterFollowerV157:'first-follower'};
 assert.equal(drawFollowerEggs(alreadyDrew,1,()=>0,at,{starterDraw:true}).items[0].received,'red');
 assert.equal(drawFollowerEggs(first,1,()=>0,at).items[0].received,'red');
 assert.equal(drawFollowerEggs(first,1,()=>.999,at).items[0].received,'homing');
});

test('research opens on a real Stage 1-2 clear, regardless of test stage selection',()=>{
 assert.equal(researchLabLocked([]),true);
 assert.equal(researchLabLocked([1,3]),true);
 assert.equal(researchLabLocked([1,2]),false);
 assert.equal(researchLabLocked([2]),false);
});
