const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const messages={
  boss:['보스 {goal}마리 처치','Defeat {goal} boss','ボス{goal}体を撃破','击败{goal}名首领','Derrota a {goal} jefe','Battez {goal} boss','Besiege {goal} Boss','Derrote {goal} chefe'],
  bosses:['보스 {goal}마리 처치','Defeat {goal} bosses','ボス{goal}体を撃破','击败{goal}名首领','Derrota a {goal} jefes','Battez {goal} boss','Besiege {goal} Bosse','Derrote {goal} chefes'],
  kills:['일반 몬스터 {goal}마리 처치','Defeat {goal} regular enemies','通常の敵{goal}体を撃破','击败{goal}个普通敌人','Derrota a {goal} enemigos normales','Battez {goal} ennemis ordinaires','Besiege {goal} normale Gegner','Derrote {goal} inimigos comuns'],
  survive:['{goal}초 생존','Survive {goal} s','{goal}秒間生き残る','生存{goal}秒','Sobrevive {goal} s','Survivez {goal} s','Überlebe {goal} s','Sobreviva {goal} s'],
  armor:['보호막 보스 처치','Defeat the shielded boss','シールド付きボスを撃破','击败护盾首领','Derrota al jefe con escudo','Battez le boss protégé','Besiege den Boss mit Schild','Derrote o chefe com escudo'],
  limit:['실시간 {seconds}초 제한','{seconds} s real-time limit','実時間{seconds}秒の制限','实际时间限制{seconds}秒','Límite real de {seconds} s','Limite réelle de {seconds} s','{seconds} s Echtzeitlimit','Limite real de {seconds} s'],
  countdown:['실시간 {seconds}초 남음','{seconds} s real time left','実時間で残り{seconds}秒','实际时间剩余{seconds}秒','Quedan {seconds} s reales','{seconds} s réelles restantes','Noch {seconds} s Echtzeit','Restam {seconds} s reais'],
  shield:['보호막 {count}회','Shield: {count} hits','シールド: あと{count}回','护盾还可承受{count}次','Escudo: {count} golpes','Bouclier : {count} coups','Schild: {count} Treffer','Escudo: {count} acertos'],
  unpaused:['일시정지·배속과 관계없이 제한 시간은 흐릅니다.','The timer keeps running regardless of pause or speed.','一時停止や倍速に関わらず制限時間は進みます。','暂停或变速不会停止倒计时。','El tiempo sigue corriendo con pausa o cambios de velocidad.','Le temps s’écoule même en pause ou avec une autre vitesse.','Die Zeit läuft auch bei Pause oder geändertem Tempo weiter.','O tempo continua mesmo com pausa ou mudança de velocidade.'],
  list:['던전 목록으로','Back to dungeons','ダンジョン一覧へ','返回地下城列表','Volver a mazmorras','Retour aux donjons','Zurück zu den Dungeons','Voltar às masmorras'],
};
export function dungeonCombatText(key,locale='ko',values={}){
  const row=messages[key];
  return (row?.[languages.indexOf(locale)]??row?.[0]??'').replace(/\{(\w+)\}/g,(_,k)=>values[k]??'');
}
