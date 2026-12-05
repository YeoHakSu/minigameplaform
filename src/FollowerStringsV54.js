const languages=['ko','en','ja','zh','es','fr','de','pt'];
const rows={
 hint:['같은 칸을 다시 눌러 장착을 변경합니다.','Tap the same tile again to change placement.','同じ枠をもう一度押すと配置を変更できます。','再次点击同一个格子可调整配置。','Toca la misma casilla otra vez para cambiar la posición.','Touchez de nouveau la même case pour modifier le placement.','Tippe erneut auf dasselbe Feld, um die Platzierung zu ändern.','Toque novamente no mesmo espaço para alterar a posição.'],
 formation:['탄환은 내부층과 외부층을 통과하며 두 능력을 순차 적용합니다.','Shots apply the inner and outer abilities in order.','弾は内側と外側の能力を順に適用します。','子弹依次应用内外两层的能力。','Los disparos aplican en orden las habilidades interna y externa.','Les tirs appliquent les capacités interne et externe dans l’ordre.','Schüsse wenden die innere und äußere Fähigkeit nacheinander an.','Os disparos aplicam as habilidades interna e externa em sequência.'],
 pick:['장착할 슬롯','Equip in slot','装備スロット','装备槽位','Elegir ranura','Choisir un emplacement','Platz wählen','Escolher espaço'],
 empty:['빈 슬롯','Empty slot','空きスロット','空槽位','Ranura vacía','Emplacement vide','Freier Platz','Espaço vazio'],
 slot:['{slot}번 슬롯 · {unit}','Slot {slot} · {unit}','スロット{slot} · {unit}','槽位{slot} · {unit}','Ranura {slot} · {unit}','Emplacement {slot} · {unit}','Platz {slot} · {unit}','Espaço {slot} · {unit}'],
 unequip:['장착 해제','Unequip','装備解除','卸下','Desequipar','Déséquiper','Ablegen','Desequipar'],
 remove:['{slot}번 슬롯에서 {unit} 장착을 해제합니까?','Unequip {unit} from slot {slot}?','スロット{slot}から{unit}を外しますか？','从槽位{slot}卸下{unit}？','¿Desequipar a {unit} de la ranura {slot}?','Retirer {unit} de l’emplacement {slot} ?','{unit} von Platz {slot} ablegen?','Desequipar {unit} do espaço {slot}?'],
 replace:['부하 교체','Replace follower','配下を交代','替换随从','Reemplazar seguidor','Remplacer le compagnon','Begleiter ersetzen','Trocar seguidor'],
 swap:['{slot}번 슬롯의 {old}을(를) {unit}(으)로 교체합니까?','Replace {old} with {unit} in slot {slot}?','スロット{slot}の{old}を{unit}に交代しますか？','将槽位{slot}的{old}替换为{unit}？','¿Reemplazar a {old} por {unit} en la ranura {slot}?','Remplacer {old} par {unit} dans l’emplacement {slot} ?','{old} auf Platz {slot} durch {unit} ersetzen?','Trocar {old} por {unit} no espaço {slot}?'],
};
export function followerText(key,locale,args={}){const language=String(locale).split('-')[0];return rows[key][Math.max(0,languages.indexOf(language))].replace(/\{(\w+)\}/g,(_,name)=>args[name]??'');}
