const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const copy={
 title:['효과 비교','Compare effects','効果比較','效果对比','Comparar efectos','Comparer les effets','Effekte vergleichen','Comparar efeitos'],
 after:['교체 후','After swap','交換後','更换后','Tras cambiar','Après échange','Nach Wechsel','Após troca'],
 improved:['강화','Improved','強化','提升','Mejora','Amélioré','Verbessert','Melhorou'],
 weakened:['약화','Weaker','低下','下降','Menor','Affaibli','Schwächer','Mais fraco'],
 added:['추가','Added','追加','新增','Añadido','Ajouté','Neu','Adicionado'],
 removed:['제거','Removed','削除','移除','Eliminado','Retiré','Entfernt','Removido'],
 same:['변화 없음','No change','変化なし','无变化','Sin cambio','Inchangé','Unverändert','Sem mudança'],
 summary:['교체 시 달라지는 효과','Effects changed by swapping','交換で変わる効果','更换后的效果变化','Cambios al equipar','Effets modifiés après échange','Effektänderungen beim Wechsel','Efeitos alterados após a troca'],
};
export function gearCompareText(key,locale) {return copy[key][Math.max(0,languages.indexOf(locale))];}
