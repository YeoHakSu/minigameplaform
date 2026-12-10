import {bodyInBattleView,spawnBeyondBattleView} from './battleCamera.js';

export function bossEntrySpawn(view,radius,sideRoll=Math.random(),positionRoll=Math.random(),turnRoll=Math.random()){
  const side=Math.min(3,Math.floor(sideRoll*4));
  return {
    ...spawnBeyondBattleView(view,side,.22+.56*positionRoll,radius,58),
    spiralDirection:turnRoll<.5?1:-1,
    enteringView:true,
  };
}

// First visible contact splits the frame: straight outside, spiral inside.
// Search along the frame step, including the round silhouette at a corner.
export function advanceBossEntry(boss,origin,view,motion){
  if(!boss.enteringView||!view||motion<=0)return motion;
  if(bodyInBattleView(boss,view)){finishEntry(boss,origin,view);return motion;}
  const dx=origin.x-boss.x,dy=origin.y-boss.y,len=Math.hypot(dx,dy);
  if(!len)return 0;
  const startX=boss.x,startY=boss.y,ux=dx/len,uy=dy/len;
  const step=Math.min(len,motion),end=at(step);
  if(!bodyInBattleView(end,view)){boss.x=end.x;boss.y=end.y;return 0;}
  let lo=0,hi=step;
  for(let j=0;j<20;j++){
    const mid=(lo+hi)/2;
    if(bodyInBattleView(at(mid),view))hi=mid;
    else lo=mid;
  }
  const edge=at(hi);boss.x=edge.x;boss.y=edge.y;finishEntry(boss,origin,view);
  return motion-hi;

  function at(d){return {x:startX+ux*d,y:startY+uy*d,radius:boss.radius};}
}


// Both turns are random candidates. At a skewed edge, bank toward the screen
// instead of immediately turning back out when the first pixels appear.
function finishEntry(boss,origin,view){
  const nx=boss.x-Math.max(view.left,Math.min(view.right,boss.x));
  const ny=boss.y-Math.max(view.top,Math.min(view.bottom,boss.y));
  const rx=boss.x-origin.x,ry=boss.y-origin.y;
  if((-ry*nx+rx*ny)*boss.spiralDirection>1e-6)boss.spiralDirection*=-1;
  boss.enteringView=false;
}
