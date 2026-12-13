const copy={
 ko:'연구 시간 단축 비율을 먼저 적용한 뒤, 연구 기지 최고 클리어 단계의 시간을 모든 연구에서 차감합니다. 다시 클리어해도 중복 적용되지 않습니다.',
 en:'The percentage reduction applies first. Then the highest Research Base clear reduces every research timer. Repeat clears do not stack.',
 ja:'先に割合で短縮し、すべての研究から研究基地の最高クリア段階に応じた時間を差し引きます。再クリアで加算されません。',
 'zh-CN':'先按比例缩短研究时间，再从每项研究中扣除研究基地最高通关阶段对应的时间。重复通关不叠加。',
 es:'Primero se aplica el porcentaje. La mejor fase superada en la Base de investigación reduce luego el tiempo de cada investigación. No se acumula al repetir fases.',
 fr:'Le pourcentage s’applique d’abord. Le meilleur palier de la Base de recherche réduit ensuite la durée de chaque recherche. Les victoires répétées ne se cumulent pas.',
 de:'Zuerst gilt der prozentuale Abzug. Danach verkürzt die höchste abgeschlossene Stufe der Forschungsbasis jede Forschung. Wiederholungen zählen nicht zusätzlich.',
 pt:'O desconto percentual é aplicado primeiro. Depois, o maior nível concluído na Base de pesquisa reduz o tempo de cada pesquisa. Repetir níveis não acumula o efeito.',
};
export const researchDurationOrderCopy=locale=>copy[locale]??copy.en;

// Dungeon help only needs the order; the Lab keeps the full explanation.
export const dungeonResearchDurationOrderCopy=locale=>researchDurationOrderCopy(locale).replace(/(?<=[.。])\s*[^.。]+[.。]$/u,'');
