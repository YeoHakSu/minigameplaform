import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {drawFollowerEggs,drawRingLayouts,setFollowerSlot} from '../src/games/star-breaker/core/growthV31.js';
import {activeLayoutSlots,GACHA_COST} from '../src/games/star-breaker/core/slotLayouts.js';
import {STARTER_FIELD,STARTER_MILESTONES,starterAction,starterLocked,enrollStarter} from '../src/starterProgressionV157.js';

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
 const action=(growth,facility,section,open=true,selected=false)=>starterAction({growth,facility,section,active:true,open,selected});
 assert.equal(action(first,null,null,false),'menu');
 assert.equal(action(first,null,null),'hangar');
 assert.equal(action(first,'followers',null),'followers');
 assert.equal(action(first,'followers','followers'),'followerDraw');
 const follower=drawFollowerEggs(first,1,()=>0,Date.now(),{autoEquip:false});
 assert.equal(follower.items.length,1);
 follower.growth.starterFollowerV157=follower.items[0].id;
 assert.equal(action(follower.growth,'followers','followers'),'followerBack');
 assert.equal(action(follower.growth,'followers',null),'slots');
 const slot=drawRingLayouts(follower.growth,1,()=>0);
 assert.equal(slot.outcomes.length,1);
 slot.growth.starterSlotDrawV157=true;
 assert.equal(action(slot.growth,'followers','slots'),'slotBack');
 assert.equal(action(slot.growth,'followers',null),'chooseSector');
 assert.equal(action(slot.growth,'followers',null,true,true),'chooseFollower');
 const placed=setFollowerSlot(slot.growth,follower.items[0].id,activeLayoutSlots(slot.growth.ringLayouts)[0]);
 assert.equal(action(placed,'followers',null),'lobbyBack');
 assert.equal(action(placed,null,null,false),'start');
});
