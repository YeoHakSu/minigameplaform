const entries={
 ko:['채팅','함대 채팅','로그인하고 함대에 가입하면 채팅할 수 있습니다.','대화를 불러오는 중입니다.','아직 메시지가 없습니다.','함대원에게 메시지 보내기','보내기','먼저 함대에 가입해 주세요.','메시지는 1~200자까지 보낼 수 있습니다.','잠시 뒤 다시 보내 주세요.','함대 채팅에 연결할 수 없습니다.','메시지를 보내지 못했습니다.'],
 en:['Chat','Fleet chat','Sign in and join a fleet to chat.','Loading messages…','No messages yet.','Message your fleet','Send','Join a fleet first.','Messages must be 1–200 characters.','Wait a moment before sending again.','Could not connect to fleet chat.','Could not send the message.'],
 ja:['チャット','艦隊チャット','ログインして艦隊に加入するとチャットできます。','メッセージを読み込み中…','メッセージはまだありません。','艦隊にメッセージを送る','送信','先に艦隊に加入してください。','メッセージは1～200文字で入力してください。','少し待ってからもう一度送信してください。','艦隊チャットに接続できませんでした。','メッセージを送信できませんでした。'],
 zh:['聊天','舰队聊天','登录并加入舰队后即可聊天。','正在加载消息…','暂无消息。','给舰队发送消息','发送','请先加入舰队。','消息须为 1–200 个字符。','请稍后再发送。','无法连接到舰队聊天。','消息发送失败。'],
 es:['Chat','Chat de flota','Inicia sesión y únete a una flota para chatear.','Cargando mensajes…','Aún no hay mensajes.','Escribe a tu flota','Enviar','Primero únete a una flota.','Escribe entre 1 y 200 caracteres.','Espera un momento antes de volver a enviar.','No se pudo conectar al chat.','No se pudo enviar el mensaje.'],
 fr:['Chat','Chat de flotte','Connectez-vous et rejoignez une flotte pour discuter.','Chargement des messages…','Aucun message pour le moment.','Écrivez à votre flotte','Envoyer','Rejoignez d’abord une flotte.','Saisissez entre 1 et 200 caractères.','Patientez avant de renvoyer un message.','Connexion au chat impossible.','Envoi du message impossible.'],
 de:['Chat','Flottenchat','Melde dich an und tritt einer Flotte bei, um zu chatten.','Nachrichten werden geladen…','Noch keine Nachrichten.','Schreib deiner Flotte','Senden','Tritt zuerst einer Flotte bei.','Nachrichten müssen 1–200 Zeichen lang sein.','Warte kurz, bevor du erneut sendest.','Verbindung zum Flottenchat fehlgeschlagen.','Nachricht konnte nicht gesendet werden.'],
 pt:['Chat','Chat da frota','Entre na sua conta e junte-se a uma frota para conversar.','Carregando mensagens…','Ainda não há mensagens.','Escreva para sua frota','Enviar','Primeiro, junte-se a uma frota.','Digite de 1 a 200 caracteres.','Aguarde um pouco antes de enviar novamente.','Não foi possível conectar ao chat.','Não foi possível enviar a mensagem.'],
};
export function fleetChatCopy(locale){
 const key=String(locale||'ko').toLowerCase().split(/[-_]/)[0];
 const [tab,title,guest,loading,empty,placeholder,send,join,length,rate,connection,sendError]=Object.hasOwn(entries,key)?entries[key]:entries.en;
 return {tab,title,guest,loading,empty,placeholder,send,join,length,rate,connection,sendError};
}
