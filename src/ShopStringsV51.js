const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const rows={
 productCount:['전체 상품 {n}개','All products · {n}','全商品 {n} 点','全部 {n} 件商品','Todos los productos · {n}','Tous les produits · {n}','Alle Artikel · {n}','Todos os produtos · {n}'],
 ownedGoldBoost:['보유 {n}개','Owned: {n}','所持 {n} 個','持有 {n} 个','En posesión: {n}','En stock : {n}','Vorrat: {n}','Em estoque: {n}'],
 ownedKeyFragments:['공용 조각 보유 {n}개','Shared fragments: {n}','共通の欠片の所持数：{n}','共用碎片：{n}','Fragmentos compartidos: {n}','Fragments partagés : {n}','Gemeinsame Fragmente: {n}','Fragmentos compartilhados: {n}'],
 reviewPurchase:['구매 확인','Review purchase','購入内容を確認','确认购买内容','Revisar compra','Vérifier l’achat','Kauf prüfen','Revisar compra'],
 chooseQuantity:['구매할 수량을 먼저 정합니다.','Choose the purchase quantity first.','購入する数量を選びます。','请先选择购买数量。','Elige primero la cantidad.','Choisissez d’abord la quantité.','Wähle zuerst die Menge.','Escolha primeiro a quantidade.'],

 all:["전체", "All", "すべて", "全部", "Todo", "Tout", "Alle", "Tudo"],
 followers:["부하", "Followers", "部下", "部下", "Aliados", "Alliés", "Gefolge", "Aliados"],
 equipment:["장비", "Gear", "装備", "装备", "Equipo", "Équipement", "Ausrüstung", "Equipamento"],
 battle:["전투", "Battle", "戦闘", "战斗", "Combate", "Combat", "Kampf", "Combate"],
 research:["연구", "Research", "研究", "研究", "Investigación", "Recherche", "Forschung", "Pesquisa"],
 chosenFollower:["선택 기본 부하", "Chosen basic follower", "基本部下を選択", "自选基础部下", "Aliado básico a elección", "Allié de base au choix", "Grundeinheit nach Wahl", "Aliado básico à escolha"],
 relicSmall:["장비 열쇠 조각 {n}개","{n} equipment key fragments","装備の鍵の欠片 {n}個","{n} 个装备钥匙碎片","{n} fragmentos de llave de equipo","{n} fragments de clé d’équipement","{n} Ausrüstungsschlüsselfragmente","{n} fragmentos de chave de equipamento"],
 relic:["장비 열쇠 조각 {n}개","{n} equipment key fragments","装備の鍵の欠片 {n}個","{n} 个装备钥匙碎片","{n} fragmentos de llave de equipo","{n} fragments de clé d’équipement","{n} Ausrüstungsschlüsselfragmente","{n} fragmentos de chave de equipamento"],
 startGold:["시작 골드 +100", "Starting gold +100", "開始ゴールド +100", "初始金币 +100", "Oro inicial +100", "Or de départ +100", "Startgold +100", "Ouro inicial +100"],
 startGoldLarge:["시작 골드 +300", "Starting gold +300", "開始ゴールド +300", "初始金币 +300", "Oro inicial +300", "Or de départ +300", "Startgold +300", "Ouro inicial +300"],
 researchTime:["연구 가속 30초", "30s research boost", "研究加速30秒", "研究加速 30 秒", "Acelerar investigación 30 s", "Accélération de recherche : 30 s", "Forschung um 30 s beschleunigen", "Acelerar pesquisa em 30 s"],
 packEffect:["장비 {n}회 뽑기 분량","Enough for {n} gear draws","装備抽選 {n}回分","可抽取装备 {n} 次","Para {n} extracciones de equipo","De quoi effectuer {n} tirages d’équipement","Reicht für {n} Ausrüstungsziehungen","Suficiente para {n} sorteios de equipamento"],
 battleEffect:["일반 전투 1회당 1개 사용 · 큰 보급품 우선","One used per regular battle · largest first","通常戦闘1回につき1個を消費・大きい補給品優先","每场普通战斗消耗一个 · 优先使用大份","Uno por combate normal · primero el mayor","Un par combat normal · bonus le plus élevé d’abord","Eins pro normalem Kampf · größter zuerst","Um por batalha normal · maior primeiro"],
 researchEffect:["진행 중인 연구 30초 단축", "Reduce active research by 30s", "進行中の研究を30秒短縮", "将当前研究缩短 30 秒", "Reduce 30 s de investigación activa", "Retire 30 s à la recherche en cours", "Laufende Forschung um 30 s verkürzen", "Reduz a pesquisa ativa em 30 s"],
 researchUnavailable:["진행 중인 연구가 30초 이상 남아 있어야 구매할 수 있습니다.", "Requires active research with at least 30s left.", "進行中の研究が残り30秒以上あると購入できます。", "购买需要当前研究剩余至少 30 秒。", "Requiere al menos 30 s de investigación activa.", "Nécessite une recherche avec au moins 30 s restantes.", "Nur bei laufender Forschung mit mindestens 30 s Restzeit.", "Exige uma pesquisa ativa com pelo menos 30 s restantes."],
 dailyLeft:["오늘 {n}/{total}회 남음", "Today: {n}/{total} left", "本日残り {n}/{total} 回", "今日剩余 {n}/{total} 次", "Hoy: quedan {n}/{total}", "Aujourd’hui : reste {n}/{total}", "Heute: {n}/{total} übrig", "Hoje: restam {n}/{total}"],
 uncapped:["일일 제한 없음", "No daily limit", "一日の上限なし", "无每日上限", "Sin límite diario", "Pas de limite par jour", "Kein Tageslimit", "Sem limite diário"],
 categories:['상점 분류','Shop categories','ショップの分類','商店分类','Categorías de tienda','Catégories de boutique','Shop-Kategorien','Categorias da loja'],
 products:['상품 목록','Product list','商品一覧','商品列表','Lista de productos','Liste des articles','Produktliste','Lista de produtos'],
 selectedQuantity:['선택 수량','Selected quantity','選択した数量','所选数量','Cantidad seleccionada','Quantité sélectionnée','Gewählte Menge','Quantidade selecionada'],
 confirmationHint:['구매 확인창에서 확정','Confirm in the purchase dialog','確認画面で購入を確定','在确认窗口完成购买','Confirma en el diálogo de compra','Confirmez dans la fenêtre d’achat','Im Kaufdialog bestätigen','Confirme na janela de compra'],
 stockParts:['보유 {n}개','Owned: {n}','所持：{n}個','持有 {n} 件','En posesión: {n}','En stock : {n}','Vorrat: {n}','Em estoque: {n}'],
 pickFollower:['기본 부하 선택','Choose a basic follower','基本部隊を選ぶ','选择基础部下','Elige un aliado básico','Choisir un allié de base','Grundeinheit wählen','Escolha um aliado básico'],
 randomUnit:['기본 부하 무작위 지급','Receive a random basic follower','基本部下をランダムに獲得','随机获得基础部下','Recibe un aliado básico al azar','Recevez un allié de base aléatoire','Zufällige Grundeinheit erhalten','Receba um aliado básico aleatório'],

 ticket:['부하 경험치권 {xp}','Follower EXP ticket · {xp}','味方EXP券 · {xp}','部下经验券 · {xp}','Vale de EXP de aliado · {xp}','Ticket d’EXP d’allié · {xp}','Einheiten-EP-Ticket · {xp}','Bilhete de EXP de aliado · {xp}'],
 stock:['보유 {n}장','Owned: {n}','所持：{n}枚','持有 {n} 张','En posesión: {n}','En stock : {n}','Vorrat: {n}','Em estoque: {n}'],
 stockHelp:['격납고에서 부하를 골라 사용','Choose a follower in the hangar to use it','格納庫で味方を選んで使用','在机库选择部下后使用','Elige un aliado en el hangar','Choisissez un allié dans le hangar','Im Hangar einer Einheit zuweisen','Selecione um aliado no hangar'],
 xpTitle:['부하 경험치권','Follower EXP tickets','味方EXP券','部下经验券','Vales de EXP de aliado','Tickets d’EXP d’allié','Einheiten-EP-Tickets','Bilhetes de EXP de aliado'],
 minus:['수량 줄이기','Decrease quantity','数量を減らす','减少数量','Reducir cantidad','Réduire la quantité','Menge verringern','Reduzir quantidade'],
 plus:['수량 늘리기','Increase quantity','数量を増やす','增加数量','Aumentar cantidad','Augmenter la quantité','Menge erhöhen','Aumentar quantidade'],
 quantity:['수량 {n}개','Quantity: {n}','数量：{n}個','数量：{n} 件','Cantidad: {n}','Quantité : {n}','Menge: {n}','Quantidade: {n}'],
 buy:['구매','Buy','購入','购买','Comprar','Acheter','Kaufen','Comprar'],
 title:['상품 구매','Buy item','商品を購入','购买商品','Comprar artículo','Acheter l’article','Artikel kaufen','Comprar item'],
 prices:['개당 ◇ {gold}','◇ {gold} each','1個 ◇ {gold}','单价 ◇ {gold}','◇ {gold} por unidad','◇ {gold} par unité','◇ {gold} pro Stück','◇ {gold} por unidade'],
 total:['총 ◇ {gold}','Total ◇ {gold}','合計 ◇ {gold}','合计 ◇ {gold}','Total ◇ {gold}','Total ◇ {gold}','Gesamt ◇ {gold}','Total ◇ {gold}'],
 confirm:['{item} × {n} · 총 골드 {gold}','{item} × {n} · Total: {gold} gold','{item} × {n} · 合計 {gold} ゴールド','{item} × {n} · 合计 {gold} 金币','{item} × {n} · Total: {gold} de oro','{item} × {n} · Total : {gold} or','{item} × {n} · Gesamt: {gold} Gold','{item} × {n} · Total: {gold} de ouro'],
 bought:['{item} × {n} 구매 완료','Purchased {item} × {n}','{item} × {n} を購入しました','已购买 {item} × {n}','Has comprado {item} × {n}','Achat effectué : {item} × {n}','Gekauft: {item} × {n}','Compra concluída: {item} × {n}'],
 failed:['골드 또는 구매 한도가 달라졌습니다. 수량을 다시 선택하세요.','Your gold or purchase limit changed. Choose the quantity again.','所持ゴールドまたは購入上限が変わりました。数量を選び直してください。','金币或购买限额已变化，请重新选择数量。','El oro disponible o el límite cambió. Vuelve a elegir la cantidad.','Votre or disponible ou la limite a changé. Choisissez de nouveau la quantité.','Goldbestand oder Kauflimit hat sich geändert. Wähle die Menge erneut.','O saldo ou o limite de compra mudou. Selecione a quantidade novamente.'],
 use:['경험치권 사용','Use EXP ticket','EXP券を使う','使用经验券','Usar vale de EXP','Utiliser le ticket d’EXP','EP-Ticket verwenden','Usar bilhete de EXP'],
 apply:['{unit}에게 경험치 {xp}를 지급합니다. 경험치권 1장을 사용합니다.','Give {unit} {xp} EXP and spend 1 ticket.','{unit}に{xp} EXPを付与し、券を1枚消費します。','向 {unit} 提供 {xp} 经验并消耗 1 张经验券。','Otorga {xp} EXP a {unit} y gasta 1 vale.','Donne {xp} EXP à {unit} et utilise 1 ticket.','{unit} erhält {xp} EP; verbraucht 1 Ticket.','Concede {xp} EXP a {unit} e gasta 1 bilhete.'],
 useButton:['+{xp} 경험치 적용','Apply +{xp} EXP','+{xp} EXPを付与','增加 {xp} 经验','Aplicar +{xp} EXP','Attribuer +{xp} EXP','+{xp} EP anwenden','Aplicar +{xp} EXP']
};
export function shopText(key,locale,values={}){
 const index=Math.max(0,languages.indexOf(locale));
 const row=rows[key];
 return row[index].replace(/\{([a-z]+)\}/g,(_,name)=>String(values[name]??''));
}
