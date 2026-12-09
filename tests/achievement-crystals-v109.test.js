import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ACHIEVEMENTS, achievementReward, claimAchievementRewards} from '../src/games/star-breaker/core/achievements.js';
import {creditStarCrystals,debitStarCrystals,starCrystalBalance} from '../src/games/star-breaker/core/premiumV76.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';

test('the 58 current achievements pay 140 crystals without touching gold or repaying prior claims',()=>{
 const ids=ACHIEVEMENTS.map(a=>a.id);
 assert.equal(ids.length,58);
 assert.equal(ids.filter(id=>achievementReward(id)===2).length,55);
 assert.equal(ids.filter(id=>achievementReward(id)===10).length,3);
 const campaign={starCrystals:7,growth:{coins:123}};
 const profile={achievements:ids,achievementClaimed:[],achievementClaimVersion:1,startingShardsVersion:2,campaign};
 const paid=claimAchievementRewards(profile,'all');
 assert.equal(starCrystalBalance(normalizeCampaign(paid.campaign)),147);
 assert.equal(paid.campaign.growth.coins,123);
 assert.equal(claimAchievementRewards(paid,'all'),paid);
 const onePrior=claimAchievementRewards({...profile,achievementClaimed:[ids[0]]},'all');
 assert.equal(starCrystalBalance(onePrior.campaign),137);
});

test('credits and debits isolate the beta wallet from regular crystals',()=>{
 const regular={starCrystals:12};
 const beta={...regular,betaV76:{crystals:5}};
 const awarded=creditStarCrystals(beta,20);
 assert.equal(starCrystalBalance(awarded),25);
 assert.equal(awarded.starCrystals,12);
 assert.equal(starCrystalBalance(debitStarCrystals(awarded,8)),17);
 assert.equal(debitStarCrystals(regular,13),null);
 assert.equal(starCrystalBalance(debitStarCrystals(regular,12)),0);
 assert.equal(regular.starCrystals,12);
});
