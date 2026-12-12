const copy={
 ko:'연구 시간 단축 비율을 먼저 적용한 뒤, 던전에서 받은 시간을 뺍니다.',
 en:'The research speed bonus is applied first. Time earned in the dungeon is then subtracted.',
 ja:'研究時間短縮の割合を先に適用し、その後でダンジョンで得た時間を差し引きます。',
 'zh-CN':'先按比例缩短研究时间，再扣除从副本获得的时间。',
 es:'Primero se aplica la reducción porcentual de investigación. Luego se resta el tiempo obtenido en la mazmorra.',
 fr:'Le pourcentage de réduction de la recherche s’applique d’abord. Le temps gagné en donjon est ensuite déduit.',
 de:'Zuerst wird die Forschungszeit prozentual verkürzt. Danach wird die im Dungeon gewonnene Zeit abgezogen.',
 pt:'Primeiro é aplicada a redução percentual da pesquisa. Depois, o tempo obtido na masmorra é descontado.',
};
export const researchDurationOrderCopy=locale=>copy[locale]??copy.en;
