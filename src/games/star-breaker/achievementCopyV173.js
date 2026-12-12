// Dynamic milestone goals are localized with their number, not with a fixed
// string lookup that would fail for newly generated tiers and chapter numbers.
const chainCopy={
 en:['Enemy sweep','Defeat {n} enemies','Boss hunt','Defeat {n} bosses','Chapter clear','Clear Chapter {n}','Highest hit','Deal {n} damage in one hit'],
 ja:['敵撃破','敵を{n}体撃破','ボス討伐','ボスを{n}体撃破','章クリア','第{n}章をクリア','最大ダメージ','一撃で{n}ダメージ'],
 'zh-CN':['歼灭作战','累计击败{n}个敌人','首领讨伐','累计击败{n}个首领','章节通关','通关第{n}章','最高伤害','单次命中造成{n}点伤害'],
 es:['Eliminación','Derrota a {n} enemigos','Caza de jefes','Derrota a {n} jefes','Capítulo completado','Completa el capítulo {n}','Golpe máximo','Inflige {n} de daño en un golpe'],
 fr:['Élimination','Éliminez {n} ennemis','Chasse aux boss','Éliminez {n} boss','Chapitre terminé','Terminez le chapitre {n}','Coup maximal','Infligez {n} dégâts en un coup'],
 de:['Gegnerjagd','Besiege {n} Gegner','Bossjagd','Besiege {n} Bosse','Kapitelabschluss','Schließe Kapitel {n} ab','Stärkster Treffer','Verursache {n} Schaden mit einem Treffer'],
 pt:['Eliminação','Derrote {n} inimigos','Caça aos chefes','Derrote {n} chefes','Capítulo concluído','Conclua o capítulo {n}','Golpe mais forte','Cause {n} de dano em um golpe'],
};
const extraIds=['dualFormation','slotDraws','slotCodex','slotMaster','followerLevel','followerRank','areaUnlock','fiveSpeed','dungeonSampler','boostBasics'];
const extras={
 en:['Equip a follower in both zones','Draw 50 follower slots','Discover 10 slot designs','Reach follower slot Lv. 5','Reach follower Lv. 10','Promote a follower to Rank 2','Unlock Zone 2 in Research','Unlock 5× speed in Research','Clear tier 1 in all four daily dungeons','Research all seven combat boosts to Lv. 1'],
 ja:['両エリアに僚機を装備','僚機スロットを50回引く','スロットを10種発見','僚機スロットLv.5達成','僚機Lv.10達成','僚機を2段階昇格','研究で第2エリアを解放','研究で5倍速を解放','4種のデイリーダンジョンで第1段階をクリア','戦闘強化7種をLv.1まで研究'],
 'zh-CN':['两个区域均装备僚机','抽取僚机槽位50次','发现10种槽位','僚机槽位达到5级','僚机达到10级','僚机晋升至2阶','通过研究解锁2号区域','通过研究解锁5倍速','通关四类每日地牢的第1阶','七项战斗加成都研究至1级'],
 es:['Equipa un aliado en cada zona','Consigue 50 ranuras de aliados','Descubre 10 diseños de ranura','Alcanza el nivel 5 de ranura','Alcanza el nivel 10 de aliado','Asciende un aliado al rango 2','Desbloquea la zona 2 en Investigación','Desbloquea la velocidad ×5','Completa el nivel 1 de las 4 mazmorras diarias','Investiga las 7 mejoras de combate al nivel 1'],
 fr:['Équipez un allié dans chaque zone','Tirez 50 emplacements d’allié','Découvrez 10 modèles d’emplacement','Atteignez le niv. 5 d’emplacement','Atteignez le niv. 10 d’allié','Promouvez un allié au rang 2','Débloquez la zone 2 en Recherche','Débloquez la vitesse ×5','Terminez le niveau 1 des 4 donjons quotidiens','Montez les 7 bonus de combat au niv. 1'],
 de:['Rüste in beiden Zonen einen Begleiter aus','Ziehe 50 Begleiterplätze','Entdecke 10 Platztypen','Erreiche Platzstufe 5','Erreiche Begleiterstufe 10','Befördere einen Begleiter auf Rang 2','Erforsche Zone 2','Erforsche 5× Tempo','Schließe Stufe 1 aller 4 täglichen Dungeons ab','Erforsche alle 7 Kampfboni auf Stufe 1'],
 pt:['Equipe um aliado em cada área','Faça 50 sorteios de espaços de aliado','Descubra 10 tipos de espaço','Atinja o nível 5 de espaço','Atinja o nível 10 de aliado','Promova um aliado ao grau 2','Desbloqueie a área 2 na Pesquisa','Desbloqueie a velocidade ×5','Conclua o nível 1 das 4 masmorras diárias','Pesquise os 7 bônus de combate até o nível 1'],
};
export function achievementDisplay(a,locale,format){
 const idx=extraIds.indexOf(a.id.split(':')[1]);
 if(idx>=0&&extras[locale])return {description:extras[locale][idx],name:null};
 if(!a.chain||!chainCopy[locale]||a.id==='first:boss')return a;
 const start=['kills','bosses','chapters','damage'].indexOf(a.chain)*2;
 const words=chainCopy[locale];
 if(start<0)return a;
 return {name:words[start],description:words[start+1].replace('{n}',format.format(a.levelLabel??a.goal))};
}
