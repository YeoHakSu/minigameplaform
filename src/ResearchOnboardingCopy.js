const copy={
 ko:['연구소 안내','최대 체력 연구를 눌러 보십시오. 연구로 얻은 효과는 다음 전투에도 유지됩니다.','다음 레벨의 효과와 소요 시간을 확인하고 ‘연구 시작’을 누르십시오.','연구를 시작했습니다. 위에서 남은 시간을 확인할 수 있으며, 전투 중이거나 앱을 닫아도 연구는 계속됩니다.'],
 en:['Research lab guide','Tap Max HP research. Research bonuses carry over to future battles.','Check the next level’s bonus and time, then tap Start Research.','Research is underway. Check the time remaining above. Research continues in battle and while the app is closed.'],
 ja:['研究所ガイド','最大HPの研究を選んでください。研究効果は次の戦闘にも引き継がれます。','次のレベルの効果と所要時間を確認し、研究を開始してください。','研究が始まりました。残り時間は上に表示されます。戦闘中やアプリを閉じている間も進みます。'],
 'zh-CN':['研究所引导','点击生命上限研究。研究加成会保留到后续战斗。','查看下一级效果和耗时，再点击开始研究。','研究已开始。上方显示剩余时间。战斗中或关闭应用后，研究仍会继续。'],
 es:['Guía del laboratorio','Toca la investigación de vida máxima. Sus mejoras se conservan en futuras batallas.','Consulta el efecto y el tiempo del siguiente nivel, e inicia la investigación.','La investigación está en marcha. Comprueba arriba el tiempo restante. Sigue durante las batallas y con la aplicación cerrada.'],
 fr:['Guide du laboratoire','Touchez la recherche de PV max. Les bonus sont conservés lors des combats suivants.','Vérifiez le bonus et la durée du niveau suivant, puis lancez la recherche.','La recherche est en cours. Le temps restant est affiché plus haut. Elle continue en combat ou si vous fermez l’application.'],
 de:['Labor-Einführung','Tippe auf die Forschung für maximale LP. Forschungsboni gelten auch in späteren Kämpfen.','Prüfe Bonus und Dauer der nächsten Stufe und starte die Forschung.','Die Forschung läuft. Oben steht die Restzeit. Sie läuft auch im Kampf und bei geschlossener App weiter.'],
 pt:['Guia do laboratório','Toque na pesquisa de vida máxima. Os bônus continuam nas próximas batalhas.','Veja o efeito e a duração do próximo nível e inicie a pesquisa.','A pesquisa começou. Veja o tempo restante acima. Ela continua em batalha e com o aplicativo fechado.'],
};
export const researchGuideCopy=locale=>copy[locale]??copy.en;

const lobbyCopy={
 ko:['연구소가 열렸습니다. 메뉴를 열어 보세요.','연구소를 눌러 첫 연구를 시작해 보세요.'],
 en:['The Research Lab is unlocked. Open the menu.','Open the Research Lab to start your first project.'],
 ja:['研究所が解放されました。メニューを開いてください。','研究所を開いて最初の研究を始めましょう。'],
 'zh-CN':['研究所已解锁。请打开菜单。','进入研究所，开始第一项研究。'],
 es:['El laboratorio está disponible. Abre el menú.','Entra en el laboratorio para iniciar tu primera investigación.'],
 fr:['Le laboratoire est débloqué. Ouvrez le menu.','Ouvrez le laboratoire pour lancer votre première recherche.'],
 de:['Das Labor ist freigeschaltet. Öffne das Menü.','Öffne das Labor, um deine erste Forschung zu starten.'],
 pt:['O laboratório foi liberado. Abra o menu.','Entre no laboratório para iniciar a primeira pesquisa.'],
};
export const researchLobbyGuideCopy=(locale,action)=>(lobbyCopy[locale]??lobbyCopy.en)[action==='researchOpen'?1:0];
