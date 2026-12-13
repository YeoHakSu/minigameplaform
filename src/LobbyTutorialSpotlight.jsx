import React,{useId} from 'react';

// Only the open lobby wheel uses a sector-shaped cutout. Other tutorial
// controls keep their own existing spotlight and click geometry.
export function lobbyTutorialShape(target){
 if(!target?.matches('.sr140-sector[data-route]:not([data-locked])'))return null;
 const path=target.querySelector('.sr140-sector-face');
 const matrix=path?.getScreenCTM?.();
 if(!matrix||!path)return null;
 const d=path.getAttribute('d');
 const values=[matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f];
 if(!d||!values.every(Number.isFinite)||Math.abs(matrix.a*matrix.d-matrix.b*matrix.c)<1e-8)return null;
 return {d,transform:'matrix('+values.map(n=>Number(n.toFixed(4))).join(' ')+')',rect:path.getBoundingClientRect()};
}

export default function LobbyTutorialSpotlight({shape}){
 const maskId='guide-hole-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
 return <svg className="sr208-wheel-spotlight" width="100%" height="100%" aria-hidden="true">
  <defs><mask id={maskId} maskUnits="userSpaceOnUse" width="100%" height="100%">
   <rect width="100%" height="100%" fill="white"/>
   <path d={shape.d} transform={shape.transform} fill="black"/>
  </mask></defs>
  <rect width="100%" height="100%" fill="#03070d" opacity=".63" mask={'url(#'+maskId+')'}/>
  <path d={shape.d} transform={shape.transform} fill="none" stroke="#f5f8ff"
    strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
 </svg>;
}
