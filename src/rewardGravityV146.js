export const waveTravel=t=>{const m=Math.max(0,Math.min(5500,t));return (.213-0.000004*m)*m;};
export const waveArrival=(distance,radius)=>{const x=Math.max(0,distance-radius);return 2*x/(.213+Math.sqrt(Math.max(0,.213**2-4*.000004*x)));};
export const waveScale=(w,h)=>Math.max(1,w/520,h/844);
