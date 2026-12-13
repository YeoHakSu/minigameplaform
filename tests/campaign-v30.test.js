import test from 'node:test';import assert from 'node:assert/strict';import {normalizeCampaign,finishCampaign,finishCampaignWithReceipt,stageScale,unlockedStage,stageLimit,STAGE_COUNT,upgrade,drawGear,mergeGear,MODULES,activeCombos,beginResearch,settleResearch} from '../src/games/star-breaker/core/campaignV30.js';
test('500 stages, 15 physical followers',()=>{assert.equal(MODULES.length,15);assert.equal(new Set(MODULES.map(m=>m.id)).size,15);assert.ok(stageScale(50).hp<7);assert.ok(stageScale(50).hp>1);assert.equal(activeCombos(['chainblast']).length,1);});
test('standard clears retain gold, with no duplicate settlement',()=>{let p=finishCampaign(normalizeCampaign(),{id:'a',stage:1,won:true,kills:100,bosses:7,seconds:240,modules:['yellow']});assert.equal(unlockedStage(p),2);assert.equal(p.currency,0);assert.equal(p.growth.coins,12);assert.equal(p.xp,undefined);assert.deepEqual(finishCampaign(p,{id:'a',stage:1,won:true}),p);const q=finishCampaign(p,{id:'b',stage:2,won:false,kills:10});assert.equal(q.currency,0);assert.equal(q.growth.coins,p.growth.coins);assert.equal(q.xp,undefined);});
test('Research Base records permanent reduction instead of gold or a consumable balance',()=>{const p=finishCampaign({}, {id:'t',stage:1,trialId:2,won:true,kills:100,bosses:1});assert.equal(p.tickets,0);assert.equal(p.currency,0);assert.equal(p.growth.coins,0);assert.equal(p.growth.dungeonResearchMs,0);assert.equal(p.growth.clears[1],1);assert.equal(p.lastDungeonReward.amount,20);});

import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {powers} from '../src/games/star-breaker/core/combatModules.js';
const makeEngine=(config={})=>{globalThis.window??={addEventListener(){},removeEventListener(){}};const e=new GameEngine({width:960,height:1200,getContext:()=>({})},{campaign:{growth:{version:31}},...config});e.running=true;e.state.start();return e;};
test('campaign engine has 6 open slots, exactly seven bosses, final purple clear',()=>{const e=makeEngine({campaignStage:3});assert.equal(e.slotCapacity,6);assert.equal(e.recruitmentUnlocked,true);assert.equal(e.nextBossTime,60);for(let i=0;i<7;i++){e.state.elapsedTime=60+i*30;e.spawnBoss();assert.equal(e.bossSpawnCount,i+1);assert.equal(e.nextBossTime,90+i*30);const b=e.enemies.at(-1);assert.equal(b.stage,i+1);if(i===6)assert.equal(b.colorId,'purple');e.defeatEnemy(b);if(i<6){assert.equal(e.state.gameOver,false);assert.equal(e.rewardOptions,null);assert.equal(e.state.paused,false);e.state.resume();}}assert.equal(e.campaignWon,true);assert.equal(e.state.gameOver,true);e.spawnBoss();assert.equal(e.bossSpawnCount,7);});
test('trial is separate from normal stages and grants a clear on boss death',()=>{const a=makeEngine();assert.equal(a.startTrial(1),false);const e=makeEngine({campaignTrial:1});assert.equal(e.startTrial(1),true);assert.equal(e.enemies.at(-1).trialId,1);e.defeatEnemy(e.enemies.at(-1));assert.equal(e.campaignWon,true);assert.equal(e.state.gameOver,true);});
test('V38 legacy slot upgrades no longer amplify attack modules',()=>{const e=makeEngine({campaign:{slots:[5]}});e.fleet.units=[{slot:0,colorId:'yellow',shape:'triangle',level:1}];assert.equal(powers(e).yellow,1);assert.equal(e.coreCombatStats.piercing,0);assert.ok(!e.getShop().some(x=>x.id==='piercing'));});

test('V35 legacy research data combines once and failed dungeon does not alter campaign',()=>{const p=normalizeCampaign({currency:100,researchData:50});assert.equal(p.currency,150);assert.equal(p.researchData,0);assert.equal(normalizeCampaign(p).currency,150);assert.equal(beginResearch(p,'damage',1000).currency,150);assert.deepEqual(finishCampaign(p,{id:'fail-dungeon',trialId:1,won:false,kills:100}),p);});

import {productionInfo,claimProduction,storageHours,upgradeStorage,shopBuy,shopUsed,takeBattleSupplies} from '../src/games/star-breaker/core/economyV36.js';
test('V36 all 500 stages available, sequential progress unchanged and high stages recorded',()=>{assert.equal(STAGE_COUNT,500);assert.equal(stageLimit({}),500);assert.equal(unlockedStage({}),1);assert.ok(stageScale(500).hp>stageScale(50).hp&&stageScale(500).hp<1000);const p=finishCampaign({}, {id:'v36-500',stage:500,won:true});assert.ok(p.clear.includes(500));});
test('production pays 60 gold every two elapsed minutes and retains the follower-ticket cap',()=>{const t=Date.now(),H=3600000;let p=normalizeCampaign({growth:{timeMark:t-20*H},currency:1000});assert.deepEqual(productionInfo(p,t).amount,{gold:14400,follower:60});p=claimProduction(p,t);assert.equal(p.growth.coins,14400);assert.equal(p.currency,1000);assert.equal(p.growth.followerEggShards,60);p=claimProduction(p,t+H);assert.equal(p.growth.coins,16200);assert.equal(p.currency,1000);assert.equal(p.growth.followerEggShards,63);p=claimProduction(p,t+8*H);assert.equal(p.growth.followerEggShards,84);assert.equal(productionInfo(p,t+40*H).amount.follower,72);assert.equal(productionInfo(p,t+8*H+59999).amount.follower,0);p=upgradeStorage(p,t+8*H);assert.equal(storageHours(p),8.5);assert.equal(p.currency,1000);});
test('V36 shop selected followers, daily limits and one-use supplies',()=>{const t=Date.now();let p=normalizeCampaign({growth:{coins:10000,timeMark:t}});p=shopBuy(p,'chosenFollower','homing',t);assert.equal(p.growth.followers[0].type,'homing');assert.equal(p.growth.coins,9200);p=shopBuy(p,'relic',null,t);assert.equal(p.growth.relicTickets,5000);assert.equal(shopUsed(p,'relic',t),1);assert.equal(shopBuy(p,'relic',null,t).growth.coins,p.growth.coins);p=shopBuy(p,'startGold',null,t);let b=takeBattleSupplies(p);assert.deepEqual(b.boost,{gold:100});assert.deepEqual(takeBattleSupplies(b.campaign).boost,{gold:0});});

import {applyTestWallet} from '../src/games/star-breaker/core/economyV36.js';
test('V59 test wallet grants gold and gear once, never newly minted research points',()=>{let p=applyTestWallet({clear:[1],growth:{coins:12,relicTickets:2},currency:14});assert.equal(p.growth.coins,2000014);assert.equal(p.currency,0);assert.equal(p.growth.relicTickets,1000000);assert.deepEqual(p.clear,[1]);p.growth.coins-=300;p.growth.relicTickets--;p=applyTestWallet(p);assert.equal(p.growth.coins,1999714);assert.equal(p.currency,0);assert.equal(p.growth.relicTickets,999999);assert.equal(applyTestWallet().growth.coins,2000000);assert.equal(applyTestWallet().currency,0);});

import {bonuses,upgradePrice} from '../src/games/star-breaker/core/campaignV30.js';import {migrateCampaignV38,SHOP_ITEMS} from '../src/games/star-breaker/core/economyV36.js';
test('V38 removed growth effects and shop items, migration idempotent',()=>{const p=migrateCampaignV38({testWalletVersion:1,currency:100,gear:[[1]],research:{damage:2},slots:[2],tickets:1,xp:100000,growth:{shards:{red:11},ascensionStones:2}});assert.equal(p.growth.followers[0].type,'red');assert.equal(p.growth.shards.red,0);assert.equal(p.growth.ascensionStones,0);assert.equal(bonuses(p).damage,0);assert.equal(bonuses(p).mastery,undefined);assert.equal(p.tickets,0);assert.equal(p.xp,100000);assert.equal(finishCampaign(p,{id:"legacy-level-save",stage:1,won:true,kills:100}).xp,p.xp);assert.equal(migrateCampaignV38(p).currency,p.currency);assert.deepEqual(SHOP_ITEMS.map(x=>x.id),['chosenFollower','relicSmall','relic','startGold','startGoldLarge','researchTime']);assert.equal(upgradePrice(5)-upgradePrice(4),15);});

import {sectorForAngle,sectorAngle,sectorRadius,convertSectorShots,moduleHit} from '../src/games/star-breaker/core/combatModules.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
test('V41 three inner and three outer sectors use independent staggered geometry',()=>{for(let i=0;i<6;i++)assert.equal(sectorForAngle(sectorAngle(i),i>=3?1:0),i);});
test('V41 parallel red shots inherit outer orange effect and never reconvert',()=>{const e=makeEngine();e.fleet.units=[{slot:0,colorId:'red',level:1},{slot:3,colorId:'orange',level:1},{slot:5,colorId:'orange',level:1}];const p=new Projectile({x:e.player.x,y:e.player.y-sectorRadius(e)-3,target:{x:e.player.x,y:e.player.y-400},damage:10,radius:5,speed:720});p.sectorPending=true;p.sectorLayer=0;e.weaponManager.projectiles=[p];convertSectorShots(e);const shots=e.weaponManager.projectiles;assert.equal(shots.length,2);assert.equal(shots[0].dx,shots[1].dx);assert.equal(shots[0].dy,shots[1].dy);assert.ok(shots[0].x!==shots[1].x);assert.ok(shots.every(q=>q.sectorEffects[0].moduleId==='red'));for(const q of shots)q.y=e.player.y-sectorRadius(e,1)-5;convertSectorShots(e);assert.ok(shots.every(q=>q.sectorEffects.map(x=>x.moduleId).join(',')==='red,orange'));assert.ok(shots.every(q=>!q.sectorPending));const d=shots.map(q=>q.damage);convertSectorShots(e);assert.deepEqual(shots.map(q=>q.damage),d);});
test('V41 both layered hit effects execute independently',()=>{const e=makeEngine(),t={x:0,y:0,alive:true},n={x:20,y:0,alive:true};e.enemies=[t,n];let damage=0;e.buffDamage=(v,d)=>damage+=d;e.fleet.pushEffect=()=>{};const data={radius:100,bounces:1,count:2,depth:1,strength:1,stars:0};const p={damage:10,radius:4,dx:1,dy:0,speed:720,hitTargets:new Set([t]),sectorEffects:[{moduleId:'orange',moduleData:data,moduleDepth:0},{moduleId:'yellow',moduleData:data,moduleDepth:0}]};moduleHit(e,t,p);assert.ok(damage>0);assert.equal(e.weaponManager.projectiles.length,1);});
test('V41 boss turns a full circle while approaching and preserves direction',()=>{const e=new Enemy(400,0,'boss');e.isBoss=true;e.spiralDirection=-1;e.speed=70;const target={x:0,y:0,radius:30};let total=0,prev=0,old=400;for(let i=0;i<4000;i++){e.update(.05,target);const r=Math.hypot(e.x,e.y),a=Math.atan2(e.y,e.x);let d=a-prev;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;total+=d;assert.ok(r<=old+1e-6);old=r;prev=a;if(r<=e.radius+target.radius)break;}assert.ok(total<-5.15);assert.ok(old<=e.radius+target.radius);});

test('Selected stage follows failure and advances after clear, preserving +2% attack per research level',()=>{let p=normalizeCampaign({selectedStage:10,permanent:{damage:3}});assert.equal(bonuses(p).damage,.06);p=finishCampaign(p,{id:'loss',stage:10,won:false});assert.equal(p.selectedStage,10);p=finishCampaign(p,{id:'win',stage:10,won:true});assert.equal(p.selectedStage,11);assert.equal(p.growth.followers.length,0);assert.equal(p.growth.fusionCores,0);});

import {sectorSlots} from '../src/games/star-breaker/core/combatModules.js';
test('V54 legacy area chips do not change sector effects; homing still turns',()=>{const e=makeEngine();for(const chip of ['expand','double','triple']){e.campaign.growth.areaSlots[0]=chip;assert.deepEqual(sectorSlots(e,sectorAngle(0),0),[0]);assert.deepEqual(sectorSlots(e,sectorAngle(3),1),[3]);}e.fleet.units=[{slot:0,colorId:'homing',level:1},{slot:1,colorId:'orange',level:1}];const p=new Projectile({x:e.player.x,y:e.player.y-sectorRadius(e)-3,target:{x:e.player.x,y:e.player.y-400},speed:720});p.sectorPending=true;e.weaponManager.projectiles=[p];convertSectorShots(e);assert.ok(p.homing);assert.ok(p.homingTurnRate>0);assert.deepEqual(p.sectorEffects.map(x=>x.moduleId),['homing']);assert.equal(e.campaign.growth.areaSlots[0],'triple');});
test('V42 boss begins outside viewport',()=>{const e=makeEngine();e.spawnBoss();const b=e.enemies.at(-1);assert.ok(b.x<0||b.x>e.width||b.y<0||b.y>e.height);});

import {drawModule} from '../src/games/star-breaker/core/combatModules.js';
test('V51 main menu retains V46 clipped two-tone follower presentation',()=>{for(const m of MODULES.filter(m=>m.a))for(const shape of ['triangle','square','pentagon','hexagon']){let path=[],closed=false,clipped=false,stack=[],strokes=[],fills=[];const ctx={save(){stack.push(clipped);},restore(){clipped=stack.pop();},translate(){},scale(){},beginPath(){path=[];closed=false;},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},quadraticCurveTo(){},closePath(){closed=true;},clip(){assert.ok(closed);clipped=true;},stroke(){strokes.push({clipped,closed,path:[...path]});},fill(){},fillText(){},strokeText(){},fillRect(){if(clipped)fills.push(this.fillStyle);},setLineDash(){},arc(){}};drawModule(ctx,{colorId:m.id,shape,level:8,x:0,y:0,stars:0},{legacyFollowerPresentation:true});assert.deepEqual(fills,[MODULES.find(x=>x.id===m.a).hex,MODULES.find(x=>x.id===m.b).hex]);assert.ok(strokes[0].closed);assert.ok(strokes[0].path.every(([x,y])=>Math.hypot(x,y)<=28.00001));assert.equal(stack.length,0);}});

import {parallelSpacing} from '../src/games/star-breaker/core/combatModules.js';
import {predictBossIntercept,fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';
test('new profiles get one multishot follower; existing collections are preserved',()=>{
 const p=migrateCampaignV38();
 assert.deepEqual(p.growth.followers.map(v=>v.type),['red']);
 assert.equal(p.growth.equipped[0],p.growth.followers[0].id);
 assert.equal(p.growth.fusionCores,0);
 assert.deepEqual(migrateCampaignV38(p).growth.followers,p.growth.followers);
 const alreadyOwned=[{id:'red',type:'red'},{id:'homing',type:'homing'}];
 assert.deepEqual(migrateCampaignV38({growth:{followers:alreadyOwned},selectedStage:2}).growth.followers.map(v=>v.id),['red','homing']);
});
test('V83 multishot adds two extra lanes to a twin volley and keeps both effects',()=>{for(const stars of [0,1]){const e=makeEngine();e.fleet.units=[{slot:0,colorId:'red',level:1},{slot:3,colorId:'red',level:1,stars},{slot:5,colorId:'red',level:1,stars}];const p=new Projectile({x:e.player.x,y:e.player.y-sectorRadius(e)-3,target:{x:e.player.x,y:e.player.y-400},damage:10,radius:5,speed:520});p.sectorPending=true;p.sectorLayer=0;e.weaponManager.projectiles=[p];convertSectorShots(e);for(const q of e.weaponManager.projectiles)q.y=e.player.y-sectorRadius(e,1)-10;convertSectorShots(e);const qs=e.weaponManager.projectiles;assert.equal(qs.length,3+stars);assert.equal(new Set(qs.map(q=>q.x.toFixed(5))).size,3+stars);assert.ok(qs.every(q=>q.sectorEffects.length===2));assert.ok(parallelSpacing(2)<18&&parallelSpacing(3)<parallelSpacing(2));assert.ok(parallelSpacing(6)*5>parallelSpacing(2));}});
test('V83 restores additive multishot families across a mid-volley snapshot',()=>{
 const loadout=[{slot:0,colorId:'red',level:1},{slot:3,colorId:'red',level:1,stars:1},{slot:5,colorId:'red',level:1,stars:1}];
 const makeShot=e=>Object.assign(new Projectile({x:e.player.x,y:e.player.y-sectorRadius(e)-3,target:{x:e.player.x,y:e.player.y-400},damage:10,radius:5,speed:520}),{sectorPending:true,sectorLayer:0});
 const e=makeEngine();e.fleet.units=loadout;e.weaponManager.projectiles=[makeShot(e),makeShot(e)];
 convertSectorShots(e);
 assert.equal(e.weaponManager.projectiles.length,4);
 const restored=makeEngine();restored.restore(JSON.parse(JSON.stringify(e.snapshot())));restored.fleet.units=loadout;
 restored.weaponManager.projectiles.push(makeShot(restored));
 convertSectorShots(restored);
 assert.equal(restored.weaponManager.projectiles.length,6);
 for(const q of restored.weaponManager.projectiles)q.y=restored.player.y-sectorRadius(restored,1)-10;
 convertSectorShots(restored);
 const groups=new Map();
 for(const q of restored.weaponManager.projectiles){
  groups.set(q.parallelFamily.id,(groups.get(q.parallelFamily.id)||0)+1);
  assert.equal(q.sectorEffects.length,2);
 }
 assert.deepEqual([...groups.values()],[4,4,4]);
});
test('V44 boss intercept follows the actual spiral without mutating target',()=>{const e=makeEngine();for(const dir of [-1,1]){const boss=new Enemy(e.player.x+440,e.player.y,'boss');boss.spiralDirection=dir;boss.spiralSpan=250;boss.speed=70;const before=[boss.x,boss.y];const aim=predictBossIntercept(boss,e.player,520,0);assert.deepEqual([boss.x,boss.y],before);const time=Math.hypot(aim.x-e.player.x,aim.y-e.player.y)/520;let left=time;while(left>0){const dt=Math.min(left,1/120);boss.update(dt,e.player);left-=dt;}assert.ok(Math.hypot(boss.x-aim.x,boss.y-aim.y)<2);}});
test('V44 red-yellow fusion independently bounces only the hitting shot',()=>{const e=makeEngine();e.fleet.units=[{slot:0,colorId:'cross',level:1}];const p=new Projectile({x:e.player.x,y:e.player.y-sectorRadius(e)-3,target:{x:e.player.x,y:e.player.y-400},damage:10,radius:5,speed:520});p.sectorPending=true;e.weaponManager.projectiles=[p];convertSectorShots(e);const [a,b]=e.weaponManager.projectiles;const t={x:a.x,y:a.y,alive:true},n={x:a.x+100,y:a.y,alive:true};e.enemies=[t,n];moduleHit(e,t,a);assert.equal(e.weaponManager.projectiles.length,3);assert.equal(b.dx,a.dx);assert.equal(b.dy,a.dy);assert.equal(e.weaponManager.projectiles[2].dx,1);});

test('V60 prediction matches the continuous spiral in portrait and landscape',()=>{for(const [width,height] of [[360,780],[780,360],[960,1200]]){const origin={x:width/2,y:height/2,radius:17},b=new Enemy(origin.x,origin.y-height/2+80,'boss');b.isBoss=true;b.speed=85;b.spiralDirection=-1;fitBossOrbit(b,origin,width,height);for(const _ of [0,1,2]){const aim=predictBossIntercept(b,origin,520),time=Math.hypot(aim.x-origin.x,aim.y-origin.y)/520;const ghost=Object.assign(Object.create(Object.getPrototypeOf(b)),b,{statusEffects:[]});let left=time;while(left>1e-10){const dt=Math.min(left,1/120);ghost.update(dt,origin);left-=dt;}assert.ok(Math.hypot(ghost.x-aim.x,ghost.y-aim.y)<3);b.update(.3,origin);}}});

import {sectorPaint} from '../src/games/star-breaker/core/StationaryBase.js';
import {createPreviewDemo,stepPreviewDemo} from '../src/games/star-breaker/core/previewDemo.js';
test('V51 battle palette uses one fusion hue without chip neighbors while preserving home preview',()=>{const e=makeEngine();e.fleet.units=[{slot:0,colorId:'carpet'},{slot:1,colorId:'green'},{slot:3,colorId:'homing'}];assert.deepEqual(sectorPaint(e,0).colors,['#e28a70']);assert.deepEqual(sectorPaint({...e,legacyFollowerPresentation:true},0).colors,['#ff526a','#ff9c45']);assert.deepEqual(sectorPaint(e,3).colors,['#52e0da']);assert.deepEqual(sectorPaint(e,2).colors,[]);e.campaign.growth.areaSlots[0]='double';assert.deepEqual(sectorPaint(e,0).colors,['#e28a70']);assert.ok(sectorPaint(e,0).outer<sectorPaint(e,3).inner);});
test('V46 decorative preview fires in multiple directions using actual sector transformations without profile mutation',()=>{const campaign=normalizeCampaign({growth:{followers:[{id:'r',type:'red',xp:0,stars:0},{id:'g',type:'green',xp:0,stars:0}],equipped:['r','g']}}),before=JSON.stringify(campaign);const e={campaign,shopLevels:{},player:{x:0,y:0},state:{elapsedTime:0},fleet:{units:[{slot:0,colorId:'red',level:1},{slot:3,colorId:'green',level:1}],storageSelected:-1}};createPreviewDemo(e);const seen=new Set();let peak=0;for(let i=0;i<1200;i++){stepPreviewDemo(e,1/60);peak=Math.max(peak,e.weaponManager.projectiles.length);for(const p of e.weaponManager.projectiles)for(const effect of p.sectorEffects||[])seen.add(effect.moduleId);assert.ok(e.enemies.length<=2);assert.ok(e.weaponManager.projectiles.length<=100);}assert.ok(seen.has('red'));assert.ok(seen.has('green'));assert.ok(peak>=2);assert.ok(e.demo.index>=6);assert.equal(JSON.stringify(campaign),before);});

test('V107 equipped slot promotion increases actual sector damage from the first enhancement level',()=>{
 const damage=(id,lv)=>{
  const growth={slotPoolV96:true,ringLayouts:[id,null],slotInventory:{[id]:1},slotLevels:{[id+':0']:lv},formation:['base:0:orange'],equipped:['base:0:orange']};
  const e=makeEngine({campaign:{growth}});
  const p=new Projectile({x:e.player.x,y:e.player.y-sectorRadius(e)-3,target:{x:e.player.x,y:e.player.y-400},damage:10,radius:5,speed:720});
  p.sectorPending=true;e.weaponManager.projectiles=[p];convertSectorShots(e);
  return p.damage;
 };
 assert.deepEqual([damage('starter',0),damage('starter',10),damage('starter-ascended',0),damage('starter-exalted',0)],[10,14,15,20]);
});
test('campaign rewards 50 follower tickets on first clear per stage and 50 more slot tickets on hard modes',()=>{
 const start=normalizeCampaign({growth:{slotPoolV96:true,slotShards:30,followerEggShards:12}});
 const run={id:'normal',stage:4,won:true};
 const normal=finishCampaignWithReceipt(start,run);
 assert.deepEqual(normal.stageDrawRewards,{follower:50,slot:0});
 assert.equal(normal.campaign.growth.followerEggShards,62);
 assert.equal(normal.campaign.growth.slotShards,30);
 const duplicate=finishCampaignWithReceipt(normal.campaign,run);
 assert.equal(duplicate.stageDrawRewards,null);
 assert.deepEqual(duplicate.campaign,normal.campaign);
 const replay=finishCampaignWithReceipt(normal.campaign,{...run,id:'replay'});
 assert.equal(replay.stageDrawRewards,null);
 assert.equal(replay.campaign.growth.followerEggShards,62);
 assert.equal(replay.campaign.growth.coins-normal.campaign.growth.coins,5);
 const hard=finishCampaignWithReceipt(replay.campaign,{id:'hard',stage:5,won:true});
 const veryHard=finishCampaignWithReceipt(hard.campaign,{id:'very-hard',stage:10,won:true});
 for(const result of [hard,veryHard])assert.deepEqual(result.stageDrawRewards,{follower:50,slot:50});
 assert.equal(veryHard.campaign.growth.followerEggShards,162);
 assert.equal(veryHard.campaign.growth.slotShards,130);
 const lost=finishCampaignWithReceipt(veryHard.campaign,{id:'lost',stage:9,won:false});
 assert.equal(lost.stageDrawRewards,null);
 const dungeon=finishCampaignWithReceipt(lost.campaign,{id:'dungeon',stage:5,trialId:1,won:true});
 assert.equal(dungeon.stageDrawRewards,null);
 assert.equal(dungeon.campaign.growth.followerEggShards,162);
 assert.equal(dungeon.campaign.growth.slotShards,130);
 assert.equal(dungeon.campaign.growth.dungeonRuns.dungeon,true);
});

test('canonical legacy clear blocks replay but not new difficulty records for the same stage',()=>{
 const legacy=normalizeCampaign({cleared:[4,5,10],growth:{slotPoolV96:true,slotShards:300,followerEggShards:400}});
 let campaign=legacy;
 for(const stage of [4,5,10]){
  const repeat=finishCampaignWithReceipt(campaign,{id:'legacy-'+stage,stage,won:true});
  assert.equal(repeat.stageDrawRewards,null);
  campaign=repeat.campaign;
 }
 assert.equal(campaign.growth.followerEggShards,400);
 assert.equal(campaign.growth.slotShards,300);
 const other=finishCampaignWithReceipt(campaign,{id:'variant',stage:4,difficulty:'hard',won:true});
 assert.deepEqual(other.stageDrawRewards,{follower:50,slot:50});
 assert.deepEqual(other.campaign.stageClearModesV192[4],['normal','hard']);
 for(const difficulty of ['normal','hard']){
  const replay=finishCampaignWithReceipt(JSON.parse(JSON.stringify(other.campaign)),{id:'variant-replay-'+difficulty,stage:4,difficulty,won:true});
  assert.equal(replay.stageDrawRewards,null);
 }
 const last=finishCampaignWithReceipt(other.campaign,{id:'variant-vh',stage:4,difficulty:'very-hard',won:true});
 assert.deepEqual(last.stageDrawRewards,{follower:50,slot:50});
 assert.deepEqual(last.campaign.stageClearModesV192[4],['normal','hard','very-hard']);
 assert.deepEqual(last.campaign.clear,[4,5,10]);
});

test('first-clear receipt shows only amounts actually credited at balance limits',()=>{
 const cap=Number.MAX_SAFE_INTEGER;
 const start=normalizeCampaign({growth:{slotPoolV96:true,slotShards:cap-3,followerEggShards:cap}});
 const capped=finishCampaignWithReceipt(start,{id:'capped',stage:5,won:true});
 assert.deepEqual(capped.stageDrawRewards,{follower:0,slot:3});
 assert.equal(capped.campaign.growth.slotShards,cap);
 const cappedAgain=finishCampaignWithReceipt(capped.campaign,{id:'no-capacity',stage:10,won:true});
 assert.equal(cappedAgain.stageDrawRewards,null);
 const spent={...cappedAgain.campaign,growth:{...cappedAgain.campaign.growth,slotShards:0,followerEggShards:0}};
 const replay=finishCampaignWithReceipt(spent,{id:'capped-replay',stage:10,won:true});
 assert.equal(replay.stageDrawRewards,null);
 assert.equal(replay.campaign.growth.slotShards,0);
});
