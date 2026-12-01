export const FREE_SPEEDS=Object.freeze([1,2,3]);
export function allowedSpeed(value){return FREE_SPEEDS.includes(value)?value:1;}
export function advanceFrame(engine,dt){const count=allowedSpeed(engine.speed);for(let i=0;i<count;i++){if(engine.state.paused||engine.state.gameOver||!engine.running)break;engine.update(dt);}}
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
export function clearRevivalEnemies(engine){for(const e of [...engine.enemies])if(e.alive&&!e.isBoss&&e.type!=='boss'&&!e.isComet){e.hp=0;engine.defeatEnemy(e);}engine.enemies=engine.enemies.filter(e=>e.alive);}
