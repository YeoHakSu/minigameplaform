// The main ship view is the midpoint; the follower management tab is independent.
export function hangarSwipeV116(section,direction){
 if(direction!==1&&direction!==-1)return section;
 if(section==='relics')return direction===-1?null:section;
 if(section==='slots')return direction===1?null:section;
 return direction===1?'relics':'slots';
}
