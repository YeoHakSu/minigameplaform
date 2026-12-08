import {equipmentOptions} from './games/star-breaker/core/growthV31.js';
export const GEAR_RESULT_PAGE_SIZE=10;
export function gearResultOptions(item) {
 return equipmentOptions(item?.id?item:{...item,id:'legacy-roll',stars:0});
}
const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const copy={

 drawRank:['뽑기 Lv.{n}','Draw Lv.{n}','抽選 Lv.{n}','抽取 Lv.{n}','Sorteo Nv.{n}','Tirage Niv.{n}','Ziehung Lv.{n}','Sorteio Nv.{n}'],
 nextRank:['승급 {n}단계 해금','Rank {n} unlock','昇級 {n} 解放','解锁升阶 {n}','Desbloquea rango {n}','Débloque le rang {n}','Rang {n} freischalten','Desbloqueia nível {n}'],
 rankMax:['최대 승급 해금','Max rank unlocked','最大ランク解放','最高升阶已解锁','Rango máximo','Rang maximum','Maximalrang frei','Nível máximo liberado'],
 drawTotal:['누적 장비 {n}개','{n} gear drawn','累計装備 {n} 個','累计抽取 {n} 件','{n} equipos extraídos','{n} équipements tirés','{n} Ausrüstung gezogen','{n} equipamentos sorteados'],
 owned:['선택 장비','Selected gear','選択した装備','所选装备','Equipo seleccionado','Équipement sélectionné','Gewählte Ausrüstung','Equipamento selecionado'],
 loading:['장비를 뽑고 있습니다…','Drawing gear…','装備を抽選中…','正在抽取装备…','Sorteando equipo…','Tirage en cours…','Ausrüstung wird gezogen…','Sorteando equipamento…'],
 result:['뽑기 결과','Latest draw results','今回の抽選結果','本轮抽取结果','Resultados de este sorteo','Résultats de ce tirage','Aktuelle Ziehung','Resultado do sorteio'],
 pick:['카드를 눌러 효과를 비교하세요.','Tap a card to compare effects.','カードを押して効果を比較。','点按卡片比较效果。','Toca una carta para comparar efectos.','Touchez une carte pour comparer les effets.','Tippe auf eine Karte zum Vergleichen.','Toque em uma carta para comparar.'],
 inspect:['자세히 보기','View details','詳細を見る','查看详情','Ver detalles','Voir le détail','Details ansehen','Ver detalhes'],
 current:['현재 장착','Currently equipped','現在装着中','当前装备','Actualmente equipado','Actuellement équipé','Derzeit ausgerüstet','Equipado agora'],
 rolled:['뽑은 장비','Drawn gear','抽選した装備','抽到的装备','Equipo sorteado','Équipement tiré','Gezogene Ausrüstung','Equipamento sorteado'],
 sold:['판매됨','Sold','売却済み','已出售','Vendido','Vendu','Verkauft','Vendido'],
 unavailable:['보유하지 않음','Not owned','未所持','未持有','No disponible','Non détenu','Nicht im Besitz','Não está em posse'],
 prev:['이전 결과','Previous results','前の結果','上一页结果','Resultados anteriores','Résultats précédents','Vorherige Ergebnisse','Resultados anteriores'],
 next:['다음 결과','Next results','次の結果','下一页结果','Resultados siguientes','Résultats suivants','Nächste Ergebnisse','Próximos resultados'],
 freeze:['확률','chance','確率','概率','prob.','prob.','Chance','chance'],
 freezeEffect:['적 이동속도 −100% · 일반 1초 / 보스 0.3초','Enemy movement −100% · normal 1s / boss 0.3s','敵移動速度 −100% · 通常1秒 / ボス0.3秒','敌人移速 −100% · 普通敌人1秒 / 首领0.3秒','Velocidad enemiga −100% · normal 1 s / jefe 0,3 s','Vitesse ennemie −100 % · normal 1 s / boss 0,3 s','Gegnertempo −100 % · normal 1 s / Boss 0,3 s','Velocidade inimiga −100% · normal 1s / chefe 0,3s'],
 freezeShort:['이속 −100%','Move −100%','移速 −100%','移速 −100%','Mov. −100%','Vit. −100 %','Tempo −100 %','Mov. −100%'],
 slow:['이속','Move','移速','移速','Mov.','Vit.','Tempo','Mov.'],
 boss:['보스 피해','Boss dmg','ボスダメ','首领伤害','Daño jefe','Dég. boss','Boss-Schaden','Dano chefe'],
 slayer:['일반 적 피해','Enemy dmg','通常ダメ','普通敌伤害','Daño enemigo','Dég. ennemi','Gegnerschaden','Dano comum'],
 execute:['일반 적 체력','Enemy HP','通常敵HP','普通敌生命','PV enemigo','PV ennemis','Gegner-LP','PV inimigo'],
 first:['첫 타격','First hit','初撃','首次命中','Primer golpe','Premier coup','Ersttreffer','Primeiro golpe'],
 shield:['보호막','Shield','障壁','护盾','Escudo','Bouclier','Schild','Escudo'],
 guard:['받는 피해','Dmg taken','被ダメ','受伤','Daño recibido','Dég. reçus','Erl. Schaden','Dano sofrido'],
 revive:['부활 확률','Revive chance','復活確率','复活概率','Prob. revivir','Prob. résurr.','Wiederbelebung','Chance reviver'],
 luck:['골드 3배 확률','3× gold chance','3倍金確率','三倍金币概率','Prob. oro ×3','Prob. or ×3','Gold ×3 Chance','Chance ouro ×3'],
};
export function gearResultText(key,locale='ko') {
 return copy[key][Math.max(0,languages.indexOf(locale))];
}
export function gearMetric(option,locale='ko') {
 const {key,value}=option;
 const format=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:1});
 const number=value>0&&value<.05?'<' + format.format(.001):format.format(value/100);
 const label=gearResultText(key,locale);
 if(key==='freeze')return {label,number,extra:gearResultText('freezeShort',locale),full:gearResultText('freezeEffect',locale)};
 const prefix=['guard','slow'].includes(key)?'−':['boss','slayer','first'].includes(key)?'+':'';
 return {label,number:prefix+number};
}

// Tier stays an internal input to equipmentOptions; only the resulting effects are shown.
export function gearOptionChanges(current,next){
 const previous=new Map(current.map(option=>[option.key,option]));
 return next.map(option=>({before:previous.get(option.key)||null,after:option}));
}

// Option values are stored as positive magnitudes (including damage and
// movement reductions). Comparing magnitudes keeps positive deltas beneficial.
export function compareGearOptions(current,next) {
 const beforeByKey=new Map(current.map(opt=>[opt.key,opt]));
 const afterByKey=new Map(next.map(opt=>[opt.key,opt]));
 return [...new Set([...afterByKey.keys(),...beforeByKey.keys()])].map(key=>{
  const before=beforeByKey.get(key)||null,after=afterByKey.get(key)||null;
  const delta=before&&after?Number((after.value-before.value).toFixed(9)):null;
  const change=before&&after?(delta===0?'same':delta>0?'improved':'weakened'):after?'added':'removed';
  return {key,before,after,delta,change};
 });
}
export function gearDeltaText(delta,locale='ko') {
 const magnitude=new Intl.NumberFormat(locale,{maximumFractionDigits:3}).format(Math.abs(delta));
 return (delta>0?'+':delta<0?'−':'')+magnitude+(locale==='ko'?'%p':' pp');
}
