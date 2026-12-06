const locales=['ko','en','ja','zh-CN','es','fr','de','pt'];
// Display only. The save field `stars` and core ascension APIs stay unchanged.
export const equipmentAscensionTextRows={
 ascension:['승급 {n}단계','Rank {n}','昇級 {n}段階','晋级 {n} 阶','Rango {n}','Rang {n}','Rang {n}','Grau {n}'],
 added:['추가','Added','追加','新增','Nuevo','Ajouté','Neu','Novo'],
 kept:['유지','unchanged','維持','不变','sin cambios','inchangé','unverändert','inalterado'],
 next:['다음 승급','Next rank','次の昇級','下次晋级','Siguiente rango','Rang suivant','Nächster Rang','Próximo grau'],
 max:['최대 승급','Max rank','昇級上限','已达最高晋级','Rango máximo','Rang maximum','Höchster Rang','Grau máximo'],
 ascend:['승급','Rank up','昇級','晋级','Subir de rango','Monter en rang','Rang erhöhen','Subir de grau'],
 confirmAscend:['장비 승급','Equipment rank-up','装備の昇級','装备晋级','Subida de rango del equipo','Hausse de rang de l’équipement','Ausrüstungsrang erhöhen','Promoção de equipamento'],
 cost:['골드 {n}','{n} gold','{n} ゴールド','{n} 金币','{n} de oro','{n} or','{n} Gold','{n} de ouro'],
 noGold:['골드가 부족합니다.','Not enough gold.','ゴールドが足りません。','金币不足。','No hay suficiente oro.','Pas assez d’or.','Nicht genug Gold.','Ouro insuficiente.'],
 current:['현재 옵션','Current options','現在の効果','当前词条','Opciones actuales','Effets actuels','Aktuelle Effekte','Efeitos atuais'],
 confirmSell:['승급한 장비를 판매하시겠습니까?','Sell this ranked-up equipment?','昇級済みの装備を売却しますか？','出售已晋级的装备？','¿Vender este equipo mejorado de rango?','Vendre cet équipement monté en rang ?','Ausrüstung mit erhöhtem Rang verkaufen?','Vender este equipamento promovido?'],
 protect:['승급한 장비는 자동 판매에서 제외됩니다.','Ranked-up equipment is excluded from auto-sale.','昇級済みの装備は自動売却されません。','已晋级装备不会自动出售。','El equipo que subió de rango no se vende automáticamente.','Les équipements montés en rang sont exclus de la vente automatique.','Ausrüstung mit erhöhtem Rang wird nicht automatisch verkauft.','O equipamento promovido não é vendido automaticamente.'],
 sellTarget:['기준 품질 미만의 미장착 승급 0단계 장비 {n}개를 판매합니다.','Sell {n} unequipped Rank 0 items below the threshold.','基準未満の未装着・昇級0段階の装備{n}個を売却します。','出售低于标准的 {n} 件未装备且晋级为0阶的装备。','Se venden {n} objetos de rango 0 sin equipar y bajo el umbral.','Vendez {n} objets non équipés de rang 0 sous le seuil.','Verkaufe {n} nicht ausgerüstete Teile mit Rang 0 unter dem Grenzwert.','Venda {n} itens de grau 0 não equipados e abaixo do limite.'],
 guide:['보유 장비의 승급 버튼을 누르면 다음 단계 옵션과 골드 비용을 먼저 확인할 수 있습니다. 장비는 3단계까지 승급할 수 있습니다.','Choose Rank up in your inventory to preview the next rank’s effects and gold cost. Equipment can reach Rank 3.','所持装備の昇級を押すと、次の効果とゴールド費用を事前に確認できます。装備は3段階まで昇級できます。','在持有装备中选择晋级可先查看下一阶词条及金币消耗。装备最高可晋级至3阶。','En tu inventario, selecciona Subir de rango para ver los efectos y el coste en oro antes de confirmar. El equipo puede alcanzar el rango 3.','Dans l’inventaire, choisissez Monter en rang pour voir les effets du rang suivant et le coût en or. L’équipement peut atteindre le rang 3.','Wähle im Inventar Rang erhöhen, um Effekte und Goldkosten des nächsten Rangs zu sehen. Ausrüstung kann Rang 3 erreichen.','No inventário, selecione Subir de grau para conferir efeitos e custo em ouro antes de confirmar. Equipamentos podem chegar ao grau 3.'],
};
export function equipmentAscensionText(key,locale,n=''){
 return equipmentAscensionTextRows[key][Math.max(0,locales.indexOf(locale))].replace('{n}',n);
}
