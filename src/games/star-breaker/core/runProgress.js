export const FREE_SPEEDS=Object.freeze([.5,1,2,3]);
export function allowedSpeed(value){return FREE_SPEEDS.includes(value)?value:1;}
export function advanceFrame(engine,dt){const speed=engine.availableSpeeds?allowedRunSpeed(engine.speed,engine.lifeClaims):allowedSpeed(engine.speed);const steps=Math.ceil(speed);for(let i=0;i<steps;i++){if(engine.state.paused||engine.state.gameOver||!engine.running)break;engine.update(dt*speed/steps);}}
export const lifeGoal=earned=>Math.ceil(100*Math.pow(1.6,Math.max(0,earned||0))-1e-9);
export const lifePower=used=>Math.pow(2,Math.max(0,used||0));
export const lifeChargeFor=type=>({normal:1,fast:2,tank:3,boss:25}[type]??1);
export function addLifeCharge(state,amount){state.lifeCharge+=Math.max(0,amount);while(state.lifeCharge>=lifeGoal(state.livesEarned)){state.lifeCharge-=lifeGoal(state.livesEarned);state.livesEarned++;state.lives++;}}
export function spendLife(state){if(state.lives<1)return false;state.lives--;state.livesUsed++;return true;}

export const REVIVE_INVULNERABILITY=10;
export const SET_COLORS=['red','orange','yellow','green','blue','purple'];
export const SET_SHAPES=['triangle','square','pentagon','hexagon'];
export const MAX_LIVES=10;
export const LIFE_SET_VERSION=2;
const req=(color=null,shape=null,minRank=0,level=0)=>({color,shape,minRank,level});
const repeat=(n,r)=>Array.from({length:n},()=>({...r}));
export const LIFE_SETS=[
 ...SET_SHAPES.map((shape,i)=>({id:'shape:'+shape,name:['삼각 마스터','사각 마스터','오각 마스터','육각 마스터'][i],description:'해당 도형의 모든 색상 수집',hidden:false,mode:'collection',requirements:SET_COLORS.map(c=>req(c,shape)),reward:1})),
 {id:'elite',name:'최정예 함대',description:'육각형 Lv.10 6기 동시 보유 · 색상 무관',mode:'fleet',requirements:repeat(6,req(null,'hexagon',0,10)),reward:1},
 {id:'berserker',name:'광전사',description:'빨강 3기 + 주황 3기 · 등급 무관',hidden:true,mode:'fleet',requirements:[...repeat(3,req('red')),...repeat(3,req('orange'))],reward:1},
 {id:'gold',name:'황금 제국',description:'노랑 6기 · 등급 무관',hidden:true,mode:'fleet',requirements:repeat(6,req('yellow')),reward:1},
 {id:'shield',name:'불멸의 방패',description:'초록 사각형 이상 3기 + 파랑 사각형 이상 3기',hidden:true,mode:'fleet',requirements:[...repeat(3,req('green',null,2)),...repeat(3,req('blue',null,2))],reward:1},
 {id:'abyss',name:'보라색 심연',description:'보라 6기 · 네 도형 등급 모두 포함',hidden:true,mode:'fleet',requirements:[...SET_SHAPES.map(s=>req('purple',s)),...repeat(2,req('purple'))],reward:1},
 {id:'order',name:'완벽한 질서',description:'서로 다른 색상의 오각형 6기 동시 보유',hidden:true,mode:'fleet',requirements:SET_COLORS.map(c=>req(c,'pentagon')),reward:1}
];
function matches(u,r){return (!r.color||u.colorId===r.color)&&(!r.shape||u.shape===r.shape)&&(!r.minRank||SET_SHAPES.indexOf(u.shape)+1>=r.minRank)&&(!r.level||(u.level||1)>=r.level);}
function fleetLights(requirements,units){
 const owners=Array(units.length).fill(-1);
 function assign(i,seen){for(let j=0;j<units.length;j++){if(seen.has(j)||!matches(units[j],requirements[i]))continue;seen.add(j);if(owners[j]===-1||assign(owners[j],seen)){owners[j]=i;return true;}}return false;}
 for(let i=0;i<requirements.length;i++)assign(i,new Set());
 return requirements.map((_,i)=>owners.includes(i));
}
export function collectionProgress(collection=new Set(),units=[],claims=new Set()){
 return LIFE_SETS.map(s=>{const current=s.mode==='collection'?s.requirements.map(r=>collection.has(r.color+':'+r.shape)):fleetLights(s.requirements,units);const claimed=claims.has(s.id);const lights=claimed?current.map(()=>true):current;return {...s,lights,count:lights.filter(Boolean).length,claimed};});
}
export function awardLifeSets(state){for(const s of collectionProgress(state.collection,state.fleet?.units||state.units||[],state.lifeClaims)){if(s.count!==s.requirements.length||state.lifeClaims.has(s.id))continue;if(state.livesEarned>=MAX_LIVES)break;state.lifeClaims.add(s.id);state.lives++;state.livesEarned++;}}
export function migrateLifeSets(state,version){if(version===LIFE_SET_VERSION)return;state.lifeClaims=new Set([...state.lifeClaims].filter(id=>LIFE_SETS.some(s=>s.id===id)));state.livesUsed=Math.min(MAX_LIVES,state.livesUsed);state.lives=Math.min(MAX_LIVES-state.livesUsed,state.lives);state.livesEarned=Math.min(MAX_LIVES,Math.max(state.lives+state.livesUsed,state.livesEarned));}
export function clearRevivalEnemies(engine){for(const e of [...engine.enemies])if(e.alive&&!e.isBoss&&e.type!=='boss'&&!e.isComet){e.hp=0;e.alive=false;e.rewardGiven=true;}engine.enemies=engine.enemies.filter(e=>e.alive);}

export const RECRUIT_TIME=45, MAX_TRIAL_LIVES=5;
export const TRIALS=Object.freeze([120,240,360,480,600].map((deadline,i)=>({id:i+1,deadline,duration:40+i*5,hp:Math.round(90*Math.pow(1.7,i)),color:['red','yellow','green','purple','indigo'][i],name:['힘의 시련','장갑의 시련','재생의 시련','소환의 시련','최후의 시련'][i]})));
const relicEffects={'shape:triangle':'2배속 해금','shape:square':'3배속 해금','shape:pentagon':'4배속 해금','shape:hexagon':'5배속 해금',elite:'부하 공격력 +50%',berserker:'모든 공격력 ×2',gold:'골드 획득 +100%',shield:'초당 최대 체력 1% 회복',abyss:'자동성장 해금',order:'부하 공격력 강화 해금',aim:'본체 공격력 +10%'};
export const RELICS=[{id:'aim',name:'조준의 눈',description:'빨강·파랑 부하 각 1기 동시 보유',mode:'fleet',hidden:false,requirements:[req('red'),req('blue')]},...LIFE_SETS.map(s=>s.id==='berserker'?{...s,description:'빨강 부하 6기 동시 보유',requirements:repeat(6,req('red'))}:s)].map(s=>({...s,effect:relicEffects[s.id]}));
export function relicProgress(collection=new Set(),units=[],claims=new Set()){return RELICS.map(s=>{const current=s.mode==='collection'?s.requirements.map(r=>collection.has(r.color+':'+r.shape)):fleetLights(s.requirements,units);const claimed=claims.has(s.id);const lights=claimed?current.map(()=>true):current;return {...s,lights,count:lights.filter(Boolean).length,claimed};});}
export function awardRelics(e){for(const s of relicProgress(e.collection,e.fleet?.units||[],e.lifeClaims))if(s.count===s.requirements.length)e.lifeClaims.add(s.id);}
export function runSpeeds(claims=new Set()){return [.5,1,...SET_SHAPES.map((s,i)=>claims.has('shape:'+s)?i+2:null).filter(v=>v!==null)];}
export function allowedRunSpeed(value,claims){return runSpeeds(claims).includes(value)?value:1;}
export function trialRows(e){return TRIALS.map(t=>{const status=e.trialStatus?.[t.id]||(e.state.elapsedTime>=t.deadline?'expired':'ready');return {...t,status,left:Math.max(0,Math.ceil((status==='active'?e.trialEnd:t.deadline)-e.state.elapsedTime))};});}
export function trialPower(used){return lifePower(Math.max(0,Math.min(MAX_TRIAL_LIVES,Math.floor(Number(used)||0))));}
