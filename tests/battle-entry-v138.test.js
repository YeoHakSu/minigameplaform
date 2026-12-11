import test from 'node:test';
import assert from 'node:assert/strict';
import {battleView,bodyInBattleView,battleShotReach} from '../src/games/star-breaker/core/battleCamera.js';
import {bossEntrySpawn,keepEnteredBossVisible} from '../src/games/star-breaker/core/bossEntryV138.js';
import {pushOut} from '../src/games/star-breaker/core/battleSkillsV88.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=(width,height)=>new GameEngine({width,height,getContext:()=>({})},{campaignStage:1});
const viewports=[[360,510],[960,1320],[900,410]];
test('boss bodies and their sprite fringe start beyond every camera edge; first visible step curves into the viewport',()=>{
  for(const [w,h] of viewports){
    const view=battleView(w,h),origin={x:w/2,y:h/2,radius:20};
    for(const side of [0,1,2,3])for(const along of [0,.25,.5,.75,.998])for(const turn of [0,.999]){
      const s=bossEntrySpawn(view,52,(side+.5)/4,along,turn);
      assert.equal(bodyInBattleView({...s,radius:52*1.36},view),false);
      const b=Object.assign(new Enemy(s.x,s.y,'boss'),s,{isBoss:true,radius:52,speed:52});
      let i=0;
      while(b.enteringView&&i++<800){
        assert.equal(bodyInBattleView(b,view),false);
        assert.equal(b.orbitSpiralVersion,undefined);
        b.update(1/60,origin,1,0,view);
      }
      assert.equal(b.enteringView,false);
      assert.equal(b.orbitSpiralVersion,1);
      assert.ok(b.orbitTurn>0);
      assert.ok(bodyInBattleView(b,view));
      for(let j=0;j<900&&b.orbitPhase!=='done';j++){b.update(.045,origin,1,0,view);assert.ok(bodyInBattleView(b,view));}
      assert.equal(b.orbitPhase,'done');
    }
  }
});
test('normal enemies emerge from all four camera edges and only then trigger automatic fire',()=>{
  for(const [w,h] of viewports){
    for(let side=0;side<4;side++){
      const e=make(w,h);
      e.spawnEnemy({side,offset:(side%2?h:w)/2,type:'normal'});
      const n=e.enemies[0];
      assert.equal(bodyInBattleView({...n,radius:n.radius*1.36},e.view),false);
      e.firstShotAt=0;
      e.autoAttack(0);
      assert.equal(e.weaponManager.projectiles.length,0);
      for(let i=0;i<220&&!e.targetVisible(n);i++)n.update(.02,e.player,1,0,e.view);
      assert.ok(e.targetVisible(n));
      e.autoAttack(0);
      assert.equal(e.weaponManager.projectiles.length,1);
    }
  }
});
test('camera-extending bullets remain live out to the edge; manual aim is not blocked by an empty view',()=>{
  const e=make(960,1320);
  assert.equal(e.weaponManager.weapons.laser.range,battleShotReach(e.view));
  assert.ok(e.weaponManager.weapons.laser.range>Math.hypot(e.width,e.height)+100);
  const p=new Projectile({x:(e.view.right+e.width)/2,y:e.player.y,target:{x:e.view.right+200,y:e.player.y},speed:100,lifetime:10});
  e.weaponManager.projectiles=[p];
  const context={width:e.width,height:e.height,view:e.view};
  e.weaponManager.update(.01,context);
  assert.equal(e.weaponManager.projectiles.length,1);
  p.x=e.view.right+54;
  e.weaponManager.update(.01,context);
  assert.equal(e.weaponManager.projectiles.length,0);
  e.manualAim=true;e.firstShotAt=0;e.autoAttack(0);
  assert.equal(e.weaponManager.projectiles.length,1);
});
test('bottom HUD extension is visible, targetable and updates spawn and shot travel together',()=>{
  const e=make(960,1200),oldReach=e.weaponManager.weapons.laser.range;
  const oldDistance=e.view.bottom-e.player.y;
  e.resize(960,1320);
  const lower=e.view.bottom-e.player.y;
  assert.ok(lower>oldDistance);
  assert.ok(e.weaponManager.weapons.laser.range>oldReach);
  assert.equal(e.weaponManager.weapons.laser.range,battleShotReach(e.view));
  const n=new Enemy(e.player.x,e.player.y+(oldDistance+lower)/2,'normal');
  assert.equal(e.targetVisible(n),true);
  n.y=e.view.bottom+n.radius+1;e.enemies=[n];
  assert.equal(e.targetVisible(n),false);
  e.firstShotAt=0;e.autoAttack(0);
  assert.equal(e.weaponManager.projectiles.length,0);
  e.weaponManager.projectiles=[new Projectile({x:n.x,y:n.y,target:{x:n.x+1,y:n.y},damage:1})];
  const hp=n.hp;
  e.checkProjectileCollisions();
  assert.equal(n.hp,hp);
  n.y=e.view.bottom+n.radius-1;
  assert.equal(e.targetVisible(n),true);
  e.checkProjectileCollisions();
  assert.ok(n.hp<hp);
  e.spawnEnemy({side:2,offset:480,type:'normal'});
  assert.ok(e.enemies.at(-1).y>e.view.bottom+e.enemies.at(-1).radius);
});

test('bosses already visible stay on camera through knockback and a narrower viewport',()=>{
 const e=make(780,410);
 const boss=Object.assign(new Enemy(e.player.x+150,e.player.y,'boss'),{isBoss:true,radius:52,enteringView:false,speed:65});
 e.enemies=[boss];
 pushOut(e,boss,1200);
 assert.ok(bodyInBattleView(boss,e.view));
 e.resize(360,510);
 assert.ok(bodyInBattleView(boss,e.view));
 boss.update(.2,e.player,1,0,e.view);
 assert.ok(bodyInBattleView(boss,e.view));
 const fresh=Object.assign(new Enemy(0,0,'boss'),bossEntrySpawn(e.view,52,.8,.5,0),{isBoss:true,radius:52});
 keepEnteredBossVisible(fresh,e.view);
 assert.equal(bodyInBattleView(fresh,e.view),false);
});
