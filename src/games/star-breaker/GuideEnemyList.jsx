import React from 'react';
import {firstGuideEnemyStages,GUIDE_ENEMY_DIFFICULTIES,GUIDE_ENEMY_KINDS,guideEnemyStageLabel} from './core/guideEnemies.js';

import normal from '../../art/enemy-glass/normal.webp';
import fast from '../../art/enemy-glass/fast.webp';
import tank from '../../art/enemy-glass/tank.webp';
import cluster from '../../art/enemy-glass/cluster.webp';
import shield from '../../art/enemy-glass/shield.webp';

const stages=firstGuideEnemyStages();
const art={normal,fast,tank,cluster,rush:fast,armor:shield};
const copy={
 ko:{title:'일반 적',first:'난이도별 첫 등장',tiers:['일반','하드','베리하드'],note:'표시된 스테이지부터 등장할 수 있습니다. 편대는 하드·베리하드의 특정 구간에만 나오며, 전투 시작과 동시에 나오는 것은 아닙니다.',rows:[
  ['일반 적','기본 속도로 본체에 접근합니다.'],
  ['고속 적','일반 적보다 빠르게 본체에 접근합니다.'],
  ['중장갑 적','일반 적보다 체력이 높습니다. 이 유형 자체에는 보호막이 없습니다.'],
  ['밀집 편대','적 3기가 뭉쳐 들어옵니다. 폭발 공격으로 여러 기를 함께 맞힐 수 있습니다.'],
  ['급습 편대','빠르게 접근하며 좌우로 방향을 바꿉니다. 유도탄으로 추적하기 좋습니다.'],
  ['장갑 편대 · 보호막','타격 한 번마다 보호막이 1 줄어듭니다. 보호막이 깨진 뒤에 적의 체력에 피해가 들어갑니다.'],
 ]},
 en:{title:'Regular enemies',first:'First stage by difficulty',tiers:['Normal','Hard','Very Hard'],note:'Enemies can spawn from the listed stages. Formations appear only in certain phases of Hard and Very Hard stages, not necessarily at battle start.',rows:[
  ['Regular enemy','Approaches the core at standard speed.'],['Fast enemy','Reaches the core faster than a regular enemy.'],
  ['Heavy enemy','Has more HP than a regular enemy. This type has no shield of its own.'],['Cluster formation','Three enemies enter together. Explosions can hit several at once.'],
  ['Rush formation','Closes in quickly while weaving side to side. Homing shots can track it.'],['Armored formation · shield','Each hit removes one shield charge. HP takes damage once the shield breaks.'],
 ]},
 ja:{title:'通常の敵',first:'難易度別の初登場',tiers:['ノーマル','ハード','ベリーハード'],note:'記載のステージから出現します。編隊はハードとベリーハードの特定区間でのみ出現し、戦闘開始直後に出るとは限りません。',rows:[
  ['通常敵','標準速度で本体に接近します。'],['高速敵','通常敵より速く本体に接近します。'],
  ['重装甲敵','通常敵よりHPが高く、この種自体にはシールドがありません。'],['密集編隊','3機がまとまって進入します。爆発で複数をまとめて攻撃できます。'],
  ['急襲編隊','左右に進路を変えながら素早く接近します。誘導弾で追尾できます。'],['装甲編隊・シールド','命中するたびにシールドが1減り、破壊後はHPにダメージが入ります。'],
 ]},
 'zh-CN':{title:'普通敌人图鉴',first:'各难度首次出现',tiers:['普通','困难','极难'],note:'从所列关卡起可能出现。编队只在困难和极难关卡的特定阶段出现，不一定在开战时出现。',rows:[
  ['普通敌人','以标准速度接近核心。'],['高速敌人','比普通敌人更快接近核心。'],
  ['重甲敌人','生命值高于普通敌人，本身没有护盾。'],['密集编队','三架敌机一同进场，可用爆炸攻击同时击中多架。'],
  ['突袭编队','快速接近并左右变向，可用追踪弹锁定。'],['装甲编队 · 护盾','每次命中消耗1点护盾。护盾击破后才会损失生命值。'],
 ]},
 es:{title:'Enemigos comunes',first:'Primer nivel por dificultad',tiers:['Normal','Difícil','Muy difícil'],note:'Pueden aparecer desde el nivel indicado. Las formaciones solo salen en ciertas fases de Difícil y Muy difícil, no siempre al empezar el combate.',rows:[
  ['Enemigo común','Se acerca al núcleo a velocidad normal.'],['Enemigo rápido','Se acerca al núcleo más rápido que un enemigo común.'],
  ['Enemigo pesado','Tiene más PV que un enemigo común. No lleva escudo propio.'],['Formación agrupada','Tres enemigos llegan juntos. Las explosiones pueden alcanzar a varios.'],
  ['Formación de asalto','Se acerca deprisa y en zigzag. Los proyectiles teledirigidos pueden seguirla.'],['Formación blindada · escudo','Cada impacto resta una carga de escudo. Los PV bajan al romperlo.'],
 ]},
 fr:{title:'Ennemis ordinaires',first:'Premier niveau par difficulté',tiers:['Normal','Difficile','Très difficile'],note:'Ils peuvent apparaître à partir du niveau indiqué. Les formations surviennent dans certaines phases en Difficile et Très difficile, pas forcément dès le début.',rows:[
  ['Ennemi ordinaire','Avance vers le noyau à vitesse normale.'],['Ennemi rapide','Atteint le noyau plus vite qu’un ennemi ordinaire.'],
  ['Ennemi lourd','A plus de PV qu’un ennemi ordinaire. Ce type n’a pas de bouclier propre.'],['Formation groupée','Trois ennemis arrivent ensemble. Une explosion peut en toucher plusieurs.'],
  ['Formation d’assaut','Approche vite en zigzaguant. Les projectiles à tête chercheuse peuvent la suivre.'],['Formation blindée · bouclier','Chaque impact retire une charge. Les PV baissent une fois le bouclier brisé.'],
 ]},
 de:{title:'Normale Gegner',first:'Erste Stufe je Schwierigkeit',tiers:['Normal','Schwer','Sehr schwer'],note:'Diese Gegner können ab der genannten Stufe erscheinen. Formationen treten nur in bestimmten Phasen auf Schwer und Sehr schwer auf, nicht zwingend bei Kampfbeginn.',rows:[
  ['Normaler Gegner','Nähert sich dem Kern mit normalem Tempo.'],['Schneller Gegner','Erreicht den Kern schneller als ein normaler Gegner.'],
  ['Schwerer Gegner','Hat mehr LP als ein normaler Gegner und keinen eigenen Schild.'],['Dichte Formation','Drei Gegner rücken zusammen an. Explosionen können mehrere treffen.'],
  ['Sturmformation','Rückt im Zickzack schnell näher. Zielsuchende Geschosse können sie verfolgen.'],['Panzerformation · Schild','Jeder Treffer entfernt eine Schildladung. Erst nach dem Schildbruch sinken die LP.'],
 ]},
 pt:{title:'Inimigos comuns',first:'Primeira fase por dificuldade',tiers:['Normal','Difícil','Muito difícil'],note:'Podem surgir a partir da fase indicada. Formações aparecem só em trechos de fases Difíceis e Muito difíceis, não necessariamente no início.',rows:[
  ['Inimigo comum','Aproxima-se do núcleo em velocidade normal.'],['Inimigo rápido','Chega ao núcleo mais rápido que um inimigo comum.'],
  ['Inimigo pesado','Tem mais PV que um inimigo comum. Esse tipo não tem escudo próprio.'],['Formação agrupada','Três inimigos entram juntos. Explosões podem atingir vários de uma vez.'],
  ['Formação de avanço','Aproxima-se depressa em zigue-zague. Projéteis teleguiados podem segui-la.'],['Formação blindada · escudo','Cada acerto remove uma carga de escudo. Os PV só diminuem depois que o escudo quebra.'],
 ]},
};
export const guideEnemyTitle=locale=>(copy[locale]??copy.en).title;
export const guideEnemyEntry=(locale,kind)=>(copy[locale]??copy.en).rows[GUIDE_ENEMY_KINDS.indexOf(kind)];

export default function GuideEnemyList({locale}){
 const {first,tiers,note,rows}=copy[locale]??copy.en;
 return <>
  <p>{note}</p>
  <ul className="sr179-guide-enemies">{GUIDE_ENEMY_KINDS.map((kind,index)=>{
   const [name,description]=rows[index];
   return <li key={kind} data-guide-enemy={kind}>
    <img src={art[kind]} alt="" width={42} height={42}/>
    <div>
     <strong>{name}</strong>
     <p>{description}</p>
    <div className="sr179-enemy-first">
     <small>{first}</small>
     <div>{GUIDE_ENEMY_DIFFICULTIES.map((difficulty,i)=>{
      const stage=stages[kind][difficulty];
      return stage&&<span key={difficulty} data-difficulty={difficulty}>{tiers[i]} <b>{guideEnemyStageLabel(stage)}</b></span>;
     })}</div>
    </div>
    </div>
   </li>;
  })}</ul>
 </>;
}
