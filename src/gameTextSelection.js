const gameSurface='#root,.sr93-follower-picker-layer,[data-skill-inspect]';
const editable='input,textarea,select,[contenteditable]:not([contenteditable="false"])';

export function preventGameTextSelection(event) {
 const target=event.target;
 const element=target?.nodeType===3?target.parentElement:target;
 if(!element?.closest?.(gameSurface)||element.isContentEditable||element.closest(editable))return;
 event.preventDefault();
}
