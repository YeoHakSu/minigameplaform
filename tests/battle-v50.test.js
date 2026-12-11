import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import { SHOP_ITEMS, shopBuy, takeBattleSupplies } from '../src/games/star-breaker/core/economyV36.js';
import { BOSS_INTERVAL } from '../src/games/star-breaker/core/balance.js';

function engine(width=360,height=780){
  globalThis.window??={addEventListener(){},removeEventListener(){}};
  return new GameEngine({width,height,getContext:()=>({})});
}

test('bosses continually rotate inward to contact, keeping the spawn timer',()=>{
  const oldRandom=Math.random;
  try{
    for(const [width,height] of [[360,780],[780,360],[960,1440]]){
      for(const [angle,direction] of [[0,.9],[.25,.1],[.125,.9],[.625,.1]]){
        const game=engine(width,height);game.state.elapsedTime=60;
        const values=[angle,.5,direction];
        Math.random=()=>values.shift()??.5;
        game.spawnBoss();
        const boss=game.enemies[0], p=game.player;
        assert.equal(game.nextBossTime,60+BOSS_INTERVAL);
        assert.equal(game.bossSpawnCount,1);
        let contact=false,prev=Math.hypot(boss.x-p.x,boss.y-p.y);
        for(let i=0;i<15000;i++){
          boss.update(1/60,p,1,0,game.view);
          const r=Math.hypot(boss.x-p.x,boss.y-p.y);
          assert.ok(r<prev);prev=r;
          if(r<=boss.radius+p.radius){contact=true;break;}
        }
        assert.ok(contact&&Math.abs(boss.orbitTurn-(16/3)*Math.PI)<1e-8);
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

test('equipment revival restores full HP and pushes each live enemy once per success, at most three times',()=>{
  const game=engine();
  Object.defineProperty(game,'relicEffects',{get:()=>({revive:1})});
  const enemies=[{x:game.player.x+10,y:game.player.y,radius:3,alive:true},
    {x:game.player.x,y:game.player.y+10,radius:3,alive:true,isBoss:true,orbitDuration:10},
    {x:game.player.x,y:game.player.y-10,radius:3,alive:false}];
  game.enemies=enemies;
  for(let i=1;i<=3;i++){
    const positions=enemies.map(({x,y})=>[x,y]);
    game.player.alive=false;game.player.hp=0;game.checkPlayerCollisions();
    assert.equal(game.player.alive,true);
    assert.equal(game.player.hp,game.player.maxHp);
    assert.equal(game.relicReviveUsed,true);
    assert.equal(game.relicReviveCount,i);
    assert.equal(game.snapshot().relicReviveCount,i);
    assert.equal(game.state.gameOver,false);
    assert.equal(game.lifeMultiplier,1);
    for(let j=0;j<2;j++)assert.ok(Math.abs(Math.hypot(enemies[j].x-positions[j][0],enemies[j].y-positions[j][1])-72)<1e-9);
    assert.deepEqual([enemies[2].x,enemies[2].y],positions[2]);
  }
  game.player.alive=false;game.player.hp=0;game.checkPlayerCollisions();
  assert.equal(game.state.gameOver,true);
  assert.equal(game.relicReviveCount,3);
});

test('revival attempt history persists, including the old once-used flag',()=>{
  const game=engine();game.relicReviveCount=2;
  const snapshot=game.snapshot(),restored=engine();restored.restore(snapshot);
  assert.equal(restored.relicReviveCount,2);
  delete snapshot.relicReviveCount;
  const migrated=engine();migrated.restore(snapshot);
  assert.equal(migrated.relicReviveCount,1);
});
