export const LOBBY_GUIDE_KEY='super-rush-v155-lobby-tutorial';
export const LOBBY_MENU_CLOSE_MS=500;

// Selectors identify existing controls; advancing never clicks, purchases, or claims for the player.
export const LOBBY_GUIDE_STEPS=[
 ['menu','.sr123-rail-switch','메뉴','메뉴를 눌러 원형 메뉴를 펼쳐 보세요.','Tap Menu to open the wheel.'],
 ['reward','.sr142-claim','보상 받기','시간이 지나면 골드와 장비 열쇠 조각이 쌓입니다. 보상이 없으면 다음으로 넘어가세요.','Gold and equipment key fragments build up over time. Skip this step if nothing is ready.'],
 ['mission','[data-lobby-tutorial-target=mission]','임무','일일·주간 임무를 확인하고 완료한 임무의 보상을 받는 곳입니다.','Check daily and weekly missions and collect their rewards.',true],
 ['achievements','[data-lobby-tutorial-target=achievements]','업적','플레이하며 달성한 기록을 보고 크리스탈 보상을 받을 수 있습니다.','See your milestones and collect achievement crystals.',true],
 ['hangar','[data-route=followers]','격납고','기체의 장비, 부하, 부하 슬롯을 관리하는 곳입니다.','Manage your ship’s equipment, followers, and follower slots.',true],
 ['research','[data-route=research]','연구소','전투 밖에서 연구를 진행해 기체를 영구적으로 강화하고 스킬을 해금하세요.','Research permanent upgrades and unlock skills between battles.',true],
 ['dungeons','[data-route=trial]','일일 던전','던전마다 다른 재화를 얻습니다. 입장 횟수는 던전 목록에서 확인하세요.','Dungeons award different currencies. Check the list for available attempts.',true],
 ['arena','[data-route=arena]','아레나','다른 플레이어의 기체와 겨루는 곳입니다.','Challenge other players’ ships in the Arena.',true],
 ['fleet','[data-route=guild]','함대','함대를 찾거나 창설할 수 있습니다. 가입 후에는 함대 임무도 할 수 있습니다.','Find or create a fleet. After joining, you can take on fleet missions.',true],
 ['shop','[data-route=shop]','상점','공급품과 입장권을 확인할 수 있습니다. 둘러보기만 해도 됩니다.','Browse supplies and entry tickets. You do not need to buy anything.',true],
 ['rank','[data-lobby-tutorial-target=rank]','랭킹','다른 플레이어의 스테이지 기록을 확인할 수 있습니다.','Compare stage records with other players.',true],
 ['guide','[data-lobby-tutorial-target=guide]','가이드','부하 도감과 전투 설명은 가이드에서 다시 볼 수 있습니다.','Revisit combat explanations and the follower codex here.',true],
 ['core','.sr123-core-info','기체 정보','기체 정보에서 현재 능력치와 장착 효과를 확인하세요.','Check your current stats and equipped effects in Ship Info.'],
 ['settings','[data-lobby-tutorial-target=settings]','설정','언어, 음량, 발사 효과음은 여기서 바꿀 수 있습니다.','Change the language, volume, and shot sound in Settings.'],
 ['battle','[data-lobby-tutorial-target=battle]','전투 설정','보스 자동 소환, 보스 우선 공격, 자동 강화 방식을 설정할 수 있습니다.','Set auto-summon, boss priority, and the upgrade mode.',true],
 ['stage','.sr47-stage-info','스테이지','스테이지 표시를 눌러 도전할 곳과 난이도를 확인하세요.','Tap the stage indicator to choose a stage and check its difficulty.'],
 ['start','.sr61-start','전투 시작','준비가 끝났습니다. 전투 시작을 누르거나 안내를 마쳐 로비에 남을 수 있습니다.','You’re ready. Start a battle or finish the tour and stay here.'],
];

export function readLobbyGuideStep(value){
 return Number.isInteger(value)&&value>=0&&value<LOBBY_GUIDE_STEPS.length?value:null;
}
export function nextLobbyGuideStep(value){
 return readLobbyGuideStep(value+1)??'done';
}

// Keep the actual guidance in the selected language, not just the controls.
const stepsText={
 ja:['メニューを押して円形メニューを開きます。','時間とともにゴールドと装備の鍵のかけらが貯まります。受け取れないときは次へ進めます。','デイリー・ウィークリー任務と達成報酬を確認できます。','達成記録を確認し、クリスタル報酬を受け取れます。','装備、部下、部下スロットを管理できます。','永続強化を研究してスキルを解放できます。','ダンジョンごとに異なる報酬があります。残り回数も確認できます。','ほかのプレイヤーの機体と対戦できます。','艦隊を探すか作成できます。加入後は艦隊任務に挑戦できます。','補給品や入場券を確認できます。購入は不要です。','ほかのプレイヤーとステージ記録を比べられます。','戦闘の説明や部下図鑑を見直せます。','現在の性能と装備効果を確認できます。','言語、音量、発射音を変更できます。','ボスの自動召喚、優先攻撃、自動強化を設定できます。','ステージ表示を押して、挑戦先と難易度を確認します。','準備完了です。戦闘を始めるか、案内を終えてロビーに残れます。'],
 'zh-CN':['点击菜单，展开环形菜单。','金币与装备钥匙碎片会随时间累积。暂无奖励时可跳过。','查看每日和每周任务，领取完成奖励。','查看成就记录并领取水晶。','在机库管理装备、随从和随从槽位。','研究永久强化项目并解锁技能。','不同副本提供不同奖励，可查看剩余次数。','在竞技场挑战其他玩家的机体。','查找或创建舰队。加入后可参加舰队任务。','查看补给和入场券，无需购买。','比较各玩家的关卡成绩。','重温战斗说明并查看随从图鉴。','查看机体属性和当前装备效果。','修改语言、音量和发射音效。','设置自动召唤首领、优先攻击首领与自动强化方式。','点击关卡标识，选择关卡并查看难度。','准备就绪！开始战斗，或完成引导后留在大厅。'],
 es:['Toca Menú para abrir la rueda.','El oro y los fragmentos de llave se acumulan con el tiempo. Si no hay nada, continúa.','Consulta las misiones diarias y semanales y recoge sus recompensas.','Revisa los logros y recoge cristales.','Gestiona el equipo, los aliados y sus espacios.','Investiga mejoras permanentes y desbloquea habilidades.','Consulta los premios y los intentos de cada mazmorra.','Enfréntate a las naves de otros jugadores.','Busca o crea una flota. Al unirte puedes hacer misiones de flota.','Explora suministros y entradas sin tener que comprar.','Compara tus marcas con las de otros jugadores.','Consulta de nuevo las instrucciones y la enciclopedia de aliados.','Revisa los atributos de tu nave y los efectos equipados.','Cambia el idioma, el volumen y el sonido de disparo.','Configura la invocación de jefes, su prioridad y las mejoras.','Toca el indicador de fase para elegir la fase y ver su dificultad.','Ya estás listo. Entra en combate o termina la guía y quédate aquí.'],
 fr:['Touchez le menu pour ouvrir la roue.','L’or et les fragments de clé s’accumulent avec le temps. S’il n’y a rien à récupérer, continuez.','Consultez les missions du jour et de la semaine et récupérez leurs récompenses.','Consultez les succès et récupérez vos cristaux.','Gérez l’équipement, les alliés et leurs emplacements.','Recherchez des améliorations permanentes et débloquez des compétences.','Consultez les récompenses et les tentatives restantes pour chaque donjon.','Affrontez les vaisseaux d’autres joueurs.','Trouvez ou créez une flotte. Une fois membre, participez aux missions de flotte.','Consultez les provisions et les tickets sans obligation d’achat.','Comparez vos records de niveau à ceux des autres joueurs.','Retrouvez les explications du combat et le codex des alliés.','Consultez les caractéristiques et les effets équipés de votre vaisseau.','Modifiez la langue, le volume et le son des tirs.','Réglez l’invocation et la priorité des boss, ainsi que le mode d’amélioration.','Touchez l’indicateur pour choisir un niveau et vérifier sa difficulté.','Tout est prêt ! Lancez un combat ou terminez le guide pour rester ici.'],
 de:['Tippe auf Menü, um das Rad zu öffnen.','Gold und Schlüsselfragmente sammeln sich mit der Zeit. Ist nichts bereit, gehe weiter.','Sieh dir tägliche und wöchentliche Missionen an und hole ihre Belohnungen ab.','Sieh dir deine Erfolge an und hole Kristalle ab.','Verwalte Ausrüstung, Verbündete und ihre Plätze.','Erforsche dauerhafte Verbesserungen und schalte Fähigkeiten frei.','Sieh dir die Belohnungen und verbleibenden Versuche pro Dungeon an.','Tritt gegen die Schiffe anderer Spieler an.','Suche oder gründe eine Flotte. Als Mitglied kannst du Flottenmissionen spielen.','Sieh dir Vorräte und Tickets an. Du musst nichts kaufen.','Vergleiche deine Stufenrekorde mit anderen Spielern.','Lies die Kampftipps und den Verbündetenkodex erneut.','Prüfe die Werte deines Schiffs und die ausgerüsteten Effekte.','Ändere Sprache, Lautstärke und Schussgeräusch.','Stelle die Bossbeschwörung, Bosspriorität und den Upgrade-Modus ein.','Tippe auf die Stufenanzeige, um Stufe und Schwierigkeit zu prüfen.','Du bist bereit. Starte einen Kampf oder beende die Einführung und bleib hier.'],
 pt:['Toque em Menu para abrir a roda.','Ouro e fragmentos de chave se acumulam com o tempo. Se não houver nada, avance.','Confira as missões diárias e semanais e resgate as recompensas.','Veja suas conquistas e resgate cristais.','Gerencie equipamentos, aliados e seus espaços.','Pesquise melhorias permanentes e desbloqueie habilidades.','Confira as recompensas e tentativas restantes de cada masmorra.','Enfrente as naves de outros jogadores.','Encontre ou crie uma frota. Após entrar, participe das missões da frota.','Confira suprimentos e ingressos sem precisar comprar.','Compare seus recordes de fase com os de outros jogadores.','Reveja as instruções de combate e o catálogo de aliados.','Confira os atributos da nave e os efeitos equipados.','Altere o idioma, o volume e o som dos disparos.','Configure a invocação automática, a prioridade de chefes e o modo de melhoria.','Toque no indicador para escolher uma fase e ver sua dificuldade.','Tudo pronto! Comece uma batalha ou termine o guia e fique aqui.'],
};
export function lobbyGuideDescription(step,locale){
 const row=LOBBY_GUIDE_STEPS[step];
 return locale==='ko'?row[3]:(stepsText[locale]?.[step]??row[4]);
}
