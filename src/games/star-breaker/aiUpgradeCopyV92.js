const copy={
 ko:['맞춤 강화','OFF','ON','자동 강화','강화 성향','강화 순서','강화 설정','균형형','안정형','골드 수급형','공격형','보스 돌파형'],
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
 return {label,modeLabel:mode==='ai'?ai:mode==='manual'&&locale==='ko'?'강화':label,status:mode==='ai'?(locale==='ko'?on:'AI'):mode==='plan'?on:off,styles,order,settings,profiles,hints:hints[locale]??hints.en};
}

// Profile order matches AI_PROFILES. The emergency rules are shared;
// Defensive notices incoming pressure earlier, but follows the same response.
const details={
 ko:['평상시','위기 상황','닫기','설명',
  '공격력과 공격 속도로 시작하고, 화력이 자리 잡으면 최대 체력도 챙깁니다.',
  '초반 화력을 확보한 뒤 최대 체력과 회복을 더 일찍 챙깁니다. 적이 방어선을 넘는 것도 더 민감하게 감지합니다.',
  '초반이 안전하면 골드 생산을 먼저 두 단계 올립니다. 시간이 지나거나 보스가 나오면 골드 생산의 우선순위가 내려갑니다.',
  '일반 적을 빠르게 정리하도록 공격력과 공격 속도를 꾸준히 올립니다. 보스가 나오기 전에도 화력에 투자합니다.',
  '기본 화력을 갖춘 뒤 초반 골드를 아껴 둡니다. 보스가 나오면 공격력과 치명타 확률을 챙기고, 치명타 확률을 두 단계 올린 다음 치명타 피해를 우선합니다.',
  '적이 밀려오면 공격력·공격 속도로 먼저 막고, 구매할 수 없으면 체력·회복을 살핍니다. 체력이 빠르게 줄어 위험하면 최대 체력을 먼저 올립니다.'],
 en:['Normally','Under pressure','Close','Details',
  'Builds damage and fire rate first, then adds max HP once firepower is established.',
  'Adds max HP and recovery earlier after securing basic firepower. Notices enemies breaching the defense line sooner.',
  'If the opening is safe, buys the first two gold income upgrades. Gold income becomes less important later or when a boss appears.',
  'Builds damage and fire rate steadily to clear regular enemies. Keeps investing before a boss appears.',
  'Saves early gold after establishing basic firepower. When the boss arrives, favors damage and crit chance, then prioritizes crit damage after two crit chance levels.',
  'When enemies push through, favors damage and fire rate, then HP or recovery if it cannot afford them. If HP is falling dangerously, it prioritizes max HP.'],
 ja:['通常時','危険時','閉じる','詳細','攻撃力と攻撃速度を上げ、火力が整ったら最大HPも強化します。','最低限の火力の後、最大HPと回復を早めに強化します。敵の突破にも早く気づきます。','安全な序盤はゴールド生産を先に2段階強化します。時間経過やボス出現後は優先度が下がります。','通常敵を素早く倒すため、ボス出現前から攻撃力と攻撃速度を上げます。','最低限の火力を整えてゴールドを温存。ボス出現後は攻撃力と会心率を上げ、会心率を2段階上げたら会心ダメージを優先します。','敵が迫ると攻撃力と攻撃速度を優先し、買えなければHPや回復を検討します。HPが急減する場合は最大HPを優先します。'],
 'zh-CN':['平时','危急时','关闭','详情','先提升攻击力和攻速，火力稳定后再提高生命上限。','基础火力成型后，较早提升生命上限和回复，并更早察觉敌人突破防线。','开局安全时先升两级金币产出。时间推移或首领出现后降低其优先级。','在首领出现前也持续提升攻击力和攻速，快速清理普通敌人。','建立基础火力后先攒金币。首领出现时提升攻击力和暴击率，暴击率升两级后优先暴击伤害。','敌人压上时优先攻击力和攻速，买不起则考虑生命和回复。生命下降过快时优先生命上限。'],
 es:['En calma','Bajo presión','Cerrar','Detalles','Primero aumenta el daño y la cadencia; luego mejora la vida máxima.','Tras asegurar el ataque básico, mejora antes la vida y la curación y detecta antes las brechas.','Si el inicio es seguro, compra dos mejoras de ingresos. Después, o ante un jefe, baja su prioridad.','Mejora daño y cadencia desde el inicio para eliminar enemigos comunes, sin esperar al jefe.','Ahorra tras asegurar el ataque básico. Ante un jefe, prioriza daño y probabilidad crítica; tras dos niveles, daño crítico.','Si los enemigos se acercan, prioriza daño y cadencia; si no alcanza el oro, vida y curación. Si la vida cae peligrosamente, prioriza vida máxima.'],
 fr:['En temps normal','Sous pression','Fermer','Détails','Augmente d’abord les dégâts et la cadence, puis les PV max.','Après les premiers gains offensifs, renforce plus tôt les PV et les soins. Détecte plus vite les percées.','Si le début est calme, achète deux niveaux de revenus. Leur priorité baisse avec le temps ou face à un boss.','Augmente régulièrement les dégâts et la cadence contre les ennemis ordinaires, sans attendre le boss.','Économise après les premières améliorations. Contre un boss, augmente les dégâts et les chances de critique, puis les dégâts critiques après deux niveaux de chances.','Si les ennemis approchent, privilégie les dégâts et la cadence, ou les PV et les soins faute d’or. Si les PV chutent dangereusement, privilégie les PV max.'],
 de:['Normalbetrieb','Unter Druck','Schließen','Details','Steigert zuerst Schaden und Feuerrate, dann maximale LP.','Steigert nach dem Grundangriff früher LP und Heilung. Erkennt Durchbrüche früher.','Kauft bei sicherem Start zwei Goldertragsstufen. Später oder bei einem Boss sinkt ihre Priorität.','Steigert Schaden und Feuerrate gegen normale Gegner schon vor dem Boss.','Spart nach dem Grundangriff Gold. Beim Boss zählen Schaden und Kritchance, nach zwei Kritchance-Stufen vor allem Kritschaden.','Bei anrückenden Gegnern zählen Schaden und Feuerrate, sonst LP und Heilung, wenn das Gold nicht reicht. Bei starkem LP-Verlust haben maximale LP Vorrang.'],
 pt:['Em situação normal','Sob pressão','Fechar','Detalhes','Aumenta dano e cadência primeiro, depois a vida máxima.','Após o ataque básico, investe mais cedo em vida e cura. Detecta invasões mais cedo.','Se o início for seguro, compra dois níveis de renda. A prioridade cai mais tarde ou quando surge um chefe.','Aumenta dano e cadência desde o início para limpar inimigos comuns, sem esperar o chefe.','Poupa ouro após garantir o ataque básico. Contra o chefe, prioriza dano e chance crítica; após dois níveis, dano crítico.','Quando inimigos se aproximam, prefere dano e cadência. Sem ouro suficiente, considera vida e cura. Se a vida cair muito rápido, prioriza vida máxima.'],
};
const sharedRiskLabel={
 ko:'공통 위기 대응',en:'Shared emergency response',ja:'共通の緊急対応','zh-CN':'通用应急策略',
 es:'Respuesta de emergencia común',fr:'Réponse d’urgence commune',de:'Gemeinsame Notfallreaktion',pt:'Resposta de emergência comum',
};
export function aiProfileDetails(locale,index){
 const [normalLabel,riskLabel,close,more,...lines]=details[locale]??details.en;
 return {normalLabel,riskLabel,sharedRiskLabel:sharedRiskLabel[locale]??sharedRiskLabel.en,close,more,normal:lines[index],risk:lines[5]};
}
