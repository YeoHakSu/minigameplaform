import {LANGUAGES} from './i18n.jsx';
const copy={
 name:['2번 영역 해금','Unlock Zone 2','第2エリア解放','解锁 2 号区域','Desbloquear zona 2','Débloquer la zone 2','Bereich 2 freischalten','Desbloquear área 2'],
 hint:['연구소 → 부하에서 2번 영역을 해금하세요.','Unlock Zone 2 in Research Lab → Followers.','研究所の僚機タブで第2エリアを解放してください。','请在研究所的僚机页面解锁 2 号区域。','Desbloquea la zona 2 en Laboratorio → Aliados.','Débloquez la zone 2 dans Laboratoire → Alliés.','Schalte Bereich 2 im Forschungslabor unter Begleiter frei.','Desbloqueie a área 2 em Laboratório → Aliados.'],
 effect:['2번 영역에 부하 슬롯을 장착할 수 있습니다.','Allows equipping a follower slot in Zone 2.','第2エリアに僚機スロットを装備できます。','可在 2 号区域装备僚机槽位。','Permite equipar una ranura de aliado en la zona 2.','Permet d’équiper un emplacement d’allié dans la zone 2.','Erlaubt einen Begleiterplatz in Bereich 2.','Permite equipar um espaço de aliado na área 2.'],
 locked:['2번 영역 잠김','Zone 2 locked','第2エリア未解放','2 号区域未解锁','Zona 2 bloqueada','Zone 2 verrouillée','Bereich 2 gesperrt','Área 2 bloqueada'],
};
export const outerResearchCopy=(key,locale)=>copy[key][Math.max(0,LANGUAGES.findIndex(([id])=>id===locale))];
