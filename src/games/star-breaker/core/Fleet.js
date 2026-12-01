import Projectile from "../entities/Projectile.js";
import { portPosition, drawDockedUnit } from "./StationaryBase.js";

export const CAPTURE_COST = 50;
export const CAPTURE_INCREMENT = 40;
export const RAINBOW_CAPTURE_COST = 50;

export const MAX_FLEET = 6;
export const START_GOLD = 0;
export const EVOLUTION = {triangle:'square',square:'pentagon',pentagon:'hexagon'};
export const COMET_EVOLUTION = {...EVOLUTION};
// Limit only fleet targeting to 80% of the center-to-corner distance.
export const fleetRange = engine => Math.hypot(engine.width,engine.height)*.4;
export const RANK_POWER = {triangle:1,square:2.5,pentagon:6,hexagon:15}; // Special ability only
export const ATTACK_POWER = {triangle:1,square:3.5,pentagon:12,hexagon:42};
export const MATERIAL_XP = {triangle:100,square:250,pentagon:600,hexagon:1500};
export const RECRUIT_LEVEL=10;
export const attackInterval=u=>2.125/(1+.05*((u.level||1)-1));
export function mergeResult(a,b){
  if(!a||!b||a===b||!SHAPES[a.shape]||!SHAPES[b.shape]||!COLORS[a.colorId]||!COLORS[b.colorId]||a.colorId==='rainbow'||b.colorId==='rainbow')return null;
  if((a.level||1)<10)return {shape:a.shape,colorId:a.colorId,xp:MATERIAL_XP[b.shape],evolution:false};
  if(a.shape===b.shape&&EVOLUTION[a.shape])return {shape:EVOLUTION[a.shape],colorId:a.colorId,xp:0,evolution:true};
  return null;
}
const unitName=u=>`${COLORS[u.colorId].name} ${SHAPES[u.shape].name}`;
// Shapes represent evolution rank. The comet is not a fleet unit.
export const SHAPES = {
  triangle: { name: '삼각', symbol: '△', sides: 3 },
  square: { name: '사각', symbol: '□', sides: 4 },
  pentagon: { name: '오각', symbol: '⬠', sides: 5 },
  hexagon: { name: '육각', symbol: '⬡', sides: 6 },
};
const BASE_DAMAGE = 12, BASE_INTERVAL = 2.125;
export const COLORS = {
  red: {name:'빨강', hex:'#ff526a', role:'공격력 +30%', effect:'공격력', base:30, unit:'%'},
  orange:{name:'주황',hex:'#ff9c45',role:'치명타 확률 25% · 치명타 피해 200%',effect:'치명타 확률',base:25,unit:'%'},
  yellow:{name:'노랑',hex:'#ffdf52',role:'골드 획득 +25%',effect:'골드 획득',base:25,unit:'%'},
  green:{name:'초록',hex:'#56e58a',role:'초당 체력 회복 1.2',effect:'초당 체력 회복',base:1.2,unit:''},
  blue:{name:'파랑',hex:'#4aa7ff',role:'타격 시 이동속도 -30%',effect:'적 둔화',base:30,unit:'%'},
  purple:{name:'보라',hex:'#be83ff',role:'연쇄 피해 50%',effect:'연쇄 피해',base:50,unit:'%'},
  rainbow:{name:'무지개',hex:'#ff8ee3',role:'영입 즉시 보유 부하 1기 랜덤 진화 · 슬롯 미사용'},
};
// Absolute percentages across all non-boss spawns, including the comet.
export const SHAPE_WEIGHTS = {triangle:9.67,square:.25,pentagon:.05,hexagon:.005};
export const RAINBOW_CHANCE = .00025;
export const GRUNT_CHANCE = .9;
export const SHOT_COUNT = {triangle:1,square:2,pentagon:1,hexagon:2};
const colorIds = Object.keys(COLORS).filter(c=>c!=='rainbow');
export function randomIdentity(random=Math.random, elapsed=0, unlocked=true) {
  if(!unlocked)return {shape:'circle',colorId:'white',capturable:false};
  const extra=elapsed<300?0:elapsed<600?5:elapsed<1200?15:elapsed<1800?25:45;
  // Integer buckets prevent rounding gaps at very small probabilities.
  let roll=Math.floor(random()*100000);
  const gruntWeight=Math.round(GRUNT_CHANCE*100000)-extra;
  if(roll<gruntWeight)return {shape:'circle',colorId:'white',capturable:false};
  roll-=gruntWeight;
  for(const [shape,weight] of Object.entries(SHAPE_WEIGHTS)){
    const count=Math.round(weight*1000)+(shape==='hexagon'?extra:0);
    if(roll<count)return {shape,colorId:colorIds[Math.floor(random()*colorIds.length)],capturable:true};
    roll-=count;
  }
  return {shape:'circle',colorId:'rainbow',capturable:true};
}
export function synergy(n) { return [1,1,1.2,1.5,2,2.5,3][Math.min(6,n)] || 1; }
export function drawShape(ctx,x,y,r,shape,colorId,time=0,ally=false) {
  const s=shape==='circle' ? {sides:0} : (SHAPES[shape]||SHAPES.triangle), c=colorId==='white'?{hex:'#f5f7ff'}:(COLORS[colorId]||COLORS.red);
  ctx.save();ctx.translate(x,y);ctx.beginPath();
  if(!s.sides)ctx.arc(0,0,r,0,Math.PI*2);
  else for(let i=0;i<s.sides;i++){const a=i*Math.PI*2/s.sides-Math.PI/2+(s.sides===4?Math.PI/4:0);const px=Math.cos(a)*r,py=Math.sin(a)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();
  let paint=c.hex;
  if(colorId==='rainbow'){paint=ctx.createLinearGradient(-r,-r,r,r);for(let i=0;i<=6;i++)paint.addColorStop(i/6,`hsl(${(i*60+time*130)%360},100%,65%)`);}
  ctx.fillStyle=paint;ctx.globalAlpha=colorId==='white'?.45:(ally?.38:.24);ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle=colorId==='black'?'#b7bad6':paint;ctx.lineWidth=colorId==='white'?2:(ally?4:3);ctx.shadowColor=colorId==='black'?'#74718f':c.hex;ctx.shadowBlur=ally?12:5;ctx.stroke();
  if(ally){ctx.shadowBlur=0;ctx.strokeStyle='#8cecff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r+7,0,Math.PI*2);ctx.stroke();}
  ctx.restore();
}
export function isCapturableEnemy(enemy){
  return Boolean(enemy?.alive && !enemy.isBoss && enemy.capturable!==false && enemy.colorId!=='white' &&
    (enemy.colorId==='rainbow' || (SHAPES[enemy.shape] && COLORS[enemy.colorId])));
}
export default class Fleet {
  constructor(engine){this.engine=engine;this.units=[];this.effects=[];this.healEffects=[];this.recruitEffects=[];this.selected=-1;this.replaceTarget=null;this.autoMergeEnabled=false;this.captureCount=0;this.message='색깔 도형을 직접 터치해 영입 · 50 GOLD' ;this.messageTime=0;}
  ensureSlots(){const used=new Set();for(const u of this.units){if(Number.isInteger(u.slot)&&u.slot>=0&&u.slot<MAX_FLEET&&!used.has(u.slot))used.add(u.slot);else u.slot=-1;}for(const u of this.units){if(u.slot>=0)continue;const i=Array.from({length:MAX_FLEET},(_,j)=>j).find(j=>!used.has(j));if(i!==undefined){u.slot=i;used.add(i);}}}
  positionUnits(){this.ensureSlots();for(const u of this.units){const p=portPosition(this.engine,u.slot);u.x=p.x;u.y=p.y;}}
  get cost(){return CAPTURE_COST+CAPTURE_INCREMENT*this.captureCount;}
  captureCost(enemy){return enemy?.colorId==='rainbow'?RAINBOW_CAPTURE_COST:this.cost;}
  rank(u){return RANK_POWER[u.shape]||1;}
  colorMultiplier(u){if(this.engine.state.level<15)return 1;return synergy(this.units.filter(v=>v.colorId===u.colorId).length);}
  shapeMultiplier(u){if(this.engine.state.level<15)return 1;return synergy(Math.min(4,this.units.filter(v=>v.shape===u.shape).length));}
  get bonuses(){let heal=0,gold=0;for(const u of this.units){const c=this.colorMultiplier(u)*this.rank(u);if(u.colorId==='green')heal+=1.2*c;if(u.colorId==='yellow')gold+=.25*c;}return {heal,defense:0,gold};}
  get activeSynergies(){
    if(this.engine.state.level<15)return [];
    const result=[];
    for(const [id,s] of Object.entries(SHAPES)){
      const n=this.units.filter(u=>u.shape===id).length;
      if(n>=2)result.push(`${s.symbol} ${n}기: 부하 공격력 +${Math.round((synergy(Math.min(4,n))-1)*100)}%`);
    }
    for(const [id,c] of Object.entries(COLORS)){
      if(id==='rainbow')continue;
      const actual=this.units.filter(u=>u.colorId===id).length;
      const n=actual;
      if(actual&&n>=2){const m=synergy(n),bonus=Math.round((m-1)*100);result.push(`${c.name} ${n}기: ${c.effect} +${bonus}%`);}
    }
    return result;
  }
  get activeAbilities(){
    const result=[];
    const fmt=v=>Number(v.toFixed(2));
    for(const [id,c] of Object.entries(COLORS)){
      const units=this.units.filter(u=>u.colorId===id);if(!units.length)continue;
      const n=units.length;
      if(id==='rainbow')continue;
      const m=this.colorMultiplier(units[0]);
      const matching=n;
      const total=id==='green'||id==='yellow';
      const cap=id==='orange'?90:id==='blue'?80:Infinity;
      const names={red:'부하 공격력',orange:'치명타 확률',yellow:'골드 획득',green:'본체 회복',blue:'타격 적 둔화',purple:'연쇄 피해'};
      const suffix=c.unit+(id==='green'?'/초':'');
      const ranks=units.map(u=>this.rank(u));
      const values=ranks.map(r=>Math.min(cap,c.base*r*m));
      const baseValues=ranks.map(r=>Math.min(cap,c.base*r));
      const val=values.reduce((a,b)=>a+b,0), base=baseValues.reduce((a,b)=>a+b,0);
      const match=`${matching}기`;
      const pct=Math.round((m-1)*100);
      const valueText=total?`${fmt(val)}`:values.every(v=>v===values[0])?`${fmt(values[0])}`:`${fmt(Math.min(...values))}~${fmt(Math.max(...values))}`;
      const label=`${c.name} ${n} · ${names[id]} ${valueText}${suffix}${total?' 합':' /기'}`;
      const formula=total?`${c.base} × (${ranks.join('+')}) × ${fmt(m)} = ${fmt(val)}${suffix} · 추가 +${fmt(val-base)}${suffix}`:Array.from(new Set(ranks)).map(r=>`${c.base}${c.unit} × ${r} × ${fmt(m)} = ${fmt(Math.min(cap,c.base*r*m))}${suffix} (추가 +${fmt(Math.min(cap,c.base*r*m)-Math.min(cap,c.base*r))}${c.unit?'%p':''})`).join(' / ');
      const compact=total?`${c.base}×(${ranks.join('+')})×${fmt(m)}`:ranks.every(r=>r===ranks[0])?`${c.base}×${ranks[0]}×${fmt(m)}`:`${c.base}×등급×${fmt(m)}`;
      result.push({id,n,label,detail:`${compact} · 색 +${pct}%${id==='orange'?' · 치피 200%':''}`,fullDetail:`${formula} · 색 시너지 +${pct}% (${match})`});
    }
    return result;
  }
  unitDetails(u){
    const m=this.colorMultiplier(u)*this.rank(u), fmt=v=>Number(v.toFixed(2));
    const c=COLORS[u.colorId];
    const effects={red:`자신의 공격력 +${fmt(30*m)}%`,orange:`치명타 확률 ${fmt(Math.min(90,25*m))}% · 치명타 피해 200%`,yellow:`골드 획득 +${fmt(25*m)}%`,green:`본체 초당 체력 회복 +${fmt(1.2*m)}`,blue:`타격 적 이동속도 -${fmt(Math.min(80,30*m))}%`,purple:`연쇄 피해 ${fmt(50*m)}%`,rainbow:c.role};
    const shapeBonus=Math.round((this.shapeMultiplier(u)-1)*100);
    return `기본 DPS ${ATTACK_POWER[u.shape]}배 · ${SHOT_COUNT[u.shape]}${['pentagon','hexagon'].includes(u.shape)?'줄 관통 레이저':'발'} · ${effects[u.colorId]}${shapeBonus ? ` · 도형 공격력 +${shapeBonus}%` : ''}`;
  }
  levelGoal(u){return 20*Math.pow(1.25,(u.level||1)-1)*({triangle:1,square:2,pentagon:4,hexagon:8}[u.shape]||1);}
  gainUnitXp(u,amount){u.level=u.level||1;if(u.level>=10){u.xp=0;return;}u.xp=(u.xp||0)+amount;while(u.level<10&&u.xp>=this.levelGoal(u)){u.xp-=this.levelGoal(u);u.level++;}if(u.level===10)u.xp=0;}
  gainXp(amount){for(const u of this.units)this.gainUnitXp(u,amount);}
  applyMaterial(u,material){const result=mergeResult(u,material);if(!result)return false;if(result.evolution){u.shape=result.shape;u.level=1;u.xp=0;u.timer=.2;this.record(u);this.flash(u);}else this.gainUnitXp(u,result.xp);this.notify(result.evolution?`진화! ${unitName(u)} Lv.1`:`${unitName(u)} XP +${result.xp}`);return true;}
  record(u){this.engine.recordUnit(u);}
  flash(u){this.recruitEffects.push({x:u.x,y:u.y,color:COLORS[u.colorId]?.hex||'#fff',time:this.engine.state.elapsedTime});this.engine.playTone(660,.15,'triangle',.035,1100);}
  notify(message){this.message=message;this.messageTime=this.engine.state.elapsedTime;}
  select(index){if(index<0||index>=this.units.length)return false;this.replaceTarget=null;this.selected=this.selected===index?-1:index;this.notify(this.selected>=0?`${this.units[index].slot+1}번 선택 · 적을 영입하면 성장 재료`:'선택 취소');return true;}
  armReplacement(){const u=this.units[this.selected];if(!u||this.units.length!==MAX_FLEET)return false;this.replaceTarget=u;this.notify(`${unitName(u)} 교체 대기 · 새 적을 터치하세요`);return true;}
  cancelReplacement(){this.replaceTarget=null;this.notify('교체 취소');}
  discard(index, expectedUnit){
    const e=this.engine;
    if(!e.running||e.state.paused||e.state.gameOver||!Number.isInteger(index)||index<0||index>=this.units.length)return false;
    const unit=this.units[index];
    if(!unit||(expectedUnit&&unit!==expectedUnit))return false;
    this.units.splice(index,1);
    this.selected=-1;this.replaceTarget=null;
    this.notify(`${unitName(unit)} 부하 방출 · 빈 슬롯 확보`);
    return true;
  }
  merge(i,j){const e=this.engine;if(!e.running||e.state.paused||e.state.gameOver||!e.recruitmentUnlocked||i===j)return false;const a=this.units[i],b=this.units[j];if(!this.applyMaterial(a,b))return false;this.units.splice(j,1);this.selected=-1;this.replaceTarget=null;return true;}
  capture(enemy){
    const e=this.engine;if(!e.running||e.state.paused||e.state.gameOver||!e.recruitmentUnlocked||!enemy?.alive||enemy.isBoss||!e.enemies.includes(enemy))return false;
    if(!isCapturableEnemy(enemy)){if(enemy.colorId==='white')this.notify('흰색 잡졸은 영입 불가');return false;}
    const cost=this.captureCost(enemy);if(e.gold<cost){this.notify(`영입에 ${cost.toLocaleString('ko-KR')} GOLD 필요`);return false;}
    const pay=()=>{e.gold-=cost;this.captureCount++;enemy.alive=false;enemy.rewardGiven=true;e.enemies=e.enemies.filter(v=>v!==enemy);this.flash(enemy);};
    if(enemy.colorId==='rainbow'){
      const eligible=this.units.filter(u=>EVOLUTION[u.shape]);if(!eligible.length){this.notify('혜성 진화 대상 없음');return false;}
      const u=eligible[Math.floor(Math.random()*eligible.length)];pay();u.shape=EVOLUTION[u.shape];u.level=1;u.xp=0;u.timer=.2;this.record(u);this.selected=-1;this.replaceTarget=null;this.notify('혜성 진화! '+unitName(u));return true;
    }
    const u={shape:enemy.shape,colorId:enemy.colorId,x:enemy.x,y:enemy.y,level:1,xp:0,timer:.2,healTimer:0};
    if(!SHAPES[u.shape]||!COLORS[u.colorId])return false;
    const full=this.units.length>=MAX_FLEET,replaced=full&&this.units.includes(this.replaceTarget)?this.replaceTarget:null;
    // Explicit selection can feed any rank; automatic mode only consumes matching color and shape.
    const selected=this.units[this.selected];
    let materialTarget=null;
    if(!replaced&&selected){if(!mergeResult(selected,u)){this.notify('Lv.10은 동일 도형으로만 진화 · 육각 MAX');return false;}materialTarget=selected;}
    else if(!replaced&&this.autoMergeEnabled){materialTarget=this.units.filter(v=>v.shape===u.shape&&v.colorId===u.colorId&&mergeResult(v,u)).sort((a,b)=>(b.level||1)-(a.level||1))[0]||null;}
    if(materialTarget){pay();this.applyMaterial(materialTarget,u);this.selected=-1;this.replaceTarget=null;return true;}
    if(full&&!replaced){this.notify('슬롯 선택 후 재료 영입 또는 교체');return false;}
    this.ensureSlots();u.slot=replaced?replaced.slot:Array.from({length:MAX_FLEET},(_,i)=>i).find(i=>!this.units.some(v=>v.slot===i));
    pay();if(replaced)this.units[this.units.indexOf(replaced)]=u;else this.units.push(u);
    this.selected=-1;this.replaceTarget=null;this.record(u);this.message='';this.positionUnits();return true;
  }
  captureAt(x,y,tolerance=14){
    const candidates=this.engine.enemies.filter(e=>e.alive&&!e.isBoss).map((e,i)=>({e,i,d:Math.hypot(e.x-x,e.y-y)}));
    const inside=({e,d})=>{
      const n=SHAPES[e.shape]?.sides||0;
      if(!n)return d<=e.radius;
      const vertices=Array.from({length:n},(_,k)=>{const a=k*Math.PI*2/n-Math.PI/2+(n===4?Math.PI/4:0);return [e.x+Math.cos(a)*e.radius,e.y+Math.sin(a)*e.radius];});
      let sign=0;
      for(let k=0;k<n;k++){const [ax,ay]=vertices[k],[bx,by]=vertices[(k+1)%n];const cross=(bx-ax)*(y-ay)-(by-ay)*(x-ax);if(Math.abs(cross)<1e-8)continue;const next=Math.sign(cross);if(sign&&next!==sign)return false;sign=next;}
      return true;
    };
    const starter=candidates.find(({e,d})=>e.recruitTutorial&&e.recruitShield>0&&d<=e.radius+tolerance);if(starter)return this.capture(starter.e);
    const hits=candidates.filter(inside);
    if(hits.length)return this.capture(hits[hits.length-1].e); // last drawn enemy is visible on top
    const nearby=candidates.filter(({e,d})=>isCapturableEnemy(e)&&d<=e.radius+tolerance).sort((a,b)=>a.d-b.d);
    if(nearby.length>1&&nearby[1].d-nearby[0].d<8){this.notify('적이 겹쳐 있습니다 · 몸통을 정확히 터치하세요');return false;}
    return nearby.length?this.capture(nearby[0].e):false;
  }
  strike(u,target,damage,offset=0){if(!target.alive)return;target.takeDamage(damage);if(!target.alive)this.engine.awardEnemy(target);const angle=Math.atan2(target.y-u.y,target.x-u.x)+Math.PI/2;const ox=Math.cos(angle)*offset,oy=Math.sin(angle)*offset;this.effects.push({x:u.x+ox,y:u.y+oy,tx:target.x+ox,ty:target.y+oy,color:COLORS[u.colorId].hex,until:this.engine.state.elapsedTime+.17});}
  fireBeam(u,target,damage,c,offset){
    const e=this.engine,a=Math.atan2(target.y-u.y,target.x-u.x),dx=Math.cos(a),dy=Math.sin(a);
    const x=u.x-dy*offset,y=u.y+dx*offset,range=Math.hypot(e.width,e.height)+200;
    const candidates=e.enemies.filter(v=>v.alive&&!v.isComet&&!(v.recruitShield>0)).map(v=>{const px=v.x-x,py=v.y-y;return {v,d:px*dx+py*dy,side:Math.abs(px*dy-py*dx)};}).filter(({v,d,side})=>d>=0&&d<=range&&side<=v.radius+4).sort((a,b)=>a.d-b.d);
    for(const {v} of candidates){if(!v.alive)continue;this.applyHitEffect(u.colorId,c,v);v.takeDamage(damage);if(!v.alive)e.awardEnemy(v);this.chainAttack(u.colorId,c,v,damage);}
    this.effects.push({x,y,tx:x+dx*range,ty:y+dy*range,color:COLORS[u.colorId].hex,until:e.state.elapsedTime+.17});
  }
  applyHitEffect(colorId,c,target){
    if(colorId==='blue')target.addStatusEffect({id:'slow',duration:1.5,value:Math.min(.8,.3*c)});
  }
  chainAttack(colorId,c,target,damage){
    if(colorId!=='purple')return;
    const v=this.engine.enemies.find(v=>v!==target&&v.alive&&!v.isComet&&!(v.recruitShield>0)&&Math.hypot(v.x-target.x,v.y-target.y)<180);
    if(v)this.strike({...target,colorId},v,damage*.5*c);
  }
  update(dt){
    const e=this.engine,t=e.state.elapsedTime;
    this.effects=this.effects.filter(f=>f.until>t);this.recruitEffects=this.recruitEffects.filter(f=>t-f.time<.45);
    this.healEffects=this.healEffects.filter(f=>t-f.time<.95);
    this.positionUnits();const units=this.units;
    for(let i=0;i<units.length;i++){
      const u=units[i],c=this.colorMultiplier(u)*this.rank(u);
      // Each green unit heals once per second and shows only actual HP restored.
      if(u.colorId==='green'){
        u.healTimer=(u.healTimer||0)+dt;
        while(u.healTimer+1e-9>=1){
          u.healTimer=Math.max(0,u.healTimer-1);
          const before=e.player.hp;
          e.player.heal(1.2*c);
          const actual=e.player.hp-before;
          if(actual>0.0001)this.healEffects.push({x:u.x,y:u.y,amount:actual,time:t});
        }
      }
      u.timer-=dt;if(u.timer>0)continue;
      const range=fleetRange(e);
      const targets=e.enemies.filter(v=>v.alive&&!v.isComet&&!(v.recruitShield>0)&&Math.hypot(v.x-u.x,v.y-u.y)<=range).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y));
      if(!targets.length)continue;
      const count=SHOT_COUNT[u.shape]||1;
      let baseDamage=BASE_DAMAGE*(1+e.shopLevels.damage*.12)*(1+(e.shopLevels.fleetDamage||0)*.1)*this.shapeMultiplier(u)*ATTACK_POWER[u.shape]*(1+((u.level||1)-1)*.1)/count;
      if(u.colorId==='red')baseDamage*=1+.3*c;
      for(let shot=0;shot<count;shot++){
        const live=targets.filter(v=>v.alive);if(!live.length)break;
        const target=targets[shot%targets.length]?.alive?targets[shot%targets.length]:live[0];
        let damage=baseDamage;
        if(u.colorId==='orange'&&Math.random()<Math.min(.9,.25*c))damage*=2;
        if(['pentagon','hexagon'].includes(u.shape)){
          this.fireBeam(u,target,damage,c,(shot-(count-1)/2)*7);
        }else{
          const angle=Math.atan2(target.y-u.y,target.x-u.x), offset=(shot-(count-1)/2)*10;
          const x=u.x-Math.sin(angle)*offset,y=u.y+Math.cos(angle)*offset;
          const projectile=new Projectile({x,y,target,damage,speed:620,radius:8,color:u.colorId==='black'?'#a6abc8':COLORS[u.colorId].hex,lifetime:(range+20)/620,piercing:0});
          projectile.fleetHit={colorId:u.colorId,power:c};
          e.weaponManager.projectiles.push(projectile);
        }
      }
      u.timer=attackInterval(u);
    }
  }
  draw(ctx){const e=this.engine;for(const u of this.units)drawDockedUnit(ctx,u,e);for(const f of this.recruitEffects){const age=(e.state.elapsedTime-f.time)/.45;ctx.save();ctx.globalAlpha=Math.max(0,1-age);ctx.strokeStyle=f.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x,f.y,20+age*65,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.fillStyle=f.color;ctx.fillRect(f.x+Math.cos(a)*(18+age*45),f.y+Math.sin(a)*(18+age*45),5,5);}ctx.restore();}ctx.save();for(const f of this.effects){ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.tx,f.ty);ctx.stroke();}ctx.restore();
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 34px sans-serif';ctx.fillStyle='#68ff9c';ctx.strokeStyle='#07180f';ctx.lineWidth=5;ctx.lineJoin='round';
    for(const f of this.healEffects){const age=e.state.elapsedTime-f.time;ctx.globalAlpha=Math.min(1,Math.max(0,(.95-age)/.25));const text='+'+Number(f.amount.toFixed(2));const y=f.y-25-age*65;ctx.strokeText(text,f.x,y);ctx.fillText(text,f.x,y);}
    ctx.restore();}
}
