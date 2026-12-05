import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import { SHOP_ITEMS, shopBuy, takeBattleSupplies } from '../src/games/star-breaker/core/economyV36.js';
import { BOSS_INTERVAL } from '../src/games/star-breaker/core/balance.js';

function engine(width=360,height=780){
  globalThis.window??={addEventListener(){},removeEventListener(){}};
  return new GameEngine({width,height,getContext:()=>({})});
}

test('bosses enter a full circle then reach contact without leaving the viewport, keeping the spawn timer',()=>{
  const oldRandom=Math.random;
  try{
    for(const [width,height] of [[360,780],[780,360],[960,1440]]){
      for(const [angle,direction] of [[0,.9],[.25,.1],[.125,.9],[.625,.1]]){
        const game=engine(width,height);game.state.elapsedTime=60;
        const values=[angle,direction];
        Math.random=()=>values.shift()??.5;
        game.spawnBoss();
        const boss=game.enemies[0], p=game.player;
        assert.equal(game.nextBossTime,60+BOSS_INTERVAL);
        assert.equal(game.bossSpawnCount,1);
        let outer=false,inner=false,contact=false;
        for(let i=0;i<15000;i++){
          boss.update(1/60,p);
          outer ||= boss.orbitPhase==='outer'; inner ||= boss.orbitPhase==='slow';
          if(outer){
            assert.ok(boss.x-boss.radius>=-1e-6&&boss.x+boss.radius<=width+1e-6);
            assert.ok(boss.y-boss.radius>=-1e-6&&boss.y+boss.radius<=height+1e-6);
          }
          if(Math.hypot(boss.x-p.x,boss.y-p.y)<=boss.radius+p.radius){contact=true;break;}
        }
        assert.ok(outer&&inner&&contact);
      }
    }
  } finally {Math.random=oldRandom;}
});

test('legacy consumable revival is no longer listed, purchasable, or activated in battle',()=>{
  const profile={growth:{coins:3000},consumables:{startGold:1,revive:4}};
  assert.equal(SHOP_ITEMS.some(v=>v.id==='revive'),false);
  assert.equal(shopBuy(profile,'revive').growth.coins,3000);
  const {campaign,boost}=takeBattleSupplies(profile);
  assert.deepEqual(boost,{gold:100});
  assert.equal(campaign.consumables.startGold,0);
  // Historical data can remain intact without being activated.
  assert.equal(campaign.consumables.revive,4);
  const game=engine();
  game.lives=4; // Simulate a stale client field.
  game.player.alive=false;
  game.checkPlayerCollisions();
  assert.equal(game.state.gameOver,true);
  assert.equal(game.lifeMultiplier,1);
  assert.equal(game.lifeProgress.lives,undefined);
  assert.equal(game.revive,undefined);
});

test('equipment passive revival still works once and does not apply a core damage multiplier',()=>{
  const game=engine();
  Object.defineProperty(game,'relicEffects',{get:()=>({revive:1})});
  game.player.alive=false;game.player.hp=0;
  game.checkPlayerCollisions();
  assert.equal(game.player.alive,true);
  assert.equal(game.player.hp,game.player.maxHp);
  assert.equal(game.relicReviveUsed,true);
  assert.equal(game.state.gameOver,false);
  assert.equal(game.lifeMultiplier,1);
  game.player.alive=false;game.player.hp=0;
  game.checkPlayerCollisions();
  assert.equal(game.state.gameOver,true);
});
