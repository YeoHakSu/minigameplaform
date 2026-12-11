const urls=[
 new URL('./assets/projectile-sfx/01.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/02.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/03.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/04.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/05.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/06.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/07.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/08.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/09.wav',import.meta.url).href,
 new URL('./assets/projectile-sfx/10.wav',import.meta.url).href,
];
const ko=['클래식 발사','부드러운 발사','짧은 블립','가벼운 핍','둥근 팝','밝은 발사','낮은 발사','드라이 칙','작은 휙','모던 발사'];
const en=['Classic pew','Soft piu','Short blip','Light pip','Round pop','Bright pew','Low pew','Dry chik','Tiny fwit','Modern pew'];
export const PROJECTILE_SFX=Object.freeze(urls.map((url,i)=>Object.freeze({id:i+1,url,ko:ko[i],en:en[i]})));
export function normalizeProjectileSfx(value){
 const id=Number(value);return Number.isInteger(id)&&id>=1&&id<=urls.length?id:0;
}
const decoded=new WeakMap();
export function loadProjectileSfx(context,value){
 const id=normalizeProjectileSfx(value);if(!id||!context)return Promise.resolve(null);
 let set=decoded.get(context);
 if(!set){set=new Map();decoded.set(context,set);}
 if(!set.has(id)){
  set.set(id,fetch(urls[id-1]).then(res=>{if(!res.ok)throw Error('Audio unavailable');return res.arrayBuffer()})
   .then(bytes=>context.decodeAudioData(bytes)).catch(()=>{set.delete(id);return null;}));
 }
 return set.get(id);
}
export function playProjectileSample(context,output,buffer,effects){
 if(!buffer||context?.state!=='running'||!(effects>0))return false;
 try{
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=buffer;gain.gain.value=.38*Math.min(1,effects);
  source.connect(gain);gain.connect(output);
  source.onended=()=>{source.disconnect();gain.disconnect();};
  source.start();return true;
 }catch{return false;}
}
