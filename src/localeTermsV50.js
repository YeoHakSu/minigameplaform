// Wording aliases are only for player-facing copy. Saved item IDs remain unchanged.
export const equipmentKorean=value=>value
 .replaceAll('유물이','장비가').replaceAll('유물은','장비는')
 .replaceAll('유물을','장비를').replaceAll('유물과','장비와').replaceAll('유물','장비');
export function equipmentLocale(text,i){
 if(i===0)return equipmentKorean(text);
 if(i===1)return text
  .replace(/\b[Rr]elic(?:\(s\)|s\b|\b)/g,(match,at,full)=>{
   const tail=full.slice(at+match.length),plural=match.toLowerCase()!=='relic';
   const word=/^ (?:expedition|merchant|warehouse|technician|abilities|research|effects|quality|chance|draw|capacity|sale|status|ascension|acquired|unlocked)\b/i.test(tail)?'equipment':
    /^a\b/i.test(full.slice(Math.max(0,at-2),at))?'piece of equipment':plural?'pieces of equipment':'equipment';
   return /^[A-Z]/.test(match)?word[0].toUpperCase()+word.slice(1):word;
  }).replace(/\b[Pp]assive pieces of equipment\b/g,'Passive equipment');
 if(i===2)return text.replaceAll('遺物','装備');
 if(i===3)return text.replaceAll('遗物','装备');
 if(i===4)return text.replace(/reliquia(s?)/gi,(m,p)=>/^[A-Z]/.test(m)?'Pieza'+p+' de equipo':'pieza'+p+' de equipo');
 if(i===5)return text.replace(/relique(s?)/gi,(m,p)=>/^[A-Z]/.test(m)?'Pièce'+p+' d’équipement':'pièce'+p+' d’équipement');
 if(i===6)return text.replace(/[Rr]elikt(e|en|s)?/g,m=>m.replace(/^[Rr]elikt/,m[0]==='R'?'Ausrüstungsteil':'ausrüstungsteil'));
 return text.replace(/relíquia(s?)/gi,(m,p)=>/^[A-Z]/.test(m)?'Peça'+p+' de equipamento':'peça'+p+' de equipamento');
}
export const followerRows=[
 ['장비 뽑기를 시작하면 3초마다 장비를 뽑습니다. 정지하면 다음 뽑기권은 차감되지 않습니다. 장비 능력별 등장 확률과 품질 미달 판매는 세부 설정에서 확인하세요.','Automatic draws run every 3 seconds. Stopping uses no tickets for the next draw. See Equipment Settings for effect odds and low-quality sales.','自動抽選は3秒ごとに行われます。停止すると次の抽選券は消費されません。能力の確率と品質基準による売却は装備の詳細設定で確認できます。','自动抽取每3秒进行一次。停止后不消耗下一批抽取券。能力概率和低品质出售请查看装备详细设置。','La extracción automática funciona cada 3 segundos. Al detenerla, no se gastan los boletos de la próxima extracción. Consulta los ajustes de equipo para ver las probabilidades y la venta por calidad.','Les tirages automatiques ont lieu toutes les 3 secondes. L’arrêt ne consomme pas les tickets du prochain tirage. Les réglages d’équipement indiquent les probabilités et la vente selon la qualité.','Automatische Ziehungen laufen alle 3 Sekunden. Beim Stoppen werden keine Lose für die nächste Ziehung verbraucht. Die Effekte und den Qualitätsverkauf findest du in den Ausrüstungseinstellungen.','O sorteio automático ocorre a cada 3 segundos. Parar não gasta bilhetes do próximo sorteio. Consulte os ajustes do equipamento para ver as chances e a venda por qualidade.'],
 ['연구는 시간이 지나면 완료됩니다. 진행 중인 연구의 다음 레벨을 하나 예약할 수 있습니다. 게임을 닫아도 연구 시간은 흐릅니다.','Research finishes after a countdown. You can reserve the next level of the active research. Research time keeps running when you close the game.','研究は残り時間がなくなると完了します。進行中の研究の次のレベルを1件予約できます。ゲームを閉じても研究は進みます。','研究倒计时结束后完成。可以预约当前研究的下一等级。关闭游戏后研究仍会继续。','La investigación termina al acabar la cuenta atrás. Puedes reservar el siguiente nivel de la investigación activa. El tiempo sigue corriendo al cerrar el juego.','La recherche se termine à la fin du compte à rebours. Vous pouvez réserver le niveau suivant de la recherche en cours. Le temps continue de s’écouler une fois le jeu fermé.','Forschung endet nach Ablauf der Zeit. Du kannst die nächste Stufe des laufenden Projekts vormerken. Die Forschungszeit läuft auch bei geschlossenem Spiel weiter.','A pesquisa termina quando o tempo acaba. Você pode reservar o próximo nível da pesquisa ativa. O tempo continua passando quando o jogo é fechado.'],
 ['합성 완료','Fusion complete','合成完了','合成完成','Fusión completada','Fusion terminée','Fusion abgeschlossen','Fusão concluída'],
 ['합성 재료','Fusion ingredients','合成素材','合成材料','Materiales de fusión','Matériaux de fusion','Fusionsmaterialien','Materiais da fusão'],
];
