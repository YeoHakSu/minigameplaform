import assert from 'node:assert/strict';
import test from 'node:test';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {AI_SETTINGS_KEY,AI_PROFILES,isManualUpgradeActive,MANUAL_UPGRADE_GRACE_MS,nextUpgradeMode,readUpgradeSettings,writeUpgradeSettings,decideAiUpgrade,freshAiUpgradeObservation,observeAiUpgradeBattle} from '../src/games/star-breaker/core/autoUpgradeV92.js';
import {AUTO_UPGRADE_PREFERENCE_KEY} from '../src/games/star-breaker/core/autoUpgradePreferenceV69.js';
const plain=(id,level,cost)=>({id,level,cost});
const shop=[plain('damage',2,9),plain('attackSpeed',1,10),plain('maxHp',0,8),plain('regen',0,11),plain('goldRate',0,5)];
const choice=(gold,profile,signal,s=shop)=>decideAiUpgrade({shop:s,gold,profile,signal});
const calm={normalKills:5,risk:'quiet',hpRatio:1,time:12};
test('cycles modes, keeps a chosen profile, and migrates the old preference without touching the saved plan',()=>{
 const entries=new Map([[AUTO_UPGRADE_PREFERENCE_KEY,'1'],['plan','unchanged']]);
 const storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
 assert.deepEqual(readUpgradeSettings(storage),{mode:'plan',profile:'balanced'});
 assert.deepEqual(['manual','plan','ai'].map(nextUpgradeMode),['plan','ai','manual']);
 writeUpgradeSettings({mode:'ai',profile:'boss'},storage);
 assert.deepEqual(readUpgradeSettings(storage),{mode:'ai',profile:'boss'});
 writeUpgradeSettings({mode:'manual',profile:'boss'},storage);
 assert.deepEqual(readUpgradeSettings(storage),{mode:'manual',profile:'boss'});
 assert.equal(entries.get('plan'),'unchanged');
 entries.set(AI_SETTINGS_KEY,'not JSON');
 assert.deepEqual(readUpgradeSettings(storage),{mode:'manual',profile:'balanced'});
});
test('opening buys firepower without hoarding; a gold profile reserves one combat purchase after kills',()=>{
 const opening=[plain('damage',0,3),plain('attackSpeed',0,4),plain('goldRate',0,1)];
 assert.equal(choice(3,'economy',{...calm,normalKills:0},opening).item.id,'damage');
 assert.equal(choice(13,'economy',calm).item,null);
 assert.equal(choice(14,'economy',calm).item,null);
 assert.equal(choice(14,'economy',calm).target.id,'goldRate');
 assert.equal(choice(15,'economy',calm).item.id,'goldRate');
 // Attack speed is currently the stronger upgrade although damage costs less.
 assert.equal(choice(15,'economy',calm).reserve,10);
});
test('every profile releases the reserve before a first hit under pressure; falling low HP favors immediate max HP',()=>{
 for(const profile of ['balanced','safe','economy','attack','boss']){
  assert.equal(choice(9,profile,{...calm,risk:'pressure'}).item.id,'damage');
  assert.equal(choice(9,profile,{...calm,risk:'survival',hpRatio:.3}).item.id,'maxHp');
 }
 assert.equal(choice(90,'boss',{...calm,bossCount:1}).reason,'boss');
 assert.equal(choice(0,'attack',{...calm,risk:'pressure'}).item,null);
});
test('distant crowds are quiet; repeated live breaches trigger pressure with full HP',()=>{
 const mon=freshAiUpgradeObservation();
 const e={width:960,height:1100,player:{x:480,y:550,radius:30,hp:100,maxHp:100},state:{elapsedTime:0,kills:9},bossKills:0,shopLevels:{},enemies:[]};
 e.enemies=Array.from({length:20},()=>({alive:true,x:800,y:550,hp:100,radius:10,motionX:-40}));
 assert.equal(observeAiUpgradeBattle(e,mon,'balanced').risk,'quiet');
 e.enemies.slice(0,2).forEach(v=>v.x=625);
 e.state.elapsedTime=.4;
 observeAiUpgradeBattle(e,mon,'balanced');
 e.enemies.slice(0,2).forEach(v=>v.x=590);
 e.state.elapsedTime=.8;
 const signal=observeAiUpgradeBattle(e,mon,'balanced');
 assert.equal(signal.risk,'pressure');
 assert.equal(signal.hpRatio,1);
 assert.equal(choice(9,'economy',signal).item.id,'damage');
});
test('uses the real battle shop, pays the same cost and cannot exceed the cap',()=>{
 globalThis.window??={addEventListener(){},removeEventListener(){}};
 const engine=new GameEngine({width:400,height:640,getContext:()=>({})},{campaignStage:1});
 engine.running=true;engine.state.start();engine.gold=100;
 const d=choice(engine.gold,'balanced',{...calm,normalKills:0},engine.getShop());
 const before=engine.gold;
 assert.ok(engine.buyUpgrade(d.item.id));
 assert.equal(engine.gold,before-d.item.cost);
 assert.equal(engine.shopLevels[d.item.id],1);
 const capped=engine.getShop().map(i=>({...i,capped:true}));
 assert.equal(choice(9999,'boss',{...calm,risk:'pressure'},capped).item,null);
});

test('all five profiles produce distinct buying orders within 30 seconds at the same resource income',()=>{
 globalThis.window??={addEventListener(){},removeEventListener(){}};
 const runs=new Map(AI_PROFILES.map(profile=>{
  const engine=new GameEngine({width:400,height:640,getContext:()=>({})},{campaignStage:1});
  engine.running=true;engine.state.start();engine.gold=0;
  const purchased=[];
  for(let time=0;time<30;time++){
   if(time%3===0)engine.gold+=6;
   const signal={normalKills:Math.floor(time/3),risk:'quiet',hpRatio:.98,time,bossCount:time>=20?1:0};
   const {item,target}=choice(engine.gold,profile,signal,engine.getShop());
   if(item){assert.equal(target,item);assert.equal(engine.buyUpgrade(item.id),true);purchased.push({id:item.id,time});}
  }
  return [profile,purchased];
 }));
 assert.equal(new Set([...runs.values()].map(r=>r.map(x=>x.id).join(','))).size,5);
 assert.equal(runs.get('economy')[2].id,'goldRate');
 assert.deepEqual(runs.get('safe').slice(2,5).map(x=>x.id),['maxHp','maxHp','regen']);
 assert.ok(runs.get('attack').every(x=>['damage','attackSpeed'].includes(x.id)));
 assert.ok(runs.get('boss')[2].time>=20);
});

test('manual pointer suppresses AI spending through a full hold and a short grace period',()=>{
 assert.equal(isManualUpgradeActive(2,10,1e6),true);
 assert.equal(isManualUpgradeActive(0,10,1e6),true);
 const from=1200;
 assert.equal(isManualUpgradeActive(null,from+MANUAL_UPGRADE_GRACE_MS,from+599),true);
 assert.equal(isManualUpgradeActive(null,from+MANUAL_UPGRADE_GRACE_MS,from+600),false);
});

test('unaffordable setting waits, buys in the same group, or keeps 70 percent of goal cost',()=>{
 const items=[plain('damage',0,10),plain('attackSpeed',6,2),plain('maxHp',0,1),plain('goldRate',0,1)];
 const pick=(gold,unaffordable)=>decideAiUpgrade({shop:items,gold,profile:'attack',signal:{risk:'quiet',time:10},tactics:{unaffordable}});
 assert.equal(pick(8,'save').target.id,'damage');assert.equal(pick(8,'save').item,null);
 assert.equal(pick(8,'same').item.id,'attackSpeed');
 assert.equal(pick(8,'reserve').item,null);assert.equal(pick(8,'reserve').reserve,7);
 assert.equal(pick(9,'reserve').item.id,'attackSpeed');
 assert.equal(pick(10,'reserve').item.id,'damage');
});
test('situational preferences affect their own contexts without overriding survival and persist by profile',()=>{
 const items=[plain('damage',2,5),plain('attackSpeed',2,6),plain('crit',0,8),plain('critDamage',0,8),plain('maxHp',0,5)];
 const pick=(signal,tactics)=>decideAiUpgrade({shop:items,gold:50,profile:'attack',signal,tactics});
 assert.equal(pick({risk:'quiet',time:12},{boss:'crit',crowd:'attackSpeed'}).item.id,'damage');
 assert.equal(pick({risk:'quiet',time:12,bossCount:1},{boss:'crit'}).item.id,'crit');
 assert.equal(pick({risk:'pressure',normalPressure:true},{crowd:'attackSpeed'}).item.id,'attackSpeed');
 assert.equal(pick({risk:'pressure',normalPressure:false},{crowd:'attackSpeed'}).item.id,'damage');
 assert.equal(pick({risk:'survival',normalPressure:true,bossCount:1},{crowd:'attackSpeed',boss:'crit'}).item.id,'maxHp');
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 writeUpgradeSettings({mode:'manual',profile:'attack',tacticsByProfile:{attack:{unaffordable:'same',boss:'crit',crowd:'attackSpeed'},boss:{boss:'invalid'},extra:{boss:'crit'}}},storage);
 assert.deepEqual(readUpgradeSettings(storage),{mode:'manual',profile:'attack',tacticsByProfile:{attack:{unaffordable:'same',boss:'crit',crowd:'attackSpeed'}}});
});

test('shared emergency checkbox defaults on and can disable only the emergency override',()=>{
 const pick=(sharedEmergency,risk)=>decideAiUpgrade({shop,gold:50,profile:'attack',sharedEmergency,signal:{...calm,risk,hpRatio:.28}});
 assert.equal(pick(undefined,'survival').item.id,'maxHp');
 assert.equal(pick(false,'survival').item.id,pick(false,'quiet').item.id);
 assert.equal(pick(false,'pressure').reason,pick(false,'quiet').reason);
 const entries=new Map(), storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
 writeUpgradeSettings({mode:'manual',profile:'attack',sharedEmergency:false},storage);
 assert.equal(readUpgradeSettings(storage).sharedEmergency,false);
 writeUpgradeSettings({mode:'manual',profile:'attack',sharedEmergency:true},storage);
 assert.notEqual(readUpgradeSettings(storage).sharedEmergency,false);
});
