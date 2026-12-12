const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const messages={
  boss:['보스 {goal}마리 처치','Defeat {goal} boss','ボス{goal}体を撃破','击败{goal}名首领','Derrota a {goal} jefe','Battez {goal} boss','Besiege {goal} Boss','Derrote {goal} chefe'],
  bosses:['보스 {goal}마리 처치','Defeat {goal} bosses','ボス{goal}体を撃破','击败{goal}名首领','Derrota a {goal} jefes','Battez {goal} boss','Besiege {goal} Bosse','Derrote {goal} chefes'],
  kills:['일반 몬스터 {goal}마리 처치','Defeat {goal} regular enemies','通常の敵{goal}体を撃破','击败{goal}个普通敌人','Derrota a {goal} enemigos normales','Battez {goal} ennemis ordinaires','Besiege {goal} normale Gegner','Derrote {goal} inimigos comuns'],
  survive:['{goal}초 생존','Survive {goal} s','{goal}秒間生き残る','生存{goal}秒','Sobrevive {goal} s','Survivez {goal} s','Überlebe {goal} s','Sobreviva {goal} s'],
  armor:['보호막 보스 처치','Defeat the shielded boss','シールド付きボスを撃破','击败护盾首领','Derrota al jefe con escudo','Battez le boss protégé','Besiege den Boss mit Schild','Derrote o chefe com escudo'],
  limit:["제한 시간 {seconds}초", "{seconds} s time limit", "制限時間{seconds}秒", "限时{seconds}秒", "Límite de {seconds} s", "Temps limité à {seconds} s", "Zeitlimit: {seconds} s", "Limite de {seconds} s"],
  countdown:["{seconds}초 남음", "{seconds} s left", "残り{seconds}秒", "剩余{seconds}秒", "Quedan {seconds} s", "{seconds} s restantes", "Noch {seconds} s", "Restam {seconds} s"],
  shield:['보호막 {count}회','Shield: {count} hits','シールド: あと{count}回','护盾还可承受{count}次','Escudo: {count} golpes','Bouclier : {count} coups','Schild: {count} Treffer','Escudo: {count} acertos'],
  unpaused:["일시정지하면 제한 시간이 멈춥니다. 배속을 올리면 더 빨리 줄어듭니다.", "Pausing stops the timer. Higher speeds make it count down faster.", "一時停止中は時間が止まり、倍速を上げると早く進みます。", "暂停时停止计时。倍速越高，倒计时越快。", "La pausa detiene el tiempo. A mayor velocidad, antes se agota.", "La pause arrête le chrono. Il défile plus vite à vitesse élevée.", "Die Pause stoppt die Zeit. Bei höherem Tempo läuft sie schneller ab.", "A pausa para o cronômetro. Em velocidade maior, ele corre mais rápido."],
  list:['던전 목록으로','Back to dungeons','ダンジョン一覧へ','返回地下城列表','Volver a mazmorras','Retour aux donjons','Zurück zu den Dungeons','Voltar às masmorras'],
};
export function dungeonCombatText(key,locale='ko',values={}){
  const row=messages[key];
  return (row?.[languages.indexOf(locale)]??row?.[0]??'').replace(/\{(\w+)\}/g,(_,k)=>values[k]??'');
}
