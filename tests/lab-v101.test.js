import assert from 'node:assert/strict';
import test from 'node:test';
import {bonuses,normalizeCampaign,statResearchBonus} from '../src/games/star-breaker/core/campaignV30.js';
import {LAB_TREE,getLabTech,labDuration,labMissingPrerequisites,labQuote,labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {BATTLE_SKILLS,battleSkillEffectAt} from '../src/games/star-breaker/core/battleSkillsV88.js';
const then=900_000;

test('attack damage and rate are two percent per level on old and new saves; unrelated stats keep their balance',()=>{
 for(const lv of [0,1,5,30,75]){
  const legacy=normalizeCampaign({permanent:{damage:lv,attackSpeed:lv,maxHp:10}});
  const migrated=normalizeCampaign(JSON.parse(JSON.stringify(legacy)));
  assert.equal(migrated.permanent.damage,lv);
  assert.equal(migrated.permanent.attackSpeed,lv);
  assert.equal(statResearchBonus(migrated,'damage'),lv/50);
  assert.equal(statResearchBonus(migrated,'attackSpeed'),lv/50);
  assert.equal(bonuses(migrated).maxHp,.10);
 }
 const fresh=normalizeCampaign({labEffectsV77:{stats:{}},permanent:{damage:6,attackSpeed:7,crit:20}});
 assert.equal(bonuses(fresh).damage,.12);
 assert.equal(bonuses(fresh).attackSpeed,.14);
 assert.equal(statResearchBonus(fresh,'attackSpeed',8),.16);
 assert.equal(bonuses(fresh).crit,20*20/35*.004);
});

test('skill lab registers seven distinct nodes and canonical actual effects, preserving the old research timer curve',()=>{
 const skills=LAB_TREE.find(x=>x.id==='skills');
 assert.deepEqual(skills.rows.flat(),BATTLE_SKILLS.map(skill=>skill.tech));
 assert.deepEqual(skills.rows.flat().map(id=>getLabTech(id).cap),[30,30,30,30,31,30,30]);
 assert.equal(labDuration('skill:shockwave',30,20),68_739_000);
 assert.equal(labDuration('skill:barrier',1,20),60_000);
 assert.equal(labDuration('skill:repair',31,20),labDuration('skill:barrier',30,20));
 assert.equal(labDuration('skill:repair',32,20),0);
 assert.deepEqual(battleSkillEffectAt('repair',1),{rate:.05,duration:10});
 assert.deepEqual(battleSkillEffectAt('repair',31),{rate:.20,duration:10});
 assert.deepEqual(battleSkillEffectAt('amplify',11),{rate:.11,duration:8});
 assert.deepEqual(battleSkillEffectAt('rapid',21),{rate:.105,duration:12});
});

test('legacy skill levels are preserved and completing Lv1 unlocks the next skill',()=>{
 const old=normalizeCampaign({labV50:{'skill:gravity':10,'skill:orbital':14}});
 assert.equal(labTechLevel(old,'skill:gravity'),10);
 assert.equal(labQuote(old,'skill:orbital'),null);
 assert.equal(labQuote(old,'skill:repair'),null);
 assert.deepEqual(labMissingPrerequisites(old,'skill:repair'),['skill:shockwave','skill:barrier']);
 const repaired={...old,labV50:{...old.labV50,'skill:shockwave':1}};
 assert.equal(labQuote(repaired,'skill:orbital').level,15);
 const running=scheduleLabResearch(repaired,'skill:barrier',then);
 const end=readLabSchedule(running).active.endsAt;
 assert.equal(labQuote(running,'skill:repair'),null);
 const ready=settleLabResearch(running,end);
 assert.equal(labTechLevel(ready,'skill:barrier'),1);
 assert.equal(labQuote(ready,'skill:repair').level,1);
 const at30=normalizeCampaign({labV50:{'skill:shockwave':1,'skill:gravity':1,'skill:orbital':1,'skill:barrier':1,'skill:repair':30}});
 const last=scheduleLabResearch(at30,'skill:repair',then);
 const maxed=settleLabResearch(last,readLabSchedule(last).active.endsAt);
 assert.equal(labTechLevel(normalizeCampaign(JSON.parse(JSON.stringify(maxed))),'skill:repair'),31);
 assert.equal(labQuote(maxed,'skill:repair'),null);
});
