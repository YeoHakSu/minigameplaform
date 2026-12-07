const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const strings={
 summary:['장착 효과 모아보기','Equipped effects','装備効果一覧','已装备效果','Efectos equipados','Effets équipés','Ausrüstungseffekte','Efeitos equipados'],
 empty:['적용 중인 장비 효과가 없습니다.','No equipment effects are active.','有効な装備効果がありません。','没有生效的装备效果。','No hay efectos de equipo activos.','Aucun effet d’équipement actif.','Keine aktiven Ausrüstungseffekte.','Nenhum efeito de equipamento ativo.'],
 promote:['뽑기 승급','Promote draws','抽選を昇級','提升抽取阶级','Ascender sorteo','Promouvoir le tirage','Ziehung aufwerten','Promover sorteio'],
 ready:['다음 승급 가능','Next promotion ready','次の昇級が可能','可提升下一阶','Próximo ascenso disponible','Promotion suivante disponible','Nächster Rang verfügbar','Próxima promoção disponível'],
 unlock:['승급 해금','Promotion unlock','昇級解放','解锁升阶','Desbloqueo de ascenso','Déblocage de promotion','Rang freischalten','Desbloqueio de promoção'],
 drawing:['뽑기 중','Drawing','抽選中','抽取中','Sorteando','Tirage en cours','Ziehung läuft','Sorteando'],
 complete:['뽑기 완료','Draw complete','抽選完了','抽取完成','Sorteo completado','Tirage terminé','Ziehung fertig','Sorteio concluído'],
 protect:['장착 장비와 기존 개별 승급 장비는 자동 판매에서 제외됩니다.','Equipped and previously hand-promoted items are not auto-sold.','装着中・旧仕様で個別昇級済みの装備は自動売却しません。','已装备和旧版手动升阶的装备不会自动出售。','No se venden automáticamente los objetos equipados o ascendidos antes de forma manual.','Les objets équipés ou promus manuellement auparavant ne sont pas vendus automatiquement.','Angelegte und früher einzeln aufgewertete Gegenstände werden nicht automatisch verkauft.','Itens equipados ou promovidos manualmente antes não são vendidos automaticamente.'],
};
export function equipmentV78Text(key,locale='ko'){return strings[key][Math.max(0,languages.indexOf(locale))];}
