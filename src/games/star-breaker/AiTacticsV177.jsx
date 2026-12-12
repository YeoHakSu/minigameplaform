import React,{useState} from 'react';
import {AI_PROFILES,AI_TACTIC_OPTIONS,normalizeAiTactics} from './core/autoUpgradeV92.js';

const copy={
 ko:['강화 방향','기본 동작','변경 불가','살 수 없을 때','보스가 나왔을 때','일반 적이 몰릴 때','골드 모으기','같은 계열 구매','일부만 사용','성향 기준','치명타 비중 ↑','공격력 비중 ↑','공격 속도 비중 ↑','목표로 고른 강화를 살 때까지 기다립니다.','같은 계열에서 살 수 있는 다른 강화를 고릅니다.','목표 비용의 70%를 남기고 초과분으로 같은 계열을 강화합니다.','공통 위기 대응은 유지됩니다.','화력 · 생존 균형','체력 · 회복','골드 생산','공격력 · 공격 속도','공격력 · 치명타'],
 en:['Upgrade focus','Default behavior','Fixed','When gold is short','When a boss appears','When regular enemies crowd in','Save gold','Buy in the same group','Spend the surplus','Profile default','Favor critical hits','Favor damage','Favor attack speed','Wait until the chosen upgrade is affordable.','Buy an affordable upgrade in the same group.','Keep 70% of the target cost; spend only the surplus in the same group.','Emergency rules stay in effect.','Firepower and survival','HP and recovery','Gold income','Damage and fire rate','Damage and critical hits'],
 ja:['強化方針','基本動作','固定','ゴールド不足時','ボス出現時','雑魚が押し寄せた時','貯める','同系統を購入','余剰分だけ使う','方針どおり','会心優先','攻撃力優先','攻撃速度優先','目標の強化を買えるまで待ちます。','同系統の買える強化を選びます。','目標費用の70%を残し、余剰分だけを同系統に使います。','緊急時の共通対応は変わりません。','火力と生存','HPと回復','ゴールド生産','攻撃力と攻撃速度','攻撃力と会心'],
 'zh-CN':['强化方向','基本行为','固定','金币不足时','首领出现时','普通敌人涌入时','存金币','购买同类强化','只用余额','按流派默认','偏重暴击','偏重攻击力','偏重攻速','等买得起目标强化再购买。','选择买得起的同类强化。','保留目标费用的70%，只用余额购买同类强化。','通用应急策略不变。','火力与生存','生命与恢复','金币产出','攻击力与攻速','攻击力与暴击'],
 es:['Enfoque','Comportamiento base','Fijo','Si falta oro','Al aparecer un jefe','Si se acumulan enemigos','Ahorrar oro','Comprar del mismo grupo','Gastar solo el excedente','Perfil base','Priorizar críticos','Priorizar daño','Priorizar cadencia','Espera hasta poder comprar la mejora elegida.','Compra una mejora asequible del mismo grupo.','Reserva el 70% del objetivo y usa solo el excedente en el mismo grupo.','Las reglas de emergencia no cambian.','Ataque y supervivencia','Vida y curación','Ingresos de oro','Daño y cadencia','Daño y críticos'],
 fr:['Orientation','Comportement de base','Fixe','Si l’or manque','À l’arrivée d’un boss','Si les ennemis s’accumulent','Économiser l’or','Acheter du même groupe','Dépenser le surplus','Profil par défaut','Favoriser les critiques','Favoriser les dégâts','Favoriser la cadence','Attend de pouvoir acheter l’amélioration choisie.','Achète une amélioration abordable du même groupe.','Garde 70% du coût cible et ne dépense que le surplus dans le même groupe.','Les règles d’urgence ne changent pas.','Puissance et survie','PV et guérison','Revenus en or','Dégâts et cadence','Dégâts et critiques'],
 de:['Schwerpunkt','Standardverhalten','Fest','Bei zu wenig Gold','Wenn ein Boss erscheint','Bei vielen normalen Gegnern','Gold sparen','Aus derselben Gruppe kaufen','Nur Überschuss nutzen','Profilstandard','Kritische Treffer','Schaden bevorzugen','Angriffstempo bevorzugen','Wartet, bis das gewählte Upgrade bezahlbar ist.','Kauft ein bezahlbares Upgrade derselben Gruppe.','Behält 70% der Zielkosten und nutzt nur den Überschuss in derselben Gruppe.','Die Notfallregeln bleiben unverändert.','Angriff und Überleben','LP und Heilung','Goldeinnahmen','Schaden und Angriffstempo','Schaden und kritische Treffer'],
 pt:['Foco','Comportamento padrão','Fixo','Se faltar ouro','Quando surge um chefe','Quando inimigos se acumulam','Juntar ouro','Comprar do mesmo grupo','Gastar apenas o excedente','Padrão do perfil','Priorizar críticos','Priorizar dano','Priorizar cadência','Espera até poder comprar a melhoria escolhida.','Compra uma melhoria acessível do mesmo grupo.','Guarda 70% do custo-alvo e gasta apenas o excedente no mesmo grupo.','As regras de emergência não mudam.','Ataque e sobrevivência','Vida e cura','Produção de ouro','Dano e cadência','Dano e críticos'],
};
export default function AiTacticsV177({locale,profile,profileName,description,value,onChange}){
 const [open,setOpen]=useState(null);
 const c=copy[locale]??copy.en;
 const tactics=normalizeAiTactics(value);
 const labels={save:c[6],same:c[7],reserve:c[8],profile:locale==='ko'?profileName+' 기준':c[9],crit:c[10],damage:c[11],attackSpeed:c[12]};
 const hints={save:c[13],same:c[14],reserve:c[15]};
 return <div className="sr177-ai-tactics">
  <div className="sr177-ai-focus"><span>{c[0]}</span><b>{c[17+AI_PROFILES.indexOf(profile)]}</b></div>
  <section className="sr177-ai-basic"><header><b>{c[1]}</b><small>{c[2]}</small></header><p>{description}</p></section>
  {Object.entries(AI_TACTIC_OPTIONS).map(([key,options],i)=><div className="sr177-ai-situation" key={key}>
   <button type="button" aria-expanded={open===key} data-ai-situation={key} onClick={()=>setOpen(open===key?null:key)}>
    <b>{c[3+i]}</b><span>{labels[tactics[key]]}<i aria-hidden="true">{open===key?'▴':'▾'}</i></span>
   </button>
   {open===key&&<div role="group" aria-label={c[3+i]} className="sr177-ai-options">{options.map(option=><button
    key={option} type="button" data-ai-option={option} aria-pressed={tactics[key]===option}
    onClick={()=>{if(tactics[key]!==option)onChange({...tactics,[key]:option});}}>
    <strong><span aria-hidden="true">{tactics[key]===option?'●':'○'}</span>{labels[option]}</strong>
    {hints[option]&&<small>{hints[option]}</small>}
   </button>)}</div>}
  </div>)}
  <small className="sr177-ai-note">{c[16]}</small>
 </div>;
}
