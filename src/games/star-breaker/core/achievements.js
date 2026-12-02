import {RELICS,SET_COLORS,SET_SHAPES} from './runProgress.js';
const colors=['빨강','주황','노랑','초록','파랑','보라'],shapes=['삼각형','사각형','오각형','육각형'];
export const STAT_NAMES={damage:'공격력',speed:'공격속도',hp:'최대 체력',gold:'골드 획득량',fleet:'부하 공격력',crit:'치명타 확률',critDamage:'치명타 피해'};
const stats=['damage','crit','gold','hp','speed','fleet','critDamage'];
const distinct=units=>new Set(units.map(u=>u.colorId)).size;
const rank=u=>SET_SHAPES.indexOf(u.shape);
const make=(id,name,description,stat,amount,check)=>({id,name,description,stat,amount,check});
export const ACHIEVEMENTS=[
...RELICS.map((r,i)=>make('relic:'+r.id,r.name+'의 주인',r.name+' 획득',stats[i%stats.length],i===6?.03:.01,e=>e.lifeClaims.has(r.id))),
...SET_COLORS.map((color,i)=>make('hex:'+color,colors[i]+' 정예',colors[i]+' 육각형 영입','fleet',.01,e=>e.fleet.units.some(u=>u.colorId===color&&u.shape==='hexagon'))),
...SET_COLORS.map((color,i)=>make('max:'+color,colors[i]+' 마스터',colors[i]+' 육각형 Lv.10 달성',stats[i],.02,e=>e.fleet.units.some(u=>u.colorId===color&&u.shape==='hexagon'&&u.level>=10))),
...SET_SHAPES.map((shape,i)=>make('fleet:'+shape,shapes[i]+' 함대',shapes[i]+' 이상 6색 동시 편성',stats[i],.02,e=>distinct(e.fleet.units)===6&&e.fleet.units.every(u=>rank(u)>=i))),
make('fleet:mixed','다채로운 함대','6색 편성 및 3가지 이상 도형 보유','speed',.01,e=>distinct(e.fleet.units)===6&&new Set(e.fleet.units.map(u=>u.shape)).size>=3),
make('fleet:elite','최정예 함대','6색 육각형 Lv.10 동시 편성','damage',.05,e=>distinct(e.fleet.units)===6&&e.fleet.units.every(u=>u.shape==='hexagon'&&u.level>=10)),
make('fleet:veteran','베테랑 함대','6색 부하 모두 Lv.10','hp',.03,e=>distinct(e.fleet.units)===6&&e.fleet.units.every(u=>u.level>=10))
];
export function achievementBonuses(ids=[]){const out=Object.fromEntries(Object.keys(STAT_NAMES).map(k=>[k,0]));const set=new Set(ids);for(const a of ACHIEVEMENTS)if(set.has(a.id))out[a.stat]+=a.amount;return out;}
export function earnedAchievements(e,ids=[]){const old=new Set(ids);return e.betaUsed||e.betaMode?[]:ACHIEVEMENTS.filter(a=>!old.has(a.id)&&a.check(e));}
export const rewardText=a=>STAT_NAMES[a.stat]+' +'+Math.round(a.amount*100)+(a.stat==='crit'?'%p':'%');
