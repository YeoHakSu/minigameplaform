// Daily challenges share the reward/tier contract, not the campaign combat loop.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const tierLevel=raw=>clamp(Math.floor(Number(raw)||1),1,10);
export const CHALLENGES=Object.freeze([
 Object.freeze({type:'crate',limit:20,goal:2,title:'빛나는 보급 상자',objective:'빛나는 상자를 세 개 중에서 두 번 고르세요.'}),
 Object.freeze({type:'weak',limit:24,goal:3,title:'노출된 약점',objective:'장갑이 열릴 때 노출된 약점을 세 번 명중시키세요.'}),
 Object.freeze({type:'route',limit:26,goal:1,title:'이중 영역 표적',objective:'두 훈련 영역이 모두 열려 있는 방향으로 발사해 표적을 파괴하세요.'}),
 Object.freeze({type:'drones',limit:25,goal:2,title:'보급 드론 호위',objective:'습격을 막아 드론 세 기 중 두 기 이상을 지키세요.'}),
 Object.freeze({type:'repair',limit:25,goal:100,title:'긴급 기체 수리',objective:'습격을 두 번 막고 수리율을 100%까지 채우세요.'})
]);
export function challengeFor(kind,difficulty=1){
 const row=CHALLENGES[kind];if(!row)return null;
 return {...row,kind,tier:tierLevel(difficulty)};
}
const hash=(seed,n)=>{let x=(seed+Math.imul(0x9e3779b9,n+1))|0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;};
function pick(seed,n,count){return hash(seed,n)%count;}
function nextTarget(s,step,count){const raw=pick(s.seed,step,count);return raw===s.lastTarget?(raw+1+pick(s.seed,step+151,count-1))%count:raw;}
function wavesFor(s){
 const tier=s.config.tier,isRepair=s.config.type==='repair';
 const waves=[];
 const count=isRepair?6+Math.floor((tier-1)/2):9+Math.floor((tier-1)/2);
 const first=isRepair?2600:1700, last=22600;
 const spacing=(last-first)/(count-1),warn=(isRepair?1460:1580)-(tier-1)*40;
 for(let i=0;i<count;i++){
  const at=Math.round(first+spacing*i), lane=isRepair?0:(i+pick(s.seed,200+Math.floor(i/3),3))%3;
  waves.push({id:i,lane,at,hit:at+warn});
 }
 return waves;
}
export function startChallenge(config,id,seed=0){
 if(!config)return null;
 const s={config,id,seed:Number(seed)>>>0,ms:0,result:null,count:0,roundAt:0,lastTarget:-1,lastRepair:-1000,
  drones:[2,2,2],health:3,blocked:0,doneAttacks:[],waves:[],shot:null,feedback:null};
 if(config.type==='drones'||config.type==='repair')s.waves=wavesFor(s);
 return s;
}
const result=(s,won,reason)=>({...s,result:{won,reason}});
export const aliveDroneCount=s=>s.drones.filter(hp=>hp>0).length;
export const activeAttack=(s,lane)=>s.waves.find(w=>w.lane===lane&&s.ms>=w.at&&s.ms<w.hit&&!s.doneAttacks.includes(w.id));
export function crateTarget(s){
 if(s.ms<s.roundAt||s.result)return -1;
 return nextTarget(s,10+s.count*110,3);
}
export function weakView(s){
 const period=3190-(s.config.tier-1)*65,window=1770-(s.config.tier-1)*63;
 if(s.ms<s.roundAt||s.result)return {target:Math.max(0,s.lastTarget),open:false};
 const t=s.ms-s.roundAt,i=Math.floor(t/period);
 return {target:nextTarget(s,50+s.count*40+i,3),open:t%period>=period-window};
}
export function routeView(s){
 if(s.shot?.view)return s.shot.view;
 const period=6100-(s.config.tier-1)*300,step=Math.floor(s.ms/period);
 const correct=pick(s.seed,370+step,4),direction=pick(s.seed,490+step,2)?1:3;
 return {correct,inner:[correct,(correct+direction)%4],outer:[correct,(correct+4-direction)%4]};
}
export const repairSteps=s=>8+Math.floor((s.config.tier-1)/3);
export const repairPercent=s=>Math.min(100,Math.floor(s.count*100/repairSteps(s)));

// Call with elapsed wall-clock milliseconds on every frame AND before each input.
export function advanceChallenge(s,elapsed){
 if(!s||s.result)return s;
 const deadline=s.config.limit*1000;
 const ms=clamp(Number(elapsed)||0,s.ms,deadline);
 s={...s,ms};
 if(s.waves.length){
  for(const attack of s.waves){
   if(attack.hit>ms||s.doneAttacks.includes(attack.id))continue;
   s.doneAttacks=[...s.doneAttacks,attack.id];
   if(s.config.type==='drones'){
    s.drones=s.drones.map((hp,i)=>i===attack.lane?Math.max(0,hp-1):hp);
    if(aliveDroneCount(s)<s.config.goal)return result({...s,ms:attack.hit},false,'destroyed');
   }else{
    s.health--;
    if(s.health<1)return result({...s,ms:attack.hit},false,'destroyed');
   }
  }
 }
 if(s.shot&&s.shot.at<=ms){
  if(s.shot.hits)return result({...s,count:1,ms:s.shot.at},true,'objective');
  s={...s,shot:null,feedback:'routeMiss'};
 }
 if(ms>=deadline)return s.config.type==='drones'&&aliveDroneCount(s)>=s.config.goal?result(s,true,'objective'):result(s,false,'timeout');
 return s;
}
export function actChallenge(state,choice,elapsed){
 const s=advanceChallenge(state,elapsed);
 if(!s||s.result)return s;
 switch(s.config.type){
  case 'crate':{
   const target=crateTarget(s);if(target<0||!Number.isInteger(choice)||choice<0||choice>2)return s;
   if(choice!==target)return result(s,false,'crateMiss');
   const next={...s,count:s.count+1,roundAt:s.ms+Math.max(280,620-(s.config.tier-1)*32),lastTarget:target,feedback:'hit'};
   return next.count>=s.config.goal?result(next,true,'objective'):next;
  }
  case 'weak':{
   const {target,open}=weakView(s);
   if(!open||choice!==target)return {...s,feedback:'shielded'};
   const next={...s,count:s.count+1,roundAt:s.ms+260,lastTarget:target,feedback:'hit'};
   return next.count>=s.config.goal?result(next,true,'objective'):next;
  }
  case 'drones':{
   if(!Number.isInteger(choice)||!s.drones[choice])return s;
   const attack=activeAttack(s,choice);
   return attack?{...s,doneAttacks:[...s.doneAttacks,attack.id],feedback:'intercepted'}:s;
  }
  case 'repair':{
   if(choice==='defend'){
    const attack=activeAttack(s,0);
    if(!attack)return s;
    const next={...s,blocked:s.blocked+1,doneAttacks:[...s.doneAttacks,attack.id],feedback:'intercepted'};
    return next.blocked>=2&&repairPercent(next)===100?result(next,true,'objective'):next;
   }
   if(choice!=='repair'||s.count>=repairSteps(s)||s.ms-s.lastRepair<620+(s.config.tier-1)*24)return s;
   const next={...s,count:s.count+1,lastRepair:s.ms,feedback:'repaired'};
   return next.blocked>=2&&repairPercent(next)===100?result(next,true,'objective'):next;
  }
  case 'route':{
   if(s.shot||!Number.isInteger(choice)||choice<0||choice>3)return s;
   const view=routeView(s);
   return {...s,shot:{lane:choice,hits:view.correct===choice,view,at:s.ms+320},feedback:null};
  }
  default:return s;
 }
}
