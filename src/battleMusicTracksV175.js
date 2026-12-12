const names={
 ko:['기존 배경음','궤도 추격','이온 돌파','심우주 경보','별빛 질주','최후의 편대'],
 en:['Original score','Orbital Pursuit','Ion Breakthrough','Deep Space Alert','Starlight Run','Last Squadron'],
 ja:['従来のBGM','軌道追跡','イオン突破','深宇宙警報','星明かりの疾走','最後の編隊'],
 'zh-CN':['原版配乐','轨道追击','离子突围','深空警报','星光疾驰','最后的编队'],
 es:['Música original','Persecución orbital','Avance iónico','Alerta espacial','Carrera estelar','Último escuadrón'],
 fr:['Musique d’origine','Poursuite orbitale','Percée ionique','Alerte spatiale','Course stellaire','Dernier escadron'],
 de:['Originalmusik','Orbitale Jagd','Ionendurchbruch','Tiefenraumalarm','Sternenlauf','Letzte Staffel'],
 pt:['Trilha original','Perseguição orbital','Avanço iônico','Alerta espacial','Corrida estelar','Último esquadrão'],
};
const ui={
 ko:['전투 배경음','미리 듣기','미리 듣기 중지','미리 듣기를 재생하지 못했습니다.'],
 en:['Battle music','Preview','Stop preview','Could not play the preview.'],
 ja:['戦闘BGM','試聴','試聴を止める','試聴できませんでした。'],
 'zh-CN':['战斗音乐','试听','停止试听','无法播放试听。'],
 es:['Música de combate','Escuchar','Detener muestra','No se pudo reproducir.'],
 fr:['Musique de combat','Écouter','Arrêter l’extrait','Impossible de lire l’extrait.'],
 de:['Kampfmusik','Anhören','Vorschau stoppen','Vorschau konnte nicht abgespielt werden.'],
 pt:['Música de combate','Ouvir','Parar amostra','Não foi possível reproduzir a amostra.'],
};
export const BATTLE_MUSIC_IDS=Object.freeze([0,1,2,3,4,5]);
export const normalizeBattleMusic=v=>{const id=Number(v);return BATTLE_MUSIC_IDS.includes(id)?id:0;};
export const battleMusicName=(value,locale)=>(names[locale]??names.en)[normalizeBattleMusic(value)];
export const battleMusicLabels=locale=>ui[locale]??ui.en;
const decoded=new WeakMap();
export function loadBattleMusic(context,value){
 const id=normalizeBattleMusic(value);
 if(!id||!context)return Promise.resolve(null);
 let cache=decoded.get(context);
 if(!cache){cache=new Map();decoded.set(context,cache);}
 if(!cache.has(id)){
  const url=(import.meta.env?.BASE_URL||'/')+'battle-music-v175/'+String(id).padStart(2,'0')+'.ogg';
  cache.set(id,fetch(url).then(r=>{if(!r.ok)throw Error('Battle music unavailable');return r.arrayBuffer();})
   .then(data=>context.decodeAudioData(data)).catch(()=>{cache.delete(id);return null;}));
 }
 return cache.get(id);
}
export class LoopedBattleTrack {
 constructor(ctx,id,volume,output,onUnavailable=()=>{}){
  Object.assign(this,{ctx,id,volume,output,onUnavailable,running:false,serial:0,source:null,offset:0});
 }
 async start(){
  if(this.running)return;
  this.running=true;const serial=++this.serial,buffer=await loadBattleMusic(this.ctx,this.id);
  if(!this.running||serial!==this.serial||this.ctx.state==='closed')return;
  if(!buffer){this.running=false;this.onUnavailable();return;}
  try{
   const grain=this.ctx.createBufferSource(),gain=this.ctx.createGain(),now=this.ctx.currentTime;
   grain.buffer=buffer;grain.loop=true;grain.connect(gain);gain.connect(this.output);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(this.volume*.68,now+.10);
   grain.start(now,this.offset%buffer.duration);
   this.startedAt=now;this.gain=gain;this.source=grain;
  }catch{this.running=false;this.onUnavailable();}
 }
 setVolume(value){
  this.volume=value;
  if(this.gain&&this.ctx.state!=='closed')this.gain.gain.setTargetAtTime(value*.68,this.ctx.currentTime,.045);
 }
 pause(){
  this.running=false;this.serial++;
  const source=this.source,gain=this.gain;
  if(source){
   this.offset=(this.offset+Math.max(0,this.ctx.currentTime-this.startedAt))%source.buffer.duration;
   this.source=null;this.gain=null;
   try{source.stop();source.disconnect();gain?.disconnect();}catch{}
  }
 }
 stop(){this.pause();this.offset=0;}
}
