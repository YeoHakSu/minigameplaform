import React from 'react';

const art={
 reactor:{accent:'#ffc36a',shade:'#7b482c',draw:<><path d="M9 7h14l4 5v9l-4 5H9l-4-5v-9Z"/><path d="M10 7V4m6 3V3m6 4V4M10 26v3m6-3v3m6-3v3M5 13H2m3 6H2m25-6h3m-3 6h3" className="sr69-part-wire"/><circle cx="16" cy="16" r="6.6" className="sr69-part-cavity"/><path d="m17 10-5 7h4l-1 5 5-7h-4Z" className="sr69-part-core"/></>},
 barrel:{accent:'#ff807d',shade:'#743945',draw:<><path d="m5 16 6-1 9-9 7 1 2 5-12 12-6-1-4 4-4-4Z"/><path d="m19 9 5 5m-8-2 5 5m-10 0 4 4m-9 0 3 3m13-17 5 5" className="sr69-part-wire"/><path d="m22 9 2-2 4 3-2 3Z" className="sr69-part-core"/></>},
 drive:{accent:'#ffa177',shade:'#80462f',draw:<><path d="M16 3 23 13v8l-4 3h-6l-4-3v-8Z"/><path d="M9 13 5 21l4 3 3-3m11-8 4 8-4 3-3-3M12 26l4 4 4-4m-4-12v9" className="sr69-part-wire"/><circle cx="16" cy="10.5" r="2" className="sr69-part-core"/></>},
 armor:{accent:'#7caeff',shade:'#354f83',draw:<><path d="M16 3 28 9l-3 13-9 7-9-7L4 9Z"/><path d="m16 7 8 4-2 9-6 5-6-5-2-9Z" className="sr69-part-cavity"/><path d="M16 8v16m-5-11 5 3 5-3" className="sr69-part-wire"/><circle cx="16" cy="17" r="1.7" className="sr69-part-core"/></>},
 sensor:{accent:'#cf9aff',shade:'#584477',draw:<><path d="m3 12 4-6h18l4 6v6l-4 6H7l-4-6Z"/><ellipse cx="16" cy="15" rx="9" ry="6" className="sr69-part-cavity"/><circle cx="16" cy="15" r="3.7" className="sr69-part-core"/><path d="M16 7v3m0 10v3M7 15H4m24 0h-3m-13 9-4 4m12-4 4 4" className="sr69-part-wire"/></>},
 circuit:{accent:'#76deef',shade:'#285a70',draw:<><path d="M5 4h22v24H5Z"/><path d="M8 9h6v7h10m-16 7h6v-4h6m4-10h-5v3m-9 1v4M4 8H2m2 8H2m2 8H2M28 8h2m-2 8h2m-2 8h2" className="sr69-part-wire"/><circle cx="11" cy="9" r="1.8" className="sr69-part-core"/><circle cx="22" cy="20" r="2.3" className="sr69-part-core"/></>},
 battery:{accent:'#dce489',shade:'#62623a',draw:<><path d="M12 3h8v4h4v22H8V7h4Z"/><path d="M11 10h10v16H11Z" className="sr69-part-cavity"/><path d="M16 11v6m-3-3h6m-6 8h6" className="sr69-part-wire"/><path d="M12 25h8v2h-8Z" className="sr69-part-core"/></>},
 module:{accent:'#f6a1cc',shade:'#734468',draw:<><path d="m16 3 13 7v12l-13 7-13-7V10Z"/><path d="m16 8 7 4v8l-7 4-7-4v-8Z" className="sr69-part-cavity"/><path d="M16 3v5m13 2-6 2m6 10-6-2m-7 9v-5M3 22l6-2m-6-10 6 2" className="sr69-part-wire"/><path d="m16 12 4 4-4 4-4-4Z" className="sr69-part-core"/></>},
};

export const equipmentPartColor=id=>art[id]?.accent;
export default function EquipmentPartArt({part}) {
 const entry=art[part];
 if(!entry)return null;
 return <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="sr69-part-art" data-part-art={part}
   style={{'--part-accent':entry.accent,'--part-shade':entry.shade}}>
  {entry.draw}
 </svg>;
}
