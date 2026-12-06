import {RELICS,SET_COLORS,SET_SHAPES} from './runProgress.js';
const colors=['빨강','주황','노랑','초록','파랑','보라'],shapes=['삼각형','사각형','오각형','육각형'];
export const STAT_NAMES={damage:'공격력',speed:'공격속도',hp:'최대 체력',gold:'골드 획득량',fleet:'부하 공격력',crit:'치명타 확률',critDamage:'치명타 피해'};
const stats=['damage','crit','gold','hp','speed','fleet','critDamage'];
const distinct=units=>new Set(units.map(u=>u.colorId)).size;
const rank=u=>SET_SHAPES.indexOf(u.shape);
const make=(id,name,description,stat,amount,check)=>({id,name,description,stat,amount,check});

// Account milestones use persistent counters, not simulated play time or guessed progress.
const milestone=(id,name,description,goal,read)=>({id:'account:'+id,name,description,stat:'damage',amount:0,goal,read,reward:20,check:()=>false});
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+(Number(b)||0),0),arr=v=>Array.isArray(v)?v:[],num=v=>Number(v)||0;
const c=p=>p.campaign||{},g=p=>c(p).growth||{},inv=p=>arr(g(p).partInventory).flat(),followers=p=>arr(g(p).followers),lab=p=>g(p).relicLab||{},perm=p=>c(p).permanent||{},equipped=p=>arr(g(p).partEquipped).filter(Boolean).length, clears=p=>arr(c(p).clear);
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
 ['capture','영입 전문가','누적 부하 영입 100기',100,p=>num(g(p).followerRecruited)+Object.values(g(p).ledger||{}).reduce((s,v)=>s+num(v.captures),0)],
 ['followers','대규모 함대','부하 30기 보유',30,p=>followers(p).length],
 ['collection','부하 도감','기본 부하 5종 발견',5,p=>arr(g(p).discoveries).filter(id=>['red','orange','yellow','green','homing'].includes(id)).length],
 ['fusion','부하 정비 전문가','승천 재료 20기 사용',20,p=>num(g(p).ascensionMaterialsUsed)+num(g(p).followerDismantled)+num(g(p).fusionsDone)],
 ['ascend','승천 연구자','부하 승천 10회',10,p=>num(g(p).ascensionsDone)],
 ['veteran','백전노장','숙련 부하 6기 보유',6,p=>followers(p).filter(v=>v.stars>0||v.xp>=247500).length],
 ['stars','성단','부하 승천 합계 30회',30,p=>followers(p).reduce((s,v)=>s+num(v.stars),0)],
 ['formation','편대 완성','6개 부하 슬롯 장착',6,p=>arr(g(p).formation).filter(Boolean).length],
 ['chips','정비소 정복','기체 부품 정비소 10단계 클리어',10,p=>Math.max(num(g(p).clears?.[4]),arr(g(p).areaSlots).filter(Boolean).length===6?10:0)],
 ['draw','유물 탐사','누적 유물 뽑기권 10,000장 사용',10000,p=>num(g(p).partDraws)],
 ['extra','뜻밖의 발견','추가 유물 100개 획득',100,p=>num(g(p).partExtra)],
 ['sell','재활용 전문가','유물 1,000개 판매',1000,p=>num(g(p).partRecycled)],
 ['saleGold','유물 상인','판매 골드 1,000 획득',1000,p=>num(g(p).partSalesGold)],
 ['perfect','완벽한 발견','품질 100% 유물 발견',100,p=>num(g(p).partBestQuality)],
 ['relics','특수 능력 도감','유물 능력 10종 발견',10,p=>arr(g(p).partDiscoveries).length],
 ['equip','전신 무장','8부위 유물 장착',8,equipped],
 ['stock','유물 창고','유물 80개 보관',80,p=>inv(p).length],
 ['quality','고품질 수집가','품질 80% 이상 20개 보관',20,p=>inv(p).filter(v=>v.quality>=80).length],
 ['specialist','한 우물','동일 특수 능력 유물 8개 장착',8,p=>{const counts={};for(let i=0;i<8;i++){const v=arr(g(p).partInventory?.[i]).find(v=>v.id===g(p).partEquipped?.[i]);if(v)counts[v.key]=(counts[v.key]||0)+1;}return Math.max(0,...Object.values(counts));}],
 ['research','연구소장','기본 연구 레벨 합계 300',300,p=>sum(perm(p))],
 ['lab','유물 기술자','유물 연구 레벨 합계 200',200,p=>sum(lab(p))],
 ['storage','보급 책임자','보상 저장 용량 24시간',16,p=>num(c(p).storageLevel)],
 ['researchDamage','화력 연구','공격력 연구 완료',100,p=>num(perm(p).damage)],
 ['researchSpeed','가속 연구','공격속도 연구 완료',100,p=>num(perm(p).attackSpeed)],
 ['researchCrit','정밀 연구','치명타 확률 연구 완료',50,p=>num(perm(p).crit)],
 ['researchHp','내구 연구','최대 체력 연구 완료',100,p=>num(perm(p).maxHp)],
 ['labQuality','품질 관리자','최소 품질 연구 완료',30,p=>num(lab(p).quality)],
 ['labExtra','추가 탐색','추가 획득 연구 완료',100,p=>num(lab(p).extra)],
 ['labBatch','탐색 장치','동시 뽑기 연구 완료',17,p=>num(lab(p).batch)],
 ['labDuration','신속 탐색','뽑기 시간 연구 완료',50,p=>num(lab(p).duration)],
 ['labCapacity','수장고','보관 용량 연구 완료',10,p=>num(lab(p).capacity)],
 ['labSale','경제 전문가','판매 보상 연구 완료',100,p=>num(lab(p).sale)],
 ['dungeonBoss','보급고 정복','유물 보급고 10단계 클리어',10,p=>num(g(p).clears?.[0])],
 ['dungeonResearch','연구 기지 정복','연구 기지 10단계 클리어',10,p=>num(g(p).clears?.[1])],
 ['dungeonGold','부하 보급 기지 정복','부하 보급 기지 10단계 클리어',10,p=>num(g(p).clears?.[3])]
].map(v=>milestone(...v));

export const ACHIEVEMENTS=[
make('first:boss','첫 번째 승리','일반 보스 1기 처치','damage',.005,e=>e.bossKills>=1),
make('first:recruit','첫 동료','부하 1기 영입','fleet',.005,e=>e.fleet.captureCount>=1),
make('first:upgrade','성장의 시작','합계 강화 Lv.50 달성','gold',.005,e=>e.totalUpgradeLevel>=50),
make('first:survive','생존자','5분 생존','hp',.005,e=>e.state.elapsedTime>=300),
...RELICS.map((r,i)=>make('relic:'+r.id,r.name+'의 주인',r.name+' 옵션 획득',stats[i%stats.length],i===6?.03:.01,e=>e.lifeClaims.has(r.id))),
...SET_COLORS.map((color,i)=>make('hex:'+color,colors[i]+' 정예',colors[i]+' 육각형 부하를 직접 영입','fleet',.01,e=>e.fleet.units.some(u=>u.colorId===color&&u.shape==='hexagon'))),
...SET_COLORS.map((color,i)=>make('max:'+color,colors[i]+' 마스터',colors[i]+' 육각형 부하를 Lv.10까지 강화',stats[i],.02,e=>e.fleet.units.some(u=>u.colorId===color&&u.shape==='hexagon'&&u.level>=10))),
...SET_SHAPES.map((shape,i)=>make('fleet:'+shape,shapes[i]+' 함대','6개 슬롯에 '+shapes[i]+' 이상 부하를 동시에 배치'+(i===0?' (모든 도형 가능)':i===1?' (사각·오각·육각)':i===2?' (오각·육각)':' (전부 육각형)'),stats[i],.02,e=>distinct(e.fleet.units)===6&&e.fleet.units.every(u=>rank(u)>=i))),
make('fleet:mixed','다채로운 함대','부하 6기를 동시에 배치하고 삼각·사각·오각·육각 중 3종 이상 포함','speed',.01,e=>distinct(e.fleet.units)===6&&new Set(e.fleet.units.map(u=>u.shape)).size>=3),
make('fleet:elite','최정예 함대','육각형 부하 6기를 동시에 배치하고 모두 Lv.10 달성','damage',.05,e=>distinct(e.fleet.units)===6&&e.fleet.units.every(u=>u.shape==='hexagon'&&u.level>=10)),
make('fleet:veteran','베테랑 함대','6개 슬롯의 부하를 모두 Lv.10으로 강화 (도형 무관)','hp',.03,e=>distinct(e.fleet.units)===6&&e.fleet.units.every(u=>u.level>=10)),
...account
];
export const ACHIEVEMENT_MAX=10;
export function achievementLevel(ids=[],levels={},id){return new Set(ids).has(id)?ACHIEVEMENT_MAX:0;}
export function achievementBonuses(ids=[],levels={}){const out=Object.fromEntries(Object.keys(STAT_NAMES).map(k=>[k,0]));for(const a of ACHIEVEMENTS)out[a.stat]+=a.amount*achievementLevel(ids,levels,a.id);return out;}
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
export function claimAchievementRewards(profile,id){const p=withStartingShards(profile),claimed=new Set(p.achievementClaimed||[]),earned=(p.achievements||[]).filter(a=>!claimed.has(a)&&ACHIEVEMENTS.some(v=>v.id===a)&&(id==='all'||id===a));if(!earned.length)return p;return {...p,achievementClaimed:[...claimed,...new Set(earned)],campaign:{...(p.campaign||{}),growth:{...(p.campaign?.growth||{}),coins:Math.max(0,Number(p.campaign?.growth?.coins)||0)+[...new Set(earned)].reduce((sum,id)=>sum+achievementReward(id),0)}}};}

export function syncAccountAchievements(p){const ids=new Set(p?.achievements||[]);for(const v of account)if(v.read(p||{})>=v.goal)ids.add(v.id);return {...p,achievements:[...ids]};}
export const achievementReward=id=>ACHIEVEMENTS.find(a=>a.id===id)?.reward??100;
