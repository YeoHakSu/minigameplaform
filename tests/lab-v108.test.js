import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCampaign, statResearchBonus } from '../src/games/star-breaker/core/campaignV30.js';
import { labStartingGold, labStartingGoldAt, LAB_DISPLAY_TREES, labPrerequisites, getLabTech, labQuote } from '../src/games/star-breaker/core/labV50.js';
import { storageHours } from '../src/games/star-breaker/core/economyV36.js';

test('V108 applies the specified laboratory bonus increments and gold level break',()=>{
 const p=normalizeCampaign({permanent:{maxHp:30,regen:30,goldRate:30,goldGain:30},labV50:{startGold:11}});
 assert.deepEqual(['maxHp','regen','goldRate','goldGain'].map(k=>statResearchBonus(p,k)),[.30,.15,.30,.30]);
 assert.deepEqual([0,1,9,10,11,19,20,21,30,31,40,41,49,50,51].map(labStartingGoldAt),[0,25,225,250,300,700,750,825,1500,1600,2500,2625,3625,3750,3750]);
 assert.equal(labStartingGold(p),300);
});
test('V108 draws the first combat and support research in their actual unlock order',()=>{
 assert.deepEqual(LAB_DISPLAY_TREES.find(tab=>tab.id==='combat').rows.slice(0,3),[['startGold'],['boost:maxHp'],['boost:damage']]);
 assert.deepEqual(labPrerequisites('startGold'),[]);
 assert.deepEqual(labPrerequisites('boost:damage'),['boost:maxHp']);
 const fresh=normalizeCampaign();
 assert.equal(labQuote(fresh,'startGold').level,1);
 assert.equal(labQuote(fresh,'stat:damage'),null);
 assert.deepEqual(LAB_DISPLAY_TREES.find(tab=>tab.id==='lab').rows.slice(-3),[['storage'],['dailyRewardGold'],['dailyRewardFollower']]);
 assert.equal(getLabTech('storage').name,'보상 저장 시간');
 assert.equal(storageHours({storageLevel:2})-storageHours({storageLevel:1}),.5);
});
