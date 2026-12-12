import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {FIRST_LAB_TECH,shouldGuideFirstResearch,startFirstGuidedResearch} from '../src/researchOnboarding.js';

test('first research requires an actual 1-2 clear and no previous research',()=>{
 const locked=normalizeCampaign({clear:[1,3]});
 assert.equal(shouldGuideFirstResearch(locked),false);
 assert.equal(startFirstGuidedResearch(locked),locked);
 const p=normalizeCampaign({clear:[1,2]});
 assert.equal(shouldGuideFirstResearch(p),true);
 const existing=scheduleLabResearch(p,'stat:maxHp',10000);
 assert.equal(shouldGuideFirstResearch(existing),false);
 assert.equal(shouldGuideFirstResearch(settleLabResearch(existing,1000000)),false);
});

test('guided research starts the exact ordinary job once and persists across stop or reload',()=>{
 const p=normalizeCampaign({clear:[1,2]});
 const next=startFirstGuidedResearch(p,10000);
 const run=readLabSchedule(next).active;
 assert.equal(next.firstResearchGuideDone,true);
 assert.equal(run.id,FIRST_LAB_TECH);
 assert.equal(run.level,1);
 assert.equal(run.paid,0);
 assert.equal(run.endsAt,70000);
 assert.equal(startFirstGuidedResearch(next,12000),next);
 const stopped=stopLabResearch(next,run,11000);
 assert.equal(readLabSchedule(stopped).active,null);
 assert.equal(shouldGuideFirstResearch(normalizeCampaign(JSON.parse(JSON.stringify(stopped)))),false);
});
