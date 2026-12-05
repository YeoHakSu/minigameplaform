const languages=['ko','en','ja','zh-CN','es','fr','de','pt'];
const rows={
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
