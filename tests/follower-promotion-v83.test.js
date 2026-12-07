import test from 'node:test';
import assert from 'node:assert/strict';
import {ascendFollower,ascensionProgress,hasAscensionReady,normalizeGrowth,followerRank,abilityValues} from '../src/games/star-breaker/core/growthV31.js';
import {followerText} from '../src/FollowerStringsV54.js';

test('V83 rank 2 cannot be promoted further even with more than enough eligible materials',()=>{
 const profile=normalizeGrowth({followers:[{id:'rank2',type:'red',stars:2},...Array.from({length:301},(_,i)=>({id:'m'+i,type:'red'}))]});
 assert.equal(followerRank(0),0);
 assert.equal(followerRank(1),1);
 assert.equal(followerRank(2),2);
 assert.equal(ascensionProgress(profile,'rank2').ready,false);
 const result=ascendFollower(profile,'rank2');
 assert.equal(result.followers[0].stars,2);
 assert.equal(result.followers.length,302);
 assert.equal(result.ascensionMaterialsUsed,0);
});

test('V83 legacy extra promotions preserve stored stars and effects but cannot gain another rank',()=>{
 const legacy={id:'old',type:'red',stars:5};
 const p=normalizeGrowth({followers:[legacy],equipped:[legacy.id]});
 assert.equal(hasAscensionReady(p),false);
 const u=ascendFollower(p,'old').followers[0];
 assert.equal(followerRank(u.stars),2);
 assert.equal(u.stars,5);
 assert.equal(abilityValues(u).count,abilityValues(legacy).count);
 assert.ok(abilityValues(u).strength>abilityValues({...u,stars:2}).strength);
 assert.equal(followerText('promotionRank','ko',{rank:2}),'승급 2단계');
});
