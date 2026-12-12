import React from 'react';
import {AI_PROFILES} from './core/autoUpgradeV92.js';

const copy={
 ko:['강화 방향','화력 · 생존 균형','체력 · 회복','골드 생산','공격력 · 공격 속도','공격력 · 치명타'],
 en:['Upgrade focus','Firepower and survival','HP and recovery','Gold income','Damage and fire rate','Damage and critical hits'],
 ja:['強化方針','火力と生存','HPと回復','ゴールド生産','攻撃力と攻撃速度','攻撃力と会心'],
 'zh-CN':['强化方向','火力与生存','生命与恢复','金币产出','攻击力与攻速','攻击力与暴击'],
 es:['Enfoque','Ataque y supervivencia','Vida y curación','Ingresos de oro','Daño y cadencia','Daño y críticos'],
 fr:['Orientation','Puissance et survie','PV et guérison','Revenus en or','Dégâts et cadence','Dégâts et critiques'],
 de:['Schwerpunkt','Angriff und Überleben','LP und Heilung','Goldeinnahmen','Schaden und Angriffstempo','Schaden und kritische Treffer'],
 pt:['Foco','Ataque e sobrevivência','Vida e cura','Produção de ouro','Dano e cadência','Dano e críticos'],
};
export default function AiTacticsV177({locale,profile,description}){
 const c=copy[locale]??copy.en;
 return <div className="sr177-ai-tactics">
  <div className="sr177-ai-focus"><span>{c[0]}</span><b>{c[1+AI_PROFILES.indexOf(profile)]}</b></div>
  <p className="sr180-ai-direction-copy" data-ai-direction-copy>{description}</p>
 </div>;
}
