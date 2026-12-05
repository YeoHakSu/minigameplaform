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
      if (effect.id === "slow") {
        slow=Math.max(slow,Math.min(.9,effect.value??0));
      }

      if (effect.id === "root") {
        rooted=true;
      }
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.hypot(dx, dy);

    if(this.isBoss&&distance>this.radius+target.radius&&distance>0&&this.orbitA>0&&this.orbitB>0){
      advanceBossEllipse(this,target,this.speed*.8*(rooted?0:1-slow)*inSlowZone(distance)*deltaTime);
    }else if(this.isBoss&&distance>this.radius+target.radius&&distance>0){
      const contact=this.radius+target.radius,span=Math.max(1,this.spiralSpan??(distance-contact));this.spiralSpan=span;this.spiralDirection??=1;
      const motion=this.speed*.8*(rooted?0:1-slow)*inSlowZone(distance)*deltaTime,step=Math.min(distance-contact+.05,motion*1.2);const r=Math.max(contact-.05,distance-step),a=Math.atan2(-dy,-dx)+this.spiralDirection*2*Math.PI*motion/span;
      this.x=target.x+Math.cos(a)*r;this.y=target.y+Math.sin(a)*r;
    }else if (distance > this.radius + target.radius && distance > 0) {
      const movement = this.speed * .8 * (rooted?0:1-slow) * inSlowZone(distance) * deltaTime;

      this.x += (dx / distance) * movement;
      this.y += (dy / distance) * movement;
    }

    this.updateStatusEffects(deltaTime);
  }

  takeDamage(amount) {
    if (this.isComet || this.recruitShield>0 || !this.alive || amount <= 0) return false;

    if(this.trialArmor>0){this.trialArmor--;this.hitAt=performance.now();this.lastDamage=1;return false;}
    let damage = amount * (this.fleetVulnerable > 0 ? 1 + (this.fleetVulnerability || 0) : 1);

    for (const effect of this.statusEffects) {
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

  draw(ctx,displayTime=performance.now()) {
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
    if((this.recruitTutorial||this.reservedRecruit)&&this.recruitShield>0){
      ctx.save();ctx.strokeStyle='#ffe49c';ctx.lineWidth=4;ctx.shadowColor='#ffe49c';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(this.x,this.y,this.radius+9,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#091323';ctx.fillStyle='#ffe49c';const label='◎ '+Math.ceil(this.recruitShield)+'s';ctx.strokeText(label,this.x,this.y-this.radius-24);ctx.fillText(label,this.x,this.y-this.radius-24);ctx.restore();
    }
    // Stronger enemies gain visible armor rings without changing their collision radius.
    const tier=this.threatTier||0;
    if(tier>0){ctx.save();ctx.strokeStyle=['#b8d8ff','#8bdcff','#ffc96e','#ff9376','#e3a0ff','#ff5c82'][tier];ctx.lineWidth=2;ctx.globalAlpha=.85;for(let j=0;j<Math.min(tier,3);j++){ctx.beginPath();ctx.arc(this.x,this.y,this.radius+3+j*4,0,Math.PI*2);ctx.stroke();}ctx.restore();}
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
export function predictBossIntercept(enemy,origin,projectileSpeed,relicSlow=0){
 const speed=Math.max(1,Number(projectileSpeed)||520),dist=Math.hypot(enemy.x-origin.x,enemy.y-origin.y);
 if(dist<=enemy.radius+origin.radius)return {x:enemy.x,y:enemy.y};
 const ghost=Object.assign(Object.create(Object.getPrototypeOf(enemy)),enemy,{statusEffects:(enemy.statusEffects||[]).map(v=>({...v}))});
 const dt=1/120,maxTime=Math.min(3,dist/speed+0.75);let elapsed=0,px=ghost.x,py=ghost.y,prevGap=dist;
 while(elapsed<maxTime){ghost.update(dt,origin,1,relicSlow);elapsed+=dt;const gap=Math.hypot(ghost.x-origin.x,ghost.y-origin.y)-speed*elapsed;if(gap<=0){const t=prevGap/Math.max(.00001,prevGap-gap);return {x:px+(ghost.x-px)*t,y:py+(ghost.y-py)*t};}px=ghost.x;py=ghost.y;prevGap=gap;}
 return {x:enemy.x,y:enemy.y};
}

// Safe ellipse covers the visible arena, including the boss hull, bar and glow.
// Its axes converge to the circular contact boundary as the boss approaches.
export function fitBossOrbit(boss,origin,width,height){
 const contact=boss.radius+origin.radius,margin=boss.radius*(boss.trialId?1.25:1)+16;
 boss.orbitA=Math.max(contact+.01,width/2-margin);
 boss.orbitB=Math.max(contact+.01,height/2-margin);
 boss.orbitFrameX=Math.max(0,width/2-boss.radius);
 boss.orbitFrameY=Math.max(0,height/2-boss.radius);
}
function advanceBossEllipse(boss,origin,motion){
 if(!(motion>0))return;
 const x=boss.x-origin.x,y=boss.y-origin.y,c=boss.radius+origin.radius,A=boss.orbitA,B=boss.orbitB,da=A-c,db=B-c;
 // The outer part of the spiral starts at spawn, not at the safe ellipse.
 // Scale the ellipse inward while advancing its angle; transition continuously
 // onto the same inner spiral when the scale reaches one.
 const outside=Math.hypot(x/A,y/B);
 if(outside>1+1e-9){
  const a=Math.atan2(y/B,x/A);
  const radialScale=Math.max(1,Math.hypot(A*Math.cos(a),B*Math.sin(a)));
  const next=Math.max(1,outside-motion*1.2/radialScale);
  const angularScale=Math.max(1,Math.hypot(da*Math.cos(a),db*Math.sin(a)));
  const angle=a+(boss.spiralDirection??1)*Math.min(motion,(outside-1)*radialScale/1.2)*2*Math.PI/angularScale;
  let nx=Math.cos(angle)*A*next,ny=Math.sin(angle)*B*next;
  const fx=boss.orbitFrameX,fy=boss.orbitFrameY;
  if(Number.isFinite(fx)&&Number.isFinite(fy)){
   const entered=Math.abs(x)<=fx+1e-7&&Math.abs(y)<=fy+1e-7;
   const visible=Math.abs(x)<=fx+2*boss.radius+1e-7&&Math.abs(y)<=fy+2*boss.radius+1e-7;
   if(entered||visible){
    const pad=entered?0:2*boss.radius;
    nx=Math.max(-fx-pad,Math.min(fx+pad,nx));ny=Math.max(-fy-pad,Math.min(fy+pad,ny));
   }
  }
  boss.x=origin.x+nx;boss.y=origin.y+ny;return;
 }
 // Find the current member of the nested ellipses; no accumulated drift on resize.
 let lo=0,hi=1;for(let i=0;i<26;i++){const q=(lo+hi)/2;if(Math.hypot(x/(c+da*q),y/(c+db*q))>1)lo=q;else hi=q;}
 const q=(lo+hi)/2,a=Math.atan2(y/(c+db*q),x/(c+da*q));
 const radialScale=Math.max(1,Math.hypot(da*Math.cos(a),db*Math.sin(a)));
 const dq=Math.min(q,motion*1.2/radialScale),next=q-dq,angle=a+(boss.spiralDirection??1)*2*Math.PI*dq/1.2;
 const inner=next<1e-7?c-.05:c;
 boss.x=origin.x+Math.cos(angle)*(inner+da*next);boss.y=origin.y+Math.sin(angle)*(inner+db*next);
}
