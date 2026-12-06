// Local copy for the isolated mission screen. Order matches the game language picker.
const locales=['ko','en','ja','zh-CN','es','fr','de','pt'];
const rows=[
['빛나는 보급 상자','Glowing supply crates','光る補給箱','发光补给箱','Cajas de suministros brillantes','Caisses de ravitaillement lumineuses','Leuchtende Vorratskisten','Caixas de suprimentos luminosas'],
['빛나는 상자를 세 개 중에서 두 번 고르세요.','Pick the glowing crate from three, twice.','3つの箱から光る箱を2回選びます。','从三个箱子中选出发光的箱子两次。','Elige la caja brillante entre tres, dos veces.','Choisissez deux fois la caisse lumineuse parmi trois.','Wähle zweimal die leuchtende von drei Kisten.','Escolha duas vezes a caixa luminosa entre três.'],
['노출된 약점','Exposed weak point','露出した弱点','暴露的弱点','Punto débil expuesto','Point faible exposé','Offene Schwachstelle','Ponto fraco exposto'],
['장갑이 열릴 때 노출된 약점을 세 번 명중시키세요.','Hit the exposed weak point three times when the armor opens.','装甲が開いたとき、露出した弱点に3回当てます。','装甲打开时，击中暴露的弱点三次。','Acierta tres veces en el punto débil cuando se abra el blindaje.','Touchez trois fois le point faible quand le blindage s’ouvre.','Triff die Schwachstelle dreimal bei geöffneter Panzerung.','Acerte três vezes o ponto fraco quando a blindagem se abrir.'],
['이중 영역 표적','Dual-ring target','二重リングの標的','双环目标','Objetivo de doble anillo','Cible à deux anneaux','Doppelring-Ziel','Alvo de dois anéis'],
['두 훈련 영역이 모두 열려 있는 방향으로 발사해 표적을 파괴하세요.','Fire through openings in both training rings to destroy the target.','両方の訓練リングが開いた方向に撃ち、標的を破壊します。','沿两个训练环都打开的方向射击，摧毁目标。','Dispara por las aberturas de ambos anillos para destruir el objetivo.','Tirez à travers les ouvertures des deux anneaux pour détruire la cible.','Feuere durch beide Ringöffnungen, um das Ziel zu zerstören.','Dispare pelas aberturas dos dois anéis para destruir o alvo.'],
['보급 드론 호위','Supply drone escort','補給ドローン護衛','补给无人机护航','Escolta de drones de suministros','Escorte de drones de ravitaillement','Eskorte für Versorgungsdrohnen','Escolta de drones de suprimentos'],
['습격을 막아 드론 세 기 중 두 기 이상을 지키세요.','Intercept attacks and protect at least two of the three drones.','襲撃を迎撃し、3機中2機以上を守ります。','拦截袭击，保护至少两架无人机。','Intercepta los ataques y protege al menos a dos de los tres drones.','Interceptez les attaques et protégez au moins deux des trois drones.','Fange Angriffe ab und schütze mindestens zwei der drei Drohnen.','Intercepte os ataques e proteja pelo menos dois dos três drones.'],
['긴급 기체 수리','Emergency ship repair','緊急機体修理','紧急机体维修','Reparación de emergencia','Réparation d’urgence','Notfallreparatur','Reparo de emergência'],
['습격을 두 번 막고 수리율을 100%까지 채우세요.','Intercept two attacks and reach 100% repair.','襲撃を2回迎撃し、修理率を100%にします。','拦截两次袭击，并使维修进度达到 100%。','Intercepta dos ataques y completa la reparación al 100 %.','Interceptez deux attaques et atteignez 100 % de réparation.','Fange zwei Angriffe ab und schließe die Reparatur zu 100 % ab.','Intercepte dois ataques e complete 100% do reparo.'],
['시작','Start','開始','开始','Iniciar','Commencer','Starten','Iniciar'],
['제한 시간','Time limit','制限時間','限时','Tiempo límite','Temps imparti','Zeitlimit','Limite de tempo'],
['시간은 멈추지 않습니다.','The timer keeps running.','タイマーは止まりません。','计时器不会暂停。','El cronómetro no se detiene.','Le chronomètre ne s’arrête pas.','Der Timer läuft weiter.','O cronômetro não para.'],
['던전 목록으로','Back to dungeons','ダンジョン一覧へ','返回地下城列表','Volver a mazmorras','Retour aux donjons','Zurück zu den Dungeons','Voltar às masmorras'],
['도전 포기','Abandon challenge','挑戦を中止','放弃挑战','Abandonar desafío','Abandonner le défi','Herausforderung abbrechen','Abandonar desafio'],
['보급 상자 {n}','Supply crate {n}','補給箱 {n}','补给箱 {n}','Caja {n}','Caisse {n}','Kiste {n}','Caixa {n}'],
['빛나는 상자','Glowing crate','光る箱','发光箱','Caja brillante','Caisse lumineuse','Leuchtende Kiste','Caixa luminosa'],
['약점 위치 {n}','Weak point {n}','弱点位置 {n}','弱点位置 {n}','Punto débil {n}','Point faible {n}','Schwachstelle {n}','Ponto fraco {n}'],
['노출됨','Exposed','露出中','已暴露','Expuesto','Exposé','Offen','Exposto'],
['장갑 닫힘','Armor closed','装甲閉鎖','装甲关闭','Blindaje cerrado','Blindage fermé','Panzerung geschlossen','Blindagem fechada'],
['드론 {n}','Drone {n}','ドローン {n}','无人机 {n}','Dron {n}','Drone {n}','Drohne {n}','Drone {n}'],
['습격 접근','Incoming attack','襲撃接近','袭击来临','Ataque entrante','Attaque imminente','Angriff im Anflug','Ataque iminente'],
['대기','Stand by','待機','待命','En espera','En attente','Bereit','Em espera'],
['파괴됨','Destroyed','破壊','已摧毁','Destruido','Détruit','Zerstört','Destruído'],
['생존 드론','Drones alive','生存ドローン','幸存无人机','Drones activos','Drones en vie','Intakte Drohnen','Drones ativos'],
['수리하기','Repair','修理する','维修','Reparar','Réparer','Reparieren','Reparar'],
['공격 막기','Intercept','迎撃する','拦截','Interceptar','Intercepter','Abfangen','Interceptar'],
['기체 내구도','Ship integrity','機体耐久度','机体耐久度','Integridad de la nave','Intégrité du vaisseau','Schiffsintegrität','Integridade da nave'],
['수리율','Repair progress','修理率','维修进度','Progreso de reparación','Progression de la réparation','Reparaturfortschritt','Progresso do reparo'],
['차단 성공','Interceptions','迎撃成功','拦截成功','Intercepciones','Interceptions','Abgefangene Angriffe','Interceptações'],
['위쪽으로 발사','Fire upward','上に発射','向上射击','Disparar arriba','Tirer vers le haut','Nach oben feuern','Disparar para cima'],
['오른쪽으로 발사','Fire right','右に発射','向右射击','Disparar a la derecha','Tirer à droite','Nach rechts feuern','Disparar para a direita'],
['아래쪽으로 발사','Fire downward','下に発射','向下射击','Disparar abajo','Tirer vers le bas','Nach unten feuern','Disparar para baixo'],
['왼쪽으로 발사','Fire left','左に発射','向左射击','Disparar a la izquierda','Tirer à gauche','Nach links feuern','Disparar para a esquerda'],
['안쪽 영역','Inner ring','内側リング','内环','Anillo interior','Anneau intérieur','Innenring','Anel interno'],
['바깥 영역','Outer ring','外側リング','外环','Anillo exterior','Anneau extérieur','Außenring','Anel externo'],
['표적','Target','標的','目标','Objetivo','Cible','Ziel','Alvo'],
['훈련용 슬롯 대여 · 보유 장비 불필요','Training slots provided. No equipment needed.','訓練用スロットを貸し出します。装備は不要です。','提供训练槽位，不需要装备。','Se prestan ranuras de entrenamiento. No se requiere equipo.','Emplacements d’entraînement fournis. Aucun équipement requis.','Trainingsplätze werden gestellt. Keine Ausrüstung nötig.','Espaços de treino inclusos. Não é preciso equipamento.'],
['명중!','Hit!','命中！','命中！','¡Impacto!','Touché !','Treffer!','Acertou!'],
['적 장갑이 열릴 때만 명중합니다.','Wait for the armor to open.','装甲が開くまで待ちます。','等待装甲打开。','Espera a que se abra el blindaje.','Attendez que le blindage s’ouvre.','Warte, bis sich die Panzerung öffnet.','Espere a blindagem se abrir.'],
['두 영역을 모두 통과하지 못했습니다.','The shot did not cross both open rings.','両方の開いたリングを通過できませんでした。','炮弹未能通过两个打开的环。','El disparo no cruzó ambos anillos abiertos.','Le tir n’a pas traversé les deux anneaux ouverts.','Der Schuss ging nicht durch beide offenen Ringe.','O disparo não cruzou os dois anéis abertos.'],
['빛나지 않은 상자를 선택했습니다.','You picked a crate that was not glowing.','光っていない箱を選びました。','你选了一个没有发光的箱子。','Elegiste una caja que no brillaba.','Vous avez choisi une caisse qui ne brillait pas.','Du hast eine Kiste gewählt, die nicht leuchtete.','Você escolheu uma caixa que não estava brilhando.'],
['지켜야 할 드론이 부족합니다.','Too few drones survived.','護衛対象のドローンが不足しています。','幸存的无人机过少。','Sobrevivieron muy pocos drones.','Trop peu de drones ont survécu.','Zu wenige Drohnen haben überlebt.','Poucos drones sobreviveram.'],
['수리 중인 기체가 파괴되었습니다.','The ship under repair was destroyed.','修理中の機体が破壊されました。','维修中的机体已被摧毁。','La nave que reparabas fue destruida.','Le vaisseau en réparation a été détruit.','Das Schiff wurde während der Reparatur zerstört.','A nave em reparo foi destruída.']
];
const byKey=new Map(rows.map(row=>[row[0],row]));
export function challengeCopy(key,locale,n){
 const row=byKey.get(key),index=locales.indexOf(locale);
 return String(row?.[index]??key).replace('{n}',n??'');
}
