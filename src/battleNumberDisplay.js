export const BATTLE_NUMBER_DISPLAY_KEY='star-rush-battle-number-display';
export const BATTLE_NUMBER_FIELDS=Object.freeze(['gold','damage']);
export const normalizeBattleNumberDisplay=settings=>({
 gold:settings?.gold!==false,
 damage:settings?.damage!==false,
});
const copy={
 ko:['전투 숫자 표시','획득 골드 표시','피해량 표시'],
 en:['Combat numbers','Gold earned','Damage numbers'],
 ja:['戦闘の数値表示','獲得ゴールド表示','ダメージ表示'],
 'zh-CN':['战斗数字显示','显示获得的金币','显示伤害数字'],
 es:['Números de combate','Oro obtenido','Daño infligido'],
 fr:['Chiffres de combat','Or gagné','Dégâts infligés'],
 de:['Kampfzahlen','Erhaltenes Gold','Schadenszahlen'],
 pt:['Números de combate','Ouro recebido','Dano causado'],
};
export const battleNumberDisplayText=locale=>copy[locale]??copy.en;
