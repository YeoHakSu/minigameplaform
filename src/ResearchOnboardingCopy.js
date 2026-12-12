const copy={
 ko:['연구소 안내','전투 시작 골드 연구를 눌러 보십시오. 연구로 얻은 효과는 다음 전투에도 유지됩니다.','다음 레벨의 효과와 소요 시간을 확인하고 ‘연구 시작’을 누르십시오.','연구를 시작했습니다. 위에서 남은 시간을 확인할 수 있으며, 전투 중이거나 앱을 닫아도 연구는 계속됩니다.'],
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
 ko:['메뉴를 열어 하단의 전투 설정을 확인해 보세요.','하단의 ‘전투 설정’을 펼쳐 보세요.','보스 우선을 켜면 일반 적보다 보스를 먼저 조준합니다. 눌러서 설명을 계속합니다.','자동 소환을 켜면 첫 보스와 이후 보스를 대기 없이 부릅니다. 눌러서 설명을 계속합니다.','‘강화 설정’을 열어 어떤 강화를 할지 확인해 보세요.','맞춤 강화는 지정한 순서를 따릅니다. 자동 강화는 선택한 성향에 맞춰 골드를 씁니다. 확인했으면 ‘취소’를 눌러 돌아가세요.'],
 en:['Open the menu to find Battle Settings at the bottom.','Expand Battle Settings at the bottom.','Boss Priority targets bosses before regular enemies. Tap to continue.','Auto Summon calls the first boss and each next boss without waiting. Tap to continue.','Open Upgrade Settings to see how upgrades are selected.','Custom upgrades follow your order. AI upgrades spend gold based on your chosen style. Tap Cancel to go back.'],
 ja:['メニューを開き、下の戦闘設定を確認しましょう。','下の戦闘設定を開いてください。','ボス優先をオンにすると、通常敵より先にボスを狙います。タップして続けます。','自動召喚をオンにすると、最初からボスを待たずに呼び出します。タップして続けます。','強化設定を開き、強化方法を確認しましょう。','カスタム強化は指定順に強化します。AI強化は選んだ方針に合わせてゴールドを使います。確認したらキャンセルで戻ります。'],
 'zh-CN':['打开菜单，查看底部的战斗设置。','展开底部的战斗设置。','开启首领优先后，会先瞄准首领。点击继续。','开启自动召唤后，从首位首领起无须等待。点击继续。','打开强化设置，看看如何选择强化。','自定义强化遵循指定顺序。AI强化按所选策略花费金币。点击取消返回。'],
 es:['Abre el menú para ver los ajustes de combate abajo.','Despliega los ajustes de combate.','Priorizar jefes apunta antes a los jefes que a los enemigos comunes. Toca para seguir.','La invocación automática llama a cada jefe sin esperar, incluido el primero. Toca para seguir.','Abre los ajustes de mejora para ver cómo se eligen las mejoras.','Las mejoras personalizadas siguen tu orden. La IA gasta oro según tu estilo. Pulsa Cancelar para volver.'],
 fr:['Ouvrez le menu pour voir les réglages de combat en bas.','Déployez les réglages de combat.','Le ciblage prioritaire vise les boss avant les ennemis ordinaires. Touchez pour continuer.','L’invocation automatique appelle chaque boss sans attendre, même le premier. Touchez pour continuer.','Ouvrez les réglages pour voir comment choisir les améliorations.','Le mode personnalisé suit votre ordre. L’IA dépense l’or selon votre style. Touchez Annuler pour revenir.'],
 de:['Öffne das Menü für die Kampfeinstellungen unten.','Klappe die Kampfeinstellungen auf.','Mit Bosspriorität zielst du zuerst auf Bosse. Tippe zum Fortfahren.','Auto-Beschwörung ruft jeden Boss ohne Wartezeit, auch den ersten. Tippe zum Fortfahren.','Öffne die Upgrade-Einstellungen, um die Auswahl zu sehen.','Eigene Upgrades folgen deiner Reihenfolge. KI-Upgrades nutzen Gold nach deinem Stil. Tippe auf Abbrechen.'],
 pt:['Abra o menu para ver as configurações de batalha embaixo.','Expanda as configurações de batalha.','A prioridade de chefes mira os chefes antes dos inimigos comuns. Toque para continuar.','A convocação automática chama cada chefe sem esperar, inclusive o primeiro. Toque para continuar.','Abra as configurações para ver como as melhorias são escolhidas.','As melhorias personalizadas seguem sua ordem. A IA gasta ouro conforme seu estilo. Toque em Cancelar para voltar.'],
};
export const researchControlsGuideCopy=(locale,action)=>(battleControlsCopy[locale]??battleControlsCopy.en)[
 ['researchControlsMenu','researchDrawer','researchBossPriority','researchBossAuto','researchUpgradeOpen','researchUpgradeInspect'].indexOf(action)];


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
