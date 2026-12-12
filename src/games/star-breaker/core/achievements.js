import {creditStarCrystals} from './premiumV76.js';
import {RELICS,SET_COLORS,SET_SHAPES} from './runProgress.js';
import {BASIC,DUNGEONS,PART_OPTIONS,equipmentDrawProgress,followerTraining} from './growthV31.js';
import {LAB_TECHS,labTechLevel,LAB_COMBAT_BOOST_IDS,OUTER_SLOT_RESEARCH} from './labV50.js';
import {STAGE_COUNT} from './campaignV30.js';
import {slotCodexDiscoveries,SLOT_REINFORCE_MAX_STEPS} from './slotLayouts.js';
const colors=['빨강','주황','노랑','초록','파랑','보라'],shapes=['삼각형','사각형','오각형','육각형'];
export const STAT_NAMES={damage:'공격력',speed:'공격속도',hp:'최대 체력',gold:'골드 획득량',fleet:'부하 공격력',crit:'치명타 확률',critDamage:'치명타 피해'};
const stats=['damage','crit','gold','hp','speed','fleet','critDamage'];
const make=(id,name,description,stat,amount,check)=>({id,name,description,stat,amount,check});

// Account milestones use persistent counters, not simulated play time or guessed progress.
const milestone=(id,name,description,goal,read)=>({id:'account:'+id,name,description,stat:'damage',amount:0,goal,read,reward:20,check:()=>false});
const arr=v=>Array.isArray(v)?v:[],num=v=>Number(v)||0;
const c=p=>p.campaign||{},g=p=>c(p).growth||{},inv=p=>arr(g(p).partInventory).flat(),followers=p=>arr(g(p).followers),equipped=p=>arr(g(p).partEquipped).filter(Boolean).length, clears=p=>arr(c(p).clear);
const recruitCount=p=>num(g(p).followerRecruited)+Object.values(g(p).ledger||{}).reduce((s,v)=>s+num(v.captures),0);
const basicTypes=new Set(BASIC.map(v=>v.id));
const level=(p,id)=>Math.min(labCap(id),labTechLevel(c(p),id));
const labCap=id=>LAB_TECHS.find(t=>t.id===id)?.cap??0;
const totalLab=(p,prefix)=>LAB_TECHS.filter(t=>t.id.startsWith(prefix)).reduce((acc,t)=>acc+Math.min(t.cap,level(p,t.id)),0);
const maxLab=prefix=>LAB_TECHS.filter(t=>t.id.startsWith(prefix)).reduce((acc,t)=>acc+t.cap,0);
const labMilestone=(id,name,description,tech)=>[id,name,description,labCap(tech),p=>level(p,tech)];
const account=[
 ['runs','전투 일지','누적 전투 100회',100,p=>num(c(p).runs)],
 ['kills','섬멸 작전','누적 적 100,000기 처치',100000,p=>num(c(p).kills)],
 ['bosses','보스 토벌대','누적 보스 1,000기 처치',1000,p=>num(c(p).bosses)],
 ['survive','장기 작전','누적 전투 10시간',36000,p=>num(c(p).seconds)],
 ['stages','스테이지 정복','서로 다른 스테이지 100개 클리어',100,p=>clears(p).length],
 ['frontier','최전선','스테이지 200 클리어',1,p=>+clears(p).includes(200)],
 ['end','은하의 끝','스테이지 500 클리어',1,p=>+clears(p).includes(500)],
 ['fast','신속 작전','180초 이내 클리어 기록 10개',10,p=>Object.values(c(p).bests||{}).filter(v=>v<=180).length],
 ['trials','시련의 기록','던전 100회 클리어',100,p=>num(c(p).trials)],
 ['capture','영입 전문가','누적 부하 영입 100기',100,recruitCount],
 ['followers','대규모 함대','부하 30기 보유',30,p=>followers(p).length],
 ['collection','부하 도감','기본 부하 5종 발견',basicTypes.size,p=>new Set(arr(g(p).discoveries).filter(id=>basicTypes.has(id))).size],
 ['fusion','부하 정비 전문가','승급 재료 20기 사용',20,p=>num(g(p).ascensionMaterialsUsed)],
 ['ascend','승급 연구자','부하 승급 10회',10,p=>num(g(p).ascensionsDone)],
 ['veteran','백전노장','승급한 부하 6기 보유',6,p=>followers(p).filter(v=>v.stars>0).length],
 ['stars','성단','보유 부하의 승급 합계 30회',30,p=>followers(p).reduce((s,v)=>s+num(v.stars),0)],
 ['formation','편대 완성','두 영역에 부하 6기 장착',6,p=>arr(g(p).formation).filter(Boolean).length],
 ['draw','장비 탐사','누적 장비 10,000개 뽑기',10000,p=>equipmentDrawProgress(g(p)).total],
 ['extra','뜻밖의 발견','추가 장비 100개 획득',100,p=>num(g(p).partExtra)],
 ['sell','재활용 전문가','장비 1,000개 판매',1000,p=>num(g(p).partRecycled)],
 ['saleGold','장비 상인','장비 판매로 골드 1,000 획득',1000,p=>num(g(p).partSalesGold)],
 ['perfect','완벽한 발견','품질 100% 장비 발견',100,p=>num(g(p).partBestQuality)],
 ['relics','특수 능력 도감','장비 능력 10종 발견',10,p=>arr(g(p).partDiscoveries).length],
 ['equip','전신 무장','8부위에 장비 장착',8,equipped],
 ['stock','장비 창고','장비 80개 보관',80,p=>inv(p).length],
 ['quality','고품질 수집가','품질 80% 이상 장비 20개 보관',20,p=>inv(p).filter(v=>v.quality>=80).length],
 ['specialist','한 우물','동일한 능력의 장비 8개 장착',8,p=>{const counts={};for(let i=0;i<8;i++){const v=arr(g(p).partInventory?.[i]).find(v=>v.id===g(p).partEquipped?.[i]);if(v)counts[v.key]=(counts[v.key]||0)+1;}return Math.max(0,...Object.values(counts));}],
 ['research','연구소장','기본 연구 레벨 합계 '+maxLab('stat:'),maxLab('stat:'),p=>totalLab(p,'stat:')],
 ['lab','장비 기술자','장비 연구 레벨 합계 '+maxLab('relic:'),maxLab('relic:'),p=>totalLab(p,'relic:')],
 ['storage','보급 책임자','보상 저장 시간 24시간',16,p=>level(p,'storage')],
 ...[
  ['researchDamage','화력 연구','공격력 연구 완료','stat:damage'],
  ['researchSpeed','가속 연구','공격속도 연구 완료','stat:attackSpeed'],
  ['researchCrit','정밀 연구','치명타 확률 연구 완료','stat:crit'],
  ['researchHp','내구 연구','최대 체력 연구 완료','stat:maxHp'],
  ['labQuality','품질 관리자','최소 품질 연구 완료','relic:quality'],
  ['labExtra','추가 탐색','추가 획득 연구 완료','relic:extra'],
  ['labBatch','탐색 장치','동시 뽑기 연구 완료','relic:batch'],
  ['labDuration','신속 탐색','장비 뽑기 시간 단축 연구 완료','relic:drawCooldown'],
  ['labCapacity','수장고','장비 보관 용량 연구 완료','relic:capacity'],
  ['labSale','경제 전문가','장비 판매 보상 연구 완료','relic:sale']
 ].map(args=>labMilestone(...args)),
 ...DUNGEONS.flatMap((d,i)=>d.retired?[]:[[
   ['dungeonBoss','dungeonResearch','dungeonGold','dungeonTraining','chips'][i],
   d.name+' 정복',d.name+' 10단계 클리어',10,p=>num(g(p).clears?.[d.legacyKind])
 ]]),
 ...PART_OPTIONS.map(([key,name])=>['gearOption:'+key,name+' 발견',name+' 능력이 있는 장비 뽑기',1,p=>+arr(g(p).partDiscoveries).includes(key)])
].map(v=>milestone(...v));

const grouped=(group,items)=>items.map(a=>({...a,chain:group}));
const step=(id,name,description,goal,read)=>milestone(id,name,description,goal,read);
const countText=n=>n.toLocaleString('ko-KR');
const bestHit=p=>num(c(p).bestHitDamage);
const chapterStageSet=p=>new Set(clears(p));
const chapterClearedStages=(p,ch)=>{
 const got=chapterStageSet(p);
 return Array.from({length:10},(_,i)=>(ch-1)*10+i+1).filter(stage=>got.has(stage)).length;
};
const killLadder=grouped('kills',[
 ...[100,1000,10000].map(n=>step('kills:'+n,'섬멸 작전','누적 적 '+countText(n)+'기 처치',n,p=>num(c(p).kills))),
 account.find(a=>a.id==='account:kills'),
]);
const bossLadder=grouped('bosses',[
 {...make('first:boss','첫 번째 승리','일반 보스 1기 처치','damage',.005,e=>e.bossKills>=1),goal:1,read:p=>num(c(p).bosses)},
 ...[10,100].map(n=>step('bosses:'+n,'보스 토벌대','누적 보스 '+countText(n)+'기 처치',n,p=>num(c(p).bosses))),
 account.find(a=>a.id==='account:bosses'),
]);
const chapterLadder=grouped('chapters',Array.from({length:Math.ceil(STAGE_COUNT/10)},(_,i)=>{
 const ch=i+1;
 return {...step('chapter:'+ch,'챕터 정복',ch+'챕터 클리어',10,p=>chapterClearedStages(p,ch)),levelLabel:ch};
}));
const damageLadder=grouped('damage',[
 10,50,100,500,1000,5000,10000,
].map(n=>step('hit:'+n,'최대 데미지','한 번의 공격으로 피해량 '+countText(n)+' 달성',n,bestHit)));
const added=[
 ['dualFormation','양면 편대','1번과 2번 영역에 부하를 한 기 이상 장착',2,p=>[arr(g(p).formation).slice(0,3),arr(g(p).formation).slice(3,6)].filter(x=>x.some(Boolean)).length],
 ['slotDraws','슬롯 탐사','부하 슬롯 50회 뽑기',50,p=>num(g(p).slotDrawV96?.totalDraws)],
 ['slotCodex','슬롯 수집가','서로 다른 부하 슬롯 10종 발견',10,p=>slotCodexDiscoveries(g(p)).length],
 ['slotMaster','슬롯 정밀 조율','부하 슬롯 Lv.5 달성',SLOT_REINFORCE_MAX_STEPS,p=>Math.max(0,...Object.values(g(p).slotLevels??{}).map(num))],
 ['followerLevel','부하 훈련','부하 Lv.10 달성',10,p=>Math.max(0,...followers(p).map(u=>{const f=followerTraining(u);return f.rank>0?10:f.level;}))],
 ['followerRank','정예 부하','부하 2승급 달성',2,p=>Math.max(0,...followers(p).map(u=>followerTraining(u).rank))],
 ['areaUnlock','두 번째 영역','연구소에서 2번 영역 해금',1,p=>level(p,OUTER_SLOT_RESEARCH)],
 ['fiveSpeed','광속 항해','5배속 연구 해금',3,p=>level(p,'battleSpeed')],
 ['dungeonSampler','던전 정찰','일일 던전 네 종류의 1단계 클리어',4,p=>DUNGEONS.filter(d=>!d.retired&&num(g(p).clears?.[d.legacyKind])>=1).length],
 ['boostBasics','전투 기초 연구','전투 보정 일곱 가지를 모두 Lv.1 이상 연구',7,p=>LAB_COMBAT_BOOST_IDS.filter(id=>level(p,id)>0).length],
].map(v=>milestone(...v));
export const EXTRA_ACHIEVEMENT_IDS=added.map(a=>a.id);

const firstRecruit=make('first:recruit','첫 동료','부하 1기 영입','fleet',.005,()=>false);
Object.assign(firstRecruit,{goal:1,read:recruitCount});

export const ACHIEVEMENTS=[
...bossLadder,
firstRecruit,
make('first:upgrade','성장의 시작','전투 중 합계 강화 Lv.50 달성','gold',.005,e=>e.totalUpgradeLevel>=50),
...killLadder,...chapterLadder,...damageLadder,
...account.filter(a=>!['account:kills','account:bosses'].includes(a.id)),
...added
];

const retired=(id,name,stat,amount)=>({...make(id,name,'이전 버전에서 달성한 업적',stat,amount,()=>false),retired:true});
const LEGACY_ACHIEVEMENTS=[
 {...retired('account:chips','기체 부품 정비소 정복','damage',0),reward:20},
...RELICS.map((r,i)=>retired('relic:'+r.id,r.name+'의 주인',stats[i%stats.length],i===6?.03:.01)),
...SET_COLORS.map((color,i)=>retired('hex:'+color,colors[i]+' 정예','fleet',.01)),
...SET_COLORS.map((color,i)=>retired('max:'+color,colors[i]+' 마스터',stats[i],.02)),
...SET_SHAPES.map((shape,i)=>retired('fleet:'+shape,shapes[i]+' 함대',stats[i],.02)),
retired('fleet:mixed','다채로운 함대','speed',.01),
retired('fleet:elite','최정예 함대','damage',.05),
retired('fleet:veteran','베테랑 함대','hp',.03),
];
// No longer displayed or awarded, but keep the bonus and any already-earned
// claim entitlement when older profiles contain this achievement.
const hiddenLegacy=retired('first:survive','생존자','hp',.005);
const rewardRegistry=new Map([...ACHIEVEMENTS,...LEGACY_ACHIEVEMENTS,hiddenLegacy].map(a=>[a.id,a]));

export const achievementRows=(ids=[])=>{
 const earned=new Set(ids);
 return [...ACHIEVEMENTS,...LEGACY_ACHIEVEMENTS.filter(a=>earned.has(a.id))];
};
// Show one place per track for its first unclaimed target. A fully collected
// track keeps its last row visible as complete.
export function activeAchievementRows(ids=[],claimed=[]){
 const paid=new Set(claimed),all=achievementRows(ids),current=new Map();
 for(const a of all)if(a.chain&&(!current.has(a.chain)||paid.has(current.get(a.chain).id)))current.set(a.chain,a);
 const placed=new Set();
 return all.flatMap(a=>{
  if(!a.chain)return [a];
  if(placed.has(a.chain))return [];
  placed.add(a.chain);return [current.get(a.chain)];
 });
}
export const isClaimableAchievement=id=>rewardRegistry.has(id);
export function pendingAchievementIds(ids=[],claimed=[]){
 const paid=new Set(claimed);
 return [...new Set(ids)].filter(id=>!paid.has(id)&&isClaimableAchievement(id));
}

export const ACHIEVEMENT_MAX=10;
export function achievementLevel(ids=[],levels={},id){return new Set(ids).has(id)?ACHIEVEMENT_MAX:0;}
export function achievementBonuses(ids=[],levels={}){const out=Object.fromEntries(Object.keys(STAT_NAMES).map(k=>[k,0]));for(const a of rewardRegistry.values())out[a.stat]+=a.amount*achievementLevel(ids,levels,a.id);return out;}
export function earnedAchievements(e,ids=[]){const old=new Set(ids);return e.betaUsed||e.betaMode?[]:ACHIEVEMENTS.filter(a=>!old.has(a.id)&&a.check(e));}
export const rewardText=(a,level=1)=>STAT_NAMES[a.stat]+' +'+Number((a.amount*level*100).toFixed(2))+(a.stat==='crit'?'%p':'%');

export function toggleBetaAchievement(profile,id){if(!ACHIEVEMENTS.some(a=>a.id===id))return profile;const ids=new Set(profile.achievements||[]);if(ids.has(id))ids.delete(id);else ids.add(id);return {...profile,achievements:[...ids]};}
export const upgradeAchievementCost=level=>level>=1&&level<ACHIEVEMENT_MAX?10*(level+1):null;
export function upgradeAchievement(profile,id){const a=ACHIEVEMENTS.find(a=>a.id===id),level=achievementLevel(profile.achievements||[],profile.achievementLevels||{},id),cost=upgradeAchievementCost(level),balance=Math.max(0,Math.floor(Number(profile.starShards)||0));if(!a||cost===null||balance<cost)return null;return {...profile,starShards:balance-cost,achievementLevels:{...(profile.achievementLevels||{}),[id]:level+1}};}
export function runShardReward({time=0,bossKills=0,relicCount=0,beta=false}={}){if(beta||time<60)return 0;return Math.floor(time/60)*2+Math.max(0,Math.floor(bossKills))*3+Math.max(0,Math.floor(relicCount))*5;}
export function rewardFinishedRun(profile,runId,amount){if(!runId||typeof runId!=='string')return profile;const old=profile.rewardedRuns||{},previous=Math.max(0,Number(old[runId])||0),total=Math.max(previous,Math.floor(Number(amount)||0));if(total<=previous)return profile;return {...profile,starShards:Math.max(0,Math.floor(Number(profile.starShards)||0))+total-previous,rewardedRuns:{...old,[runId]:total}};}

// One-time reset of the temporary shard allocation; future earned rewards are preserved.
export const START_STAR_SHARDS=0;
export function withStartingShards(profile){const p=profile||{collection:[],best:0},q=p.startingShardsVersion===2?p:{...p,starShards:START_STAR_SHARDS,startingShardsVersion:2};return q.achievementClaimVersion===1?q:{...q,achievementClaimVersion:1,achievementClaimed:[...new Set(q.achievements||[])]};}
export function claimAchievementRewards(profile,id){
 const p=withStartingShards(profile),claimed=new Set(p.achievementClaimed||[]);
 if(id!=='all'&&!activeAchievementRows(p.achievements,p.achievementClaimed).some(a=>a.id===id)&&id!=='first:survive')return p;
 const earned=pendingAchievementIds(p.achievements,p.achievementClaimed).filter(key=>id==='all'||id===key);
 if(!earned.length)return p;
 const total=earned.reduce((sum,key)=>sum+achievementReward(key),0);
 return {...p,achievementClaimed:[...claimed,...earned],campaign:creditStarCrystals(p.campaign,total)};
}

export function syncAccountAchievements(p){const ids=new Set(p?.achievements||[]);for(const v of ACHIEVEMENTS)if(v.read&&v.read(p||{})>=v.goal)ids.add(v.id);return {...p,achievements:[...ids]};}
// One reward schedule drives both displayed amounts and new claims, including legacy entitlements.
export const achievementReward=()=>2;
