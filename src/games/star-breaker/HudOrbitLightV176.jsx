import {useEffect, useRef} from 'react';

const PERIOD_MS = 3350;
const TRAIL_FRACTION = .17;
const HEAD_RADIUS = 3.25;
const HEAD_OFFSET = 2.25;
const PAD = 6;

// A clockwise perimeter at the true screen dimensions, keeping the light round on wide controls.
function orbitTrack(w, h) {
  const x = PAD + 1, y = PAD + 1, r = Math.min(6, (w - 2) / 2, (h - 2) / 2);
  const a = w - 2 - 2*r, b = h - 2 - 2*r, c = Math.PI*r/2;
  const length = 2*(a+b+2*c);
  const line = (x,y,dx,dy,l) => [l, (v,o) => [x+dx*v+dy*o, y+dy*v-dx*o]];
  const arc = (x,y,start) => [c, (v,o) => {
    const theta = start + v/r;
    return [x+(r+o)*Math.cos(theta),y+(r+o)*Math.sin(theta)];
  }];
  const right = x+w-2, bottom = y+h-2;
  const legs = [line(x+r,y,1,0,a),arc(right-r,y+r,-Math.PI/2),
    line(right,y+r,0,1,b),arc(right-r,bottom-r,0),
    line(right-r,bottom,-1,0,a),arc(x+r,bottom-r,Math.PI/2),
    line(x,bottom-r,0,-1,b),arc(x+r,y+r,Math.PI)];
  return {length, at(d,o) {
    let p = ((d%length)+length)%length;
    for (const [l,f] of legs) {
      if (p < l) return f(p,o);
      p -= l;
    }
    return [x+r,y-o];
  }};
}

export default function HudOrbitLight({ink}) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, track, last = -Infinity;
    const rgb = [1,3,5].map(i => parseInt(ink.slice(i,i+2),16));
    const headColors = [0,.23,.52,.82].map(mix =>
      'rgb('+rgb.map(c=>Math.round(c+(255-c)*mix)).join(',')+')');
    function resize() {
      const {width,height} = canvas.getBoundingClientRect();
      if (width <= 2*PAD+2 || height <= 2*PAD+2) { track = null; return; }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      track = {width,height,...orbitTrack(width-2*PAD,height-2*PAD)};
    }
    function dot(x,y,r) {
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!track || now-last < 30) return;
      last = now;
      const {width,height,length,at} = track;
      const lead = now%PERIOD_MS/PERIOD_MS*length;
      const head = lead - HEAD_RADIUS;
      const end = lead - TRAIL_FRACTION*length;
      ctx.clearRect(0,0,width,height);
      ctx.fillStyle = ink;
      // A narrow luminous tail broadens smoothly into the rounded head.
      const n = Math.ceil((head-end)/1.4);
      for (let i=0;i<=n;i++) {
        const u=i/n, [x,y]=at(end+(head-end)*u, HEAD_OFFSET*u**1.3);
        ctx.globalAlpha = .025+.16*u**1.7;
        dot(x,y,.13+3.12*u**2.05);
      }
      const [x,y]=at(head,HEAD_OFFSET);
      [HEAD_RADIUS,2.5,1.6,.74].forEach((r,i)=>{
        ctx.globalAlpha = i === 0 ? .91 : .96;
        ctx.fillStyle = headColors[i]; dot(x,y,r);
      });
      ctx.globalAlpha = 1;
    }
    const restart = () => {
      cancelAnimationFrame(raf);
      if (!reduce.matches && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas); resize(); restart();
    reduce.addEventListener('change',restart);
    document.addEventListener('visibilitychange',restart);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      reduce.removeEventListener('change',restart);
      document.removeEventListener('visibilitychange',restart);
    };
  },[ink]);
  return <canvas ref={ref} className="sr173-orbit-light" aria-hidden="true"/>;
}
