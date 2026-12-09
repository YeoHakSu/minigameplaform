const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const copy={
 title:['효과 비교','Compare effects','効果比較','效果对比','Comparar efectos','Comparer les effets','Effekte vergleichen','Comparar efeitos'],
 after:['교체 후','After swap','交換後','更换后','Tras cambiar','Après échange','Nach Wechsel','Após troca'],
 improved:['강화','Improved','強化','提升','Mejora','Amélioré','Verbessert','Melhorou'],
 weakened:['약화','Weaker','低下','下降','Menor','Affaibli','Schwächer','Mais fraco'],
 added:['추가','Added','追加','新增','Añadido','Ajouté','Neu','Adicionado'],
 removed:['제거','Removed','削除','移除','Eliminado','Retiré','Entfernt','Removido'],
 same:['변화 없음','No change','変化なし','无变化','Sin cambio','Inchangé','Unverändert','Sem mudança'],
 tryAfterDraw:['뽑기 중지 후 장착','If equipping fails, stop drawing and try again.','装備できない場合は、抽選を止めてもう一度お試しください。','如果无法装备，请停止抽取后重试。','Si no puedes equiparlo, detén el sorteo y vuelve a intentarlo.','Si vous ne pouvez pas équiper cet objet, arrêtez le tirage et réessayez.','Wenn das Ausrüsten fehlschlägt, stoppe die Ziehung und versuche es erneut.','Se não conseguir equipar, pare o sorteio e tente novamente.'],
 stopToEquip:['뽑기 중지 후 장착','Stop drawing before equipping.','抽選を止めてから装備してください。','请停止抽取后再装备。','Detén el sorteo antes de equipar.','Arrêtez le tirage avant d’équiper cet objet.','Stoppe die Ziehung, bevor du etwas ausrüstest.','Pare o sorteio antes de equipar.'],
 summary:['교체 시 달라지는 효과','Effects changed by swapping','交換で変わる効果','更换后的效果变化','Cambios al equipar','Effets modifiés après échange','Effektänderungen beim Wechsel','Efeitos alterados após a troca'],
};
export function gearCompareText(key,locale) {return copy[key][Math.max(0,languages.indexOf(locale))];}
