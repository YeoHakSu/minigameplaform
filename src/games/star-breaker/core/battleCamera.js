// The camera changes only what is visible, not range, collision or enemy movement.
export function battleCamera(width,height){
  const scale=Math.min(.81,height*.45/(width*.55+72));
  return {scale,x:width*(1-scale)/2,y:height*(.55-scale/2)};
}
export function canvasToBattle(camera,x,y){
  return {x:(x-camera.x)/camera.scale,y:(y-camera.y)/camera.scale};
}
