import {rushWeave} from '../core/milestoneWaves.js';
import {inSlowZone,protectedStep} from '../core/recruitQueue.js';
import {hpLabel,ENEMY_BASE_HP} from "../core/balance.js";
import { drawShape, randomIdentity, COLORS } from "../core/Fleet.js";

export const ENEMY_TYPES = {
  normal: {
    id: "normal",
    hp: ENEMY_BASE_HP.normal,
    speed: 75,
    radius: 12,
    damage: 8,
    score: 100,
    xp: 5,
    color: "#ff6688",
  },

  fast: {
    id: "fast",
    hp: ENEMY_BASE_HP.fast,
    speed: 145,
    radius: 9,
    damage: 5,
    score: 150,
    xp: 7,
    color: "#ffb45c",
  },

  boss: { id: "boss", hp: ENEMY_BASE_HP.boss, speed: 38, radius: 46, damage: 25, score: 2500, xp: 60, color: "#ff335d" },

  tank: {
    id: "tank",
    hp: ENEMY_BASE_HP.tank,
    speed: 42,
    radius: 21,
    damage: 18,
    score: 300,
    xp: 15,
    color: "#bd83ff",
  },
};

export default class Enemy {
  constructor(x, y, type = "normal", elapsed=0, unlocked=true,beta=false,achievementRank=0) {
    const config = ENEMY_TYPES[type] ?? ENEMY_TYPES.normal;

    this.x = x;
    this.y = y;

    this.type = type;
    this.maxHp = config.hp;
    this.hp = this.maxHp;

    this.speed = config.speed * .8;
    this.radius = config.radius;
    this.damage = config.damage;

    this.score = config.score;
    this.xp = config.xp;
    this.color = config.color;

    if (type !== "boss") {
      Object.assign(this, randomIdentity(Math.random,elapsed,unlocked,beta,6,achievementRank));
      if(this.colorId==='white'){
        this.radius=16;
        this.color='#f5f7ff';
        this.hp=this.maxHp;
      }else{
        this.radius = ({circle:26,triangle:26,square:29,pentagon:32,hexagon:35}[this.shape] || 26);
        this.color = COLORS[this.colorId].hex;
      }
    }
    this.fleetVulnerable = 0;
    this.statusEffects = [];
    this.alive = true;
    this.rewardGiven = false;
  }

  get isAlive() {
    return this.alive;
  }

  update(deltaTime, target, gameSpeed=1, relicSlow=0) {
    if (!this.alive || !target) return;
    if(this.isComet){
      this.x+=this.vx*deltaTime;this.y+=this.vy*deltaTime;
      if((this.vx>0&&this.x>this.arenaWidth+this.radius+15)||(this.vx<0&&this.x<-this.radius-15)){this.alive=false;this.rewardGiven=true;}
      return;
    }

    const protectedRecruit=this.recruitShield>0&&(this.reservedRecruit||this.recruitTutorial);
    this.recruitShield=protectedStep(this.recruitShield,deltaTime,gameSpeed);
    if(protectedRecruit){this.updateStatusEffects(deltaTime);return;}
    this.fleetVulnerable = Math.max(0, this.fleetVulnerable - deltaTime);
    let slow=Math.max(0,Math.min(1,relicSlow)),rooted=false;

    for (const effect of this.statusEffects) {
      if (effect.id === "slow" || effect.id === "brake" || effect.id === "gravityField") {
        slow=Math.max(slow,Math.min(.9,effect.value??0));
      }

      if (effect.id === "root") {
        rooted=true;
      }
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.hypot(dx, dy);

    if(this.isBoss){
      if(distance>this.radius+target.radius)advanceBossSpiral(this,target,this.speed*.8*(rooted?0:1-slow)*deltaTime);
    }else if (distance > this.radius + target.radius && distance > 0) {
      const movement = this.speed * .8 * (rooted?0:1-slow) * inSlowZone(distance) * deltaTime;

      const forwardX=dx/distance,forwardY=dy/distance;
      if(this.milestoneVariant==='rush'){
        if(movement>0)this.weaveAge=(this.weaveAge||0)+deltaTime;
        const lateral=rushWeave(this.weaveAge||0,this.weavePhase||0);
        this.x+=(forwardX-forwardY*lateral)*movement;
        this.y+=(forwardY+forwardX*lateral)*movement;
      }else{
        this.x+=forwardX*movement;
        this.y+=forwardY*movement;
      }
    }

    this.updateStatusEffects(deltaTime);
  }

  takeDamage(amount,{exact=false}={}) {
    if (this.isComet || this.recruitShield>0 || !this.alive || amount <= 0) return false;

    if(this.trialArmor>0){this.trialArmor--;this.hitAt=performance.now();this.lastDamage=1;return false;}
    let damage = amount * (!exact && this.fleetVulnerable > 0 ? 1 + (this.fleetVulnerability || 0) : 1);

    if(!exact)for (const effect of this.statusEffects) {
      if (effect.id === "weaken") {
        damage *= 1 - (effect.value ?? 0);
      }
    }

    this.hp = Math.max(0, this.hp - damage);
    this.hitAt=performance.now();this.lastDamage=damage;

    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }

    return false;
  }

  addStatusEffect(effect) {
    const existing = this.statusEffects.find(
      (item) => item.id === effect.id
    );

    if (existing) {
      // Do not stack or let a weaker brake extend a stronger brake.
      if (effect.id === 'brake' && existing.value > effect.value) return;
      existing.duration = effect.duration;
      existing.value = effect.value;
      existing.stacks = Math.min(
        (existing.stacks ?? 1) + 1,
        effect.maxStacks ?? 1
      );
    } else {
      this.statusEffects.push({
        ...effect,
        stacks: 1,
      });
    }
  }

  updateStatusEffects(deltaTime) {
    this.statusEffects = this.statusEffects.filter((effect) => {
      effect.duration -= deltaTime;
      return effect.duration > 0;
    });
  }

  getReward() {
    return {
      score: this.score,
      xp: this.xp,
    };
  }

  draw(ctx,displayTime=performance.now(),threatTier=0) {
    ctx.save();
    if(this.isComet){
      const speed=Math.hypot(this.vx,this.vy)||1, dx=this.vx/speed,dy=this.vy/speed;
      const tail=150, tx=this.x-dx*tail,ty=this.y-dy*tail;
      const gradient=ctx.createLinearGradient(tx,ty,this.x,this.y);
      gradient.addColorStop(0,'rgba(100,170,255,0)');gradient.addColorStop(.55,'rgba(180,95,255,.55)');gradient.addColorStop(1,'#fff5c1');
      ctx.strokeStyle=gradient;ctx.lineWidth=15;ctx.lineCap='round';ctx.shadowColor='#bba0ff';ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(this.x,this.y);ctx.stroke();ctx.shadowBlur=0;
      drawShape(ctx,this.x,this.y,this.radius,'circle','rainbow',performance.now()/1000);
      ctx.restore();return;
    }

    if (!this.isBoss) { drawShape(ctx,this.x,this.y,this.radius,this.shape,this.colorId,performance.now()/1000); } else {
    ctx.fillStyle = this.color;
    if (this.isBoss) { ctx.shadowColor = this.color; ctx.shadowBlur = 22; }
    ctx.beginPath();
    if(this.trialId){for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,rr=this.radius*(i%2?.52:1.25);const x=this.x+Math.cos(a)*rr,y=this.y+Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();}else ctx.arc(this.x,this.y,this.radius,0,Math.PI*2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (this.isBoss) { ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText(this.trialId?(this.trialLabel||"Trial Boss"):(this.bossLabel||"BOSS"), this.x, this.y - this.radius - 14); }

    }
    if(this.statusEffects.some(effect=>effect.id==='brake')){
      // A subdued pair of brake marks, rather than another expanding ring.
      ctx.save();ctx.translate(this.x,this.y);ctx.rotate(Math.atan2(this.motionY||0,this.motionX||1));ctx.strokeStyle='#a0f3b7';ctx.lineWidth=2;ctx.beginPath();
      for(const y of [-4,4]){ctx.moveTo(-this.radius-9,y-3);ctx.lineTo(-this.radius-5,y);ctx.lineTo(-this.radius-9,y+3);}
      ctx.stroke();ctx.restore();
    }
    if(this.milestoneVariant==='cluster'){
      ctx.save();ctx.strokeStyle='#f7a369';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(this.x,this.y,this.radius+3,0,Math.PI*2);ctx.stroke();ctx.restore();
    }else if(this.milestoneVariant==='rush'){
      ctx.save();ctx.translate(this.x,this.y);ctx.rotate(Math.atan2(this.motionY||0,this.motionX||1));ctx.strokeStyle='#68e6dc';ctx.lineWidth=2;ctx.beginPath();for(const offset of [3,10]){ctx.moveTo(-this.radius-offset,-6);ctx.lineTo(-this.radius+5-offset,0);ctx.lineTo(-this.radius-offset,6);}ctx.stroke();ctx.restore();
    }
    if((this.recruitTutorial||this.reservedRecruit)&&this.recruitShield>0){
      ctx.save();ctx.strokeStyle='#ffe49c';ctx.lineWidth=4;ctx.shadowColor='#ffe49c';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(this.x,this.y,this.radius+9,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#091323';ctx.fillStyle='#ffe49c';const label='◎ '+Math.ceil(this.recruitShield)+'s';ctx.strokeText(label,this.x,this.y-this.radius-24);ctx.fillText(label,this.x,this.y-this.radius-24);ctx.restore();
    }
    // Late-battle threat is an attack warning, not an absorption shield.
    const tier=threatTier;
    if(tier>0){ctx.save();ctx.strokeStyle=['#ffad9a','#ffa080','#ff9376','#ff7990','#ff5c82'][Math.min(tier,5)-1];ctx.lineWidth=2;ctx.globalAlpha=.85;for(let j=0;j<Math.min(tier,3);j++){ctx.beginPath();ctx.arc(this.x,this.y,this.radius+3+j*4,0,Math.PI*2);ctx.stroke();}ctx.restore();}
    if(this.trialArmor>0){ctx.save();ctx.strokeStyle='#7eeaff';ctx.shadowColor='#7eeaff';ctx.shadowBlur=12;ctx.fillStyle='rgba(95,225,255,.15)';ctx.beginPath();ctx.arc(this.x,this.y,this.radius+10,0,Math.PI*2);ctx.fill();ctx.lineWidth=4;ctx.beginPath();ctx.arc(this.x,this.y,this.radius+6,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#7eeaff';ctx.font='bold 18px sans-serif';ctx.textAlign='center';const sx=this.x-17,sy=this.y+this.radius+16;ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(sx-7,sy-7);ctx.lineTo(sx,sy-10);ctx.lineTo(sx+7,sy-7);ctx.lineTo(sx+7,sy);ctx.quadraticCurveTo(sx+5,sy+6,sx,sy+9);ctx.quadraticCurveTo(sx-5,sy+6,sx-7,sy);ctx.closePath();ctx.fillStyle='#15394d';ctx.fill();ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#7eeaff';ctx.fillText(String(this.trialArmor),this.x+5,sy+5);ctx.restore();}
    const hitAge=displayTime-(this.hitAt??-1e9);
    if(hitAge>=0&&hitAge<110){ctx.save();ctx.globalAlpha=.8*(1-hitAge/110);ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(this.x,this.y,this.radius+1,0,Math.PI*2);ctx.stroke();ctx.restore();}
    // Remaining HP inside the hull, white with dark outline, including full-health grunts.
    const label=hpLabel(this.hp);ctx.save();ctx.shadowBlur=0;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold ${this.isBoss?Math.min(34,this.radius*.65):Math.min(25,this.radius*1.02)}px system-ui,sans-serif`;ctx.lineJoin='round';ctx.strokeStyle='#07101e';ctx.lineWidth=this.isBoss?5:3.5;ctx.fillStyle='#fff';const maxWidth=this.radius*(this.shape==='triangle'?1.0:1.55);ctx.strokeText(label,this.x,this.y,maxWidth);ctx.fillText(label,this.x,this.y,maxWidth);ctx.restore();
    if(this.colorId==='white' && this.hp===this.maxHp){ctx.restore();return;}
    const barWidth = this.radius * 2;
    const healthRatio = Math.max(0, this.hp / this.maxHp);

    ctx.fillStyle = "#333";
    ctx.fillRect(
      this.x - this.radius,
      this.y - this.radius - 8,
      barWidth,
      3
    );

    ctx.fillStyle = "#65e6a5";
    ctx.fillRect(
      this.x - this.radius,
      this.y - this.radius - 8,
      barWidth * healthRatio,
      3
    );

    ctx.restore();
  }

  static getTypes() {
    return Object.keys(ENEMY_TYPES);
  }
}

// Solve the actual curved boss trajectory at the projectile's arrival time, not a tangent extrapolation.
export function predictBossIntercept(enemy,origin,projectileSpeed,relicSlow=0,orbitCenter=origin){
 const speed=Math.max(1,Number(projectileSpeed)||520),dist=Math.hypot(enemy.x-origin.x,enemy.y-origin.y);
 if(dist<=enemy.radius+origin.radius)return {x:enemy.x,y:enemy.y};
 const ghost=Object.assign(Object.create(Object.getPrototypeOf(enemy)),enemy,{statusEffects:(enemy.statusEffects||[]).map(v=>({...v}))});
 const dt=1/120,maxTime=Math.min(3,dist/speed+0.75);let elapsed=0,px=ghost.x,py=ghost.y,prevGap=dist;
 while(elapsed<maxTime){ghost.update(dt,orbitCenter,1,relicSlow);elapsed+=dt;const gap=Math.hypot(ghost.x-origin.x,ghost.y-origin.y)-speed*elapsed;if(gap<=0){const t=prevGap/Math.max(.00001,prevGap-gap);return {x:px+(ghost.x-px)*t,y:py+(ghost.y-py)*t};}px=ghost.x;py=ghost.y;prevGap=gap;}
 return {x:enemy.x,y:enemy.y};
}

// A logarithmic approach: radius and angle change together on every frame.
const TAU=2*Math.PI, BOSS_TURNS=4*TAU, BOSS_MOTION=1080;
const unit=n=>Math.max(0,Math.min(1,n));
export function fitBossOrbit(boss,origin){
 if(boss.orbitSpiralVersion===1)return;
 const radius=Math.hypot(boss.x-origin.x,boss.y-origin.y),contact=boss.radius+origin.radius;
 if(radius<=contact)return;
 const laps=unit((boss.orbitTurn||0)/(2*TAU));
 const old={outer:.5*laps,inward:.5,slow:.5+.45*laps,contact:.95,done:.99};
 const remaining=1-(old[boss.orbitPhase]??0);
 boss.orbitSpiralVersion=1;
 boss.orbitStartRadius=radius;
 boss.orbitStartAngle=Math.atan2(boss.y-origin.y,boss.x-origin.x);
 boss.orbitArc=BOSS_TURNS*remaining;
 boss.orbitDuration=BOSS_MOTION*remaining;
 boss.orbitMotion=0;boss.orbitTurn=0;boss.orbitPhase='spiral';
}
function advanceBossSpiral(boss,origin,motion){
 if(!(motion>0)||boss.orbitPhase==='done')return;
 fitBossOrbit(boss,origin);
 if(boss.orbitSpiralVersion!==1)return;
 const contact=boss.radius+origin.radius,start=boss.orbitStartRadius;
 boss.orbitMotion=Math.min(boss.orbitDuration,boss.orbitMotion+motion);
 const p=boss.orbitMotion/boss.orbitDuration;
 // Distance per frame eases near contact without any transition or wall clamp.
 const traveled=p+Math.sin(Math.PI*p)*.25/Math.PI;
 const radius=p===1?contact-1e-7:start+(contact-start)*traveled;
 const turn=p===1?boss.orbitArc:boss.orbitArc*Math.log(start/radius)/Math.log(start/contact);
 const angle=boss.orbitStartAngle+(boss.spiralDirection??1)*turn;
 boss.x=origin.x+Math.cos(angle)*radius;
 boss.y=origin.y+Math.sin(angle)*radius;
 boss.orbitTurn=turn;
 if(p===1)boss.orbitPhase='done';
}
