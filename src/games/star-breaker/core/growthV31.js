// V31 persistent follower growth, capture, relics and daily dungeon economy.
export const BASIC=[
 ['red','다연장','#ff526a','여러 탄환 발사',40],
 ['orange','폭발','#ff9c45','범위 폭발',30],
 ['yellow','도탄','#ffdf52','적 사이 반사',18],
 ['green','분열','#56e58a','파편 탄환',10],
 ['homing','유도탄','#52e0da','적을 추적하는 탄환',5]
].map(([id,name,hex,role,weight])=>({id,name,hex,role,weight,effect:id}));
export const FUSIONS=[
 ['red','orange','carpet','융단 폭격','#ff7953','폭발 범위 중첩 시 추가 피해'],
 ['red','yellow','cross','교차 사격','#ffb65a','평행 탄환이 각각 명중하면 독립적으로 도탄'],
 ['red','green','multiply','기하급수 탄막','#e5b95e','평행 탄환이 적중 시 단계적으로 분열'],
 ['orange','yellow','chainblast','연쇄 폭격','#ffd778','도탄할수록 폭발 반경 증가'],
 ['orange','green','cluster','집속탄','#c9e76d','폭발 후 파편 각각 폭발'],
 ['yellow','green','chainsplit','연쇄 증식탄','#b7ff76','도탄할 때마다 파편 생성'],
 ['red','homing','seekvolley','추적 탄막','#52e0da','평행 발사 후 개별 추적'],['orange','homing','seekbomb','추적 폭탄','#52e0da','유도 탄환이 적중하면 폭발'],['yellow','homing','seekchain','연쇄 추적','#52e0da','도탄도 다음 적을 추적'],['green','homing','seeksplit','군집 미사일','#52e0da','분열된 탄환이 개별 추적']
].map(([a,b,id,name,hex,role])=>({a,b,id,name,hex,role,effect:id}));
export const FOLLOWERS=[...BASIC,...FUSIONS],FOLLOWER_BY_ID=Object.fromEntries(FOLLOWERS.map(m=>[m.id,m]));
// Preserve old follower IDs, experience, stars and formation when the heavy family is retired.
const retiredTypes={blue:'homing',focus:'seekvolley',megabomb:'seekbomb',accelerate:'seekchain',double:'seeksplit',seekheavy:'homing'};
export const FUSION_COST=stars=>1+nat(stars);
export const AREA_CHIPS=['expand','double','triple'];
export const AREA_NAMES={expand:'영역 확장 칩',double:'이중 영역 칩',triple:'삼중 영역 칩'};
export function equipAreaChip(raw,slot,kind,now=Date.now()){const p=normalizeGrowth(raw,now);if(!Number.isInteger(slot)||slot<0||slot>=6||!AREA_CHIPS.includes(kind)||!p.areaInventory[kind]||p.areaSlots[slot]===kind)return p;const old=p.areaSlots[slot];if(old)p.areaInventory[old]++;p.areaInventory[kind]--;p.areaSlots[slot]=kind;return p;}
export function removeAreaChip(raw,slot,now=Date.now()){const p=normalizeGrowth(raw,now),old=p.areaSlots[slot];if(old){p.areaInventory[old]++;p.areaSlots[slot]=null;}return p;}
export const RELIC_TYPES=[
 ['damage','파괴의 핵','공격력',.025],['speed','가속의 톱니','공격속도',.02],['hp','수호의 장갑','최대 체력',.025],['heal','재생 회로','초당 최대 체력 회복',.001],['crit','정밀 조준기','치명타 확률',.005],['critDamage','증폭 장치','치명타 피해',.04],['gold','황금 동력기','골드 획득량',.025],['discount','효율 회로','강화 비용 감소',.01],['xp','성장의 엔진','부하 경험치 획득량',.05],['capture','수집의 레이더','포획 대상 출현률',.03]
];
// V47 equipment: one option per part; retain the strongest roll for each part/option.
export const PARTS=[['reactor','동력로','◉'],['barrel','포신','╋'],['drive','추진기','➤'],['armor','장갑판','⬟'],['sensor','센서','◎'],['circuit','회로','⚙'],['battery','축전기','▣'],['module','제어 모듈','◇']];
export const OPTION_RANGES=Object.fromEntries(RELIC_TYPES.map(([id,, ,step])=>[id,[Math.max(1,Math.round(step*10000*.4)),Math.round(step*10000*4)]]));
const optionKeys=RELIC_TYPES.map(r=>r[0]);
export function normalizeParts(raw){
 const p=raw||{},parts=Array.from({length:8},(_,i)=>Object.fromEntries(optionKeys.flatMap(k=>{const v=Number(p.partInventory?.[i]?.[k]),[min,max]=OPTION_RANGES[k];return Number.isFinite(v)&&v>=min?[[k,Math.min(max,Math.floor(v))]]:[];}))),equipped=Array.from({length:8},(_,i)=>parts[i][p.partEquipped?.[i]]?p.partEquipped[i]:null);
 let refund=0;
 if(!p.partsV47){
  const legacy=RELIC_TYPES.map(([id,,,step])=>({id,count:nat(p.relics?.[id]),value:Math.round(nat(p.relics?.[id])*step*10000)})).filter(x=>x.count>0).sort((a,b)=>b.count-a.count);
  refund=legacy.reduce((s,v)=>s+v.count,0);
  // Retain as much old equipment power as the eight new slots permit. Refund every old draw once.
  let slot=0;for(const v of legacy){if(slot>=8)break;const [min,max]=OPTION_RANGES[v.id];parts[slot][v.id]=Math.max(min,Math.min(max,v.value));equipped[slot++]=v.id;}
 }
 return {partsV47:true,partInventory:parts,partEquipped:equipped,partDraws:nat(p.partDraws),partRecycled:nat(p.partRecycled),partMigrationRefund:nat(p.partMigrationRefund)+refund,relicTickets:nat(p.relicTickets)+refund};
}
export function partTotals(raw){const p=raw?.partsV47?raw:normalizeParts(raw),out=Object.fromEntries(optionKeys.map(k=>[k,0]));for(let i=0;i<8;i++){const k=p.partEquipped?.[i],v=p.partInventory?.[i]?.[k];if(optionKeys.includes(k)&&Number.isFinite(v))out[k]+=Math.min(OPTION_RANGES[k][1],Math.max(0,v))/10000;}return out;}
export function equipPart(raw,slot,key,now=Date.now()){const p=normalizeGrowth(raw,now);if(Number.isInteger(slot)&&slot>=0&&slot<8&&(key===null||p.partInventory[slot][key]))p.partEquipped[slot]=key;return p;}
export function drawParts(raw,count=1,now=Date.now(),random=Math.random){
 const p=normalizeGrowth(raw,now),n=Math.min(1000,p.relicTickets,nat(count)),summary={count:n,improved:0,recycled:0,last:null};
 const roll=()=>Math.min(.999999999,Math.max(0,Number(random())||0));
 for(let i=0;i<n;i++){
  const slot=Math.floor(roll()*8),key=optionKeys[Math.floor(roll()*10)],[min,max]=OPTION_RANGES[key],v=min+Math.floor((max-min+1)*roll()**3),old=p.partInventory[slot][key]||0;
  p.relics[key]=Math.max(1,p.relics[key]||0);summary.last={slot,key,value:v};if(v>old){p.partInventory[slot][key]=v;summary.improved++;if(old)summary.recycled++;if(!p.partEquipped[slot])p.partEquipped[slot]=key;}else summary.recycled++;
 }
 p.relicTickets-=n;p.partDraws+=n;p.partRecycled+=summary.recycled;p.coins+=summary.recycled;p.lastPartDraw=summary;return p;
}
export const DUNGEONS=[
 {name:'장비 보급고',reward:'장비 뽑기권',mode:'boss',desc:'제한시간 내 보스 처치',legacyKind:0},
 {name:'연구 기지',reward:'연구 포인트',mode:'kills',desc:'제한시간 내 목표 적 처치',legacyKind:1},
 {name:'보급 기지',reward:'골드',mode:'survive',desc:'제한시간 동안 생존',legacyKind:3}
];
export const dungeonId=(difficulty,index)=>(difficulty-1)*5+DUNGEONS[index].legacyKind+1;
export const CAPTURE_LEVELS=[1,11,31,61];
export const SHAPES=['triangle','square','pentagon','hexagon'],SHAPE_LABELS=['삼각형','사각형','오각형','육각형'];
const nat=n=>Math.max(0,Math.floor(Number(n)||0)),cap=(n,m)=>Math.min(m,nat(n));
export const SHOP_PRICE=300,TIME_INTERVAL=1800000,TIME_REWARD=10,TIME_CAP=48,SHARD_COST=10;
export const ascensionCost=stars=>5000*(Math.max(0,Math.floor(Number(stars)||0))+1);
export const xpAt=lv=>Math.max(0,25*(lv-1)*lv),ASCEND_XP=xpAt(100);
export const followerLevel=xp=>Math.min(100,Math.floor((1+Math.sqrt(1+4*nat(xp)/25))/2));
export const followerShape=xp=>SHAPES[followerLevel(xp)<=10?0:followerLevel(xp)<=30?1:followerLevel(xp)<=60?2:3];
export const growthDay=now=>new Date(now+9*3600000).toISOString().slice(0,10);
export function normalizeGrowth(raw,now=Date.now()){
 const p=raw||{},seen=new Set(),followers=(Array.isArray(p.followers)?p.followers:[]).map(u=>u?{...u,type:retiredTypes[u.type]||u.type}:u).filter(u=>u&&FOLLOWER_BY_ID[u.type]&&typeof u.id==='string'&&!seen.has(u.id)&&seen.add(u.id)).map(u=>({id:u.id,type:u.type,xp:cap(u.xp,ASCEND_XP),stars:cap(u.stars,1000)})),valid=new Set(followers.map(u=>u.id)),equipped=[];
 for(const id of (Array.isArray(p.equipped)?p.equipped:[]))if(valid.has(id)&&!equipped.includes(id)&&equipped.length<6)equipped.push(id);
 const formation=Array(6).fill(null);for(let i=0;i<6;i++){const id=p.formation?.[i];if(equipped.includes(id)&&!formation.includes(id))formation[i]=id;}for(const id of equipped)if(!formation.includes(id))formation[formation.indexOf(null)]=id;
 const day=growthDay(now),daily=p.day===day;
 return {...p,version:31,followers,equipped,formation,fusionCores:nat(p.fusionCores),areaInventory:Object.fromEntries(AREA_CHIPS.map(k=>[k,nat(p.areaInventory?.[k])])),areaSlots:Array.from({length:6},(_,i)=>AREA_CHIPS.includes(p.areaSlots?.[i])?p.areaSlots[i]:null),shards:Object.fromEntries(BASIC.map(m=>[m.id,nat(p.shards?.[m.id])+(m.id==='homing'?nat(p.shards?.blue):0)])),relics:Object.fromEntries(RELIC_TYPES.map(([id])=>[id,nat(p.relics?.[id])])),...normalizeParts(p),ascensionStones:nat(p.ascensionStones),coins:nat(p.coins),timeMark:Number.isFinite(p.timeMark)&&p.timeMark<=now?p.timeMark:now,serial:nat(p.serial),day,used:Array.from({length:5},(_,i)=>daily?cap(p.used?.[i],2):0),clears:Array.from({length:5},(_,i)=>cap(p.clears?.[i],10)),ledger:{...(p.ledger||{})},dungeonRuns:{...(p.dungeonRuns||{})},discoveries:[...new Set((p.discoveries||[]).map(id=>retiredTypes[id]||id).filter(id=>FOLLOWER_BY_ID[id]))]};
}
export function relicEffects(raw){
 const r=partTotals(raw),v=id=>r[id]||0;
 return {damage:1+v('damage'),speed:v('speed'),hp:v('hp'),heal:v('heal'),crit:Math.min(.8,v('crit')),critDamage:v('critDamage'),gold:1+v('gold'),discount:Math.min(.75,v('discount')),xp:1+v('xp'),capture:1+Math.min(4,v('capture')),slow:0,boss:0,chain:0};
}
export function shapeRates(stage,boost=1){const a=[[1,.5,0,0,0],[10,.8,0,0,0],[11,.8,.1,0,0],[25,1,.3,0,0],[26,1,.3,.05,0],[40,1.2,.5,.15,0],[41,1.2,.5,.15,.02],[50,1.5,.7,.3,.1]],s=Math.max(1,Math.min(50,stage||1)),i=a.findIndex(x=>x[0]>=s),b=a[i],c=a[Math.max(0,i-1)],t=b[0]===c[0]?0:(s-c[0])/(b[0]-c[0]);return b.slice(1).map((n,j)=>(c[j+1]+(n-c[j+1])*t)*boost*.2);}
export function colorRates(stage=1){const t=(Math.max(1,Math.min(50,stage))-1)/49;return [37-10*t,29-4*t,17+4*t,10+5*t,7+5*t];}
export function rollColor(stage=1,random=Math.random){let r=random()*100;const weights=colorRates(stage);for(let i=0;i<BASIC.length;i++){r-=weights[i];if(r<0)return BASIC[i].id;}return BASIC.at(-1).id;}
export function rollCapture(stage,boost=1,random=Math.random,dungeon=false){let r=random()*100;const rates=dungeon?[18,9,4,1]:shapeRates(stage,boost);for(let i=0;i<4;i++){r-=rates[i];if(r<0)return {shape:SHAPES[i],colorId:rollColor(dungeon?Math.max(25,stage):stage,random),capturable:true};}return {shape:'circle',colorId:'white',capturable:false};}
export function collectTime(raw,now=Date.now()){const p=normalizeGrowth(raw,now),ticks=Math.floor((now-p.timeMark)/TIME_INTERVAL);if(ticks>0){p.coins+=Math.min(TIME_CAP,ticks)*TIME_REWARD;p.timeMark+=ticks*TIME_INTERVAL;}return p;}
export function addFollower(p,type,xp=0,stars=0){const id='v31-'+(++p.serial);p.followers.push({id,type,xp:cap(xp,ASCEND_XP),stars});p.discoveries=[...new Set([...p.discoveries,type])];if(p.equipped.length<6){p.equipped.push(id);if(p.formation)p.formation[p.formation.indexOf(null)]=id;}p.lastFollower=type;return p;}
export function acquireFollower(raw,type,now=Date.now()){const p=normalizeGrowth(raw,now);if(!BASIC.some(m=>m.id===type)||p.shards[type]<SHARD_COST)return p;p.shards[type]-=SHARD_COST;return addFollower(p,type);}
export function buyFollower(raw,now=Date.now(),random=Math.random){const p=collectTime(raw,now);if(p.coins<SHOP_PRICE)return p;p.coins-=SHOP_PRICE;return addFollower(p,rollColor(1,random));}
export function equipFollower(raw,id,now=Date.now()){const p=normalizeGrowth(raw,now);if(!p.followers.some(u=>u.id===id))return p;if(p.equipped.includes(id)){p.equipped=p.equipped.filter(x=>x!==id);p.formation=p.formation.map(x=>x===id?null:x);}else if(p.equipped.length<6){p.equipped.push(id);p.formation[p.formation.indexOf(null)]=id;}return p;}
export function setFollowerSlot(raw,id,slot,now=Date.now()){const p=normalizeGrowth(raw,now);if(!Number.isInteger(slot)||slot<0||slot>=6||!p.followers.some(u=>u.id===id))return p;const old=p.formation.indexOf(id),target=p.formation[slot];if(old>=0)p.formation[old]=target;p.formation[slot]=id;p.equipped=p.formation.filter(Boolean);return p;}
export function fusionPreview(raw,a,b){const p=normalizeGrowth(raw),x=p.followers.find(u=>u.id===a),y=p.followers.find(u=>u.id===b);if(!x||!y||a===b||x.stars!==y.stars)return null;const m=FUSIONS.find(v=>[x.type,y.type].includes(v.a)&&[x.type,y.type].includes(v.b));return m?{type:m.id,xp:Math.floor((x.xp+y.xp)/2),stars:x.stars}:null;}
export function fuseFollowers(raw,a,b,now=Date.now()){const p=normalizeGrowth(raw,now),f=fusionPreview(p,a,b);if(!f||p.fusionCores<FUSION_COST(f.stars))return p;p.fusionCores-=FUSION_COST(f.stars);p.followers=p.followers.filter(u=>u.id!==a&&u.id!==b);p.equipped=p.equipped.filter(id=>id!==a&&id!==b);p.formation=p.formation.map(id=>id===a||id===b?null:id);return addFollower(p,f.type,f.xp,f.stars);}
export function ascendFollower(raw,id,now=Date.now()){const p=normalizeGrowth(raw,now),u=p.followers.find(v=>v.id===id);if(u&&u.xp>=ASCEND_XP&&u.stars<1000&&p.coins>=ascensionCost(u.stars)&&p.ascensionStones>=1){p.ascensionStones--;p.coins-=ascensionCost(u.stars);u.xp=0;u.stars++;}return p;}
export function drawRelic(raw,now=Date.now(),random=Math.random){return drawParts(raw,1,now,random);}
export function dungeonInfo(id){const n=nat(id);if(n<1||n>50)return null;const kind=(n-1)%5,difficulty=1+Math.floor((n-1)/5),d=DUNGEONS.find(x=>x.legacyKind===kind);if(!d)return null;return {...d,id:n,kind,difficulty,time:60,goal:d.mode==='kills'?25+difficulty*10:0,amount:kind===0?60*difficulty:kind===1?30*difficulty:100*difficulty};}
export function dungeonAllowed(raw,id,now=Date.now(),sweep=false){const p=normalizeGrowth(raw,now),d=dungeonInfo(id);return !!d&&p.used[d.kind]<2&&d.difficulty<=p.clears[d.kind]+(sweep?0:1);}
export function rewardDungeon(raw,id,runId,now=Date.now(),sweep=false){const p=normalizeGrowth(raw,now),d=dungeonInfo(id);if(!d||p.dungeonRuns[runId]||!dungeonAllowed(p,id,now,sweep))return {growth:p,tickets:0,points:0,awarded:false};p.dungeonRuns[runId]=true;p.used[d.kind]++;p.clears[d.kind]=Math.max(p.clears[d.kind],d.difficulty);if(d.kind===0)p.relicTickets+=d.amount;if(d.kind===3)p.coins+=d.amount;return {growth:p,tickets:0,points:d.kind===1?d.amount:0,awarded:true};}
export function battleUnits(raw){const p=normalizeGrowth(raw);return p.formation.flatMap((id,slot)=>{const u=p.followers.find(v=>v.id===id);return u?[{...u,followerId:u.id,colorId:u.type,level:followerLevel(u.xp),shape:followerShape(u.xp),slot,x:0,y:0}]:[];});}
export function applyBattleProgress(raw,run,now=Date.now()){const p=normalizeGrowth(raw,now);if(!run?.id)return p;const old=p.ledger[run.id]||{shards:{},xp:{}},next={shards:{...old.shards},xp:{...old.xp},captures:Math.max(0,nat(old.captures))};
 const captures=Array.isArray(run.captures)?run.captures:[];for(let i=next.captures;i<captures.length;i++){const c=captures[i],index=SHAPES.indexOf(c?.shape);if(index>=0&&BASIC.some(m=>m.id===c.type))addFollower(p,c.type,xpAt(CAPTURE_LEVELS[index]));}next.captures=Math.max(next.captures,captures.length);
 for(const m of BASIC){const n=nat(run.shards?.[m.id]),delta=Math.max(0,n-nat(old.shards?.[m.id]));p.shards[m.id]+=delta;next.shards[m.id]=Math.max(n,nat(old.shards?.[m.id]));}
 for(const [id,n0] of Object.entries(run.xp||{})){const n=nat(n0),delta=Math.max(0,n-nat(old.xp?.[id])),u=p.followers.find(v=>v.id===id);if(u)u.xp=cap(u.xp+delta,ASCEND_XP);next.xp[id]=Math.max(n,nat(old.xp?.[id]));}
 p.ledger[run.id]=next;return p;
}
export function abilityValues(u,power=1){const stars=cap(u.stars,1000),lv=Math.max(1,u.level||followerLevel(u.xp)),strength=Math.min(30,power*(1+stars*.85+(lv-1)*.008));return {strength,stars,count:Math.min(12,2+stars),bounces:Math.min(12,1+stars),radius:Math.min(240,75*(1+.25*stars)*Math.sqrt(strength)),heavy:Math.min(12,(2+.5*stars)*strength),chance:1,homingTurnRate:Math.min(12,1.5+.025*(lv-1)+.75*stars),depth:Math.min(4,1+stars)};}

export function migrateGrowthV38(raw,now=Date.now()){const p=normalizeGrowth(raw,now);if(p.simplifiedV38)return p;for(const m of BASIC){const count=p.shards[m.id];for(let i=0;i<Math.floor(count/10);i++)addFollower(p,m.id);p.coins+=(count%10)*20;p.shards[m.id]=0;}p.coins+=p.ascensionStones*500;p.ascensionStones=0;p.simplifiedV38=true;return p;}
