const locales=['ko','en','ja','zh-CN','es','fr','de','pt'];
export const equipmentAscensionTextRows={
 ascension:['{n}승천','Ascension {n}','覚醒 {n}','升阶 {n}','Ascensión {n}','Ascension {n}','Aufstieg {n}','Ascensão {n}'],
 tier:['{n}티어','Tier {n}','ティア {n}','{n} 阶','Nivel {n}','Palier {n}','Stufe {n}','Nível {n}'],
 next:['다음 승천','Next ascension','次の覚醒','下次升阶','Próxima ascensión','Ascension suivante','Nächster Aufstieg','Próxima ascensão'],
 max:['최대 승천','Max ascension','最大覚醒','已达最高升阶','Ascensión máxima','Ascension maximale','Maximaler Aufstieg','Ascensão máxima'],
 ascend:['승천','Ascend','覚醒','升阶','Ascender','Élever','Aufsteigen','Ascender'],
 cost:['골드 {n}','{n} gold','{n} ゴールド','{n} 金币','{n} de oro','{n} or','{n} Gold','{n} de ouro'],
 noGold:['골드가 부족합니다.','Not enough gold.','ゴールドが足りません。','金币不足。','No hay suficiente oro.','Pas assez d’or.','Nicht genug Gold.','Ouro insuficiente.'],
 current:['현재 옵션','Current options','現在の効果','当前词条','Opciones actuales','Effets actuels','Aktuelle Effekte','Efeitos atuais'],
 confirmSell:['승천한 장비를 판매하시겠습니까?','Sell this ascended equipment?','覚醒した装備を売却しますか？','出售已升阶的装备？','¿Vender este equipo ascendido?','Vendre cet équipement élevé ?','Aufgestiegene Ausrüstung verkaufen?','Vender este equipamento ascendido?'],
 protect:['승천한 장비는 자동 판매에서 제외됩니다.','Ascended equipment is excluded from auto-sale.','覚醒した装備は自動売却されません。','已升阶装备不会自动出售。','El equipo ascendido no se vende automáticamente.','Les équipements élevés sont exclus de la vente automatique.','Aufgestiegene Ausrüstung wird nicht automatisch verkauft.','O equipamento ascendido não é vendido automaticamente.'],
 sellTarget:['기준 품질 미만 미장착 0승천 장비 {n}개를 판매합니다.','Sell {n} unequipped Ascension 0 items below the threshold.','基準未満の未装着・覚醒0の装備{n}個を売却します。','出售低于标准的 {n} 件未装备未升阶的装备。','Se venden {n} objetos sin equipar y sin ascender bajo el umbral.','Vendez {n} objets non équipés sans ascension sous le seuil.','Verkaufe {n} nicht ausgerüstete Teile ohne Aufstieg unter dem Grenzwert.','Venda {n} itens não equipados e sem ascensão abaixo do limite.'],
};
export function equipmentAscensionText(key,locale,n=''){
 return equipmentAscensionTextRows[key][Math.max(0,locales.indexOf(locale))].replace('{n}',n);
}
