import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {initArenaPresets,arenaLobbyStep,advanceArenaLobby,advanceArenaGuide,acknowledgeArenaIntro,presetCampaign,presetRows,editPreset,selectedPreset,choosePreset} from '../src/arenaPresetsV203.js';
import {arenaV203Rows} from '../src/localeArenaV203.js';
import {translate,LANGUAGES} from '../src/localeTextV49.js';
const cp=(ids=[1,2,3,4,5,6])=>normalizeCampaign({clear:ids,growth:{slotPoolV96:true,ringLayouts:['starter',null],slotInventory:{starter:1,twin:1}}});
test('arena enrollment is gated at 1-6; onboarding resumes without restarting or skipping',()=>{
 assert.equal(presetRows(initArenaPresets(cp([1,2,3,4,5]))).length,0);
 let c=initArenaPresets(cp());
 for(const step of ['unlock','menu','entry']){
  assert.equal(arenaLobbyStep(c),step);
  c=normalizeCampaign(JSON.parse(JSON.stringify(advanceArenaLobby(c,step))));
 }
 assert.equal(arenaLobbyStep(c),'entered');
 c=acknowledgeArenaIntro(c);
 assert.equal(c.arenaPresetsV203.introSeen,true);
 for(let step=0;step<6;step++){
  assert.equal(c.arenaPresetsV203.tutorial,step);
  assert.equal(advanceArenaGuide(c,step+1),c);
  c=normalizeCampaign(JSON.parse(JSON.stringify(advanceArenaGuide(c,step))));
 }
 assert.equal(arenaLobbyStep(c),null);
 assert.equal(c.arenaPresetsV203.tutorial,6);
});
test('editing an arena preset cannot modify the stage layout or revive removed stock',()=>{
 let stage=initArenaPresets(cp());
 const pvp=presetCampaign(stage,1);
 stage=editPreset(stage,1,{...pvp,growth:{...pvp.growth,ringLayouts:['twin',null],coins:135}});
 assert.equal(presetCampaign(stage,1).growth.ringLayouts[0],'twin');
 assert.equal(stage.growth.ringLayouts[0],'starter');
 assert.equal(stage.growth.coins,135);
 stage=choosePreset(choosePreset(stage,'pve',2),'pvp',1);
 assert.equal(selectedPreset(stage,'pvp'),1);
 assert.equal(selectedPreset(stage,'pve'),2);
 stage={...stage,growth:{...stage.growth,slotInventory:{starter:1}}};
 assert.equal(presetCampaign(stage,1).growth.ringLayouts[0],null);
 assert.equal(presetCampaign(stage,1).growth.slotInventory.twin,0);
});
test('all eight languages have explicit V203 arena tutorial and action text',()=>{
 for(const row of arenaV203Rows){
  assert.equal(row.length,8);
  LANGUAGES.forEach(([key],i)=>assert.equal(translate(row[0],key),row[i]));
 }
});
test('PvP baseline fires slower and starts with more HP than a regular unupgraded battle',async()=>{
 const {simulateArena,ARENA_FIRE_INTERVAL_MULTIPLIER,ARENA_HP_MULTIPLIER}=await import('../src/arenaSimulationV72.js');
 const {upgradeCooldown}=await import('../src/games/star-breaker/core/betaConfig.js');
 const match=simulateArena({campaign:{}},{campaign:{}});
 const launches=match.frames.flatMap(f=>f.shots).filter(x=>x.side==='first');
 assert.ok(launches[1].launchAt-launches[0].launchAt>upgradeCooldown(0));
 assert.equal(launches[1].launchAt-launches[0].launchAt,ARENA_FIRE_INTERVAL_MULTIPLIER);
 assert.equal(match.first.maxHp,100*ARENA_HP_MULTIPLIER);
});
test('first arena explanation advances over two saved screens without resetting old progress',async()=>{
 const {arenaIntroPage,showArenaModes}=await import('../src/arenaPresetsV203.js');
 const c=initArenaPresets(cp());
 assert.equal(arenaIntroPage(c),'arena');
 const afterFirst=normalizeCampaign(JSON.parse(JSON.stringify(showArenaModes(c))));
 assert.equal(arenaIntroPage(afterFirst),'modes');
 assert.equal(showArenaModes(afterFirst),afterFirst);
 assert.equal(arenaIntroPage(acknowledgeArenaIntro(afterFirst)),'presets');
 assert.equal(arenaIntroPage(acknowledgeArenaIntro(c)),'presets');
});

test('PvE intro is a saved checkpoint after PvP and before PvE preset selection',async()=>{
 const {needsPveIntro,acknowledgePveIntro,advanceArenaGuide,PRESET_FIELD}=await import('../src/arenaPresetsV203.js');
 const pvp={[PRESET_FIELD]:{tutorial:2}},pve=advanceArenaGuide(pvp,2);
 assert.equal(needsPveIntro(pvp),false);
 assert.equal(needsPveIntro(JSON.parse(JSON.stringify(pve))),true);
 const acknowledged=acknowledgePveIntro(pve);
 assert.equal(needsPveIntro(JSON.parse(JSON.stringify(acknowledged))),false);
 assert.equal(acknowledged[PRESET_FIELD].tutorial,3);
});
