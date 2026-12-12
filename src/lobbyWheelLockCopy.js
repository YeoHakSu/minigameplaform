import {chapterStageLabel} from './games/star-breaker/core/stagePickerV78.js';

const messages={
 ko:(label,stage)=>{
  const last=label.charCodeAt(label.length-1),hasCoda=last>=0xac00&&last<=0xd7a3&&(last-0xac00)%28>0;
  return `${stage} 스테이지 클리어 시 ${label}${hasCoda?'이':'가'} 열립니다.`;
 },
 en:(label,stage)=>`Clear stage ${stage} to unlock ${label}.`,
 ja:(label,stage)=>`ステージ ${stage} をクリアすると「${label}」が解放されます。`,
 'zh-CN':(label,stage)=>`通关 ${stage} 关卡后解锁「${label}」。`,
 es:(label,stage)=>`Completa el nivel ${stage} para desbloquear «${label}».`,
 fr:(label,stage)=>`Terminez le niveau ${stage} pour débloquer « ${label} ».`,
 de:(label,stage)=>`Schließe Level ${stage} ab, um „${label}“ freizuschalten.`,
 pt:(label,stage)=>`Conclua a fase ${stage} para desbloquear “${label}”.`,
};
export const lobbyWheelLockCopy=(label,stage,locale)=>(messages[locale]??messages.en)(label,chapterStageLabel(stage));
