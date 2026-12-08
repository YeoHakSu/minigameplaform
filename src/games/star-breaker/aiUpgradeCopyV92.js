const copy={
 ko:['자동 강화','OFF','ON','AI 강화','AI 성향','강화 순서','강화 설정','균형형','안정형','골드 수급형','공격형','보스 돌파형'],
 en:['Auto-upgrade','OFF','ON','AI upgrade','AI styles','My order','Upgrade settings','Balanced','Defensive','Gold income','Offensive','Boss breaker'],
 ja:['自動強化','OFF','ON','AI強化','AI方針','強化順序','強化設定','バランス','安定型','ゴールド重視','攻撃型','ボス特化'],
 'zh-CN':['自动强化','关闭','开启','AI强化','AI策略','强化顺序','强化设置','均衡型','防守型','金币型','进攻型','首领特化'],
 es:['Mejora auto.','OFF','ON','Mejora IA','Estilos de IA','Mi orden','Ajustes de mejora','Equilibrado','Defensivo','Ingresos de oro','Ofensivo','Contra jefes'],
 fr:['Amélior. auto','OFF','ON','Amélior. IA','Styles IA','Mon ordre','Réglages d’amélioration','Équilibré','Défensif','Revenus d’or','Offensif','Anti-boss'],
 de:['Auto-Upgrade','AUS','AN','KI-Upgrade','KI-Stile','Meine Reihenfolge','Upgrade-Einstellungen','Ausgewogen','Defensiv','Goldertrag','Offensiv','Bossbrecher'],
 pt:['Melhoria auto.','OFF','ON','Melhoria IA','Estilos da IA','Minha ordem','Ajustes de melhoria','Equilibrado','Defensivo','Renda de ouro','Ofensivo','Contra chefes'],
};
const hints={
 ko:['적을 제때 처치하는지 보고 화력과 생존을 조절합니다.','위험을 더 일찍 감지하고 체력·회복을 챙깁니다.','안전한 초반에 골드 생산을 우선합니다.','공격력과 공격 속도를 먼저 올립니다.','보스가 나오면 화력 강화에 집중합니다.'],
 en:['Adjusts firepower and survival as enemies advance.','Reacts earlier to incoming enemies and favors HP and healing.','Invests in gold income early when it is safe.','Prioritizes damage and attack speed.','Focuses on firepower when a boss appears.'],
 ja:['敵の進み方に合わせて火力と生存を調整。','危険を早めに察知し、体力と回復を優先。','安全な序盤にゴールド生産を優先。','攻撃力と攻撃速度を優先。','ボス出現時に火力を集中強化。'],
 'zh-CN':['根据敌人的推进调整火力和生存能力。','更早应对危险，优先生命和恢复。','早期安全时优先投资金币产出。','优先攻击力和攻击速度。','首领出现后集中提升火力。'],
 es:['Ajusta el ataque y la defensa según el avance enemigo.','Reacciona antes y prioriza vida y curación.','Invierte en oro al inicio si es seguro.','Prioriza daño y velocidad de ataque.','Refuerza el ataque al aparecer un jefe.'],
 fr:['Adapte l’attaque et la survie à la progression ennemie.','Réagit plus tôt et privilégie les PV et la guérison.','Investit tôt dans l’or quand le danger est faible.','Privilégie les dégâts et la cadence.','Renforce l’attaque quand un boss apparaît.'],
 de:['Passt Angriff und Überleben dem Gegnerdruck an.','Reagiert früher und bevorzugt LP und Heilung.','Investiert früh in Gold, wenn es sicher ist.','Bevorzugt Schaden und Angriffstempo.','Setzt beim Erscheinen eines Bosses auf Feuerkraft.'],
 pt:['Ajusta ataque e sobrevivência conforme o avanço inimigo.','Reage mais cedo e prioriza vida e cura.','Investe em ouro no início quando é seguro.','Prioriza dano e velocidade de ataque.','Reforça o ataque quando um chefe aparece.'],
};
export function aiUpgradeCopy(locale,mode){
 const [label,off,on,ai,styles,order,settings,...profiles]=copy[locale]??copy.en;
 return {label,modeLabel:mode==='ai'?ai:label,status:mode==='ai'?'AI':mode==='plan'?on:off,styles,order,settings,profiles,hints:hints[locale]??hints.en};
}
export function aiReason(locale,reason){
 const ko={pressure:'적이 공격 구간을 돌파해 화력을 강화했습니다.',survival:'체력이 빠르게 줄어 생존을 강화했습니다.',boss:'보스 처치를 위해 화력을 강화했습니다.'};
 const en={pressure:'Enemies broke through. Firepower increased.',survival:'Health was falling. Defense increased.',boss:'Firepower increased to defeat the boss.'};
 return (locale==='ko'?ko:en)[reason]??'';
}
