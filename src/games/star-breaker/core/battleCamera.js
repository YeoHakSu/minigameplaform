// The camera changes only what is visible, not range, collision or enemy movement.
export function battleCamera(width,height){
  const scale=Math.min(.81,height*.45/(width*.55+72));
  return {scale,x:width*(1-scale)/2,y:height*(.55-scale/2)};
}
export function canvasToBattle(camera,x,y){
  return {x:(x-camera.x)/camera.scale,y:(y-camera.y)/camera.scale};
}

// The inverse render transform is the visible rectangle, even where the
// zoomed-out camera exposes empty space outside the old simulation box.
export function battleView(width,height,camera=battleCamera(width,height)){
  const a=canvasToBattle(camera,0,0),b=canvasToBattle(camera,width,height);
  return {left:a.x,top:a.y,right:b.x,bottom:b.y};
}
export function bodyInBattleView(body,view){
  const dx=Math.max(view.left-body.x,0,body.x-view.right);
  const dy=Math.max(view.top-body.y,0,body.y-view.bottom);
  return dx*dx+dy*dy<(body.radius||1)**2;
}
export const battleShotReach=view=>Math.hypot(view.right-view.left,view.bottom-view.top)+100;

export function spawnBeyondBattleView(view,side,along,radius,padding){
  const gap=radius+padding;
  const x=view.left+(view.right-view.left)*along,y=view.top+(view.bottom-view.top)*along;
  return [{x,y:view.top-gap},{x:view.right+gap,y},{x,y:view.bottom+gap},{x:view.left-gap,y}][side];
}
