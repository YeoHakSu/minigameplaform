/* Navigation, settings, and account milestones. Fields: ko,en,ja,zh-CN,es,fr,de,pt. */
const parse = value => value.trim().split('\n').map(line => line.split('|'));
const navigation = parse(`
밀집 편대|Clustered formation|密集編隊|密集编队|Formación agrupada|Formation groupée|Enge Formation|Formação agrupada
폭발·분열로 뭉친 적을 함께 공격|Use Explosion or Split to hit clustered enemies|爆発・分裂弾で密集した敵をまとめて攻撃|用爆炸弹或分裂弹同时攻击成群敌人|Usa Explosión o División contra enemigos agrupados|Utilisez Explosion ou Fragmentation contre les ennemis groupés|Nutze Explosion oder Spaltung gegen dicht stehende Gegner|Use Explosão ou Divisão contra inimigos agrupados
급습 편대|Rush formation|急襲編隊|突袭编队|Formación de asalto|Formation d’assaut|Sturmformation|Formação de ataque rápido
유도탄으로 방향을 바꾸는 빠른 적 추적|Use Homing to track fast enemies as they dodge|誘導弾で進路を変える高速の敵を追跡|用追踪弹追击快速闪避的敌人|Usa misiles guiados para seguir a enemigos rápidos que esquivan|Utilisez des tirs guidés pour suivre les ennemis rapides qui esquivent|Verfolge schnelle ausweichende Gegner mit Lenkschüssen|Use projéteis teleguiados para perseguir inimigos rápidos que desviam
장갑 편대|Armored formation|装甲編隊|装甲编队|Formación blindada|Formation blindée|Gepanzerte Formation|Formação blindada
탄막을 여러 번 적중시켜 보호막 제거|Land repeated hits with Barrage to break shields|連射で何度も当ててシールドを破壊|用弹幕连续命中以击破护盾|Encadena impactos con Ráfaga para romper escudos|Enchaînez les impacts avec Barrage pour briser les boucliers|Durchbrich Schilde mit wiederholten Treffern aus einer Salve|Acerte repetidamente com Rajada para quebrar os escudos
게임 초기화|Reset game|ゲームを初期化|重置游戏|Reiniciar partida|Réinitialiser le jeu|Spiel zurücksetzen|Redefinir jogo
초기화|Reset|初期化|重置|Reiniciar|Réinitialiser|Zurücksetzen|Redefinir
모든 저장 기록과 성장 상태가 삭제됩니다. 복구할 수 없습니다.|All saves and progress will be deleted. This cannot be undone.|セーブデータと進行状況がすべて削除されます。元に戻すことはできません。|所有存档和进度都将被删除，且无法恢复。|Se eliminarán todas las partidas guardadas y todo el progreso. No se puede deshacer.|Toutes les sauvegardes et la progression seront effacées. Cette action est irréversible.|Alle Spielstände und Fortschritte werden gelöscht. Dies kann nicht rückgängig gemacht werden.|Todos os saves e o progresso serão apagados. Esta ação não pode ser desfeita.
게임 데이터 관리|Manage game data|ゲームデータ管理|管理游戏数据|Gestionar datos del juego|Gérer les données du jeu|Spieldaten verwalten|Gerenciar dados do jogo
저장 기록과 성장 상태를 모두 삭제합니다.|Deletes all saves and progress.|すべてのセーブデータと進行状況を削除します。|删除所有存档和进度。|Borra todas las partidas guardadas y el progreso.|Efface toutes les sauvegardes et la progression.|Löscht alle Spielstände und Fortschritte.|Apaga todos os saves e o progresso.
게임창을 벗어나면 배경음악 끄기|Mute music when the game is in the background|バックグラウンド時にBGMを消す|游戏切到后台时静音|Silenciar la música en segundo plano|Couper la musique en arrière-plan|Musik im Hintergrund stummschalten|Silenciar a música em segundo plano
언어|Language|言語|语言|Idioma|Langue|Sprache|Idioma
가이드|Guide|ガイド|指南|Guía|Guide|Anleitung|Guia
설정|Settings|設定|设置|Ajustes|Paramètres|Einstellungen|Configurações
창 모드|Windowed|ウィンドウ表示|窗口模式|Modo ventana|Mode fenêtré|Fenstermodus|Modo janela
전체화면 해제|Exit fullscreen|全画面を解除|退出全屏|Salir de pantalla completa|Quitter le plein écran|Vollbild beenden|Sair da tela cheia
⛶ 전체화면으로 게임 시작하기|⛶ Play in fullscreen|⛶ 全画面で開始|⛶ 全屏开始|⛶ Jugar en pantalla completa|⛶ Jouer en plein écran|⛶ Im Vollbild spielen|⛶ Jogar em tela cheia
권장 플레이 모드|Recommended mode|推奨モード|推荐模式|Modo recomendado|Mode recommandé|Empfohlener Modus|Modo recomendado
창 모드로 시작하기|Play in a window|ウィンドウで開始|以窗口模式开始|Jugar en una ventana|Jouer en mode fenêtré|Im Fenster spielen|Jogar em uma janela
저장된 기체를 불러오는 중…|Loading saved ship…|保存した機体を読み込み中…|正在载入已保存的战机…|Cargando la nave guardada…|Chargement du vaisseau sauvegardé…|Gespeichertes Schiff wird geladen…|Carregando a nave salva…
수정 버전 {0}|Version {0}|バージョン {0}|版本 {0}|Versión {0}|Version {0}|Version {0}|Versão {0}
계정 Lv.{0}|Account Lv. {0}|アカウント Lv.{0}|账号 Lv.{0}|Cuenta Nv. {0}|Compte niv. {0}|Konto St. {0}|Conta nv. {0}
계정 Lv.{0} · 부하 {1}/6|Account Lv. {0} · Allies {1}/6|アカウント Lv.{0} · 味方 {1}/6|账号 Lv.{0} · 友军 {1}/6|Cuenta Nv. {0} · Aliados {1}/6|Compte niv. {0} · Alliés {1}/6|Konto St. {0} · Verbündete {1}/6|Conta nv. {0} · Aliados {1}/6
계정 Lv.{0} · 장착 부하 {1}/6|Account Lv. {0} · Deployed allies {1}/6|アカウント Lv.{0} · 配備した味方 {1}/6|账号 Lv.{0} · 出战友军 {1}/6|Cuenta Nv. {0} · Aliados desplegados {1}/6|Compte niv. {0} · Alliés déployés {1}/6|Konto St. {0} · Eingesetzte Verbündete {1}/6|Conta nv. {0} · Aliados em campo {1}/6
기체 정보|Ship info|機体情報|战机信息|Datos de la nave|Infos du vaisseau|Schiffsinfo|Dados da nave
확인할 콘텐츠 있음|New content to check|確認できる新着項目あり|有新内容可查看|Hay contenido nuevo|Nouveau contenu disponible|Neue Inhalte verfügbar|Há conteúdo novo
다음 레벨까지 {0} EXP|{0} EXP to next level|次のレベルまで {0} EXP|距下一级还需 {0} EXP|{0} EXP para el próximo nivel|{0} EXP avant le prochain niveau|{0} EP bis zur nächsten Stufe|{0} EXP para o próximo nível
장착 부하 {0}/6 · 보유 {1} · 도감 {2}/{3}|Deployed {0}/6 · Owned {1} · Collection {2}/{3}|配備 {0}/6 · 所持 {1} · 図鑑 {2}/{3}|出战 {0}/6 · 拥有 {1} · 图鉴 {2}/{3}|Desplegados {0}/6 · En reserva {1} · Colección {2}/{3}|Déployés {0}/6 · Possédés {1} · Collection {2}/{3}|Einsatz {0}/6 · Besitz {1} · Sammlung {2}/{3}|Em campo {0}/6 · Total {1} · Coleção {2}/{3}
장비 뽑기권 {0} · 계정 레벨은 전투력에 영향을 주지 않습니다.|Equipment Tickets: {0} · Account level does not affect combat power.|装備抽選券 {0} · アカウントレベルは戦闘力に影響しません。|装备抽取券 {0} · 账号等级不影响战力。|Boletos de equipo: {0} · El nivel de cuenta no influye en el poder de combate.|Tickets d’équipement : {0} · Le niveau du compte ne change pas la puissance de combat.|Ausrüstungstickets: {0} · Die Kontostufe ändert die Kampfkraft nicht.|Bilhetes de equipamento: {0} · O nível da conta não afeta o poder de combate.
장비 뽑기권|Equipment Tickets|装備抽選券|装备抽取券|Boletos de equipo|Tickets d’équipement|Ausrüstungstickets|Bilhetes de equipamento
유물 뽑기권|Equipment Tickets|装備抽選券|装备抽取券|Boletos de equipo|Tickets d’équipement|Ausrüstungstickets|Bilhetes de equipamento
연구 포인트|Research Points|研究ポイント|研究点数|Puntos de investigación|Points de recherche|Forschungspunkte|Pontos de pesquisa
보유 연구 포인트|Available Research Points|所持研究ポイント|可用研究点数|Puntos de investigación disponibles|Points de recherche disponibles|Verfügbare Forschungspunkte|Pontos de pesquisa disponíveis
기지 생산|Base production|基地生産|基地生产|Producción de la base|Production de la base|Basisproduktion|Produção da base
1분당 1장 · 24시간 보관|1 ticket per minute · 24-hour storage|毎分1枚 · 最大24時間貯蓄|每分钟1张 · 最多储存24小时|1 boleto por minuto · 24 h de almacenamiento|1 ticket par minute · stockage de 24 h|1 Ticket pro Minute · 24 Std. Lagerung|1 bilhete por minuto · armazenamento de 24 h
{0}시간 {1}분 / {2}시간|{0} h {1} min / {2} h|{0}時間{1}分 / {2}時間|{0}小时{1}分钟 / {2}小时|{0} h {1} min / {2} h|{0} h {1} min / {2} h|{0} Std. {1} Min. / {2} Std.|{0} h {1} min / {2} h
보상 수령|Claim rewards|報酬を受け取る|领取奖励|Reclamar recompensas|Récupérer les récompenses|Belohnungen abholen|Resgatar recompensas
▤ 임무|▤ Missions|▤ ミッション|▤ 任务|▤ Misiones|▤ Missions|▤ Missionen|▤ Missões
임무|Missions|ミッション|任务|Misiones|Missions|Missionen|Missões
일일 임무|Daily missions|デイリーミッション|每日任务|Misiones diarias|Missions quotidiennes|Tagesmissionen|Missões diárias
주간 임무|Weekly missions|ウィークリーミッション|每周任务|Misiones semanales|Missions hebdomadaires|Wochenmissionen|Missões semanais
초기화까지 {0}시간 {1}분|Resets in {0} h {1} min|更新まで {0}時間{1}分|距重置还有{0}小时{1}分钟|Se reinicia en {0} h {1} min|Réinitialisation dans {0} h {1} min|Neustart in {0} Std. {1} Min.|Reinicia em {0} h {1} min
⚔ 전투|⚔ Battles|⚔ 戦闘|⚔ 战斗|⚔ Batallas|⚔ Combats|⚔ Kämpfe|⚔ Batalhas
◎ 적 처치|◎ Defeat enemies|◎ 敵を倒す|◎ 击败敌人|◎ Derrota enemigos|◎ Vaincre des ennemis|◎ Gegner besiegen|◎ Derrote inimigos
◆ 클리어|◆ Clear stages|◆ ステージクリア|◆ 通关关卡|◆ Supera niveles|◆ Terminer des niveaux|◆ Level abschließen|◆ Conclua fases
⬡ 시련|⬡ Trials|⬡ 試練|⬡ 试炼|⬡ Pruebas|⬡ Épreuves|⬡ Prüfungen|⬡ Provações
모든 임무 보상 일괄 수령 · {0}개 / ◆ {1}|Claim all mission rewards · {0} rewards / ◆ {1}|ミッション報酬を一括受取 · {0}件 / ◆ {1}|领取全部任务奖励 · {0}项 / ◆ {1}|Reclamar todo · {0} recompensas / ◆ {1}|Tout récupérer · {0} récompenses / ◆ {1}|Alle Missionsbelohnungen abholen · {0} Belohnungen / ◆ {1}|Resgatar tudo · {0} recompensas / ◆ {1}
수령 완료|Claimed|受取済み|已领取|Reclamado|Récupéré|Abgeholt|Resgatado
이전 스테이지|Previous stage|前のステージ|上一关|Nivel anterior|Niveau précédent|Vorheriges Level|Fase anterior
다음 스테이지|Next stage|次のステージ|下一关|Nivel siguiente|Niveau suivant|Nächstes Level|Próxima fase
스테이지 선택 및 정보|Stage selection and info|ステージ選択と情報|关卡选择与信息|Selección y datos del nivel|Sélection et infos du niveau|Levelauswahl und Infos|Seleção e dados da fase
스테이지 번호|Stage number|ステージ番号|关卡编号|Número de nivel|Numéro du niveau|Levelnummer|Número da fase
스테이지|Stage|ステージ|关卡|Nivel|Niveau|Level|Fase
STAGE {0} ▾|STAGE {0} ▾|ステージ {0} ▾|关卡 {0} ▾|NIVEL {0} ▾|NIVEAU {0} ▾|LEVEL {0} ▾|FASE {0} ▾
이동|Go|移動|跳转|Ir|Aller|Gehe zu|Ir
테스트 기간 · 모든 스테이지 해금|Test period · All stages unlocked|テスト期間 · 全ステージ解放|测试期间 · 所有关卡已解锁|Período de prueba · Todos los niveles desbloqueados|Période de test · Tous les niveaux sont déverrouillés|Testphase · Alle Level freigeschaltet|Período de teste · Todas as fases desbloqueadas
스테이지 {0} 전투 시작|Start stage {0}|ステージ {0} を開始|开始第 {0} 关|Iniciar nivel {0}|Lancer le niveau {0}|Level {0} starten|Iniciar fase {0}
⚔ 전투 시작|⚔ Start battle|⚔ 戦闘開始|⚔ 开始战斗|⚔ Iniciar batalla|⚔ Lancer le combat|⚔ Kampf starten|⚔ Iniciar batalha
전투 시작|Start battle|戦闘開始|开始战斗|Iniciar batalla|Lancer le combat|Kampf starten|Iniciar batalha
❮ 메인 메뉴로 돌아가기|❮ Return to main menu|❮ メインメニューへ戻る|❮ 返回主菜单|❮ Volver al menú principal|❮ Retour au menu principal|❮ Zum Hauptmenü zurück|❮ Voltar ao menu principal
메인 메뉴로 돌아가기|Return to main menu|メインメニューへ戻る|返回主菜单|Volver al menú principal|Retour au menu principal|Zum Hauptmenü zurück|Voltar ao menu principal
업적|Achievements|実績|成就|Logros|Succès|Erfolge|Conquistas
🏆 업적|🏆 Achievements|🏆 実績|🏆 成就|🏆 Logros|🏆 Succès|🏆 Erfolge|🏆 Conquistas
{0} / {1} 달성 · 미수령 {2}|{0} / {1} completed · {2} unclaimed|{0} / {1} 達成 · 未受取 {2}|已完成 {0} / {1} · 待领 {2}|{0} / {1} completados · {2} sin reclamar|{0} / {1} terminés · {2} à récupérer|{0} / {1} erreicht · {2} offen|{0} / {1} concluídos · {2} pendentes
달성 · 미수령|Completed · Unclaimed|達成 · 未受取|已完成 · 待领|Completados · Sin reclamar|Terminés · À récupérer|Erreicht · Offen|Concluídos · Pendentes
모든 보상 받기|Claim all rewards|報酬を一括受取|领取全部奖励|Reclamar todas las recompensas|Récupérer toutes les récompenses|Alle Belohnungen abholen|Resgatar todas as recompensas
◆ {0} · 모든 보상 받기|◆ {0} · Claim all rewards|◆ {0} · 報酬を一括受取|◆ {0} · 领取全部奖励|◆ {0} · Reclamar todas las recompensas|◆ {0} · Récupérer toutes les récompenses|◆ {0} · Alle Belohnungen abholen|◆ {0} · Resgatar todas as recompensas
보상 받기|Claim reward|報酬を受け取る|领取奖励|Reclamar recompensa|Récupérer la récompense|Belohnung abholen|Resgatar recompensa
진행 중|In progress|進行中|进行中|En curso|En cours|In Arbeit|Em andamento
연구소|Research Lab|研究所|研究所|Laboratorio|Laboratoire|Forschungslabor|Laboratório
장비 보관소|Equipment Storage|装備保管庫|装备仓库|Almacén de equipo|Dépôt d’équipement|Ausrüstungslager|Depósito de equipamento
상점|Shop|ショップ|商店|Tienda|Boutique|Shop|Loja
부하 격납고|Ally Hangar|味方機格納庫|友军机库|Hangar de aliados|Hangar des alliés|Verbündetenhangar|Hangar de aliados
일일 던전|Daily Dungeons|デイリーダンジョン|每日地牢|Mazmorras diarias|Donjons quotidiens|Tagesdungeons|Masmorras diárias
부하 관리|Manage allies|味方管理|管理友军|Gestionar aliados|Gérer les alliés|Verbündete verwalten|Gerenciar aliados
부하 획득|Acquire allies|味方入手|获取友军|Conseguir aliados|Recruter des alliés|Verbündete rekrutieren|Obter aliados
부하 합성|Fuse allies|味方合成|合成友军|Fusionar aliados|Fusionner des alliés|Verbündete fusionieren|Fundir aliados
부하 상점|Ally shop|味方ショップ|友军商店|Tienda de aliados|Boutique d’alliés|Verbündetenshop|Loja de aliados
장비|Equipment|装備|装备|Equipo|Équipement|Ausrüstung|Equipamento
영구 강화|Permanent upgrades|永続強化|永久强化|Mejoras permanentes|Améliorations permanentes|Permanente Upgrades|Melhorias permanentes
부하 슬롯|Ally slots|味方スロット|友军槽位|Ranuras de aliados|Emplacements d’alliés|Verbündetenplätze|Espaços de aliados
도감|Collection|図鑑|图鉴|Colección|Collection|Sammlung|Coleção
계정 · 설치 · 기타 설정|Account · Install · Other settings|アカウント · インストール · その他の設定|账号 · 安装 · 其他设置|Cuenta · Instalación · Otros ajustes|Compte · Installation · Autres paramètres|Konto · Installation · Weitere Einstellungen|Conta · Instalação · Outras configurações
계정 및 저장|Account and saves|アカウントと保存|账号与存档|Cuenta y guardado|Compte et sauvegarde|Konto und Spielstände|Conta e salvamento
현재 브라우저에 저장됩니다. 브라우저 데이터를 삭제하면 저장 내용이 사라질 수 있습니다. 계정에 저장하려면 로그인해 주세요.|Your progress is saved in this browser. Clearing browser data may delete it. Sign in to save it to your account.|進行状況はこのブラウザーに保存されます。ブラウザーデータを消去すると失われる場合があります。アカウントに保存するにはログインしてください。|进度保存在此浏览器中。清除浏览器数据可能会删除进度。登录后可保存至账号。|El progreso se guarda en este navegador. Si borras sus datos, podrías perderlo. Inicia sesión para guardarlo en tu cuenta.|Votre progression est enregistrée dans ce navigateur. Effacer ses données peut la supprimer. Connectez-vous pour l’enregistrer dans votre compte.|Dein Fortschritt wird in diesem Browser gespeichert und kann beim Löschen der Browserdaten verloren gehen. Melde dich an, um im Konto zu speichern.|O progresso é salvo neste navegador. Limpar os dados do navegador pode apagá-lo. Entre para salvá-lo na conta.
사이트 정보|Site information|サイト情報|网站信息|Información del sitio|Informations du site|Website-Informationen|Informações do site
게임 가이드·공략|Game guide and tips|ゲームガイド・攻略|游戏指南与攻略|Guía y trucos|Guide et conseils|Spielanleitung und Tipps|Guia e dicas
소개·문의|About and contact|サイト紹介・お問い合わせ|关于与联系|Acerca de y contacto|À propos et contact|Über uns und Kontakt|Sobre e contato
개인정보처리방침|Privacy policy|プライバシーポリシー|隐私政策|Política de privacidad|Politique de confidentialité|Datenschutzerklärung|Política de privacidade
이용 안내|Terms of use|利用案内|使用条款|Condiciones de uso|Conditions d’utilisation|Nutzungsbedingungen|Termos de uso
V48 · 무료 플레이|V48 · Free to play|V48 · 無料プレイ|V48 · 免费游玩|V48 · Juego gratuito|V48 · Jeu gratuit|V48 · Kostenlos spielen|V48 · Jogo gratuito
전체화면을 지원하지 않아 창 모드로 시작합니다.|Fullscreen is unavailable. Starting in windowed mode.|全画面に対応していないためウィンドウで開始します。|不支持全屏，将以窗口模式开始。|La pantalla completa no está disponible. Se iniciará en una ventana.|Le plein écran n’est pas disponible. Le jeu démarre en mode fenêtré.|Vollbild ist nicht verfügbar. Das Spiel startet im Fenster.|A tela cheia não está disponível. Iniciando em modo janela.
전체화면 미지원 · 외부 브라우저 또는 홈 화면 앱에서 실행하세요.|Fullscreen unavailable · Open in a standalone browser or from the home-screen app.|全画面非対応 · 外部ブラウザーかホーム画面のアプリで開いてください。|不支持全屏 · 请在独立浏览器或主屏幕应用中打开。|Pantalla completa no disponible · Abre el juego en otro navegador o desde la app de inicio.|Plein écran indisponible · Ouvrez le jeu dans un navigateur externe ou depuis l’app d’accueil.|Vollbild nicht verfügbar · Öffne das Spiel in einem externen Browser oder über die Startbildschirm-App.|Tela cheia indisponível · Abra em um navegador externo ou pelo app da tela inicial.
로그인 연결 불가 · 게스트 플레이 가능|Sign-in unavailable · Guest play is available|ログイン接続不可 · ゲストプレイ可|无法连接登录服务 · 可用游客模式|Inicio de sesión no disponible · Puedes jugar como invitado|Connexion indisponible · Le mode invité reste accessible|Anmeldung nicht verfügbar · Gastspiel möglich|Login indisponível · É possível jogar como visitante
초기화 실패 · 다시 시도해 주세요.|Reset failed · Please try again.|初期化に失敗しました · もう一度お試しください。|重置失败 · 请重试。|No se pudo reiniciar · Inténtalo de nuevo.|Échec de la réinitialisation · Réessayez.|Zurücksetzen fehlgeschlagen · Versuche es erneut.|Não foi possível redefinir · Tente novamente.
기기 초기화 완료 · 클라우드 동기화 실패|Local reset complete · Cloud sync failed|端末データの初期化完了 · クラウド同期に失敗|本机重置完成 · 云端同步失败|Datos locales reiniciados · Falló la sincronización en la nube|Données locales réinitialisées · Échec de la synchronisation cloud|Lokale Daten zurückgesetzt · Cloud-Synchronisierung fehlgeschlagen|Dados locais redefinidos · Falha na sincronização na nuvem
성장 기록 저장 실패|Could not save progress|進行状況を保存できませんでした|无法保存进度|No se pudo guardar el progreso|Impossible d’enregistrer la progression|Fortschritt konnte nicht gespeichert werden|Não foi possível salvar o progresso
업적 저장 실패|Could not save achievements|実績を保存できませんでした|无法保存成就|No se pudieron guardar los logros|Impossible d’enregistrer les succès|Erfolge konnten nicht gespeichert werden|Não foi possível salvar as conquistas
업적 클라우드 동기화 실패|Could not sync achievements to the cloud|実績をクラウドに同期できませんでした|无法同步成就至云端|No se pudieron sincronizar los logros con la nube|Impossible de synchroniser les succès dans le cloud|Erfolge konnten nicht mit der Cloud synchronisiert werden|Não foi possível sincronizar as conquistas na nuvem
클라우드 저장 삭제 동기화 실패|Could not sync the deletion to the cloud|セーブ削除をクラウドに同期できませんでした|无法将删除操作同步至云端|No se pudo sincronizar el borrado con la nube|Impossible de synchroniser la suppression dans le cloud|Löschung konnte nicht mit der Cloud synchronisiert werden|Não foi possível sincronizar a exclusão na nuvem
크롬 메뉴 → 앱 설치 또는 홈 화면 추가. 아이폰 Safari는 공유 → 홈 화면에 추가. 카카오톡에서는 외부 브라우저로 여세요.|In Chrome, choose Install app or Add to Home screen. In Safari on iPhone, choose Share → Add to Home Screen. From KakaoTalk, open in your browser.|Chrome では「アプリをインストール」または「ホーム画面に追加」。iPhone の Safari では「共有 → ホーム画面に追加」。KakaoTalk からは外部ブラウザーで開いてください。|在 Chrome 菜单中选择安装应用或添加到主屏幕。iPhone Safari：分享 → 添加到主屏幕。在 KakaoTalk 中请在外部浏览器打开。|En Chrome, elige Instalar aplicación o Añadir a la pantalla de inicio. En Safari para iPhone, elige Compartir → Añadir a pantalla de inicio. Desde KakaoTalk, abre el juego en tu navegador.|Dans Chrome, choisissez Installer l’application ou Ajouter à l’écran d’accueil. Dans Safari sur iPhone, choisissez Partager → Sur l’écran d’accueil. Depuis KakaoTalk, ouvrez le jeu dans le navigateur.|Wähle in Chrome App installieren oder Zum Startbildschirm hinzufügen. Auf dem iPhone in Safari: Teilen → Zum Home-Bildschirm. Öffne das Spiel aus KakaoTalk im Browser.|No Chrome, escolha Instalar app ou Adicionar à tela inicial. No Safari do iPhone, escolha Compartilhar → Adicionar à Tela de Início. No KakaoTalk, abra o jogo no navegador.
현재 로컬 HTTP 주소는 앱 설치가 제한됩니다. 배포된 HTTPS 사이트에서 크롬 또는 Safari로 열어 설치하세요.|Installation is unavailable from this local HTTP address. Open the HTTPS site in Chrome or Safari to install.|このローカル HTTP アドレスからはインストールできません。HTTPS サイトを Chrome または Safari で開いてください。|当前本地 HTTP 地址无法安装应用。请使用 Chrome 或 Safari 打开 HTTPS 网站安装。|No se puede instalar desde esta dirección HTTP local. Abre el sitio HTTPS en Chrome o Safari.|L’installation n’est pas possible depuis cette adresse HTTP locale. Ouvrez le site HTTPS dans Chrome ou Safari.|Installation über diese lokale HTTP-Adresse nicht verfügbar. Öffne die HTTPS-Website in Chrome oder Safari.|Não é possível instalar por este endereço HTTP local. Abra o site HTTPS no Chrome ou Safari.
`);
const milestoneNames = parse(`
전투 일지|Battle Log|戦闘日誌|战斗日志|Diario de batalla|Journal de combat|Kampftagebuch|Diário de batalha
섬멸 작전|Annihilation|殲滅作戦|歼灭行动|Aniquilación|Annihilation|Vernichtungsmission|Aniquilação
보스 토벌대|Boss Hunters|ボス討伐隊|首领讨伐队|Cazajefes|Chasseurs de boss|Bossjäger|Caçadores de chefes
장기 작전|Long Campaign|長期作戦|长期行动|Campaña prolongada|Campagne de longue durée|Langzeitkampagne|Campanha prolongada
스테이지 정복|Conquest|ステージ制覇|征服关卡|Conquista|Conquête|Eroberung|Conquista
최전선|Front Line|最前線|最前线|Primera línea|Première ligne|Frontlinie|Linha de frente
은하의 끝|Edge of the Galaxy|銀河の果て|银河尽头|Confines de la galaxia|Confins de la galaxie|Rand der Galaxis|Limite da galáxia
신속 작전|Rapid Operation|迅速作戦|快速行动|Operación relámpago|Opération éclair|Blitzoperation|Operação relâmpago
시련의 기록|Trial Record|試練の記録|试炼记录|Registro de pruebas|Registre des épreuves|Prüfungsbilanz|Registro de provações
영입 전문가|Recruitment Expert|勧誘の達人|招募专家|Experto en reclutamiento|Expert en recrutement|Rekrutierungsprofi|Especialista em recrutamento
대규모 함대|Grand Fleet|大艦隊|大舰队|Gran flota|Grande flotte|Großflotte|Grande frota
부하 도감|Ally Collection|味方図鑑|友军图鉴|Colección de aliados|Collection d’alliés|Verbündetensammlung|Coleção de aliados
합성 연구자|Fusion Researcher|合成研究者|合成研究员|Investigador de fusión|Chercheur en fusion|Fusionsforscher|Pesquisador de fusão
승천 연구자|Ascension Researcher|昇格研究者|升阶研究员|Investigador de ascensión|Chercheur en ascension|Aufstiegsforscher|Pesquisador de ascensão
백전노장|Seasoned Veterans|百戦錬磨|身经百战|Veteranos curtidos|Vétérans aguerris|Kampferprobte Veteranen|Veteranos experientes
성단|Star Cluster|星団|星团|Cúmulo estelar|Amas stellaire|Sternhaufen|Aglomerado estelar
편대 완성|Full Squadron|編隊完成|编队完成|Escuadrón completo|Escadrille complète|Vollständiges Geschwader|Esquadrão completo
영역 확장|Area Expansion|領域拡張|区域扩张|Expansión de área|Extension de zone|Bereichserweiterung|Expansão de área
유물 탐사|Relic Expedition|遺物探査|遗物探索|Expedición de reliquias|Expédition de reliques|Reliktexpedition|Expedição de relíquias
뜻밖의 발견|Unexpected Find|思わぬ発見|意外发现|Hallazgo inesperado|Trouvaille inattendue|Unerwarteter Fund|Achado inesperado
재활용 전문가|Recycling Expert|リサイクルの達人|回收专家|Experto en reciclaje|Expert en recyclage|Recyclingprofi|Especialista em reciclagem
유물 상인|Relic Merchant|遺物商人|遗物商人|Mercader de reliquias|Marchand de reliques|Relikthändler|Mercador de relíquias
완벽한 발견|Perfect Find|完璧な発見|完美发现|Hallazgo perfecto|Trouvaille parfaite|Perfekter Fund|Achado perfeito
특수 능력 도감|Special Ability Collection|特殊能力図鑑|特殊能力图鉴|Colección de habilidades especiales|Collection de capacités spéciales|Spezialfähigkeitensammlung|Coleção de habilidades especiais
전신 무장|Fully Equipped|完全武装|全副武装|Equipamiento completo|Armement complet|Voll ausgerüstet|Totalmente equipado
유물 창고|Relic Warehouse|遺物倉庫|遗物仓库|Almacén de reliquias|Entrepôt de reliques|Reliktlager|Depósito de relíquias
고품질 수집가|Quality Collector|高品質コレクター|高品质收藏家|Coleccionista de calidad|Collectionneur de qualité|Qualitätssammler|Colecionador de qualidade
한 우물|Specialist|一芸特化|专精一项|Especialista|Spécialiste|Spezialist|Especialista
연구소장|Lab Director|研究所長|研究所长|Director del laboratorio|Directeur du laboratoire|Laborleiter|Diretor do laboratório
유물 기술자|Relic Technician|遺物技師|遗物技师|Técnico de reliquias|Technicien des reliques|Relikttechniker|Técnico de relíquias
보급 책임자|Supply Officer|補給責任者|补给负责人|Oficial de suministros|Responsable du ravitaillement|Versorgungsoffizier|Oficial de suprimentos
화력 연구|Firepower Research|火力研究|火力研究|Investigación de potencia de fuego|Recherche en puissance de feu|Feuerkraftforschung|Pesquisa de poder de fogo
가속 연구|Acceleration Research|加速研究|加速研究|Investigación de aceleración|Recherche en accélération|Beschleunigungsforschung|Pesquisa de aceleração
정밀 연구|Precision Research|精密研究|精准研究|Investigación de precisión|Recherche en précision|Präzisionsforschung|Pesquisa de precisão
내구 연구|Durability Research|耐久研究|耐久研究|Investigación de resistencia|Recherche en résistance|Haltbarkeitsforschung|Pesquisa de durabilidade
품질 관리자|Quality Manager|品質管理者|品质管理员|Gestor de calidad|Responsable qualité|Qualitätsmanager|Gerente de qualidade
추가 탐색|Extra Exploration|追加探索|额外探索|Exploración adicional|Exploration supplémentaire|Zusätzliche Erkundung|Exploração extra
탐색 장치|Exploration Device|探索装置|探索装置|Dispositivo de exploración|Dispositif d’exploration|Erkundungsgerät|Dispositivo de exploração
신속 탐색|Rapid Exploration|高速探索|快速探索|Exploración rápida|Exploration rapide|Schnelle Erkundung|Exploração rápida
수장고|Repository|収蔵庫|收藏库|Depósito|Réserve|Depot|Acervo
경제 전문가|Economy Expert|経済の達人|经济专家|Experto en economía|Expert en économie|Wirtschaftsprofi|Especialista em economia
보급고 정복|Depot Conqueror|補給庫制覇|征服补给仓库|Conquista del almacén|Conquête du dépôt|Depoteroberer|Conquista do depósito
연구 기지 정복|Research Base Conqueror|研究基地制覇|征服研究基地|Conquista de la base de investigación|Conquête de la base de recherche|Eroberer der Forschungsbasis|Conquista da base de pesquisa
부하 보급 기지 정복|Follower Supply Base Conqueror|部下補給基地制覇|征服部下补给基地|Conquista de la base de aliados|Conquête de la base de ravitaillement des alliés|Verbündeten-Nachschub erobert|Conquista da base de suprimentos de aliados
첫 번째 승리|First Victory|初勝利|首场胜利|Primera victoria|Première victoire|Erster Sieg|Primeira vitória
첫 동료|First Ally|最初の味方|首位友军|Primer aliado|Premier allié|Erster Verbündeter|Primeiro aliado
성장의 시작|First Steps|成長の始まり|成长的起点|Primeros pasos|Premiers pas|Erste Schritte|Primeiros passos
생존자|Survivor|生存者|幸存者|Superviviente|Survivant|Überlebender|Sobrevivente
다채로운 함대|Varied Fleet|多彩な艦隊|多样舰队|Flota diversa|Flotte variée|Vielseitige Flotte|Frota variada
최정예 함대|Elite Fleet|最精鋭艦隊|精锐舰队|Flota de élite|Flotte d’élite|Eliteflotte|Frota de elite
베테랑 함대|Veteran Fleet|熟練艦隊|老兵舰队|Flota veterana|Flotte de vétérans|Veteranenflotte|Frota veterana
`);
const milestoneDescriptions = parse(`
누적 전투 100회|Play 100 battles|戦闘を累計100回行う|累计战斗100场|Juega 100 batallas|Disputez 100 combats|Bestreite 100 Kämpfe|Dispute 100 batalhas
누적 적 100,000기 처치|Defeat 100,000 enemies|敵を累計100,000体倒す|累计击败100,000个敌人|Derrota a 100.000 enemigos|Battez 100 000 ennemis|Besiege 100.000 Gegner|Derrote 100.000 inimigos
누적 보스 1,000기 처치|Defeat 1,000 bosses|ボスを累計1,000体倒す|累计击败1,000个首领|Derrota a 1.000 jefes|Battez 1 000 boss|Besiege 1.000 Bosse|Derrote 1.000 chefes
누적 전투 10시간|Spend 10 hours in battle|累計10時間戦う|累计战斗10小时|Pasa 10 horas en combate|Passez 10 heures en combat|Kämpfe insgesamt 10 Stunden|Passe 10 horas em batalha
서로 다른 스테이지 100개 클리어|Clear 100 different stages|異なるステージを100個クリア|通关100个不同关卡|Supera 100 niveles distintos|Terminez 100 niveaux différents|Schließe 100 verschiedene Level ab|Conclua 100 fases diferentes
스테이지 200 클리어|Clear stage 200|ステージ200をクリア|通关第200关|Supera el nivel 200|Terminez le niveau 200|Schließe Level 200 ab|Conclua a fase 200
스테이지 500 클리어|Clear stage 500|ステージ500をクリア|通关第500关|Supera el nivel 500|Terminez le niveau 500|Schließe Level 500 ab|Conclua a fase 500
180초 이내 클리어 기록 10개|Record 10 clears within 180 seconds each|180秒以内のクリアを10回記録|记录10次180秒内通关|Registra 10 victorias en 180 segundos cada una|Terminez 10 niveaux en 180 secondes chacun|Schließe 10 Level in je 180 Sekunden ab|Registre 10 conclusões em até 180 segundos cada
던전 100회 클리어|Clear 100 dungeons|ダンジョンを100回クリア|通关地牢100次|Completa 100 mazmorras|Terminez 100 donjons|Schließe 100 Dungeons ab|Conclua 100 masmorras
누적 포획 100기|Capture 100 units|累計100機を捕獲|累计捕获100架战机|Captura 100 unidades|Capturez 100 unités|Fange insgesamt 100 Einheiten|Capture 100 unidades
부하 30기 보유|Own 30 allies|味方を30機所持|拥有30架友军|Ten 30 aliados|Possédez 30 alliés|Besitze 30 Verbündete|Tenha 30 aliados
15종 발견|Discover 15 types|15種類を発見|发现15种|Descubre 15 tipos|Découvrez 15 types|Entdecke 15 Typen|Descubra 15 tipos
부하 합성 20회|Fuse allies 20 times|味方を20回合成|合成友军20次|Fusiona aliados 20 veces|Fusionnez des alliés 20 fois|Fusioniere 20-mal Verbündete|Funda aliados 20 vezes
부하 승천 10회|Ascend allies 10 times|味方を10回昇格|升阶友军10次|Asciende aliados 10 veces|Faites évoluer vos alliés 10 fois|Lasse Verbündete 10-mal aufsteigen|Eleve aliados 10 vezes
Lv.100 부하 6기 보유|Own 6 Lv. 100 allies|Lv.100の味方を6機所持|拥有6架100级友军|Ten 6 aliados de Nv. 100|Possédez 6 alliés de niv. 100|Besitze 6 Verbündete auf Stufe 100|Tenha 6 aliados no nv. 100
부하 승천 합계 30회|Ascend allies 30 times in total|味方を累計30回昇格|累计升阶友军30次|Asciende aliados 30 veces en total|Faites évoluer vos alliés 30 fois au total|Lasse Verbündete insgesamt 30-mal aufsteigen|Eleve aliados 30 vezes no total
6개 부하 슬롯 장착|Fill 6 ally slots|味方スロットを6枠埋める|填满6个友军槽位|Llena 6 ranuras de aliados|Remplissez 6 emplacements d’alliés|Belege 6 Verbündetenplätze|Preencha 6 espaços de aliados
영역 칩 6개 장착|Equip 6 area chips|領域チップを6個装着|装备6枚区域芯片|Equipa 6 chips de área|Équipez 6 puces de zone|Rüste 6 Bereichschips aus|Equipe 6 chips de área
누적 유물 뽑기권 10,000장 사용|Use 10,000 Equipment Tickets|装備抽選券を累計10,000枚使用|累计使用10,000张装备抽取券|Usa 10.000 boletos de equipo|Utilisez 10 000 tickets d’équipement|Nutze 10.000 Ausrüstungstickets|Use 10.000 bilhetes de equipamento
추가 유물 100개 획득|Obtain 100 bonus relics|追加の遺物を100個入手|获得100件额外遗物|Consigue 100 reliquias adicionales|Obtenez 100 reliques bonus|Erhalte 100 Bonusrelikte|Obtenha 100 relíquias extras
유물 1,000개 판매|Sell 1,000 relics|遺物を1,000個売却|出售1,000件遗物|Vende 1.000 reliquias|Vendez 1 000 reliques|Verkaufe 1.000 Relikte|Venda 1.000 relíquias
판매 골드 1,000 획득|Earn 1,000 Gold from sales|売却で1,000ゴールドを得る|出售物品获得1,000金币|Gana 1.000 de oro con ventas|Gagnez 1 000 pièces d’or en vendant|Verdiene 1.000 Gold durch Verkäufe|Ganhe 1.000 de ouro em vendas
품질 100% 유물 발견|Find a relic of 100% quality|品質100%の遺物を発見|发现品质100%的遗物|Encuentra una reliquia de calidad 100 %|Trouvez une relique de qualité 100 %|Finde ein Relikt mit 100 % Qualität|Encontre uma relíquia com 100% de qualidade
유물 능력 10종 발견|Discover 10 relic abilities|遺物の能力を10種類発見|发现10种遗物能力|Descubre 10 habilidades de reliquia|Découvrez 10 capacités de relique|Entdecke 10 Reliktfähigkeiten|Descubra 10 habilidades de relíquia
8부위 유물 장착|Equip relics in 8 slots|8部位に遺物を装着|在8个部位装备遗物|Equipa reliquias en 8 partes|Équipez des reliques sur 8 emplacements|Rüste Relikte auf 8 Plätzen aus|Equipe relíquias em 8 posições
유물 80개 보관|Store 80 relics|遺物を80個保管|储存80件遗物|Almacena 80 reliquias|Stockez 80 reliques|Lagere 80 Relikte|Armazene 80 relíquias
품질 80% 이상 20개 보관|Store 20 relics of at least 80% quality|品質80%以上の遺物を20個保管|储存20件品质至少80%的遗物|Almacena 20 reliquias de calidad mínima del 80 %|Stockez 20 reliques de qualité 80 % ou plus|Lagere 20 Relikte mit mindestens 80 % Qualität|Armazene 20 relíquias com qualidade de 80% ou mais
동일 특수 능력 유물 8개 장착|Equip 8 relics with the same special ability|同じ特殊能力の遺物を8個装着|装备8件特殊能力相同的遗物|Equipa 8 reliquias con la misma habilidad especial|Équipez 8 reliques dotées de la même capacité spéciale|Rüste 8 Relikte mit derselben Spezialfähigkeit aus|Equipe 8 relíquias com a mesma habilidade especial
기본 연구 레벨 합계 300|Reach 300 total basic research levels|基本研究の合計レベル300に到達|基础研究等级合计达到300|Alcanza 300 niveles totales de investigación básica|Atteignez 300 niveaux de recherche de base cumulés|Erreiche insgesamt 300 Stufen in der Grundlagenforschung|Alcance 300 níveis totais de pesquisa básica
유물 연구 레벨 합계 200|Reach 200 total relic research levels|遺物研究の合計レベル200に到達|遗物研究等级合计达到200|Alcanza 200 niveles totales de investigación de reliquias|Atteignez 200 niveaux de recherche de reliques cumulés|Erreiche insgesamt 200 Stufen in der Reliktforschung|Alcance 200 níveis totais de pesquisa de relíquias
보상 저장 용량 24시간|Reach 24 hours of reward storage|報酬保管を24時間まで拡張|奖励储存容量达到24小时|Alcanza 24 horas de almacenamiento de recompensas|Atteignez 24 heures de stockage de récompenses|Erreiche 24 Stunden Belohnungslagerung|Alcance 24 horas de armazenamento de recompensas
공격력 연구 완료|Max out attack research|攻撃力の研究を完了|完成攻击力研究|Completa la investigación de ataque|Terminez la recherche d’attaque|Schließe die Angriffsforschung ab|Conclua a pesquisa de ataque
공격속도 연구 완료|Max out attack speed research|攻撃速度の研究を完了|完成攻击速度研究|Completa la investigación de velocidad de ataque|Terminez la recherche de vitesse d’attaque|Schließe die Angriffstempoforschung ab|Conclua a pesquisa de velocidade de ataque
치명타 확률 연구 완료|Max out critical chance research|クリティカル率の研究を完了|完成暴击率研究|Completa la investigación de probabilidad crítica|Terminez la recherche de chance critique|Schließe die Krit-Chancen-Forschung ab|Conclua a pesquisa de chance crítica
최대 체력 연구 완료|Max out maximum HP research|最大HPの研究を完了|完成最大生命值研究|Completa la investigación de salud máxima|Terminez la recherche de PV max|Schließe die Max-LP-Forschung ab|Conclua a pesquisa de vida máxima
최소 품질 연구 완료|Max out minimum quality research|最低品質の研究を完了|完成最低品质研究|Completa la investigación de calidad mínima|Terminez la recherche de qualité minimale|Schließe die Mindestqualitätsforschung ab|Conclua a pesquisa de qualidade mínima
추가 획득 연구 완료|Max out bonus draw research|追加獲得の研究を完了|完成额外获取研究|Completa la investigación de extracciones adicionales|Terminez la recherche de tirages bonus|Schließe die Bonusziehungsforschung ab|Conclua a pesquisa de sorteios extras
동시 뽑기 연구 완료|Max out batch draw research|一括抽選の研究を完了|完成批量抽取研究|Completa la investigación de extracciones simultáneas|Terminez la recherche de tirages groupés|Schließe die Mehrfachziehungsforschung ab|Conclua a pesquisa de sorteios em lote
뽑기 시간 연구 완료|Max out draw time research|抽選時間の研究を完了|完成抽取时间研究|Completa la investigación de tiempo de extracción|Terminez la recherche de temps de tirage|Schließe die Ziehzeitforschung ab|Conclua a pesquisa de tempo de sorteio
보관 용량 연구 완료|Max out storage capacity research|保管容量の研究を完了|完成储存容量研究|Completa la investigación de capacidad|Terminez la recherche de capacité|Schließe die Lagerkapazitätsforschung ab|Conclua a pesquisa de capacidade
판매 보상 연구 완료|Max out sale reward research|売却報酬の研究を完了|完成出售奖励研究|Completa la investigación de recompensas por venta|Terminez la recherche de gains de vente|Schließe die Verkaufserlösforschung ab|Conclua a pesquisa de recompensas de venda
유물 보급고 10단계 클리어|Clear Equipment Depot tier 10|装備補給庫の第10段階をクリア|通关装备补给库第10阶|Completa el almacén de equipo de nivel 10|Terminez le niveau 10 du dépôt d’équipement|Schließe Stufe 10 des Ausrüstungsdepots ab|Conclua o nível 10 do depósito de equipamento
연구 기지 10단계 클리어|Clear Research Base tier 10|研究基地の第10段階をクリア|通关研究基地第10阶|Completa la base de investigación de nivel 10|Terminez le niveau 10 de la base de recherche|Schließe Stufe 10 der Forschungsbasis ab|Conclua o nível 10 da base de pesquisa
부하 보급 기지 10단계 클리어|Clear Follower Supply Base tier 10|部下補給基地の第10段階をクリア|通关部下补给基地第10阶|Completa la base de aliados de nivel 10|Terminez le niveau 10 de la base de ravitaillement des alliés|Schließe Stufe 10 des Verbündeten-Nachschubs ab|Conclua o nível 10 da base de suprimentos de aliados
일반 보스 1기 처치|Defeat one regular boss|通常ボスを1体倒す|击败1个普通首领|Derrota a un jefe normal|Battez un boss normal|Besiege einen normalen Boss|Derrote um chefe comum
부하 1기 영입|Recruit one ally|味方を1機勧誘|招募1架友军|Recluta a un aliado|Recrutez un allié|Rekrutiere einen Verbündeten|Recrute um aliado
합계 강화 Lv.50 달성|Reach 50 combined upgrade levels|強化の合計レベル50に到達|强化等级合计达到50|Alcanza 50 niveles totales de mejora|Atteignez 50 niveaux d’amélioration cumulés|Erreiche insgesamt 50 Upgradestufen|Alcance 50 níveis totais de melhoria
5분 생존|Survive for 5 minutes|5分間生き残る|生存5分钟|Sobrevive 5 minutos|Survivez 5 minutes|Überlebe 5 Minuten|Sobreviva por 5 minutos
부하 6기를 동시에 배치하고 삼각·사각·오각·육각 중 3종 이상 포함|Deploy 6 allies of at least 3 different shapes|3種類以上の形状を含む味方6機を同時に配備|同时部署6架友军且包含至少3种形状|Despliega 6 aliados con al menos 3 formas distintas|Déployez 6 alliés d’au moins 3 formes différentes|Setze 6 Verbündete mit mindestens 3 Formen ein|Posicione 6 aliados com pelo menos 3 formas diferentes
육각형 부하 6기를 동시에 배치하고 모두 Lv.10 달성|Deploy 6 hexagonal allies, all at Lv. 10|Lv.10の六角形の味方6機を同時に配備|同时部署6架10级六边形友军|Despliega 6 aliados hexagonales de Nv. 10|Déployez 6 alliés hexagonaux de niv. 10|Setze 6 sechseckige Verbündete auf Stufe 10 ein|Posicione 6 aliados hexagonais de nv. 10
6개 슬롯의 부하를 모두 Lv.10으로 강화 (도형 무관)|Upgrade allies in all 6 slots to Lv. 10 (any shape)|6枠すべての味方をLv.10に強化（形状不問）|将6个槽位中的友军均升至10级（形状不限）|Mejora a Nv. 10 los aliados de las 6 ranuras (cualquier forma)|Améliorez au niv. 10 les alliés des 6 emplacements (toute forme)|Bringe Verbündete aller 6 Plätze auf Stufe 10 (beliebige Form)|Melhore para nv. 10 os aliados nos 6 espaços (qualquer forma)
`);
const parallelRows = parse(`
빨강|Red|赤|红色|rojo|rouge|rot|vermelho
주황|Orange|オレンジ|橙色|naranja|orange|orange|laranja
노랑|Yellow|黄|黄色|amarillo|jaune|gelb|amarelo
초록|Green|緑|绿色|verde|vert|grün|verde
파랑|Blue|青|蓝色|azul|bleu|blau|azul
보라|Purple|紫|紫色|morado|violet|violett|roxo
`);
const colorMilestones = parallelRows.flatMap(c=>[
 [c[0]+' 정예',c[1]+' Elite',c[2]+'の精鋭',c[3]+'精锐','Élite '+c[4],'Élite '+c[5],'Elite: '+c[6],'Elite '+c[7]],
 [c[0]+' 육각형 부하를 직접 영입','Directly recruit a '+c[1].toLowerCase()+' hexagonal ally',c[2]+'の六角形の味方を直接勧誘','直接招募'+c[3]+'六边形友军','Recluta directamente a un aliado hexagonal '+c[4],'Recrutez directement un allié hexagonal '+c[5],'Rekrutiere direkt einen sechseckigen Verbündeten ('+c[6]+')','Recrute diretamente um aliado hexagonal '+c[7]],
 [c[0]+' 마스터',c[1]+' Master',c[2]+'マスター',c[3]+'大师','Maestro '+c[4],'Maître '+c[5],'Meister: '+c[6],'Mestre '+c[7]],
 [c[0]+' 육각형 부하를 Lv.10까지 강화','Upgrade a '+c[1].toLowerCase()+' hexagonal ally to Lv. 10',c[2]+'の六角形の味方をLv.10に強化','将'+c[3]+'六边形友军升至10级','Mejora un aliado hexagonal '+c[4]+' a Nv. 10','Améliorez un allié hexagonal '+c[5]+' jusqu’au niv. 10','Bringe einen sechseckigen Verbündeten ('+c[6]+') auf Stufe 10','Melhore um aliado hexagonal '+c[7]+' até o nv. 10'],
]);
const shapeMilestones = parse(`
삼각형 함대|Triangle Fleet|三角形艦隊|三角舰队|Flota triangular|Flotte triangulaire|Dreiecksflotte|Frota triangular
사각형 함대|Square Fleet|四角形艦隊|四边形舰队|Flota cuadrangular|Flotte quadrangulaire|Vierecksflotte|Frota quadrangular
오각형 함대|Pentagon Fleet|五角形艦隊|五边形舰队|Flota pentagonal|Flotte pentagonale|Fünfecksflotte|Frota pentagonal
육각형 함대|Hexagon Fleet|六角形艦隊|六边形舰队|Flota hexagonal|Flotte hexagonale|Sechsecksflotte|Frota hexagonal
6개 슬롯에 삼각형 이상 부하를 동시에 배치 (모든 도형 가능)|Fill all 6 slots with allies of any shape|全6枠に任意の形状の味方を配備|在全部6个槽位部署任意形状的友军|Llena las 6 ranuras con aliados de cualquier forma|Remplissez les 6 emplacements avec des alliés de n’importe quelle forme|Belege alle 6 Plätze mit Verbündeten beliebiger Form|Preencha os 6 espaços com aliados de qualquer forma
6개 슬롯에 사각형 이상 부하를 동시에 배치 (사각·오각·육각)|Fill all 6 slots with square, pentagonal, or hexagonal allies|全6枠に四角形・五角形・六角形の味方を配備|在全部6个槽位部署四边形、五边形或六边形友军|Llena las 6 ranuras con aliados cuadrangulares, pentagonales o hexagonales|Remplissez les 6 emplacements avec des alliés quadrangulaires, pentagonaux ou hexagonaux|Belege alle 6 Plätze mit vier-, fünf- oder sechseckigen Verbündeten|Preencha os 6 espaços com aliados quadrangulares, pentagonais ou hexagonais
6개 슬롯에 오각형 이상 부하를 동시에 배치 (오각·육각)|Fill all 6 slots with pentagonal or hexagonal allies|全6枠に五角形か六角形の味方を配備|在全部6个槽位部署五边形或六边形友军|Llena las 6 ranuras con aliados pentagonales o hexagonales|Remplissez les 6 emplacements avec des alliés pentagonaux ou hexagonaux|Belege alle 6 Plätze mit fünf- oder sechseckigen Verbündeten|Preencha os 6 espaços com aliados pentagonais ou hexagonais
6개 슬롯에 육각형 이상 부하를 동시에 배치 (전부 육각형)|Fill all 6 slots with hexagonal allies|全6枠に六角形の味方を配備|在全部6个槽位部署六边形友军|Llena las 6 ranuras con aliados hexagonales|Remplissez les 6 emplacements avec des alliés hexagonaux|Belege alle 6 Plätze mit sechseckigen Verbündeten|Preencha os 6 espaços com aliados hexagonais
`);
const legacyRelicNames = parse(`
파괴의 핵|Core of Destruction|破壊の核|破坏核心|Núcleo de destrucción|Noyau de destruction|Kern der Zerstörung|Núcleo da destruição
가속의 톱니|Acceleration Gear|加速の歯車|加速齿轮|Engranaje de aceleración|Engrenage d’accélération|Beschleunigungszahnrad|Engrenagem de aceleração
수호의 장갑|Guardian Armor|守護の装甲|守护装甲|Armadura guardiana|Armure du gardien|Wächterpanzerung|Armadura guardiã
재생 회로|Regeneration Circuit|再生回路|再生电路|Circuito de regeneración|Circuit de régénération|Regenerationsschaltkreis|Circuito de regeneração
정밀 조준기|Precision Sight|精密照準器|精密瞄准器|Mira de precisión|Viseur de précision|Präzisionsvisier|Mira de precisão
증폭 장치|Amplifier|増幅装置|增幅装置|Amplificador|Amplificateur|Verstärker|Amplificador
황금 동력기|Golden Power Unit|黄金動力機|黄金动力装置|Unidad de energía dorada|Unité de puissance dorée|Goldener Antrieb|Unidade de energia dourada
효율 회로|Efficiency Circuit|効率回路|效率电路|Circuito de eficiencia|Circuit d’efficacité|Effizienzschaltkreis|Circuito de eficiência
성장의 엔진|Growth Engine|成長のエンジン|成长引擎|Motor de crecimiento|Moteur de croissance|Wachstumsmotor|Motor de crescimento
수집의 레이더|Collector Radar|収集のレーダー|收藏雷达|Radar de colección|Radar de collection|Sammlerradar|Radar de coleção
`);
const relicMilestones=legacyRelicNames.flatMap(r=>[
 [r[0]+'의 주인','Master of '+r[1],r[2]+'の持ち主',r[3]+'之主','Maestría: '+r[4],'Maîtrise : '+r[5],'Meisterschaft: '+r[6],'Domínio: '+r[7]],
 [r[0]+' 옵션 획득','Obtain the '+r[1]+' option',r[2]+'のオプションを入手','获得'+r[3]+'词条','Obtén la opción '+r[4],'Obtenez l’option '+r[5],'Erhalte die Option '+r[6],'Obtenha a opção '+r[7]],
]);
const additional = parse(`
{0} · 영구 강화 Lv.{1}|{0} · Permanent upgrade Lv. {1}|{0} · 永続強化 Lv.{1}|{0} · 永久强化 Lv.{1}|{0} · Mejora permanente Nv. {1}|{0} · Amélioration permanente niv. {1}|{0} · Permanentes Upgrade St. {1}|{0} · Melhoria permanente nv. {1}
일일|Daily|デイリー|每日|Diarias|Quotidiennes|Täglich|Diárias
주간|Weekly|ウィークリー|每周|Semanales|Hebdomadaires|Wöchentlich|Semanais
게임 가이드|Game guide|ゲームガイド|游戏指南|Guía del juego|Guide du jeu|Spielanleitung|Guia do jogo
초기화 및 처음부터 시작|Reset and start over|初期化して最初から始める|重置并重新开始|Reiniciar y empezar de nuevo|Réinitialiser et recommencer|Zurücksetzen und neu beginnen|Redefinir e começar de novo
이 계정의 저장된 전투와 스테이지·장비·연구 등 진행 기록이 삭제됩니다. 복구할 수 없습니다.|This account’s battle saves and progress (stages, equipment, research) will be deleted. This cannot be undone.|このアカウントのセーブ、ステージ、装備、研究の進行状況が削除されます。元に戻せません。|此账号的战斗存档、关卡、装备和研究进度将被删除，且无法恢复。|Se borrarán las partidas y el progreso de esta cuenta: niveles, equipo e investigación. No se puede deshacer.|Les sauvegardes et la progression de ce compte (niveaux, équipement, recherche) seront supprimées. Cette action est irréversible.|Spielstände und Fortschritte dieses Kontos (Level, Ausrüstung, Forschung) werden gelöscht. Dies kann nicht rückgängig gemacht werden.|Os saves e o progresso desta conta (fases, equipamento e pesquisa) serão apagados. Esta ação não pode ser desfeita.
이 브라우저의 저장된 전투와 스테이지·장비·연구 등 진행 기록이 삭제됩니다. 복구할 수 없습니다.|This browser’s battle saves and progress (stages, equipment, research) will be deleted. This cannot be undone.|このブラウザーのセーブ、ステージ、装備、研究の進行状況が削除されます。元に戻せません。|此浏览器的战斗存档、关卡、装备和研究进度将被删除，且无法恢复。|Se borrarán las partidas y el progreso de este navegador: niveles, equipo e investigación. No se puede deshacer.|Les sauvegardes et la progression de ce navigateur (niveaux, équipement, recherche) seront supprimées. Cette action est irréversible.|Spielstände und Fortschritte in diesem Browser (Level, Ausrüstung, Forschung) werden gelöscht. Dies kann nicht rückgängig gemacht werden.|Os saves e o progresso deste navegador (fases, equipamento e pesquisa) serão apagados. Esta ação não pode ser desfeita.
삭제하고 초기화|Delete and reset|削除して初期化|删除并重置|Borrar y reiniciar|Effacer et réinitialiser|Löschen und zurücksetzen|Apagar e redefinir
확인|Confirm|確認|确认|Confirmar|Confirmer|Bestätigen|Confirmar
V{0} · 무료 플레이|V{0} · Free to play|V{0} · 無料プレイ|V{0} · 免费游玩|V{0} · Juego gratuito|V{0} · Jeu gratuit|V{0} · Kostenlos spielen|V{0} · Jogo gratuito
튜토리얼|Tutorial|チュートリアル|教程|Tutorial|Tutoriel|Tutorial|Tutorial
첫 전투에서 강화와 자동 강화를 배워보세요.|Learn how to upgrade and enable auto-upgrades in your first battle.|最初の戦闘で強化と自動強化を学べます。|在首场战斗中学习强化和自动强化。|Aprende a mejorar y activar las mejoras automáticas en tu primera batalla.|Apprenez à améliorer et à activer les améliorations automatiques lors de votre premier combat.|Lerne im ersten Kampf, wie du manuelle und automatische Upgrades nutzt.|Aprenda a fazer melhorias e a ativar as melhorias automáticas na primeira batalha.
튜토리얼 시작|Start tutorial|チュートリアルを始める|开始教程|Iniciar tutorial|Démarrer le tutoriel|Tutorial starten|Iniciar tutorial
건너뛰기|Skip|スキップ|跳过|Omitir|Passer|Überspringen|Pular
새로하기|Start over|最初から|重新开始|Empezar de nuevo|Recommencer|Neu beginnen|Começar de novo
`);
export const homeRows = [...navigation,...milestoneNames,...milestoneDescriptions,...colorMilestones,...shapeMilestones,...legacyRelicNames,...relicMilestones,...additional];
