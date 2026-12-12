import {BOSS_INTERVAL,BOSS_ORDER} from './balance.js';

// The final summon leaves nextBossTime equal to its exact game time + BOSS_INTERVAL.
// That field is already saved and no later summon/cooldown advances it.
export function finalThreatLevel({elapsedTime,nextBossTime,bossSpawnCount,campaignTrial=0}){
 if(campaignTrial||bossSpawnCount<BOSS_ORDER.length||!Number.isFinite(nextBossTime)||!Number.isFinite(elapsedTime))return 0;
 const secondsAfterFinalBoss=elapsedTime-(nextBossTime-BOSS_INTERVAL);
 return secondsAfterFinalBoss<60?0:1+Math.floor((secondsAfterFinalBoss-60)/30);
}
export function finalThreatDamage(level){return 1+Math.max(0,level)*.1;}

const warning={
 ko:['위협 상승! 보스 공격력 +{n}%.','보라색 보스를 서둘러 처치하세요.','남은 보스를 서둘러 처치하세요.'],
 en:['Threat rising! Boss attack +{n}%.','Defeat the purple boss quickly.','Defeat the remaining bosses quickly.'],
 ja:['脅威上昇！ボスの攻撃力 +{n}%。','紫のボスを早く倒しましょう。','残りのボスを早く倒しましょう。'],
 'zh-CN':['威胁升级！首领攻击力 +{n}%。','请尽快击败紫色首领。','请尽快击败剩余首领。'],
 es:['¡Aumenta la amenaza! Ataque del jefe +{n}%.','Derrota al jefe morado cuanto antes.','Derrota cuanto antes a los jefes restantes.'],
 fr:['La menace monte ! Attaque du boss +{n} %.','Éliminez vite le boss violet.','Éliminez vite les boss restants.'],
 de:['Bedrohung steigt! Bossangriff +{n} %.','Besiege den violetten Boss schnell.','Besiege die übrigen Bosse schnell.'],
 pt:['A ameaça subiu! Ataque do chefe +{n}%.','Derrote logo o chefe roxo.','Derrote logo os chefes restantes.'],
};
export function finalThreatWarning(locale,level,purpleAlive){
 const copy=warning[locale]??warning.en;
 return copy[0].replace('{n}',level*10)+' '+copy[purpleAlive?1:2];
}
