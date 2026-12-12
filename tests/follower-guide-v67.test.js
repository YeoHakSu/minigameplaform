import test from 'node:test';
import assert from 'node:assert/strict';
import {BASIC} from '../src/games/star-breaker/core/growthV31.js';
import {guideFollowerCodex} from '../src/games/star-breaker/core/guideFollowerCodexV60.js';
import {followerText} from '../src/FollowerStringsV54.js';
import {LANGUAGES} from '../src/localeTextV49.js';
import {convertSectorShots,moduleHit} from '../src/games/star-breaker/core/combatModules.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';

test('V67 combo descriptions cover each base combination in all eight languages',()=>{
 const keys=['combinations','combinationRule',...BASIC.flatMap(({id})=>['effect_'+id,'both_'+id])];
 for(const [locale] of LANGUAGES)for(const key of keys){
  const text=followerText(key,locale);
  assert.ok(text.length>0);
  if(locale!=='ko')assert.doesNotMatch(text,/[가-힣]/);
 }
 const codex=guideFollowerCodex({discoveries:['homing','seekbomb','carpet'],followers:[{id:'r',type:'red'}]});
 assert.equal(codex.length,5);assert.deepEqual(codex.filter(v=>v.discovered).map(v=>v.id),['red','homing']);
});

function pass(inner,outer){
 const units=[{slot:0,colorId:inner,level:1,stars:0},{slot:3,colorId:outer,level:1,stars:2}];
 const p=new Projectile({x:0,y:-200,target:{x:0,y:-500},damage:100,speed:500});
 p.sectorPending=true;
 const e={state:{elapsedTime:0},player:{x:0,y:0},runId:'test',campaign:{growth:{ringLayouts:['full','full']}},weaponManager:{projectiles:[p]},fleet:{units,pushEffect(){}},enemies:[]};
 convertSectorShots(e);return {p,e,units};
}

test('V67 homing + blast steers the shot and retains the blast on hit',()=>{
 for(const [a,b] of [['homing','orange'],['orange','homing']]){
  const {e,p}=pass(a,b);assert.deepEqual(p.sectorEffects.map(v=>v.moduleId),[a,b]);assert.equal(p.homing,true);
  const t={x:0,y:0,alive:true},neighbor={x:1,y:0,alive:true};let blasts=0;e.enemies=[t,neighbor];
  e.buffDamage=(target,damage)=>{assert.equal(target,neighbor);assert.ok(damage>0);blasts++;};
  moduleHit(e,t,p);assert.equal(blasts,1);
 }
});
test('V67 duplicate homing chooses the greatest recorded turn rate rather than adding',()=>{
 const {p}=pass('homing','homing'),rates=p.sectorEffects.map(v=>v.moduleData.homingTurnRate);
 assert.equal(rates.length,2);assert.equal(p.homingTurnRate,Math.max(...rates));assert.notEqual(p.homingTurnRate,rates[0]+rates[1]);
});

test('basic homing still tracks but turns 30% less sharply',()=>{
 const {p}=pass('homing','orange');
 assert.ok(Math.abs(p.homingTurnRate-1.05)<1e-12);
 assert.equal(p.homing,true);
});
