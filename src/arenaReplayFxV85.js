// Display-only FX. Replay frames remain the source of truth for HP and outcomes.
const SIDES = ['first', 'second'];
const PARALLEL = new Set(['red', 'carpet', 'cross', 'multiply', 'seekvolley']);
const FLIGHT = .4;
const FLASH = .29;
const finite = Number.isFinite;
const isPoint = p => finite(p?.x) && finite(p?.y);
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const mix = (a, b, p) => a + (b - a) * p;

function laneCount(shot, resolveLaneCount) {
  const reported = shot.projectileCount ?? shot.lanes ?? resolveLaneCount?.(shot);
  if (finite(reported)) return clamp(Math.floor(reported), 1, 3);
  return shot.modules?.some?.(id => PARALLEL.has(id)) ? 2 : 1;
}

function fromShipEdge(from, to, along) {
 const distance = Math.hypot(to.x-from.x,to.y-from.y);
 const ratio = distance > .01 ? Math.min(along/distance,.3) : 0;
 return {x:mix(from.x,to.x,ratio),y:mix(from.y,to.y,ratio)};
}

function launchTime(shot, earlier, later, orbitPeriod, startAngle) {
 if (finite(shot.launchAt)) return shot.launchAt;
 if (!finite(orbitPeriod) || orbitPeriod<=0) return earlier;
 // Reconstruct the sub-frame launch time from its recorded position. Shots in
 // the replay hold the exact origin even though the UI samples only at 10 Hz.
 const direction = shot.side==='first'?1:-1;
 const turn = 2*Math.PI;
 const radians = Math.atan2(direction*shot.from.y,direction*shot.from.x)-startAngle;
 const lap = ((radians%turn)+turn)%turn*orbitPeriod/turn;
 const nearest = lap + Math.round(((earlier+later)/2-lap)/orbitPeriod)*orbitPeriod;
 return nearest>=earlier-.001 && nearest<=later+.001 ? clamp(nearest,earlier,later) : earlier;
}

export function buildArenaReplayFx(frames, {resolveLaneCount,orbitPeriod}={}) {
 const shots = [], impacts = [];
 const initial=frames?.[0]?.first;
 const startAngle=isPoint(initial)?Math.atan2(initial.y,initial.x):Math.PI/2;
 for (let i=0; i<(frames?.length??0); i++) {
  const frame=frames[i], previous=frames[i-1];
  if (!finite(frame?.time)) continue;
  (frame.shots??[]).forEach((shot, j) => {
   if (!SIDES.includes(shot.side) || !isPoint(shot.from) || !isPoint(shot.to)) return;
   const count = laneCount(shot, resolveLaneCount);
   const start = launchTime(shot,previous?.time??frame.time,frame.time,orbitPeriod,startAngle);
   const end = finite(shot.impactAt) && shot.impactAt>start ? shot.impactAt : start+FLIGHT;
   const target=fromShipEdge(shot.to,shot.from,.095);
   if (shot.damage===0) {
    const angle=Math.atan2(shot.to.y-shot.from.y,shot.to.x-shot.from.x);
    target.x-=Math.sin(angle)*.23;
    target.y+=Math.cos(angle)*.23;
   }
   const contacts=Array.isArray(shot.contacts)&&shot.contacts.length>0&&shot.contacts.length<=7&&shot.contacts.every(isPoint)?shot.contacts.map(p=>({x:shot.to.x+p.x,y:shot.to.y+p.y})):null;
   shots.push({id:`${i}:${j}`, side:shot.side, from:fromShipEdge(shot.from, shot.to, .13),
    to:target, start, end, count:contacts?.length??count, contacts, visualId:shot.modules?.at?.(-1)??null});
  });
  if (previous) for (const target of SIDES) {
   const before=previous[target]?.hp, after=frame[target]?.hp, point=frame[target];
   if (!finite(before) || !finite(after) || before-after <= .00001 || !isPoint(point)) continue;
   impacts.push({id:`${i}:${target}`,start:frame.time,
    side:target==='first'?'second':'first', pos:{x:point.x,y:point.y}, damage:before-after});
  }
 }
 return {shots:shots.sort((a,b)=>a.start-b.start),impacts};
}

function upperBound(items, time) {
 let lo=0, hi=items.length;
 while (lo<hi) {
  const mid=(lo+hi)>>1;
  if (items[mid].start<=time) lo=mid+1;
  else hi=mid;
 }
 return lo;
}

export function sampleArenaReplayFx(timeline,time) {
 const missiles = [], flashes = [];
 for (let i=upperBound(timeline.shots,time)-1; i>=0; i--) {
  const shot=timeline.shots[i];
  if (shot.start<time-1) break;
  if (time>=shot.end) continue;
  const t=clamp((time-shot.start)/(shot.end-shot.start),0,1);
  const angle=Math.atan2(shot.to.y-shot.from.y,shot.to.x-shot.from.x);
  for(let lane=0;lane<shot.count;lane++) {
   const target=shot.contacts?.[lane]??shot.to;
   const laneAngle=Math.atan2(target.y-shot.from.y,target.x-shot.from.x);
   const spread=shot.contacts?Math.sin(Math.PI*t):.72+.28*Math.sin(Math.PI*t);
   const gap=(lane-(shot.count-1)/2)*.09*spread;
   missiles.push({key:`${shot.id}:${lane}`, side:shot.side,angle:shot.contacts?laneAngle:angle,t,visualId:shot.visualId,
    x:mix(shot.from.x,target.x,t)-Math.sin(angle)*gap,
    y:mix(shot.from.y,target.y,t)+Math.cos(angle)*gap});
  }
  if(missiles.length>=30) break;
 }
 for (let i=upperBound(timeline.impacts,time)-1; i>=0; i--) {
  const impact=timeline.impacts[i], t=(time-impact.start)/FLASH;
  if(t>=1) break;
  flashes.push({...impact,t});
  if(flashes.length>=6) break;
 }
 return {missiles,flashes};
}

export const ARENA_REPLAY_IMPACT_TAIL = FLASH;
