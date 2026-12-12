const copy={
 ko:['연구소 안내','‘시작 골드 증가’를 눌러 보십시오. 연구로 얻은 효과는 다음 전투에도 유지됩니다.','다음 레벨의 효과와 소요 시간을 확인하고 ‘연구 시작’을 누르십시오.','연구를 시작했습니다. 위에서 남은 시간을 확인할 수 있으며, 전투 중이거나 앱을 닫아도 연구는 계속됩니다.'],
 en:['Research lab guide','Tap Starting Gold research. Research bonuses carry over to future battles.','Check the next level’s bonus and time, then tap Start Research.','Research is underway. Check the time remaining above. Research continues in battle and while the app is closed.'],
 ja:['研究所ガイド','戦闘開始ゴールドの研究を選んでください。研究効果は次の戦闘にも引き継がれます。','次のレベルの効果と所要時間を確認し、研究を開始してください。','研究が始まりました。残り時間は上に表示されます。戦闘中やアプリを閉じている間も進みます。'],
 'zh-CN':['研究所引导','点击战斗初始金币研究。研究加成会保留到后续战斗。','查看下一级效果和耗时，再点击开始研究。','研究已开始。上方显示剩余时间。战斗中或关闭应用后，研究仍会继续。'],
 es:['Guía del laboratorio','Toca la investigación de oro inicial. Sus mejoras se conservan en futuras batallas.','Consulta el efecto y el tiempo del siguiente nivel, e inicia la investigación.','La investigación está en marcha. Comprueba arriba el tiempo restante. Sigue durante las batallas y con la aplicación cerrada.'],
 fr:['Guide du laboratoire','Touchez la recherche d’or de départ. Les bonus sont conservés lors des combats suivants.','Vérifiez le bonus et la durée du niveau suivant, puis lancez la recherche.','La recherche est en cours. Le temps restant est affiché plus haut. Elle continue en combat ou si vous fermez l’application.'],
 de:['Labor-Einführung','Tippe auf die Forschung für Startgold. Forschungsboni gelten auch in späteren Kämpfen.','Prüfe Bonus und Dauer der nächsten Stufe und starte die Forschung.','Die Forschung läuft. Oben steht die Restzeit. Sie läuft auch im Kampf und bei geschlossener App weiter.'],
 pt:['Guia do laboratório','Toque na pesquisa de ouro inicial. Os bônus continuam nas próximas batalhas.','Veja o efeito e a duração do próximo nível e inicie a pesquisa.','A pesquisa começou. Veja o tempo restante acima. Ela continua em batalha e com o aplicativo fechado.'],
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


const freeCopy={
 ko:['무료 즉시 완료','첫 연구는 무료로 즉시 완료할 수 있습니다. ‘무료 즉시 완료’를 눌러 보세요.','연구가 완료됐습니다. 메인 메뉴로 돌아가세요.','이제 더 많은 골드로 다음 전투를 시작해 보세요.'],
 en:['Finish free','You can finish your first research instantly for free. Tap Finish free.','Research complete. Return to the main menu.','Start the next battle with extra gold.'],
 ja:['無料で即時完了','最初の研究は無料で即時完了できます。ボタンを押してください。','研究が完了しました。メインメニューへ戻りましょう。','追加ゴールドで次の戦闘を始めましょう。'],
 'zh-CN':['免费立即完成','第一项研究可免费立即完成。请点击此按钮。','研究已完成。请返回主菜单。','现在带着额外金币开始下一场战斗。'],
 es:['Completar gratis','Puedes completar la primera investigación al instante y gratis. Pulsa Completar gratis.','Investigación completada. Vuelve al menú principal.','Empieza el siguiente combate con oro adicional.'],
 fr:['Terminer gratuitement','Vous pouvez terminer la première recherche immédiatement et gratuitement. Touchez le bouton.','Recherche terminée. Retournez au menu principal.','Lancez le prochain combat avec plus d’or.'],
 de:['Gratis abschließen','Du kannst die erste Forschung sofort kostenlos abschließen. Tippe auf Gratis abschließen.','Forschung abgeschlossen. Kehre zum Hauptmenü zurück.','Starte den nächsten Kampf mit mehr Gold.'],
 pt:['Concluir grátis','Você pode concluir a primeira pesquisa na hora e de graça. Toque em Concluir grátis.','Pesquisa concluída. Volte ao menu principal.','Comece a próxima batalha com ouro extra.'],
};
export const freeResearchCopy=locale=>freeCopy[locale]??freeCopy.en;

const battleControlsCopy={
 ko:['메뉴를 열어 하단의 전투 설정을 확인해 보세요.','하단의 ‘전투 설정’을 펼쳐 보세요.','전투에서 봤던 보스 우선, 자동 소환, 강화 설정을 여기서도 바꿀 수 있습니다. 화면을 터치해 계속하세요.'],
 en:['Open the menu to find Battle Settings at the bottom.','Expand Battle Settings at the bottom.','You can also change Boss Priority, Auto Summon, and Upgrade Settings here. Tap to continue.'],
 ja:['メニューを開き、下の戦闘設定を確認しましょう。','下の戦闘設定を開いてください。','ボス優先、自動召喚、強化設定はここでも変更できます。タップして続けます。'],
 'zh-CN':['打开菜单，查看底部的战斗设置。','展开底部的战斗设置。','这里也可以更改首领优先、自动召唤和强化设置。点击继续。'],
 es:['Abre el menú para ver los ajustes de combate abajo.','Despliega los ajustes de combate.','Aquí también puedes cambiar la prioridad de jefes, la invocación automática y las mejoras. Toca para continuar.'],
 fr:['Ouvrez le menu pour voir les réglages de combat en bas.','Déployez les réglages de combat.','Vous pouvez aussi régler ici la priorité des boss, l’invocation automatique et les améliorations. Touchez pour continuer.'],
 de:['Öffne das Menü für die Kampfeinstellungen unten.','Klappe die Kampfeinstellungen auf.','Hier kannst du auch Bosspriorität, Auto-Beschwörung und Upgrades einstellen. Tippe zum Fortfahren.'],
 pt:['Abra o menu para ver as configurações de batalha embaixo.','Expanda as configurações de batalha.','Aqui você também pode ajustar a prioridade de chefes, a convocação automática e as melhorias. Toque para continuar.'],
};
export const researchControlsGuideCopy=(locale,action)=>(battleControlsCopy[locale]??battleControlsCopy.en)[
 ['researchControlsMenu','researchDrawer','researchControlsInfo'].indexOf(action)];

const speedCopy={
 ko:['시작 배속','‘시작 배속’을 눌러 해금된 배속을 선택하세요. 다음 전투는 표시된 배속으로 시작합니다.'],
 en:['Starting speed','Tap Starting speed to cycle through unlocked speeds. Your next battle starts at the displayed speed.'],
 ja:['開始速度','開始速度を押すと、解放済みの倍率が切り替わります。次の戦闘は表示中の速度で始まります。'],
 'zh-CN':['起始倍速','点击起始倍速可在已解锁的倍速间切换。下一场战斗会以当前显示的倍速开始。'],
 es:['Velocidad inicial','Pulsa para recorrer las velocidades disponibles. El siguiente combate empieza con la velocidad indicada.'],
 fr:['Vitesse de départ','Touchez pour faire défiler les vitesses débloquées. Le prochain combat commence à la vitesse affichée.'],
 de:['Starttempo','Tippe, um die freigeschalteten Tempi zu wechseln. Der nächste Kampf startet mit dem angezeigten Tempo.'],
 pt:['Velocidade inicial','Toque para alternar entre as velocidades liberadas. A próxima batalha começa na velocidade exibida.'],
};
export const startingSpeedCopy=locale=>speedCopy[locale]??speedCopy.en;

const skillGuideCopy={
 ko:['1-3을 클리어했습니다. 메뉴를 열어 첫 스킬을 연구해 보세요.','연구소로 들어가세요.','왼쪽의 ‘스킬’ 탭을 누르세요.','‘궤도 지원’을 눌러 효과를 확인해 보세요.','다음 레벨 효과와 소요 시간을 확인하고 ‘연구 시작’을 누르세요.','첫 스킬 연구는 무료로 즉시 완료할 수 있습니다. ‘무료 즉시 완료’를 누르세요.','궤도 지원을 장착했습니다. 뒤로가기를 눌러 메인 메뉴로 돌아가세요.','‘전투 시작’을 눌러 궤도 지원을 사용해 보세요.'],
 en:['Stage 1-3 cleared. Open the menu to research your first skill.','Enter the Research Lab.','Tap the Skills tab on the left.','Select Orbital Support to see what it does.','Check the next level and duration, then tap Start Research.','Finish your first skill research instantly for free. Tap Finish free.','Orbital Support is equipped. Tap Back to return to the main menu.','Tap Start Battle to try Orbital Support.'],
 ja:['ステージ1-3をクリアしました。メニューを開き、最初のスキルを研究しましょう。','研究所に入りましょう。','左側のスキルタブを押してください。','軌道支援を選んで効果を確認しましょう。','次のレベルの効果と所要時間を確認し、研究を開始してください。','最初のスキル研究は無料で即時完了できます。ボタンを押してください。','軌道支援を装備しました。戻るボタンでメインメニューへ。','戦闘を開始して軌道支援を使ってみましょう。'],
 'zh-CN':['已通关1-3。打开菜单，研究你的第一个技能。','进入研究所。','点击左侧的技能标签。','选择轨道支援，查看技能效果。','查看下一级效果和耗时，再点击开始研究。','首项技能研究可免费立即完成。请点击该按钮。','已装备轨道支援。点击返回主菜单。','点击开始战斗，试用轨道支援。'],
 es:['Has superado 1-3. Abre el menú para investigar tu primera habilidad.','Entra en el laboratorio.','Pulsa Habilidades a la izquierda.','Selecciona Apoyo orbital para ver su efecto.','Revisa el efecto y la duración del siguiente nivel e inicia la investigación.','Pulsa Completar gratis para terminar tu primera investigación de habilidad.','Apoyo orbital está equipado. Pulsa Atrás para volver al menú principal.','Inicia el combate para probar Apoyo orbital.'],
 fr:['Niveau 1-3 terminé. Ouvrez le menu pour rechercher votre première compétence.','Entrez dans le laboratoire.','Touchez Compétences à gauche.','Sélectionnez Soutien orbital pour voir son effet.','Vérifiez l’effet et la durée du prochain niveau, puis lancez la recherche.','Touchez Terminer gratuitement pour achever cette première recherche.','Soutien orbital est équipé. Touchez Retour pour revenir au menu principal.','Lancez le combat pour essayer Soutien orbital.'],
 de:['Stufe 1-3 geschafft. Öffne das Menü, um deine erste Fähigkeit zu erforschen.','Öffne das Forschungslabor.','Tippe links auf Fähigkeiten.','Wähle Orbitale Unterstützung, um den Effekt zu sehen.','Prüfe Effekt und Dauer der nächsten Stufe und starte die Forschung.','Tippe auf Gratis abschließen, um diese erste Forschung sofort zu beenden.','Orbitale Unterstützung ist ausgerüstet. Kehre zum Hauptmenü zurück.','Starte den Kampf, um Orbitale Unterstützung auszuprobieren.'],
 pt:['Fase 1-3 concluída. Abra o menu para pesquisar sua primeira habilidade.','Entre no laboratório.','Toque em Habilidades à esquerda.','Selecione Apoio orbital para ver seu efeito.','Confira o efeito e a duração do próximo nível e inicie a pesquisa.','Toque em Concluir grátis para terminar a primeira pesquisa na hora.','Apoio orbital foi equipado. Toque em Voltar para retornar ao menu principal.','Inicie a batalha para testar Apoio orbital.'],
};
export const firstSkillGuideCopy=(locale,step)=>(skillGuideCopy[locale]??skillGuideCopy.en)[
 ['researchSkillMenu','researchSkillOpen','researchSkillTab','researchSkillPick','researchSkillStart','researchSkillFinish','researchSkillBack','researchSkillBattle'].indexOf(step)];
const battleSkillGuideCopy={
 ko:['적이 나타나면 강조된 충격파 버튼을 눌러 밀어내 보세요.','스킬 옆 AUTO를 켜면 사용할 수 있을 때 스킬이 자동으로 발동합니다.'],
 en:['When an enemy appears, tap the highlighted Shockwave button to push it back.','Turn on AUTO to use equipped skills automatically when they’re ready.'],
 ja:['敵が現れたら、強調された衝撃波ボタンで押し戻しましょう。','AUTOをオンにすると、使用可能なスキルが自動で発動します。'],
 'zh-CN':['敌人出现时，点击高亮的冲击波按钮将其击退。','开启 AUTO，已装备的技能会在可用时自动释放。'],
 es:['Cuando aparezca un enemigo, pulsa Onda de choque para empujarlo.','Activa AUTO para usar las habilidades equipadas cuando estén listas.'],
 fr:['Quand un ennemi arrive, touchez Onde de choc pour le repousser.','Activez AUTO pour lancer les compétences équipées dès qu’elles sont prêtes.'],
 de:['Wenn ein Gegner erscheint, stoße ihn mit der markierten Schockwelle zurück.','Mit AUTO werden ausgerüstete Fähigkeiten automatisch eingesetzt, sobald sie bereit sind.'],
 pt:['Quando um inimigo surgir, toque em Onda de choque para empurrá-lo.','Ligue AUTO para usar as habilidades equipadas quando estiverem prontas.'],
};
const orbitalPracticeCopy={
 ko:'적이 나타나면 강조된 궤도 지원 버튼을 눌러 지원 사격을 요청해 보세요.',
 en:'When an enemy appears, tap the highlighted Orbital Support button to call in covering fire.',
 ja:'敵が現れたら、強調された軌道支援ボタンで援護射撃を要請しましょう。',
 'zh-CN':'敌人出现时，点击高亮的轨道支援按钮呼叫支援火力。',
 es:'Cuando aparezca un enemigo, pulsa Apoyo orbital para pedir fuego de apoyo.',
 fr:'Quand un ennemi apparaît, touchez Soutien orbital pour demander un tir d’appui.',
 de:'Wenn ein Gegner erscheint, nutze die markierte Fähigkeit für Deckungsfeuer.',
 pt:'Quando um inimigo surgir, toque em Apoio orbital para solicitar fogo de cobertura.',
};
export const firstSkillBattleCopy=(locale,phase,id)=>phase==='cast'&&id==='orbital'?
 (orbitalPracticeCopy[locale]??orbitalPracticeCopy.en):(battleSkillGuideCopy[locale]??battleSkillGuideCopy.en)[phase==='auto'?1:0];

const firstSkillInspectCopy={
 ko:'스킬 버튼을 길게 누르면 스킬 정보를 볼 수 있습니다.',
 en:'Press and hold a skill button to see its details.',
 ja:'スキルボタンを長押しすると詳細を確認できます。',
 'zh-CN':'长按技能按钮即可查看技能详情。',
 es:'Mantén pulsado un botón de habilidad para ver sus detalles.',
 fr:'Maintenez un bouton de compétence enfoncé pour voir ses détails.',
 de:'Halte eine Fähigkeitstaste gedrückt, um ihre Details zu sehen.',
 pt:'Mantenha pressionado um botão de habilidade para ver os detalhes.',
};
export const firstSkillHoldCopy=locale=>firstSkillInspectCopy[locale]??firstSkillInspectCopy.en;
