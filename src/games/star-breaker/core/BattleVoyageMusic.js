import SpaceMusic from './SpaceMusic.js';

// Original battle score: departure, rising drive, a breather, then a push.
// One palette follows the run, at real audio time rather than game speed.
const score = [
 [50,57,60,64], [46,53,57,60], [53,60,64,67], [48,55,62,64],
 [50,57,64,65], [46,53,60,62], [53,60,64,69], [48,55,62,67],
 [55,62,65,69], [46,53,57,62], [53,60,64,67], [48,55,60,62],
 [50,57,60,64], [46,53,60,65], [55,62,65,69], [48,55,62,64],
];
const motifs = [
 [[0,2],[5,3],[10,1]], [[2,2],[8,1],[13,0]], [[0,1],[6,3],[11,2]], [[3,1],[9,0]],
 [[0,3],[3,2],[7,1],[12,2]], [[2,2],[6,3],[10,1],[14,0]], [[0,1],[4,2],[9,3],[13,2]], [[0,2],[7,1],[12,3]],
 [[1,2],[10,3]], [[3,3],[12,1]], [[0,1],[7,2]], [[5,1],[13,0]],
 [[0,3],[4,2],[7,1],[11,3],[14,2]], [[0,2],[5,3],[9,1],[12,2]], [[1,3],[4,2],[8,1],[12,3],[15,2]], [[0,2],[6,3],[10,1],[14,0]],
].map(bar=>new Map(bar));
const phaseData = [
 {phase:'departure',tempo:91,drive:.30},
 {phase:'advance',tempo:99,drive:.66},
 {phase:'breather',tempo:93,drive:.24},
 {phase:'push',tempo:106,drive:.84},
];
export function voyageCue(step, boss=false){
 const bar=Math.floor(step/16)%16, {phase,tempo,drive}=phaseData[Math.floor(bar/4)];
 return {bar,phase,tempo:tempo+(boss?4:0),drive:Math.min(1,drive+(boss?.13:0))};
}

export default class BattleVoyageMusic extends SpaceMusic{
 schedule(){
  if(!this.running||this.ctx.state!=='running')return;
  const now=this.ctx.currentTime;
  if(this.next<now-.1)this.next=now+.05;
  let limit=0;
  while(this.next<now+.17&&limit++<16){
   if(this.step%16===0||!this.scene)this.scene=this.status();
   const target=voyageCue(this.step,this.scene.boss),tempo=(this.tempo??target.tempo);
   this.tempo=tempo+(target.tempo-tempo)*.06;
   const dt=60/this.tempo/4;
   this.playVoyage(this.step,this.next,dt,target);
   this.next+=dt;
   this.step++;
  }
 }
 playVoyage(step,t,dt,{bar,phase,drive}){
  const at=step%16, chord=score[bar], root=chord[0], rest=phase==='breather';
  if(at===0) {
   chord.forEach((n,i)=>{
    this.tone(n,t+dt*.12*i,dt*15.5,.041,'triangle',dt*3.1,760,i%2?3:-3);
    if(i<3)this.tone(n+12,t+dt*.15*i,dt*15.1,.021,'sine',dt*4.2);
   });
  }
  if(at===0||at===8||drive>.55&&[6,12,14].includes(at)){
   const bass=root-12+(at===6||at===14?7:0);
   this.tone(bass,t,dt*(rest?4.1:2.8),.062+drive*.08,'triangle',dt*.2,540);
   if(at%8===0)this.tone(bass-12,t,dt*2.8,.052,'sine',dt*.2);
  }
  const note=motifs[bar].get(at);
  if(note!==undefined){
   const lead=chord[note]+12;
   this.tone(lead,t,dt*(rest?4.5:3.1),.112+drive*.027,'triangle',.045,1950);
   this.tone(lead+12,t+dt*.1,dt*1.7,.032,'sine',.022);
   this.tone(lead,t+dt*2.8,dt*3.7,.018,'sine',.08);
  }
  if(!rest&&(at===0||at===8||drive>.55&&[4,11,14].includes(at))) this.drum(t,'kick',.095+drive*.075);
  if(drive>.55&&(at===4||at===12)) this.drum(t,'snare',.028+drive*.04);
  if(drive>.47&&[2,6,10,14].includes(at)) this.drum(t,'hat',.009+drive*.012);
  if(drive>.69&&[1,3,5,9,11,13].includes(at)){
   this.tone(chord[(at>>1)%4]+24,t,dt*1.5,.028+drive*.02,'sine',.024);
  }
 }
}
