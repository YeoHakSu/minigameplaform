// Card accents identify the effect. The icon retains its equipment-part color.
export const equipmentEffectColors=Object.freeze({
 boss:'#ff805b',slayer:'#ffb54c',execute:'#ff789e',first:'#ffe083',
 shield:'#8cabff',guard:'#a6d878',revive:'#72e2b4',slow:'#c89cff',freeze:'#75d9ff',luck:'#f3cc59',
});
export const equipmentEffectColor=key=>equipmentEffectColors[key]||'#bdcee3';
