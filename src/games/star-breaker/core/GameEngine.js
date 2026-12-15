import {normalizeBattleNumberDisplay} from '../../../battleNumberDisplay.js';
import {normalizeBattleMusic,LoopedBattleTrack} from '../../../battleMusicTracksV175.js';
import {campaignBossHealth} from './campaignBossHealth.js';
import {autoTargetsCovered,rememberAutoShot} from './autoShotBudget.js';
import {normalizeProjectileSfx,loadProjectileSfx,playProjectileSample} from '../../../projectileSfxV149.js';
import {drawGlassFormationLinks} from '../entities/enemyGlassVisual.js';
import {battleCamera,battleView,bodyInBattleView,battleShotReach,spawnBeyondBattleView} from './battleCamera.js';
import {getBattleSkillLoadout} from './skillLoadoutV109.js';
import {finalThreatLevel,finalThreatDamage} from './finalThreatV90.js';
import {campaignContactRecovery} from './contactRecoveryV80.js';
import {BATTLE_UPGRADE_BASES,campaignBossContactDamage,campaignContactDamage,stageGoldProfile,stageKillGold} from './stageEconomyV77.js';
import {drawBossEdges} from './bossEdgeV61.js';
import {campaignPressure,campaignRegularSpawnInterval,stageOneRegularEnemyCap} from './balance.js';
import {BATTLE_SKILLS,activeBattleSkill,activateBattleSkill,battleSkillStatus,battleSkillEffects,freshBattleSkills,tickBattleSkills,recordOrbitalImpact,drawBattleSkills,saveBattleSkills,restoreBattleSkills,pushOut} from './battleSkillsV88.js';
import {labTechLevel} from './labV50.js';
import {bossEntrySpawn,keepEnteredBossVisible} from './bossEntryV138.js';
import {combatDungeonMission,trialBossStats,dungeonKillGold} from './dungeonCombatV64.js';
import {campaignEnemyIntroductions} from './campaignEnemyIntroductions.js';
import {campaignEnemyType,clusterEntry,milestoneWave} from './milestoneWaves.js';
import {labStartingGold,labBattleUpgradeCap,labAttackResearch,labBattleStartingLevels,labCombatBoosts,battleCritChanceFromLevels,BATTLE_CRIT_DAMAGE_STEP} from './labV50.js';
import {followerShotType,followerVisualInk,drawFollowerPlasma} from './followerGlyphs.js';
import {battleUnits,SHAPES as GSHAPES,normalizeGrowth,relicEffects as growthRelics,dungeonInfo,applyBattleProgress,followerLevel,followerShape,ASCEND_XP} from './growthV31.js';
import {stageNumber,stageScale,normalizeCampaign,bonuses,activeCombos} from './campaignV30.js';
import {powers,moduleHit,tickModules,sectorBands,restoreParallelFamilies} from './combatModules.js';
import {emptyBossBuffs,rollBossReward,applyBossBuff,normalizeBossBuffs} from './bossBuffs.js';
import {achievementBonuses,earnedAchievements,achievementLevel,ACHIEVEMENTS} from './achievements.js';
import {normalizeBetaStartingGold,RECRUIT_UPGRADE_LEVEL,totalUpgradeLevel,UPGRADE_MAX,upgradeCooldown,upgradeCost,slotCapacity} from './betaConfig.js';
import {normalizeQueue,reserveEnemy} from './recruitQueue.js';
import {afterAudioFade} from './audioFadeV99.js';
import {createBattleAudioTransport} from './battleAudioTransport.js';
import BattleVoyageMusic from "./BattleVoyageMusic.js";
import {allowedSpeed,advanceFrame,REVIVE_INVULNERABILITY,collectionProgress,awardLifeSets,migrateLifeSets,LIFE_SET_VERSION,RECRUIT_TIME,TRIALS,relicProgress,awardRelics,runSpeeds,allowedRunSpeed,trialRows,relicBonuses} from "./runProgress.js";
import Fleet, { COLORS, SHAPES, SLOT_COLORS, START_GOLD, featureUnlocked } from "./Fleet.js";
import {battleGoldAmount,displayAmount} from "../../../walletAmountsV58.js";
import { FIRST_BOSS_TIME, BOSS_INTERVAL, campaignEnemyTier, ENEMY_BASE_HP, openingProgress, tunedEnemyInterval, enemyScales, lateThreat, coreVisualTier, coreEvolutionHp, hpLabel, damageLabel, coreBaseDamage, coreHitDamage, enemyHealth, bossHealth, COMBAT_SCALE_VERSION, BOSS_ORDER, INDIGO_BOSS } from "./balance.js";
import { drawBase, drawCore } from "./StationaryBase.js";

// The first training stage keeps the normal per-hit damage, but lets a
// contact enemy hit less often so new players can finish the boss sequence.
const TUTORIAL_REPEAT_CONTACT_SECONDS=8;
export const BOSS_COLOR_ORDER = BOSS_ORDER;
export const BOSS_COLORS={...COLORS,red:{name:'빨강',hex:'#ff526a'},orange:{name:'주황',hex:'#ff9c45'},yellow:{name:'노랑',hex:'#ffdf52'},green:{name:'초록',hex:'#56e58a'},blue:{name:'파랑',hex:'#4aa7ff'},purple:{name:'보라',hex:'#be83ff'},indigo:INDIGO_BOSS};

import Player from "../entities/Player.js";
import Projectile from "../entities/Projectile.js";
import Enemy,{predictBossIntercept,fitBossOrbit} from "../entities/Enemy.js";
import WeaponManager from "../weapons/WeaponManager.js";
import GameState from "./GameState.js";

export default class GameEngine {
  constructor(canvas, config = {}) {
    this.canvas = canvas;
    this.battleRandom = typeof config.battleRandom === "function" ? config.battleRandom : () => Math.random();
    this.ctx = canvas.getContext("2d");

    this.width = canvas.width;
    this.height = canvas.height;
    this.camera=battleCamera(this.width,this.height);this.view=battleView(this.width,this.height,this.camera);
    this.autoSkills=false;this.skillPracticeBlocksAuto=false;

    this.config = {
      duration: Infinity,
      enemySpawnInterval: 0.4,
      ...config,
    };

    this.betaMode=false;this.legacySlots=0;this.campaignStage=stageNumber(config.campaignStage);this.campaignTrial=Number(config.campaignTrial)||0;this.campaign=normalizeCampaign(config.campaign);this.permanent=bonuses(this.campaign);for(const id of Object.keys(UPGRADE_MAX))this.permanent[id]=0;this.attackResearch=labAttackResearch(this.campaign);this.combatBoosts=labCombatBoosts(this.campaign);this.campaignWon=false;this.dungeon=dungeonInfo(this.campaignTrial);this.dungeonMission=combatDungeonMission(this.dungeon);this.growthRun={id:null,captures:[],xp:{}};this.moduleSeen=new Set();this.comboSeen=new Set();
    this.state = new GameState(this.config.duration);
    this.skillLoadout=getBattleSkillLoadout(this.campaign);
    this.skills=freshBattleSkills(this.skillLoadout);
    this.skillEffects=battleSkillEffects(Object.fromEntries(BATTLE_SKILLS.map(({id,tech})=>[id,labTechLevel(this.campaign,tech)])));
    this.player = new Player(this.width / 2, this.height / 2);
    this.runId=globalThis.crypto?.randomUUID?.()||('run-'+Date.now()+'-'+Math.random().toString(36).slice(2));this.achievementLevels={...(config.achievementLevels||{})};this.achievements=new Set(config.achievements||[]);this.achievementStats=achievementBonuses([],{});this.hpAchievementFactor=1+this.achievementStats.hp;this.player.maxHp*=this.hpAchievementFactor;this.player.maxHp*=(1+this.permanent.maxHp+growthRelics(this.campaign.growth).hp)*this.combatBoosts.maxHp;this.player.hp=this.player.maxHp;this.relicReviveCount=0;this.relicShield=this.player.maxHp*growthRelics(this.campaign.growth).shield;this.relicShieldAt=30;
    this.weaponManager = new WeaponManager();
    const betaStartingGold=this.campaignTrial||!config.campaign?.betaV76?0:normalizeBetaStartingGold(config.betaStartingGold);
    this.gold = (this.campaignTrial?40:START_GOLD+betaStartingGold)+labStartingGold(this.campaign);this.damageStats={};this.bestHitDamage=0;this.statsPartial=false;this.bonusGold=0;
    this.fleet = new Fleet(this);this.growthRun.id=this.runId;this.fleet.units=battleUnits(this.campaign.growth);
    this.shopResearchLevels=labBattleStartingLevels(this.campaign);
    this.shopLevels={...this.shopResearchLevels};
    this.goldEffects = [];this.damageEffects=[];this.battleNumberDisplay=normalizeBattleNumberDisplay(config.battleNumberDisplay);this.firstShotAt=null;this.campaignNormalGoldPoints=0;
    this.unlockNotice=false;this.unlockShown=true;this.nextRewardTime=180;this.rewardOptions=null;this.bossBuffs=emptyBossBuffs();this.bossReward=null;this.damageBonus=1;this.bossKills=0;this.firstBossDefeated=false;this.recruitUnlockedAt=0;this.autoAttackEnabled=true;this.bossPriority=false;this.autoBossSummon=false;this.upgradeTimes={};this.totalGold=0;this.collection=new Set();this.bossTimers=new Map();
    this.weaponManager.weapons.laser.range = battleShotReach(this.view);
    this.weaponManager.weapons.laser.damage=coreBaseDamage(this.shopLevels.damage);
    this.weaponManager.weapons.laser.cooldown=upgradeCooldown(this.shopLevels.attackSpeed);
    this.player.maxHp+=this.shopLevels.maxHp*this.hpUpgradeGain+this.evolutionHpBonus;
    this.player.hp=this.player.maxHp;
    this.relicShield=this.player.maxHp*growthRelics(this.campaign.growth).shield;

    this.enemies = [];
    this.keys = {};
    this.mobileInput = { x: 0, y: 0 };

    this.lastTime = 0;
    this.spawnTimer = 0;
    this.openingEnemyIntroSpawned=false;
    this.openingEnemyNotice=null;
    this.lastShot = 0;
    this.nextBossTime = FIRST_BOSS_TIME;
    this.finalThreatWarned=false;
    this.manualBossCooldown = false;
    this.lastHitTime = -Infinity;
    this.nextRecruitTutorialTime=0;
    this.bossSpawnCount = 0;

    this.animationId = null;
    this.running = false;
    this.recruitQueue=[];this.betaUsed=this.betaMode;this.betaDisabled=new Set();this.shieldEncountered=false;this.speed=1;this.lifeClaims=new Set();this.revivePulse=-Infinity;
    this.aimAngle=-Math.PI/2;this.manualAim=false;this.trialStatus={};this.trialEnd=0;this.autoTrial=false;this.planning=false;
    this.trialClock=typeof config.trialClock==='function'?config.trialClock:null;
    this.trialOrigin=null;this.trialTimer=null;this.trialBossKills=0;this.trialBossesSpawned=0;this.trialKills=0;this.trialFailure=null;this.trialFinishedAt=null;
    this.onTrialVisibility=()=>this.updateTrials();
    this.musicMuted = false;this.musicInBackground=false;this.musicVolume=.65;this.effectVolume=.7;this.battleMusicId=0;this.battleMusicPreviewing=false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.loop = this.loop.bind(this);

    this.fleet.positionUnits();
    if(!config.readOnlyPreview){
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("keyup", this.handleKeyUp);
    }
  }

  setRecruitQueue(next){this.recruitQueue=normalizeQueue(next);for(const v of this.enemies)if(v.reservedRecruit&&v.colorId!==this.recruitQueue[0]){v.reservedRecruit=false;v.recruitShield=0;}return [...this.recruitQueue];}
  get recruitmentUnlocked(){return this.recruitUnlockedAt!==null;}
  hasFeature(f){return f!=='auto'&&this.recruitmentUnlocked;}
  get availableSpeeds(){return runSpeeds(this.lifeClaims,this.betaMode||this.config.publicBetaAllSpeeds,this.campaign);}
  get relicReviveUsed(){return this.relicReviveCount>0;}
  get totalUpgradeLevel(){return totalUpgradeLevel(this.shopLevels);}
  get coreTier(){return Math.floor(this.totalUpgradeLevel/100);}
  get evolutionHpBonus(){return coreEvolutionHp(this.coreTier)*this.hpAchievementFactor*this.hpBuffFactor*this.combatBoosts.maxHp;}
  get slotCapacity(){return 6;}
  get autoAim(){return true;}
  applyBetaAchievements(profile){if(!this.betaMode)return false;this.achievements=new Set((profile.achievements||[]).filter(id=>ACHIEVEMENTS.some(a=>a.id===id)));this.achievementLevels={...(profile.achievementLevels||{})};this.achievementStats=achievementBonuses([],{});const factor=1+this.achievementStats.hp,ratio=factor/this.hpAchievementFactor;this.player.maxHp*=ratio;this.player.hp=Math.min(this.player.maxHp,this.player.hp*ratio);this.hpAchievementFactor=factor;return true;}
  checkAchievements(){const gained=earnedAchievements(this,this.achievements);if(!gained.length)return;for(const a of gained)this.achievements.add(a.id);this.achievementStats=achievementBonuses([],{});const factor=1+this.achievementStats.hp;this.player.maxHp*=factor/this.hpAchievementFactor;this.player.hp=Math.min(this.player.maxHp,this.player.hp*factor/this.hpAchievementFactor);this.hpAchievementFactor=factor;this.config.onAchievements?.([...this.achievements],gained);}
  get relicEffects(){const r=growthRelics(this.campaign.growth),a=this.achievementStats,b=emptyBossBuffs();return {...r,damage:r.damage*(1+a.damage)*(1+b.damage),speed:r.speed+a.speed+b.speed,crit:r.crit+a.crit+b.crit,critDamage:r.critDamage+a.critDamage+b.critDamage,gold:r.gold*(1+a.gold)*(1+b.gold)};}
  get hpBuffFactor(){return 1+(this.bossBuffs.hp||0);}
  get healPerRegenLevel(){return (.3+this.permanent.regen)*this.combatBoosts.regen;}
  get passiveHealRate(){return (this.shopLevels.regen||0)*this.healPerRegenLevel;}
  get healRate(){return this.passiveHealRate+this.player.maxHp*(activeBattleSkill(this,'repair')?.rate||0);}
  get skillStatus(){return battleSkillStatus(this);}
  activateSkill(id){return activateBattleSkill(this,id,this.skillEffects);}
  useReadySkills(){
    if(!this.running||this.state.paused||this.state.gameOver||this.planning||this.rewardOptions)return;
    for(const id of this.skillLoadout){
      if((this.skills.readyAt[id]??0)<=this.state.elapsedTime)this.activateSkill(id);
    }
  }
  get finalThreatLevel(){return finalThreatLevel({elapsedTime:this.state.elapsedTime,nextBossTime:this.nextBossTime,bossSpawnCount:this.bossSpawnCount,campaignTrial:this.campaignTrial});}
  takeFinalThreatWarning(){
    const level=this.finalThreatLevel;
    if(!level||this.finalThreatWarned||!this.running||this.state.paused||this.state.gameOver)return 0;
    this.finalThreatWarned=true;
    return level;
  }

  get canQuickBoss(){return !this.campaignTrial&&this.bossSpawnCount<7&&this.running&&!this.state.gameOver&&!this.state.paused&&!this.rewardOptions&&!this.enemies.some(v=>v.alive&&v.isBoss);}
  get bossSummonGaugeSeconds(){
    if(this.bossSpawnCount>0&&this.enemies.some(v=>v.alive&&v.isBoss))return BOSS_INTERVAL;
    return Math.max(0,this.nextBossTime-this.state.elapsedTime);
  }
  quickBoss(){if(!this.canQuickBoss)return false;this.spawnBoss();this.manualBossCooldown=true;return true;}
  get hpUpgradeGain(){return 20*(1+this.permanent.maxHp)*this.hpAchievementFactor*this.hpBuffFactor*this.combatBoosts.maxHp;}
  passiveGoldBaseRate(level=this.shopLevels.goldRate||0){
    return level/10;
  }
  get goldRate(){return this.passiveGoldBaseRate()*(1+this.permanent.goldRate)*this.combatBoosts.goldRate;}
  coreDamageFor(base){return coreHitDamage(base,this.damageBonus*this.relicEffects.damage,this.lifeMultiplier)*(1+this.fleet.bonuses.damage+this.permanent.damage)*this.combatBoosts.damage*(activeBattleSkill(this,'amplify')?.multiplier??1);}
  get coreCombatStats(){const w=this.weaponManager.weapons.laser,r=this.relicEffects,b=this.fleet.bonuses,slow=this.enemies.some(v=>v.alive&&v.isBoss&&v.colorId==='blue'&&Math.hypot(v.x-this.player.x,v.y-this.player.y)<220)?1.3:1;return {damage:this.coreDamageFor(w.damage),attackSpeed:(1+b.speed+r.speed+this.permanent.attackSpeed+(activeBattleSkill(this,'rapid')?.rate||0)) * this.combatBoosts.attackSpeed/(w.cooldown*slow),crit:Math.min(1,b.crit+battleCritChanceFromLevels(this.shopLevels.crit,this.shopResearchLevels.crit)+r.crit+this.permanent.crit+this.combatBoosts.crit),critDamage:1+b.critDamage+this.shopLevels.critDamage*BATTLE_CRIT_DAMAGE_STEP+r.critDamage+this.permanent.critDamage+this.combatBoosts.critDamage,piercing:0,projectileCount:1};}
  get battleStats(){return {...this.coreCombatStats,time:this.state.elapsedTime,chapter:this.campaignStage,kills:this.state.kills,bossKills:this.bossKills,hp:this.player.hp,maxHp:this.player.maxHp,healRate:this.healRate,goldRate:this.goldRate,gold:this.gold,totalGold:this.totalGold,bonusGold:this.bonusGold,damageStats:{...this.damageStats},partial:this.statsPartial,units:this.fleet.units.map(u=>({slot:u.slot,colorId:u.colorId,shape:u.shape,stars:u.stars||0,...this.fleet.combatStats(u)}))};}
  setBattleNumberDisplay(settings){
    this.battleNumberDisplay=normalizeBattleNumberDisplay(settings);
    if(!this.battleNumberDisplay.gold)this.goldEffects.length=0;
    if(!this.battleNumberDisplay.damage)this.damageEffects.length=0;
  }
  recordDamage(enemy,hpBefore,armorBefore,key){
    const actual=Math.max(0,hpBefore-enemy.hp)+Math.max(0,armorBefore-(enemy.trialArmor||0));
    if(actual<=0)return;
    const shown=Number.isFinite(enemy.lastDamage)&&enemy.lastDamage>0?enemy.lastDamage:actual;
    if(!this.campaignTrial&&!this.betaUsed&&!this.campaign?.betaV76)this.bestHitDamage=Math.max(this.bestHitDamage,Math.floor(shown));
    this.damageStats[key]=(this.damageStats[key]||0)+actual;
    if(this.battleNumberDisplay.damage===false)return;
    if(this.damageEffects.length>=120)this.damageEffects.shift();
    const time=this.state.elapsedTime;
    // Shared targets reserve separate positions for nearly simultaneous hits.
    const taken=new Set();
    for(let i=this.damageEffects.length-1;i>=0;i--){
      const f=this.damageEffects[i];
      if(time-f.time>.12)break;
      if(f.target===enemy)taken.add(f.lane);
    }
    let lane=0;while(taken.has(lane))lane++;
    this.damageEffects.push({target:enemy,lane,x:enemy.x,y:enemy.y,amount:enemy.lastDamage||actual,time,boss:enemy.isBoss});
  }
  get relicAttack(){return this.relicEffects.damage;}
  get fleetRelic(){return 1+this.achievementStats.fleet;}
  aimAt(x,y){if(Math.hypot(x-this.player.x,y-this.player.y)>1)this.aimAngle=Math.atan2(y-this.player.y,x-this.player.x);}
  trialTimeSample(){
    return {mono:this.trialClock?this.trialClock():performance.now(),wall:Date.now()};
  }
  trialNow(sample=this.trialTimeSample()){
    const origin=this.trialOrigin;
    if(!origin)return 0;
    if(origin.paused)return origin.elapsed;
    const gap=Math.max(0,sample.mono-origin.mono,this.trialClock?0:sample.wall-origin.wall);
    return origin.elapsed+gap*origin.speed;
  }
  rebaseTrialClock(paused,speed=this.speed){
    const sample=this.trialTimeSample();
    this.trialOrigin={...sample,elapsed:this.trialNow(sample),paused,speed};
  }
  rescheduleTrialDeadline(){
    if(this.trialTimer!==null){clearTimeout(this.trialTimer);this.trialTimer=null;}
    if(this.trialClock||this.trialOrigin?.paused||this.trialStatus[this.campaignTrial]!=='active')return;
    const left=this.dungeonMission.limit*1000-this.trialNow();
    this.trialTimer=setTimeout(()=>{
      this.trialTimer=null;this.updateTrials();this.rescheduleTrialDeadline();
    },Math.max(5,Math.ceil(left/this.speed)+5));
    this.trialTimer?.unref?.();
  }
  get trialProgress(){
    const d=this.dungeonMission;if(!d)return null;
    const status=this.trialStatus[this.campaignTrial]||'ready',left=this.trialFinishedAt??this.trialNow(),remaining=Math.max(0,d.limit-Math.floor(left/1000));
    const value=d.mode==='kills'?this.trialKills:d.mode==='survive'?(status==='won'?d.goal:Math.min(d.goal,Math.floor(left/1000))):this.trialBossKills;
    return {mode:d.mode,value,goal:d.goal,remaining,limit:d.limit,status,failure:this.trialFailure};
  }
  startTrial(id){
    const d=this.dungeonMission;
    if(!d||id!==this.campaignTrial||!this.running||this.state.paused||this.state.gameOver||this.trialStatus[id])return false;
    this.trialStatus[id]='active';this.trialEnd=d.limit;
    this.rebaseTrialClock(false);
    globalThis.document?.addEventListener('visibilitychange',this.onTrialVisibility);
    this.rescheduleTrialDeadline();
    this.spawnTrialCombat(0,true);
    return true;
  }
  stopTrialClock(){
    if(this.trialTimer!==null){clearTimeout(this.trialTimer);this.trialTimer=null;}
    globalThis.document?.removeEventListener('visibilitychange',this.onTrialVisibility);
  }
  finishTrial(won,failure=null,at=this.trialNow()){
    const id=this.campaignTrial;if(this.trialStatus[id]!=='active')return false;
    this.trialStatus[id]=won?'won':'failed';this.trialFailure=failure;
    this.trialFinishedAt=Math.min(at,this.dungeonMission.limit*1000);
    this.campaignWon=won;this.rewardOptions=null;this.bossReward=null;
    this.stopTrialClock();this.state.end();
    return true;
  }
  updateTrials(){
    const d=this.dungeonMission;if(!d||this.trialStatus[this.campaignTrial]!=='active')return;
    const elapsed=this.trialNow();
    if(!this.player.alive||this.player.hp<=0){this.finishTrial(false,'destroyed',elapsed);return;}
    if(elapsed>=d.limit*1000){
      const survived=d.mode==='survive';
      this.finishTrial(survived,survived?null:'timeout',elapsed);return;
    }
    if((d.mode==='kills'&&this.trialKills>=d.goal)||(d.bosses&&this.trialBossKills>=d.goal))this.finishTrial(true,null,elapsed);
  }
  spawnTrialCombat(deltaTime,opening=false){
    const mission=this.dungeonMission;
    if(!mission||this.trialStatus[this.campaignTrial]!=='active')return;
    const next=mission.bosses;
    if(next){
      while(next[this.trialBossesSpawned]&&(next[this.trialBossesSpawned].at<=this.state.elapsedTime||
        this.autoBossSummon&&!this.enemies.some(enemy=>enemy.isBoss&&enemy.alive))){
        const entry=next[this.trialBossesSpawned++],color=entry.color;
        const stats=trialBossStats(mission,color),start=bossEntrySpawn(this.view,stats.radius);
        const boss=new Enemy(start.x,start.y,'boss');
        Object.assign(boss,stats,{hp:stats.maxHp,isBoss:true,trialId:this.campaignTrial,stage:this.dungeon.difficulty,
          colorId:color,color:BOSS_COLORS[color].hex,spiralDirection:start.spiralDirection,enteringView:true,score:2500,xp:25,trialArmor:mission.armor||0});
        fitBossOrbit(boss,this.player,this.width,this.height);
        this.enemies.push(boss);
      }
      return;
    }
    const normal=mission.normal;
    if(!normal)return;
    const spawn=()=>{
      const side=Math.floor(Math.random()*4),extent=side%2===0?this.width:this.height;
      const offset=extent*(.14+.72*Math.random());
      this.spawnEnemy({side,offset,depth:17,trialNormal:normal,type:'normal'});
    };
    if(opening)for(let i=0;i<normal.initial;i++)spawn();
    this.spawnTimer+=deltaTime;
    while(this.spawnTimer>=normal.interval){this.spawnTimer-=normal.interval;if(this.enemies.length<100)spawn();}
  }
  get lifeMultiplier(){return 1;}
  get lifeProgress(){return {sets:relicProgress(this.collection,this.fleet.units,this.lifeClaims,0,[],this),relicCount:relicProgress(this.collection,this.fleet.units,this.lifeClaims,0,[],this).filter(v=>v.claimed).length,speeds:this.availableSpeeds,autoAim:this.autoAim,trials:trialRows(this),bossBuffs:{...this.bossBuffs},collected:this.collection.size,invulnerable:Math.ceil(this.player.invulnerableTime>1?this.player.invulnerableTime:0)};}
  setSpeed(value){
    const next=this.availableSpeeds.includes(value)?value:1;
    const active=this.trialStatus[this.campaignTrial]==='active'&&next!==this.speed;
    if(active)this.rebaseTrialClock(this.state.paused,next);
    this.speed=next;
    if(active){this.updateTrials();this.rescheduleTrialDeadline();}
    return this.speed;
  }
  recordUnit(u){if(u?.shape&&u?.colorId){this.moduleSeen.add(u.colorId);for(const n of activeCombos(this.fleet.units.map(v=>v.colorId)))this.comboSeen.add(n);this.collection.add(u.colorId+':'+u.shape);awardRelics(this);}}
  snapshot(){
    const enemies=this.enemies.filter(e=>e.alive);
    const clean=o=>JSON.parse(JSON.stringify(o));
    const projectiles=this.weaponManager.getProjectiles().filter(p=>!p.destroyed).map(p=>{const {hitTargets,target,homingTarget,...rest}=p;return {...clean(rest),homingIndex:enemies.indexOf(homingTarget),hitIndices:[...hitTargets].map(e=>enemies.indexOf(e)).filter(i=>i>=0),hitCount:hitTargets.size};});
    return {researchHpMultiplierV170:this.combatBoosts.maxHp,finalThreatWarned:this.finalThreatWarned,battleSkills:saveBattleSkills(this.skills,enemies),battleSkillLoadout:[...this.skillLoadout],version:20,growthVersion:31,simplifiedV38:true,dualLayerV41:true,growthRun:clean(this.growthRun),campaignStage:this.campaignStage,campaignTrial:this.campaignTrial,moduleSeen:[...this.moduleSeen],comboSeen:[...this.comboSeen],runId:this.runId,combatScaleVersion:COMBAT_SCALE_VERSION,savedAt:Date.now(),width:this.width,height:this.height,state:{...this.state,duration:null,remainingTime:null},player:clean(this.player),enemies:clean(enemies),projectiles,weapons:clean(this.weaponManager.weapons),gold:this.gold,damageStats:{...this.damageStats},bestHitDamage:this.bestHitDamage,bonusGold:this.bonusGold,economyVersion:2,combatModelV77:true,firstShotAt:this.firstShotAt,campaignNormalGoldPoints:this.campaignNormalGoldPoints,shopLevels:{...this.shopLevels},shopResearchLevels:{...this.shopResearchLevels},units:clean(this.fleet.units),storage:clean(this.fleet.storage),rainbow:this.fleet.rainbow,betaMode:this.betaMode,legacySlots:this.legacySlots,betaUsed:this.betaUsed,betaDisabled:[...this.betaDisabled],shieldHintSeen:!!this.shieldHintSeen,captureCount:this.fleet.captureCount,autoMerge:this.fleet.autoMergeEnabled,autoFill:this.fleet.autoFillEnabled,autoAttackEnabled:this.autoAttackEnabled,bossPriority:this.bossPriority,autoBossSummon:this.autoBossSummon,v43:true,v44:true,v46:true,v49:true,v50:true,v52:true,statsPartial:this.statsPartial,bossBuffs:{...this.bossBuffs},bossReward:this.bossReward,hpAchievementFactor:this.hpAchievementFactor,coreEvolutionVersion:1,spawnTimer:this.spawnTimer,nextBossTime:this.nextBossTime,manualBossCooldown:this.manualBossCooldown,bossSpawnCount:this.bossSpawnCount,relicReviveUsed:this.relicReviveUsed,relicReviveCount:this.relicReviveCount,relicShield:this.relicShield,relicShieldAt:this.relicShieldAt,unlockShown:this.unlockShown,nextRewardTime:this.nextRewardTime,rewardOptions:this.rewardOptions,damageBonus:this.damageBonus,bossKills:this.bossKills,relicVersion:2,revivePowerVersion:3,recruitQueue:[...this.recruitQueue],trialStatus:{...this.trialStatus},trialEnd:this.trialEnd,autoTrial:this.autoTrial,aimAngle:this.aimAngle,speed:this.speed,lifeSetVersion:LIFE_SET_VERSION,lifeClaims:[...this.lifeClaims],firstBossDefeated:this.firstBossDefeated,recruitUnlockedAt:this.recruitUnlockedAt,totalGold:this.totalGold,collection:[...this.collection]};
  }
  restore(s){
    if(s?.version!==20||s.state?.gameOver||!Array.isArray(s.enemies)||!Array.isArray(s.units)||s.units.length>6)throw Error('저장 기록을 불러올 수 없습니다.');
    const dx=(this.width-s.width)/2,dy=(this.height-s.height)/2;
    this.campaignStage=stageNumber(s.campaignStage||this.campaignStage);this.campaignTrial=Number(s.campaignTrial)||0;this.moduleSeen=new Set(s.moduleSeen||s.units.map(u=>u.colorId));this.comboSeen=new Set(s.comboSeen||[]);this.runId=s.runId||('legacy-'+String(s.savedAt));this.dungeon=dungeonInfo(this.campaignTrial);this.dungeonMission=combatDungeonMission(this.dungeon);this.growthRun=s.growthVersion===31&&s.growthRun?{...s.growthRun,id:this.runId}:{id:this.runId,shards:{},xp:{}};Object.assign(this.state,s.state,{duration:Infinity,remainingTime:Infinity,paused:false,status:'PLAYING',gameOver:false});
    Object.assign(this.player,s.player,{x:this.width/2,y:this.height/2});this.player.maxHp*=this.hpAchievementFactor/(s.hpAchievementFactor||1);this.player.hp*=this.hpAchievementFactor/(s.hpAchievementFactor||1);
    const researchRatio=this.combatBoosts.maxHp/(s.researchHpMultiplierV170||1);this.player.maxHp*=researchRatio;this.player.hp*=researchRatio;
    this.openingEnemyIntroSpawned=true;this.openingEnemyNotice=null;
    this.enemies=s.enemies.map(o=>{const e=Object.assign(new Enemy(o.x,o.y,o.type),o);e.x+=dx;e.y+=dy;if(e.isComet)e.arenaWidth=this.width;if(e.isBoss){keepEnteredBossVisible(e,this.view);fitBossOrbit(e,this.player,this.width,this.height);if(!this.campaignTrial&&!e.trialId)e.damage=campaignBossContactDamage(this.campaignStage,e.colorId);}return e;});
    this.visualPackSequence=this.enemies.reduce((max,e)=>Math.max(max,Number(e.visualPack)||0),0);
    this.skillLoadout=getBattleSkillLoadout(Array.isArray(s.battleSkillLoadout)?{...this.campaign,battleSkillLoadout:s.battleSkillLoadout}:this.campaign);
    if(!this.skillLoadout.includes('gravity'))for(const e of this.enemies)e.statusEffects=e.statusEffects.filter(x=>x.id!=='gravityField');
    this.skills=restoreBattleSkills(s.battleSkills,this.enemies,this.state.elapsedTime,this.skillEffects,this.skillLoadout);
    this.firstShotAt=s.combatModelV77?(s.firstShotAt===null?null:Math.max(0,Number(s.firstShotAt)||0)):0;
    this.campaignNormalGoldPoints=s.combatModelV77
      ? Math.max(0,Math.min(stageGoldProfile(this.campaignStage).normalPoints,Math.floor(Number(s.campaignNormalGoldPoints)||0)))
      : Math.min(stageGoldProfile(this.campaignStage).normalPoints,Math.max(0,(this.state.kills||0)-(Number(s.bossKills)||0)));
    this.weaponManager.weapons=s.weapons;this.weaponManager.weapons.laser.range=battleShotReach(this.view);
    this.weaponManager.projectiles=s.projectiles.filter(o=>!o.orbitalShot||this.skillLoadout.includes('orbital')).map(o=>{const p=Object.assign(new Projectile({...o,target:{x:o.x+o.dx,y:o.y+o.dy}}),o);p.x+=dx;p.y+=dy;p.homingTarget=this.enemies[o.homingIndex]??null;delete p.homingIndex;p.hitTargets=new Set(o.hitIndices.map(i=>this.enemies[i]).filter(Boolean));while(p.hitTargets.size<o.hitCount)p.hitTargets.add({});return p;});
    restoreParallelFamilies(this);
    this.lifeClaims=new Set((s.lifeClaims||[]).filter(id=>s.v46||!id.startsWith('shape:')));this.trialStatus={...(s.trialStatus||{})};this.trialEnd=Number(s.trialEnd)||0;this.autoTrial=!!s.autoTrial;this.aimAngle=Number.isFinite(s.aimAngle)?s.aimAngle:-Math.PI/2;
    this.gold=(s.gold||0)/(s.economyVersion===2?1:10);this.damageStats=s.damageStats||{};this.bestHitDamage=Number.isFinite(s.bestHitDamage)?Math.max(0,Math.floor(s.bestHitDamage)):0;this.statsPartial=!s.v52||!!s.statsPartial;this.bonusGold=s.bonusGold||0;const savedLevels={damage:0,attackSpeed:0,maxHp:0,regen:s.shopLevels?.fleetDamage||0,goldRate:0,crit:0,critDamage:0,...s.shopLevels};
    const hasResearchSplit=Boolean(s.shopResearchLevels&&typeof s.shopResearchLevels==='object');
    if(hasResearchSplit)this.shopResearchLevels=Object.fromEntries(Object.keys(UPGRADE_MAX).map(id=>[id,Math.max(0,Math.min(50,Math.floor(Number(s.shopResearchLevels[id])||0),Math.floor(Number(savedLevels[id])||0)))]));
    this.shopLevels=Object.fromEntries(Object.keys(UPGRADE_MAX).map(id=>[id,Math.max(0,Math.floor(Number(savedLevels[id])||0))+(hasResearchSplit?0:this.shopResearchLevels[id])]));delete this.shopLevels.fleetDamage;this.bossBuffs=normalizeBossBuffs(s.bossBuffs);this.bossReward=s.bossReward?rollBossReward(s.bossReward.color,Math.random,this.bossBuffs,s.bossReward.options):null;this.betaUsed=this.betaMode||!!s.betaUsed;this.betaDisabled=new Set(s.betaDisabled||[]);this.shieldHintSeen=!!s.shieldHintSeen;this.fleet.rainbow=0;this.fleet.units=[...s.units,...(s.storage||[]).filter(Boolean)].filter(u=>COLORS[u.colorId]&&SHAPES[u.shape]).map(u=>({...u,level:Math.min(10,Math.max(1,u.level||1)),xp:Math.max(0,Number(u.xp)||0)}));this.fleet.storage=[];this.fleet.storageSelected=-1;this.fleet.captureCount=s.captureCount;this.fleet.autoMergeEnabled=false;this.fleet.autoFillEnabled=false;this.autoAttackEnabled=true;this.bossPriority=!!s.bossPriority;this.autoBossSummon=!!s.autoBossSummon;const excess=Math.max(0,(this.shopLevels.piercing||0)-5);this.shopLevels.piercing=Math.min(5,this.shopLevels.piercing||0);this.weaponManager.weapons.laser.piercing=0;for(const p of this.weaponManager.projectiles)p.piercing=p.researchCoreShot===true&&p.researchPierce===true?1:0;this.weaponManager.weapons.laser.cooldown=upgradeCooldown(this.shopLevels.attackSpeed);this.spawnTimer=s.spawnTimer;this.nextBossTime=Number.isFinite(s.nextBossTime)?s.nextBossTime:FIRST_BOSS_TIME;this.manualBossCooldown=!!s.manualBossCooldown;this.bossSpawnCount=s.bossSpawnCount;this.finalThreatWarned=s.finalThreatWarned===true;this.relicReviveCount=Number.isInteger(s.relicReviveCount)?Math.max(0,Math.min(3,s.relicReviveCount)):Number(Boolean(s.relicReviveUsed));this.relicShield=Math.max(0,Number(s.relicShield)||0);this.relicShieldAt=Number(s.relicShieldAt)||this.state.elapsedTime+30;this.firstBossDefeated=s.firstBossDefeated??((s.bossKills||0)>0);this.legacySlots=s.v44?Math.min(6,Math.max(0,s.legacySlots||0)):Math.min(6,Math.max(s.units.length,...s.units.map(u=>(u.slot??-1)+1)));if(!s.v50&&s.recruitUnlockedAt!=null)this.legacySlots=Math.max(this.legacySlots,[4,6,8,10,12,14].filter(n=>(s.bossKills||0)>=n).length);this.recruitUnlockedAt=this.betaMode?0:(this.totalUpgradeLevel>=RECRUIT_UPGRADE_LEVEL||s.recruitUnlockedAt!=null||this.legacySlots>0?(s.recruitUnlockedAt??this.state.elapsedTime):null);this.unlockShown=Boolean(this.recruitmentUnlocked);this.unlockNotice=false;this.nextRewardTime=s.nextRewardTime;this.rewardOptions=this.bossReward?.options?.length?this.bossReward.options:null;if(!this.rewardOptions)this.bossReward=null;this.damageBonus=s.damageBonus;this.bossKills=Math.max(0,Number(s.bossKills)||0);this.legacySlots=Math.max(this.legacySlots,new Set(this.fleet.units.filter(u=>SLOT_COLORS.includes(u.colorId)).map(u=>u.colorId)).size);if(this.legacySlots)this.recruitUnlockedAt??=this.state.elapsedTime;this.fleet.ensureSlots();this.fleet.units=this.fleet.units.filter(u=>u.slot<this.slotCapacity);this.totalGold=(s.totalGold||0)/(s.economyVersion===2?1:10);this.collection=new Set(s.collection||[]);for(const u of this.fleet.units)this.collection.add(u.colorId+':'+u.shape);awardRelics(this);
    if(!hasResearchSplit){
      // Preserve bought levels and the current HP fraction while migrating from the old percentage-based stats.
      const ratio=Math.max(0,Math.min(1,this.player.hp/Math.max(1,this.player.maxHp)));
      this.player.maxHp=(100*(1+growthRelics(this.campaign.growth).hp)+20*this.shopLevels.maxHp+coreEvolutionHp(this.coreTier))*this.hpAchievementFactor*this.hpBuffFactor*this.combatBoosts.maxHp;
      this.player.hp=this.player.maxHp*ratio;
      this.relicShield=Math.min(this.relicShield,this.player.maxHp*growthRelics(this.campaign.growth).shield);
    }
    this.fleet.units=battleUnits(this.campaign.growth);this.fleet.positionUnits();this.rewardOptions=null;this.bossReward=null;this.bossBuffs=emptyBossBuffs();this.recruitUnlockedAt=0;delete this.shopLevels.piercing;this.lifeClaims=new Set();awardRelics(this);if(s.growthVersion!==31){this.weaponManager.projectiles=[];this.enemies=this.enemies.filter(v=>!v.capturable&&!v.isComet);}for(const enemy of this.enemies)if(enemy.capturable){enemy.capturable=false;enemy.recruitShield=0;enemy.reservedRecruit=false;enemy.recruitTutorial=false;}this.setRecruitQueue([]);
    this.setSpeed(s.speed||1);
    // Discard only transient shots with obsolete damage scaling; retain saved progression.
    if((s.revivePowerVersion!==2&&s.revivePowerVersion!==3)||s.livesUsed>0||!s.dualLayerV41)this.weaponManager.projectiles=[];
    if(s.livesUsed>0&&!this.relicReviveUsed)this.player.invulnerableTime=0;
    // Migrate old combat values without deleting saved fleets, gold, score or progression.
    if(s.combatScaleVersion!==COMBAT_SCALE_VERSION){
      const oldBase=Math.max(1,Number(this.weaponManager.weapons.laser.damage)||20);
      const newBase=coreBaseDamage(this.shopLevels.damage);
      for(const enemy of this.enemies){
        if(enemy.isComet)continue;
        const ratio=Math.max(0,Math.min(1,enemy.hp/Math.max(1,enemy.maxHp)));
        const max=enemy.isBoss||enemy.type==='boss'?Math.round(bossHealth(enemy.stage||Math.max(1,this.bossSpawnCount))*(enemy.colorId==='yellow'?1.5:1)):this.campaignTrial?enemyHealth(enemy.type,this.state.elapsedTime,this.recruitUnlockedAt):Math.max(1,Math.round((ENEMY_BASE_HP[enemy.type]??1)*campaignEnemyTier(this.bossKills).scales.hp*stageScale(this.campaignStage).hp*campaignPressure(this.campaignStage).enemyHp));
        enemy.maxHp=max;enemy.hp=Math.max(1,Math.min(max,Math.ceil(max*ratio)));
        delete enemy.lastDamage;delete enemy.hitAt;
      }
      for(const p of this.weaponManager.projectiles)p.damage=p.fleetHit?p.damage/12:Math.max(1,p.damage*newBase/oldBase);
      this.weaponManager.weapons.laser.damage=newBase;
    }
    if(!hasResearchSplit)this.weaponManager.weapons.laser.damage=coreBaseDamage(this.shopLevels.damage);
  }
  chooseReward(id){if(!this.bossReward||!this.rewardOptions?.includes(id))return false;const before=this.hpBuffFactor,oldDamage=1+this.bossBuffs.damage;this.bossBuffs=applyBossBuff(this.bossBuffs,id,this.bossReward.multiplier);if(id==='damage'){const ratio=(1+this.bossBuffs.damage)/oldDamage;for(const p of this.weaponManager.getProjectiles())p.damage*=ratio;this.damageEffects=[];for(const v of this.enemies){delete v.lastDamage;delete v.hitAt;}}if(id==='hp'){const ratio=this.hpBuffFactor/before;this.player.maxHp*=ratio;this.player.hp=Math.min(this.player.maxHp,this.player.hp*ratio);}this.bossReward=null;this.rewardOptions=null;return true;}
  resize(width,height) {
    if(width===this.width&&height===this.height)return;
    const dx=(width-this.width)/2,dy=(height-this.height)/2;
    const move=o=>{if(Number.isFinite(o.x))o.x+=dx;if(Number.isFinite(o.y))o.y+=dy;if(Number.isFinite(o.tx))o.tx+=dx;if(Number.isFinite(o.ty))o.ty+=dy;};
    for(const list of [this.enemies,this.fleet.units,this.fleet.effects,this.fleet.healEffects,this.fleet.recruitEffects,this.goldEffects,this.damageEffects,this.weaponManager.getProjectiles()])for(const o of list)move(o);
    for(const enemy of this.enemies)if(enemy.isComet)enemy.arenaWidth=width;
    this.width=width;this.height=height;this.canvas.width=width;this.canvas.height=height;this.camera=battleCamera(width,height);this.view=battleView(width,height,this.camera);
    this.player.x=width/2;this.player.y=height/2;
    for(const enemy of this.enemies)if(enemy.isBoss){keepEnteredBossVisible(enemy,this.view);fitBossOrbit(enemy,this.player,width,height);}
    this.weaponManager.weapons.laser.range=battleShotReach(this.view);
  }

  initAudio(warmContext=null) {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!warmContext&&!AudioContextClass) return;
      if (!this.audioContext) {
        this.audioContext = warmContext??new AudioContextClass();
        this.audioOutput = this.audioContext.createGain();
        this.audioOutput.gain.value = 1;
        this.audioOutput.connect(this.audioContext.destination);
      }
      this.syncAudioTransport();
      this.audioEnabled = true;
      this.prepareProjectileSfx();
    } catch { this.audioEnabled = false; }
  }

  playTone(frequency, duration = 0.07, type = "sine", volume = 0.025, endFrequency = null) {
    if (!this.audioEnabled || this.audioContext?.state !== "running" || this.musicInBackground || this.effectVolume<=0) return;
    volume=Math.max(.0001,volume*this.effectVolume);
    try {
      const now = this.audioContext.currentTime;
      const oscillator = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(this.audioOutput);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.01);
    } catch { /* Audio is optional; never interrupt gameplay. */ }
  }

  setProjectileSfx(value){
    const id=normalizeProjectileSfx(value);
    if((this.projectileSfx??0)===id)return;
    this.projectileSfx=id;this.projectileSfxBuffer=null;
    this.prepareProjectileSfx();
  }

  prepareProjectileSfx(){
    const context=this.audioContext,id=this.projectileSfx;
    if(!id||!context||this.projectileSfxBuffer)return;
    void loadProjectileSfx(context,id).then(buffer=>{
      if(this.audioContext===context&&this.projectileSfx===id)this.projectileSfxBuffer=buffer;
    });
  }

  playProjectileLaunchSound(mode = 'core') {
    const context = this.audioContext;
    if (!this.audioEnabled || context?.state !== 'running' || this.musicInBackground || this.effectVolume <= 0) return;
    const now = context.currentTime;
    // Use wall-clock audio time, not accelerated game time. One compact pulse per
    // volley/window keeps fast-fire and orbital barrages from stacking.
    if (now < (this.nextProjectileSoundAt ?? 0)) return;
    this.nextProjectileSoundAt = now + .09;
    if(mode==='core'&&playProjectileSample(context,this.audioOutput,this.projectileSfxBuffer,this.effectVolume))return;
    // A low body carries the impact; a quiet, quicker edge gives it a short
    // energy-release signature without a bright arcade chirp.
    if (mode === 'orbital') {
      this.playTone(320, .068, 'sine', .050, 112);
      this.playTone(480, .040, 'triangle', .023, 190);
    } else {
      this.playTone(253, .075, 'sine', .064, 88);
      this.playTone(420, .040, 'triangle', .026, 150);
    }
  }

  playLightningSound() {
    this.playTone(900, 0.09, "sawtooth", 0.035, 180);
    this.playTone(1450, 0.055, "square", 0.018, 420);
  }

  startBackgroundMusic() {
    if(!this.audioEnabled||!this.audioContext||this.spaceMusic||this.musicMuted||this.musicInBackground)return;
    try{
      const defaultScore=()=>new BattleVoyageMusic(this.audioContext,()=>({boss:this.enemies.some(v=>v.alive&&v.isBoss)}),this.battleMusicPreviewing?0:this.musicVolume,this.audioOutput);
      const volume=this.battleMusicPreviewing?0:this.musicVolume;
      if(this.battleMusicId){
       const track=new LoopedBattleTrack(this.audioContext,this.battleMusicId,volume,this.audioOutput,()=>{
        if(this.spaceMusic===track){this.spaceMusic=defaultScore();this.spaceMusic.start();}
       });
       this.spaceMusic=track;
      }else this.spaceMusic=defaultScore();
      this.spaceMusic.start();
    }catch{this.spaceMusic?.stop();this.spaceMusic=null;}
  }
  setBattleMusicTrack(value){
    const id=normalizeBattleMusic(value);
    if(id===this.battleMusicId)return;
    this.battleMusicId=id;
    this.stopBackgroundMusic();
    if(this.running&&!this.state.gameOver)this.startBackgroundMusic();
  }
  setBattleMusicPreviewing(value){
    this.battleMusicPreviewing=Boolean(value);
    this.spaceMusic?.setVolume(this.battleMusicPreviewing?0:this.musicVolume);
  }
  stopBackgroundMusic(){this.spaceMusic?.stop();this.spaceMusic=null;}

  syncAudioTransport() {
    const context=this.audioContext;
    if(!context||context.state==='closed')return;
    this.battleAudioTransport??=createBattleAudioTransport(context,this.audioOutput?.gain);
    this.battleAudioTransport.setPaused(this.musicInBackground);
  }

  setMusicInBackground(background) {
    if (this.musicInBackground === background) return;
    this.musicInBackground = background;
    if (background) {
      // Procedural score pauses only its scheduler; buffered audio already
      // has a loop source, which must stay connected through suspend.
      if(!(this.spaceMusic instanceof LoopedBattleTrack))this.spaceMusic?.pause();
      this.syncAudioTransport();
    } else if (this.running && !this.state.gameOver) {
      this.syncAudioTransport();
      if (!this.musicMuted) {
        if (this.spaceMusic) this.spaceMusic.start();
        else this.startBackgroundMusic();
      }
    }
  }
  setAudioVolume(kind,value){const v=Math.max(0,Math.min(1,Number(value)||0));if(kind==='music'){this.musicVolume=v;this.spaceMusic?.setVolume(this.battleMusicPreviewing?0:v);}else if(kind==='effects')this.effectVolume=v;}

  start(warmContext=null) {
    if (this.running) return;

    this.initAudio(warmContext);
    this.startBackgroundMusic();
    this.running = true;
    this.state.start();
    if(this.campaignTrial)this.startTrial(this.campaignTrial);

    this.lastTime = performance.now();
    this.render();
    this.animationId = requestAnimationFrame(this.loop);
  }

  setMusicMuted(muted) {
    this.musicMuted = muted;
    if (muted) this.stopBackgroundMusic();
    else if (this.running) {
      this.initAudio();
      this.startBackgroundMusic();
    }
  }

  handleKeyDown(event) {
    const key = event.key.toLowerCase();
    this.keys[key] = true;

    if (
      ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
      event.preventDefault();
    }
  }

  handleKeyUp(event) {
    this.keys[event.key.toLowerCase()] = false;
  }

  setMobileInput(x, y) {
    this.mobileInput = { x, y };
  }

  update(deltaTime) {
    if(this.campaignTrial)this.updateTrials();
    if (this.state.gameOver || this.state.paused) return;

    this.state.update(deltaTime);
    tickBattleSkills(this,deltaTime);
    if(this.autoSkills&&!this.skillPracticeBlocksAuto&&globalThis.document?.visibilityState!=='hidden')this.useReadySkills();
    if(this.state.gameOver)return;
    if(this.manualBossCooldown&&!this.campaignTrial&&this.bossSpawnCount<7){
      this.nextBossTime+=deltaTime*(1-1/Math.max(.5,Number(this.speed)||1));
    }
    const passive=this.passiveGoldBaseRate()*deltaTime;
    const income=passive*(1+this.permanent.goldRate)*this.combatBoosts.goldRate;this.gold+=income;this.totalGold+=income;this.bonusGold+=income-passive;

    if (this.state.gameOver) return;

    if(!this.recruitmentUnlocked&&(this.betaMode||this.totalUpgradeLevel>=RECRUIT_UPGRADE_LEVEL)){this.recruitUnlockedAt=this.state.elapsedTime;this.unlockShown=true;}
    if(this.campaignTrial&&!this.trialStatus[this.campaignTrial])this.startTrial(this.campaignTrial);
    // Trial bosses are exclusive to the trial dungeon.
    this.player.updateStatusEffects(deltaTime);if(this.state.elapsedTime>=this.relicShieldAt){this.relicShield=this.player.maxHp*this.relicEffects.shield;this.relicShieldAt=this.state.elapsedTime+30;}
    if(this.passiveHealRate>0)this.player.heal(this.passiveHealRate*deltaTime);
    this.ensureFirstRecruit();awardRelics(this);

    // Hard-lock the turret to the exact arena center every frame.
    this.player.x = this.width / 2;
    this.player.y = this.height / 2;

    if (!this.campaignTrial&&this.bossSpawnCount<7&&(this.state.elapsedTime>=this.nextBossTime||this.autoBossSummon)&&this.canQuickBoss) {
      this.spawnBoss();
      
    }

    if(this.campaignTrial)this.spawnTrialCombat(deltaTime);
    else{
      const opened=this.spawnOpeningEnemyIntroduction();
      if(!opened)this.spawnTimer += deltaTime;
      const wave=milestoneWave(this.campaignStage,this.state.elapsedTime);
      const bossAlive=this.enemies.some(v=>v.alive&&v.isBoss);
      const interval=tunedEnemyInterval(this.state.elapsedTime,this.recruitUnlockedAt,this.config.enemySpawnInterval,bossAlive);
      // Stage 1 teaches upgrades on a 22-gold budget. Leave a clear shot at the
      // first boss rather than letting a dense tutorial wave consume the budget.
      const spawnInterval=campaignRegularSpawnInterval(this.campaignStage,interval,bossAlive,wave?.batch||1,this.bossKills);
      if(!opened&&this.spawnTimer>=spawnInterval){
        this.spawnTimer-=spawnInterval;
        if(this.campaignStage!==1||this.enemies.filter(v=>v.alive&&!v.isBoss).length<stageOneRegularEnemyCap(bossAlive))this.spawnCampaignWave(wave);
      }
    }

    this.enemies.forEach((enemy) => {
      if(enemy.isBoss&&!enemy.enteringView){
        if(enemy.colorId==='green')enemy.hp=Math.min(enemy.maxHp,enemy.hp+enemy.maxHp*(enemy.trialId ? .012 : .003)*deltaTime);
        if(enemy.colorId==='purple'){
          const starter=!this.campaignTrial&&this.campaignStage===1;
          enemy.summonTimer=(enemy.summonTimer||0)+deltaTime;
          if(enemy.summonTimer>=(enemy.trialId?4:starter?16:8)){
            enemy.summonTimer=0;
            if(Math.random()<.5&&(!starter||this.enemies.filter(e=>e.alive&&!e.isBoss).length<3))this.spawnEnemy();
          }
        }
      }
      const oldX=enemy.x,oldY=enemy.y;enemy.update(deltaTime, this.player,this.speed,this.relicEffects.slow,this.view);if(deltaTime>0){enemy.motionX=(enemy.x-oldX)/deltaTime;enemy.motionY=(enemy.y-oldY)/deltaTime;}
    });

    // Prevent any gameplay effect from displacing the stationary player.
    this.player.x = this.width / 2;
    this.player.y = this.height / 2;

    this.enemies = this.enemies.filter(
      (enemy) => enemy.alive
    );

    this.goldEffects = this.goldEffects.filter(e => this.state.elapsedTime - e.time < 1.0);
    this.damageEffects=this.damageEffects.filter(e=>this.state.elapsedTime-e.time<.65);

    this.advanceBattleProjectiles(deltaTime);
    if(this.recruitmentUnlocked){const signature=this.fleet.units.map(u=>u.colorId+':'+u.shape+':'+u.stars).join('|')+'#'+this.collection.size;if(signature!==this.lifeSetSignature){this.lifeSetSignature=signature;awardRelics(this);}}
    if(!this.state.paused&&!this.state.gameOver)this.checkPlayerCollisions();

  }

  // Shared shooting, follower/slot reactions, and damage for regularly
  // spawned enemies and the arena-specific ring.
  advanceBattleProjectiles(deltaTime) {
    this.autoAttack(deltaTime);

    if(this.customProjectileBodies) {
      for(const projectile of this.weaponManager.projectiles)projectile.customBodySweep=true;
    }
    this.weaponManager.update(deltaTime, {
      player: this.player,
      enemies: this.enemies.filter(enemy=>!enemy.isComet&&this.canTargetEnemy(enemy)),
      canAcquireTarget: enemy=>this.canTargetEnemy(enemy),
      view: this.projectileBattleView(),
      width: this.width,
      height: this.height,
    });
    this.fleet.update(deltaTime);

    tickModules(this,deltaTime);
    this.checkProjectileCollisions();
  }

  spawnBoss() {
    if(this.campaignTrial||this.bossSpawnCount>=7)return;
    const start=bossEntrySpawn(this.view,52),boss=Object.assign(new Enemy(start.x,start.y,'boss'),start);
    const stage = Math.max(1,this.bossSpawnCount+1);
        boss.stage=stage;
    boss.maxHp=campaignBossHealth(this.campaignStage,stage);
    boss.hp=boss.maxHp;
    boss.speed = Math.min(95,(38 + stage * 4) * .8)*(.60+.40*openingProgress(this.state.elapsedTime,this.recruitUnlockedAt));
    boss.radius = 52;fitBossOrbit(boss,this.player,this.width,this.height);
    boss.score = 2500;
    boss.xp = 60;
    boss.colorId = BOSS_COLOR_ORDER[this.bossSpawnCount % BOSS_COLOR_ORDER.length];
    boss.color = BOSS_COLORS[boss.colorId].hex;
    boss.damage=campaignBossContactDamage(this.campaignStage,boss.colorId);
    this.bossSpawnCount += 1;this.nextBossTime=this.state.elapsedTime+BOSS_INTERVAL;this.manualBossCooldown=false;
    boss.isBoss = true;
    if(boss.colorId==='orange')boss.speed=Math.min(120,boss.speed*1.45);
    this.enemies.push(boss);
  }

  ensureFirstRecruit(){}

  spawnOpeningEnemyIntroduction(){
    if(this.campaignTrial||this.openingEnemyIntroSpawned)return;
    this.openingEnemyIntroSpawned=true;
    const kinds=campaignEnemyIntroductions(this.campaignStage);
    if(!kinds.length)return;
    const side=Math.random()<.5?1:3;
    const offset=this.height*(.34+.22*Math.random());
    const formation=milestoneWave(this.campaignStage,0);
    if(formation&&kinds.includes(formation.id)){
      if(formation.id==='cluster')this.spawnCampaignWave(formation,{side,position:offset,tankWing:kinds.includes('tank')});
      else this.spawnEnemy({side,offset,depth:24,variant:formation.id,type:formation.primary});
    }else this.spawnEnemy({side,offset,depth:24,type:kinds[0]});
    // The original campaign shield tip is replaced by the fixed introduction.
    this.openingEnemyNotice=kinds;
    return true;
  }

  takeOpeningEnemyNotice(){
    const notice=this.openingEnemyNotice;
    this.openingEnemyNotice=null;
    return notice;
  }

  spawnCampaignWave(wave,opening) {
    if(!wave){this.spawnEnemy();return;}
    if(wave.id!=='cluster'){this.spawnEnemy(Math.random()<wave.frequency?{variant:wave.id,type:wave.primary}:undefined);return;}
    const side=opening?.side??Math.floor(Math.random()*4),extent=side%2===0?this.width:this.height,position=opening?.position??Math.random()*extent;
    const visualPack=(this.visualPackSequence??=0)+1;this.visualPackSequence=visualPack;
    for(let index=0;index<wave.batch;index++){
      const [offset,depth]=clusterEntry(position,index,0,extent);
      // Keep the center ship basic; wing ships can be from the stage's
      // unlocked enemy pool without changing the size or spacing of the pack.
      this.spawnEnemy({side,offset,depth,variant:wave.id,type:index===1?wave.primary:index===0&&opening?.tankWing?'tank':undefined,visualPack});
    }
  }

  spawnEnemy(entry) {
    const side=entry?.side??Math.floor(Math.random()*4);
    const span=side%2===0?this.width:this.height;
    const viewSpan=side%2===0?this.view.right-this.view.left:this.view.bottom-this.view.top;
    const offset=entry?.offset??span*(.08+.84*Math.random());
    const along=.5+(offset-span/2)/viewSpan;
    const depth=entry?.depth??30;
    const {x,y}=spawnBeyondBattleView(this.view,side,along,26,Math.max(24,depth));

    const tier=this.campaignTrial?null:campaignEnemyTier(this.bossKills);
    const type=entry?.type??(this.campaignTrial?'normal':campaignEnemyType(this.campaignStage,Math.random(),tier.typeProgress));
    const enemy=new Enemy(x,y,type,this.state.elapsedTime,false,false,0);Object.assign(enemy,{shape:'circle',colorId:'white',color:COLORS.white?.hex||'#f5f7ff',radius:26,capturable:false});
    if(entry?.variant)enemy.milestoneVariant=entry.variant;
    if(entry?.visualPack)enemy.visualPack=entry.visualPack;
    const scale=stageScale(this.campaignStage),pressure=campaignPressure(this.campaignTrial?1:this.campaignStage);enemy.damage=this.campaignTrial?enemy.damage*scale.damage*pressure.enemyDamage:enemy.damage/8*campaignContactDamage(this.campaignStage).normal;
    if(enemy.colorId==='rainbow'&&!this.hasFeature('evolution')){enemy.colorId='white';enemy.shape='circle';enemy.color='#f5f7ff';enemy.capturable=false;}
    if(enemy.colorId==='rainbow'){
      enemy.isComet=true;enemy.shape='circle';enemy.radius=28;
      const direction=Math.random()<.5?1:-1;
      const span=this.view.bottom-this.view.top,width=this.view.right-this.view.left;
      const startY=this.view.top+span*(.15+Math.random()*.7),endY=this.view.top+span*(.15+Math.random()*.7);
      enemy.x=direction>0?this.view.left-enemy.radius-16:this.view.right+enemy.radius+16;enemy.y=startY;
      enemy.arenaWidth=this.width;enemy.vx=direction*720;enemy.vy=(endY-startY)*720/(width+2*(enemy.radius+16));
      this.enemies.push(enemy);return;
    }
    const {hp:hpMultiplier,speed:speedMultiplier,damage:damageMultiplier}=tier?.scales??enemyScales(this.state.elapsedTime,this.recruitUnlockedAt);
    enemy.maxHp = Math.max(1,Math.round((ENEMY_BASE_HP[type]??1)*hpMultiplier*(enemy.capturable?4:1)*scale.hp*pressure.enemyHp));
    enemy.hp = enemy.maxHp;
    enemy.speed *= speedMultiplier;
    enemy.damage = Math.round(enemy.damage * (this.campaignTrial?damageMultiplier:Math.min(this.campaignStage===1?.125:1,damageMultiplier)));
    if(entry?.trialNormal){const t=entry.trialNormal;Object.assign(enemy,{radius:t.radius,maxHp:t.hp,hp:t.hp,speed:t.speed,damage:t.damage,dungeonNormal:true,xp:2,score:50});this.enemies.push(enemy);return;}
    if(enemy.milestoneVariant==='cluster')enemy.radius=17;
    if(enemy.milestoneVariant==='rush'){
      enemy.radius=17;enemy.speed*=1.12;enemy.weaveAge=0;enemy.weavePhase=(side/4+offset/Math.max(1,this.width+this.height))*Math.PI*2;
    }
    if(enemy.milestoneVariant==='armor'){
      enemy.trialArmor=3+Math.min(3,Math.floor(Math.min(100,this.campaignStage)/90));this.shieldEncountered=true;
    }
    this.enemies.push(enemy);
  }

  autoAttack(deltaTime) {
    const weapon = this.weaponManager.weapons.laser;
    if (!weapon||weapon.cooldownRemaining>0||(!this.autoAim&&!this.manualAim)) return;

    const nearestEnemy = this.autoAim&&!this.manualAim?this.findNearestEnemy():null;
    if(!nearestEnemy&&!this.manualAim)return;
    const laserTarget = nearestEnemy?(nearestEnemy.isBoss?predictBossIntercept(nearestEnemy,this.player,weapon.projectileSpeed,this.relicEffects.slow,this.player,this.view):{x:nearestEnemy.x,y:nearestEnemy.y}):{x:this.player.x+Math.cos(this.aimAngle)*100,y:this.player.y+Math.sin(this.aimAngle)*100};

    if(Math.hypot(laserTarget.x-this.player.x,laserTarget.y-this.player.y)===0)return;
    if(this.firstShotAt===null)this.firstShotAt=this.state.elapsedTime+.2;
    if(this.state.elapsedTime+1e-9<this.firstShotAt)return;
    const stats=this.coreCombatStats,damage=stats.damage*(this.battleRandom()<stats.crit?stats.critDamage:1);
    const start=this.weaponManager.projectiles.length;
    const fired=this.weaponManager.fireWeapon("laser", this.player, laserTarget,damage);
    if(fired){for(const p of this.weaponManager.projectiles.slice(start)){p.piercing=0;p.researchCoreShot=true;p.researchBaseDamage=damage;p.sectorPending=true;p.sectorLayer=0;p.sectorEffects=[];rememberAutoShot(p,nearestEnemy);}}
    if (fired) {
      this.firstShotAt=0;
      weapon.cooldownRemaining=1/stats.attackSpeed;
      this.playProjectileLaunchSound();
    }
  }

  targetVisible(enemy) {return bodyInBattleView(enemy,this.view);}
  canTargetEnemy(enemy) {return enemy.isBoss===true||this.targetVisible(enemy);}
  projectileBattleView(){
    const view=this.view;
    let expanded=view;
    for(const boss of this.enemies){
      if(!boss.alive||!boss.isBoss||this.targetVisible(boss))continue;
      if(expanded===view)expanded={...view};
      const r=boss.radius||0;
      expanded.left=Math.min(expanded.left,boss.x-r);
      expanded.right=Math.max(expanded.right,boss.x+r);
      expanded.top=Math.min(expanded.top,boss.y-r);
      expanded.bottom=Math.max(expanded.bottom,boss.y+r);
    }
    return expanded;
  }

  findNearestEnemy() {
    let nearest = null;
    let nearestDistance = Infinity;

    const targets=this.enemies.filter(enemy=>enemy.alive&&!enemy.isComet&&!(enemy.recruitShield>0)&&this.canTargetEnemy(enemy));
    const covered=autoTargetsCovered(this.weaponManager.projectiles,targets,this.view);
    for (const enemy of targets) {
      if(covered.has(enemy))continue;
      const distance = Math.hypot(
        enemy.x - this.player.x,
        enemy.y - this.player.y
      );

      if (this.bossPriority&&nearest?.isBoss&&!enemy.isBoss)continue;
      if ((this.bossPriority&&enemy.isBoss&&!nearest?.isBoss)||distance < nearestDistance) {
        nearest = enemy;
        nearestDistance = distance;
      }
    }

    return nearest;
  }

  relicChain(target,damage){const ratio=this.relicEffects.chain;if(!ratio)return;const nearby=this.enemies.filter(v=>v!==target&&v.alive&&!v.isComet&&!(v.recruitShield>0)&&this.canTargetEnemy(v)&&Math.hypot(v.x-target.x,v.y-target.y)<=260).sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y)).slice(0,2);for(const v of nearby){const hp=v.hp,armor=v.trialArmor||0;v.takeDamage(damage*ratio);this.recordDamage(v,hp,armor,'보라 유물');this.fleet.pushEffect({kind:'chain',x:target.x,y:target.y,tx:v.x,ty:v.y,color:'#be83ff',duration:.22});if(!v.alive)this.awardEnemy(v);}}
  relicHitDamage(v,damage){const r=this.relicEffects;return damage*(1+(v.isBoss?r.boss:r.slayer))*(v.hp>=v.maxHp?1+r.first:1);}
  applyRelicHit(v,hpBefore){if(!v.alive||v.hp>=hpBefore)return;const r=this.relicEffects;if(!v.isBoss&&!v.capturable&&r.execute>0&&v.hp<=v.maxHp*Math.min(1,r.execute)){v.hp=0;v.alive=false;return;}if(r.freeze>0&&this.battleRandom()<Math.min(1,r.freeze))v.addStatusEffect({id:'root',duration:v.isBoss?.3:1});}
  predictOrbitalBossAim(enemy,origin,speed){return predictBossIntercept(enemy,origin,speed,this.relicEffects?.slow,this.player,this.view);}
  buffDamage(v,damage,key){if(!v.alive||v.isComet||v.recruitShield>0||!this.canTargetEnemy(v))return;const hp=v.hp,armor=v.trialArmor||0;v.takeDamage(this.relicHitDamage(v,damage));this.applyRelicHit(v,hp);this.recordDamage(v,hp,armor,key);if(!v.alive)this.awardEnemy(v);}
  checkProjectileCollisions() {
    const projectiles = this.weaponManager.getProjectiles();

    const {pierceChance,outerIntercept}=this.attackResearch;
    let outerBoundary=null;
    for (const projectile of [...projectiles]) {
      const eligible=projectile.researchCoreShot===true&&!projectile.moduleSecondary;
      // When two bodies overlap in one frame, resolve the first contact in the
      // direction of travel, not in enemy-spawn order.
      const hittable=enemy=>enemy.alive&&!enemy.isComet&&!(enemy.recruitShield>0)&&this.canTargetEnemy(enemy);
      const targets=projectile.hasSweptPath
        ?this.enemies.filter(hittable).map(enemy=>[enemy,projectile.contactTime(enemy)])
          .filter(([,time])=>time!==null).sort((a,b)=>a[1]-b[1]).map(([enemy])=>enemy)
        :eligible&&pierceChance>0?this.enemies.filter(
          enemy=>hittable(enemy)&&projectile.canHit(enemy)
        ).sort((a,b)=>(a.x-b.x)*projectile.dx+(a.y-b.y)*projectile.dy):this.enemies;
      for (const enemy of targets) {
        if(projectile.destroyed)break;
        if(!hittable(enemy)||!projectile.canHit(enemy))continue;
        enemy.placeProjectileImpact?.(projectile);
        if(projectile.fleetHit)this.fleet.applyHitEffect(projectile.fleetHit.colorId,projectile.fleetHit.power,enemy);
        if(eligible&&projectile.hitTargets.size===0&&!enemy.isBoss&&pierceChance>0&&Math.random()<pierceChance){
          projectile.researchPierce=true;
          projectile.piercing=1;
        }
        const hpBefore=enemy.hp,armorBefore=enemy.trialArmor||0,normalDamage=projectile.damage;
        let outerBonus=0;
        if(eligible&&outerIntercept>0){
          outerBoundary??=sectorBands(this)[this.campaign.growth.ringLayouts[1]?1:0].outer;
          if(Math.hypot(enemy.x-this.player.x,enemy.y-this.player.y)>outerBoundary+1e-7){
            // Boost the original shot, not damage extra from slot abilities.
            outerBonus=(Number(projectile.researchBaseDamage)||0)*outerIntercept;
          }
        }
        const orbital=projectile.orbitalShot===true;
        if(!orbital)projectile.damage=this.relicHitDamage(enemy,normalDamage+outerBonus);
        const landed=projectile.hit(enemy,orbital);projectile.damage=normalDamage;
        if(!orbital)this.applyRelicHit(enemy,hpBefore);
        if (landed) {
          if(orbital)recordOrbitalImpact(this,enemy.x,enemy.y);
          this.recordDamage(enemy,hpBefore,armorBefore,orbital?'궤도 지원':projectile.moduleId?COLORS[projectile.moduleId]?.name||'부하':'본체');
          moduleHit(this,enemy,projectile);
          if (!enemy.alive && !enemy.rewardGiven) {
            this.awardEnemy(enemy);
          }
        }
      }
    }

    this.enemies = this.enemies.filter(
      (enemy) => enemy.alive
    );
  }

  defeatEnemy(enemy) {
    if (!enemy.alive || enemy.rewardGiven) return;
    enemy.alive = false;
    this.awardEnemy(enemy);
  }

  awardEnemy(enemy) {
    if(this.campaignTrial)this.updateTrials();
    if (enemy.isComet || enemy.rewardGiven || this.state.gameOver) return;
    enemy.rewardGiven = true;
    const reward = enemy.getReward();

    this.state.addKill(reward.score);
    this.state.addExperience(reward.xp);
    if(this.campaignTrial&&this.trialStatus[this.campaignTrial]==='active'){
      if(enemy.trialId===this.campaignTrial&&enemy.isBoss)this.trialBossKills++;
      if(enemy.dungeonNormal)this.trialKills++;
    }else if(enemy.isBoss&&!enemy.trialId){
      this.bossKills++;
      this.firstBossDefeated=true;
      if(this.bossKills>=7&&this.bossSpawnCount>=7)this.campaignWon=true;
      // The next color is visible during this fight, but its progress starts
      // at zero on defeat. Manual summon becomes available independently.
      if(this.bossSpawnCount<7){this.nextBossTime=this.state.elapsedTime+BOSS_INTERVAL;this.manualBossCooldown=false;}
    }
    this.rewardOptions=null;this.bossReward=null;awardRelics(this);
    const profile=stageGoldProfile(this.campaignStage);
    const baseGold=this.campaignTrial
      ? dungeonKillGold(this.dungeon,enemy)
      : stageKillGold(profile,this.campaignNormalGoldPoints,enemy,this.bossKills);
    if(!this.campaignTrial&&!enemy.isBoss)this.campaignNormalGoldPoints=Math.min(profile.normalPoints,this.campaignNormalGoldPoints+(enemy.type==='tank'?3:1));
    this.creditBattleGold(baseGold,enemy);
    if(this.campaignTrial)this.updateTrials();
    else if(this.campaignWon){this.rewardOptions=null;this.bossReward=null;this.state.end();}
  }

  creditBattleGold(baseGold,enemy,random=Math.random){
    const amount=baseGold*(1+(this.permanent.goldGain||0))*(1+this.fleet.bonuses.gold)*this.relicEffects.gold*(random()<Math.min(1,this.relicEffects.luck)?3:1);
    this.bonusGold+=amount-baseGold;this.gold+=amount;this.totalGold+=amount;
    if(amount>0&&this.battleNumberDisplay.gold!==false)this.goldEffects.push({x:enemy.x,y:enemy.y,amount,time:this.state.elapsedTime});
    return amount;
  }

  getShop() {
    const w = this.weaponManager.weapons.laser;
    const attack=this.coreCombatStats.damage, nextAttack=this.coreDamageFor(coreBaseDamage(this.shopLevels.damage+1));
    const definitions = [
      { id: "damage", name: "기본공격력", icon: "⚔", base: 2, max: 25, value: damageLabel(attack,this.locale), next: damageLabel(nextAttack,this.locale), exactValue:attack, exactNext:nextAttack },
      { id: "attackSpeed", name: "공격속도", icon: "⚡", base: 3, max: 12, value: Number(this.coreCombatStats.attackSpeed.toFixed(1)), next: Number((this.coreCombatStats.attackSpeed*w.cooldown/upgradeCooldown(this.shopLevels.attackSpeed+1)).toFixed(1)) },
      {id:"critDamage",name:"치명타 피해",icon:"✦",base:5,max:20,value:`+${Math.round((this.shopLevels.critDamage*BATTLE_CRIT_DAMAGE_STEP+this.combatBoosts.critDamage)*100)}%`,next:`+${Math.round(((this.shopLevels.critDamage+1)*BATTLE_CRIT_DAMAGE_STEP+this.combatBoosts.critDamage)*100)}%`},
      {id:"crit",name:"치명타 확률",icon:"◎",base:5,max:10,value:`+${Number((Math.min(1,battleCritChanceFromLevels(this.shopLevels.crit,this.shopResearchLevels.crit)+this.combatBoosts.crit)*100).toFixed(1))}%`,next:`+${Number((Math.min(1,battleCritChanceFromLevels(this.shopLevels.crit+1,this.shopResearchLevels.crit)+this.combatBoosts.crit)*100).toFixed(1))}%`},
      { id: "maxHp", name: "최대 체력", icon: "♥", base: 2, max: 20, value: hpLabel(this.player.maxHp,this.locale), next: hpLabel(this.player.maxHp+this.hpUpgradeGain+(this.totalUpgradeLevel%100===99?100*this.hpAchievementFactor*this.hpBuffFactor*this.combatBoosts.maxHp:0),this.locale) },
      { id: "regen", name: "체력회복", icon: "✚", base: 5, max: Infinity, value: `${displayAmount(this.healRate,this.locale)} HP/s`, next: `${displayAmount(((this.shopLevels.regen||0)+1)*this.healPerRegenLevel,this.locale)} HP/s` },
      {id:'goldRate',name:'골드 생산',icon:'◆',base:5,max:25,value:`${battleGoldAmount(this.goldRate,this.locale).shown}/s`,next:`${battleGoldAmount(this.passiveGoldBaseRate((this.shopLevels.goldRate||0)+1)*(1+this.permanent.goldRate)*this.combatBoosts.goldRate,this.locale).shown}/s`},
    ];
    const researchedCap = labBattleUpgradeCap(this.campaign);
    return definitions.map(item => {
      const researchLevel=this.shopResearchLevels[item.id]||0;
      const max=researchedCap+researchLevel;
      const level=this.shopLevels[item.id];
      // Permanent research affects stats, not the price curve for levels bought this run.
      const battleLevel=Math.max(0,level-researchLevel);
      return {...item,max,level,researchLevel,battleLevel,battleMax:researchedCap,cost:Math.max(1,Math.ceil(upgradeCost(item.id,BATTLE_UPGRADE_BASES[item.id],battleLevel)*(1-(this.relicEffects.discount||0)))),capped:battleLevel>=researchedCap,pulse:this.upgradeTimes[item.id]||0};
    });
  }

  buyUpgrade(id) {
    if (!this.running || this.state.gameOver || (this.state.paused&&!this.planning)) return false;
    const item = this.getShop().find(i => i.id === id);
    if (!item || item.locked || item.capped || this.gold < item.cost) return false;
    const w = this.weaponManager.weapons.laser;
    this.gold -= item.cost;
    const oldTier=this.coreTier;
    this.shopLevels[id] += 1;
    if(this.coreTier>oldTier){const extra=(coreEvolutionHp(this.coreTier)-coreEvolutionHp(oldTier))*this.hpAchievementFactor*this.hpBuffFactor*this.combatBoosts.maxHp;this.player.maxHp+=extra;this.player.heal(extra);this.evolutionAt=performance.now();this.playTone(110,.35,'triangle',.15,45);this.playTone(440,.45,'sine',.08,1320);}
    if(!this.recruitmentUnlocked&&this.totalUpgradeLevel>=RECRUIT_UPGRADE_LEVEL){this.recruitUnlockedAt=this.state.elapsedTime;this.unlockShown=true;this.ensureFirstRecruit();}
    switch (id) {
      case "damage": w.damage = coreBaseDamage(this.shopLevels.damage); break;
      case "attackSpeed": w.cooldown = upgradeCooldown(this.shopLevels[id]); break;
      case "maxHp": this.player.maxHp += this.hpUpgradeGain; this.player.heal(this.hpUpgradeGain); break;
    }
    this.upgradeTimes[id]=(this.upgradeTimes[id]||0)+1;
    const max=this.shopLevels[id]>=item.max;
    if(!this.lastUpgradeTone||this.state.elapsedTime-this.lastUpgradeTone>=.12||max){this.playTone(max?1047:740,max?.16:.07,'sine',.028,max?1568:980);this.lastUpgradeTone=this.state.elapsedTime;}
    return true;
  }

  get contactRecovery() { return campaignContactRecovery(this.campaignStage,this.campaignTrial); }

  checkPlayerCollisions() {
    const recovery=this.contactRecovery;
    for (const enemy of this.enemies) {
      if(enemy.isComet||enemy.recruitShield>0)continue;
      const distance = Math.hypot(
        enemy.x - this.player.x,
        enemy.y - this.player.y
      );

      if (
        distance <
        enemy.radius + this.player.radius
      ) {
        if (enemy.alive) {const before=this.player.hp;if(this.player.alive&&!activeBattleSkill(this,'barrier')&&this.player.invulnerableTime<=0&&(this.campaignTrial||this.campaignStage!==1||(enemy.nextTutorialBodyHit||0)<=this.state.elapsedTime)){if(!this.campaignTrial&&this.campaignStage===1)enemy.nextTutorialBodyHit=this.state.elapsedTime+TUTORIAL_REPEAT_CONTACT_SECONDS;let damage=enemy.damage*(enemy.isBoss?finalThreatDamage(this.finalThreatLevel):1)*Math.max(0,1-this.relicEffects.guard);const absorbed=Math.min(this.relicShield,damage);this.relicShield-=absorbed;damage-=absorbed;if(damage>0)this.player.takeDamage(damage,recovery);else this.player.invulnerableTime=recovery;}if(this.player.hp<before)this.lastHitTime=this.state.elapsedTime;}
      }
    }

    if(!this.player.alive&&this.relicReviveCount<3&&this.relicEffects.revive>0&&Math.random()<Math.min(1,this.relicEffects.revive)){
      this.relicReviveCount++;
      this.player.alive=true;this.player.hp=this.player.maxHp;this.player.invulnerableTime=REVIVE_INVULNERABILITY;this.revivePulse=this.state.elapsedTime;
      for(const enemy of this.enemies)if(enemy.alive&&!enemy.isComet)pushOut(this,enemy,72);
    }
    if (!this.player.alive) {
      if(this.campaignTrial)this.finishTrial(false,'destroyed');else this.state.end();
    }
  }

  render() {
    const ctx = this.ctx;

    ctx.clearRect(0, 0, this.width, this.height);
    const {scale,x,y}=this.camera;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);

    // The transparent canvas reveals the same sky as the upper and lower HUD.
    this.fleet.positionUnits();drawBase(ctx,this,{brushedSlots:true});drawCore(ctx,this);if(this.relicShield>0){ctx.save();ctx.strokeStyle='#72baff';ctx.globalAlpha=.7;ctx.lineWidth=2;ctx.beginPath();ctx.arc(this.player.x,this.player.y,58,0,Math.PI*2);ctx.stroke();ctx.restore();}if(this.evolutionAt){const f=(performance.now()-this.evolutionAt)/1000;if(f<1){ctx.save();ctx.globalAlpha=1-f;ctx.strokeStyle='#b9f5ff';ctx.lineWidth=8*(1-f)+2;ctx.beginPath();ctx.arc(this.player.x,this.player.y,55+f*180,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#e7faff';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillText(this.locale==='ko'?'본체 '+this.coreTier+'차 진화! · 기본 최대 체력 +100':'CORE EVOLVED! · BASE HP +100',this.player.x,this.player.y-90-f*30);ctx.restore();}}
    drawGlassFormationLinks(ctx,this.enemies);
    const renderNow=performance.now(),threat=this.finalThreatLevel;this.enemies.forEach((enemy) => { enemy.draw(ctx,renderNow,threat,this.locale); });

    ctx.save();
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd66b";
    ctx.strokeStyle = "#07101e";ctx.lineWidth=4;ctx.lineJoin='round';
    for (const effect of this.goldEffects) {
      const age = this.state.elapsedTime - effect.time;
      ctx.globalAlpha = Math.max(0, 1 - age);
      const label=`+${battleGoldAmount(effect.amount,this.locale).shown} G`, half=ctx.measureText(label).width/2+3;
      const x=Math.max(half,Math.min(this.width-half,effect.x));
      const y=Math.max(18,Math.min(this.height-18,effect.y+40-age*20));
      ctx.strokeText(label,x,y);ctx.fillText(label,x,y);
    }
    ctx.restore();
    this.fleet.draw(ctx);
    this.drawProjectiles(ctx);const freezeAge=this.state.elapsedTime-(this.fleet.freezeFlash??-100);if(freezeAge>=0&&freezeAge<.4){ctx.save();ctx.globalAlpha=.16*(1-freezeAge/.4);ctx.fillStyle='#4aa7ff';ctx.fillRect(0,0,this.width,this.height);ctx.restore();}
    const pulseAge=this.state.elapsedTime-this.revivePulse;if(pulseAge>=0&&pulseAge<.7){ctx.save();ctx.globalAlpha=1-pulseAge/.7;ctx.strokeStyle='#e1c6ff';ctx.shadowColor='#ac79ff';ctx.shadowBlur=22;ctx.lineWidth=9;ctx.beginPath();ctx.arc(this.player.x,this.player.y,55+Math.hypot(this.width,this.height)*pulseAge/.7,0,Math.PI*2);ctx.stroke();ctx.restore();}
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";ctx.strokeStyle="#07101e";ctx.lineWidth=4;
    for(const f of this.damageEffects.slice(-32)){
      const age=this.state.elapsedTime-f.time;
      if(!f.amount)continue;
      ctx.globalAlpha=Math.max(0,1-age/.65);ctx.fillStyle=f.boss?"#ffd78d":"#a9e9ff";ctx.font="bold "+(f.boss?28:20)+"px sans-serif";
      const label="-"+damageLabel(f.amount,this.locale),half=ctx.measureText(label).width/2+3,lane=f.lane||0,step=f.boss?31:23;
      const offsetX=lane===0?0:(lane%2===1?1:-1)*(f.x>this.width/2?-1:1)*(f.boss?22:16);
      const baseY=f.y-30-age*45, awayFromTop=f.y<60+step;
      const y=Math.max(17,Math.min(this.height-20,Math.max(17,baseY)+(awayFromTop?1:-1)*lane*step));
      const x=Math.max(half,Math.min(this.width-half,f.x+offsetX));
      ctx.strokeText(label,x,y);ctx.fillText(label,x,y);
    }
    ctx.restore();
    drawBattleSkills(ctx,this);
    ctx.restore();
    drawBossEdges(ctx,this.enemies,this.width,this.height,this.camera,this.locale);
  }

  drawProjectiles(ctx) {
    this.weaponManager.getProjectiles().forEach((projectile) => {
      ctx.save();
      const follower=followerShotType(projectile),ink=follower?followerVisualInk(follower):projectile.color;
      ctx.fillStyle=ink;
      ctx.shadowColor=projectile.homing&&!follower?"#b9fbff":ink;
      ctx.shadowBlur=projectile.homing?13:8;
      const tier=Math.min(5,this.coreTier),body=!projectile.fleetHit,r=projectile.radius*(body?1+tier*.12:1);
      if(follower)drawFollowerPlasma(ctx,projectile,ink,r);
      else if(projectile.orbitalShot){
        ctx.strokeStyle=projectile.color;ctx.lineWidth=2.5;ctx.globalAlpha=.72;ctx.beginPath();
        ctx.moveTo(projectile.x-projectile.dx*24,projectile.y-projectile.dy*24);ctx.lineTo(projectile.x,projectile.y);ctx.stroke();ctx.globalAlpha=1;
      }else if(body&&tier>0){
        ctx.strokeStyle=this.relicReviveUsed?"#c49aff":"#7ee6ff";ctx.lineWidth=2+tier*.6;ctx.globalAlpha=.65;
        ctx.beginPath();ctx.moveTo(projectile.x-projectile.dx*(12+tier*8),projectile.y-projectile.dy*(12+tier*8));ctx.lineTo(projectile.x,projectile.y);ctx.stroke();
        ctx.globalAlpha=1;ctx.fillStyle=this.relicReviveUsed?"#e5ceff":projectile.color;
      }
      ctx.beginPath();ctx.arc(projectile.x,projectile.y,r,0,Math.PI*2);ctx.fill();
      ctx.restore();
    });
  }

  loop(timestamp) {
    if (!this.running) return;

    const deltaTime = Math.min(
      (timestamp - this.lastTime) / 1000,
      0.05
    );

    this.lastTime = timestamp;

    if(this.campaignTrial)this.updateTrials();
    if(!this.state.paused)advanceFrame(this,deltaTime);this.render();

    if (this.state.gameOver) {
      this.running = false;
      this.animationId = null;
      this.stopBackgroundMusic();
      return;
    }

    if (this.running) {
      this.animationId = requestAnimationFrame(this.loop);
    }
  }

  pause() {
    const active=this.trialStatus[this.campaignTrial]==='active';
    if(active&&!this.state.paused)this.rebaseTrialClock(true);
    this.state.pause();
    if(active){this.updateTrials();this.rescheduleTrialDeadline();}
  }

  resume() {
    const active=this.trialStatus[this.campaignTrial]==='active';
    if(active&&this.state.paused)this.rebaseTrialClock(false);
    this.state.resume();
    if(active){this.updateTrials();this.rescheduleTrialDeadline();}
  }

  destroy() {
    this.stopTrialClock();
    this.running = false;
    const context = this.audioContext, output = this.audioOutput, score = this.spaceMusic;
    this.battleAudioTransport?.dispose();
    this.battleAudioTransport=null;
    if(!(score instanceof LoopedBattleTrack))score?.pause();
    this.spaceMusic = null;
    this.audioContext = null;
    this.audioOutput = null;
    if (context && context.state !== "closed") {
      const close = () => {
        score?.stop();
        context.close().catch(() => {});
      };
      if (output) afterAudioFade(context, output.gain, close);
      else close();
    }
    this.audioEnabled = false;

    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    window.removeEventListener(
      "keydown",
      this.handleKeyDown
    );

    window.removeEventListener(
      "keyup",
      this.handleKeyUp
    );
  }
}
