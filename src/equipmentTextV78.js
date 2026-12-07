const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const strings={
 summary:['장착 효과 모아보기','Equipped effects','装備効果一覧','已装备效果','Efectos equipados','Effets équipés','Ausrüstungseffekte','Efeitos equipados'],
 empty:['적용 중인 장비 효과가 없습니다.','No equipment effects are active.','有効な装備効果がありません。','没有生效的装备效果。','No hay efectos de equipo activos.','Aucun effet d’équipement actif.','Keine aktiven Ausrüstungseffekte.','Nenhum efeito de equipamento ativo.'],
 promote:['뽑기 승급','Promote draws','抽選を昇級','提升抽取阶级','Ascender sorteo','Promouvoir le tirage','Ziehung aufwerten','Promover sorteio'],
 ready:['다음 승급 가능','Next promotion ready','次の昇級が可能','可提升下一阶','Próximo ascenso disponible','Promotion suivante disponible','Nächster Rang verfügbar','Próxima promoção disponível'],
 unlock:['승급 해금','Promotion unlock','昇級解放','解锁升阶','Desbloqueo de ascenso','Déblocage de promotion','Rang freischalten','Desbloqueio de promoção'],
 drawing:['뽑기 중','Drawing','抽選中','抽取中','Sorteando','Tirage en cours','Ziehung läuft','Sorteando'],
 complete:['뽑기 완료','Draw complete','抽選完了','抽取完成','Sorteo completado','Tirage terminé','Ziehung fertig','Sorteio concluído'],
 qualitySort:['평균 품질순','Average quality','平均品質順','按平均品质排序','Calidad media','Qualité moyenne','Durchschnittsqualität','Qualidade média'],
 hideRolls:['결과 숨기기','Hide results','結果を隠す','隐藏结果','Ocultar resultados','Masquer les résultats','Ergebnisse ausblenden','Ocultar resultados'],
 showRolls:['뽑기 결과 보기','Show draw results','抽選結果を見る','查看抽取结果','Ver resultados','Voir les résultats','Ziehergebnisse anzeigen','Ver sorteios'],
 promotionLoss:['장비 {total}개가 사라집니다. 장착 중인 {equipped}개도 포함됩니다.','All {total} gear pieces will be removed, including {equipped} equipped.','装備{total}個が消えます。装着中の{equipped}個も含みます。','将移除全部 {total} 件装备，包括已装备的 {equipped} 件。','Se perderán {total} piezas, incluidas {equipped} equipadas.','Les {total} équipements seront supprimés, dont {equipped} équipés.','Alle {total} Ausrüstungsstücke werden entfernt, darunter {equipped} angelegte.','Todos os {total} equipamentos serão removidos, incluindo {equipped} equipados.'],
 promotionTerms:['복구할 수 없습니다. 열쇠 조각은 유지되며 이후 장비는 승급 {rank}단계로 나옵니다.','This cannot be undone. Key fragments stay; future gear is rank {rank}.','元に戻せません。鍵の欠片は残り、次回以降は昇級{rank}の装備が出ます。','无法撤销。钥匙碎片保留，之后抽取的装备为 {rank} 阶。','Esta acción no se puede deshacer. Conservas los fragmentos y el equipo futuro será de rango {rank}.','Action irréversible. Les fragments sont conservés et le prochain équipement sera de rang {rank}.','Nicht rückgängig zu machen. Schlüsselfragmente bleiben, neue Ausrüstung hat Rang {rank}.','Não é possível desfazer. Os fragmentos ficam e o novo equipamento terá nível {rank}.'],
 confirmPromotion:['장비를 지우고 승급','Remove gear and promote','装備を消して昇級','移除装备并升阶','Eliminar equipamiento y ascender','Supprimer et promouvoir','Ausrüstung entfernen und aufwerten','Remover equipamentos e promover'],
 protect:['장착 장비와 기존 개별 승급 장비는 자동 판매에서 제외됩니다.','Equipped and previously hand-promoted items are not auto-sold.','装着中・旧仕様で個別昇級済みの装備は自動売却しません。','已装备和旧版手动升阶的装备不会自动出售。','No se venden automáticamente los objetos equipados o ascendidos antes de forma manual.','Les objets équipés ou promus manuellement auparavant ne sont pas vendus automatiquement.','Angelegte und früher einzeln aufgewertete Gegenstände werden nicht automatisch verkauft.','Itens equipados ou promovidos manualmente antes não são vendidos automaticamente.'],
};
export function equipmentV78Text(key,locale='ko'){return strings[key][Math.max(0,languages.indexOf(locale))];}
