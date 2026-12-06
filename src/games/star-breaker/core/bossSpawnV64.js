export const BOSS_SPAWN_EDGE_GAP=1;
export function bossSideSpawn(origin,width,radius=52,sideRoll=Math.random(),turnRoll=Math.random()){
  return {
    x: sideRoll<.5 ? -radius-BOSS_SPAWN_EDGE_GAP : width+radius+BOSS_SPAWN_EDGE_GAP,
    y:origin.y,
    spiralDirection:turnRoll<.5 ? 1 : -1
  };
}
