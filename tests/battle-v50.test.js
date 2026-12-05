import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import { SHOP_ITEMS, shopBuy, takeBattleSupplies } from '../src/games/star-breaker/core/economyV36.js';
import { BOSS_INTERVAL } from '../src/games/star-breaker/core/balance.js';

function engine(width=360,height=780){
  globalThis.window??={addEventListener(){},removeEventListener(){}};
  return new GameEngine({width,height,getContext:()=>({})});
}

test('bosses turn from their first visible frame and then reach contact, keeping the spawn timer',()=>{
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
        const angleAt=()=>Math.atan2(boss.y-p.y,boss.x-p.x);
        const axisDistance=()=>Math.hypot((boss.x-p.x)/boss.orbitA,(boss.y-p.y)/boss.orbitB);
        let prev=angleAt(),beforeOrbit=0,visible=false,entryTurn=0,contact=false;
        for(let i=0;i<15000;i++){
          const outside=axisDistance()>1+1e-5;
          boss.update(1/60,p);
          const a=angleAt(),delta=Math.atan2(Math.sin(a-prev),Math.cos(a-prev));
          prev=a;
          if(outside)beforeOrbit+=delta;
          if(boss.x+boss.radius>0&&boss.x-boss.radius<width&&boss.y+boss.radius>0&&boss.y-boss.radius<height&&!visible){visible=true;entryTurn=beforeOrbit;}
          if(Math.hypot(boss.x-p.x,boss.y-p.y)<=boss.radius+p.radius){contact=true;break;}
        }
        assert.ok(visible&&contact);
        assert.ok(entryTurn*boss.spiralDirection>.002,'boss enters visibly while already turning');
        assert.ok(beforeOrbit*boss.spiralDirection>.1,'tangential approach begins outside the safe ellipse');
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
