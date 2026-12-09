// Viewports point at the exact five artworks in approved concept 01 only.
export const arenaShieldBadges = {
 bronze:{label:'브론즈',view:'47 134 89 103'},
 silver:{label:'실버',view:'139 134 90 103'},
 gold:{label:'골드',view:'232 133 91 104'},
 diamond:{label:'다이아',view:'326 132 95 105'},
 master:{label:'마스터',view:'425 130 112 107'},
};
export const arenaTierKeys=Object.keys(arenaShieldBadges);
export const resolveArenaTier=(value,rating)=>{
 if(typeof value==='string'){
   const key=value.toLowerCase();
   if(Object.hasOwn(arenaShieldBadges,key))return key;
   const known=arenaTierKeys.find(id=>arenaShieldBadges[id].label===value);
   if(known)return known;
 }
 const number=typeof value==='number'?value:rating;
 return number>=1600?'master': number>=1400?'diamond': number>=1200?'gold': number>=1050?'silver':'bronze';
};
