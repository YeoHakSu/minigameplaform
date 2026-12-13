import {activeLayoutSlots} from './games/star-breaker/core/slotLayouts.js';
import {localized} from './i18n.jsx';
import {createPreviewDemo,stepPreviewDemo,drawPreviewDemo} from './games/star-breaker/core/previewDemo.js';
import React,{useEffect,useRef} from 'react';
import {normalizeCampaign} from './games/star-breaker/core/campaignV30.js';
import {battleUnits,RELIC_TYPES} from './games/star-breaker/core/growthV31.js';
import {drawBase,drawCore,portPosition} from './games/star-breaker/core/StationaryBase.js';
import {drawModule,sectorBands} from './games/star-breaker/core/combatModules.js';
import {totalUpgradeLevel,coreSize} from './games/star-breaker/core/betaConfig.js';

export function shipPreviewState(campaign,snapshot){
 const p=normalizeCampaign(campaign),saved=snapshot?.growthVersion===31&&!snapshot.betaUsed?snapshot:null;
 const shopLevels=saved?.shopLevels||{},upgrades=totalUpgradeLevel(shopLevels),units=battleUnits(p.growth);
 const e={campaign:p,previewGeometry:true,shopLevels,totalUpgradeLevel:upgrades,coreTier:Math.floor(upgrades/100),player:{x:0,y:0},state:{elapsedTime:0},fleet:{units,storageSelected:-1},showSectors:true,legacySectorPalette:true,slotCapacity:6,recruitmentUnlocked:true,autoAim:true,manualAim:false,livesUsed:Math.max(0,Number(saved?.livesUsed)||0),lifeClaims:new Set(RELIC_TYPES.flatMap(([id],i)=>p.growth.relics[id]>0?['passive:'+(i+1)]:[]))};
 for(const u of units){const point=portPosition(e,u.slot);u.x=point.x;u.y=point.y;}
 return e;
}
export function formationPreviewBands(campaign,snapshot){
 const bands=sectorBands(shipPreviewState(campaign,snapshot)),scale=128/bands[1].outer;
 return bands.map(({inner,outer,port})=>({inner:inner*scale,outer:outer*scale,port:port*scale}));
}
function ShipPreview({campaign,snapshot,className='',demo=false,formation=false,battleFormation=false}){const ref=useRef(null);const p=normalizeCampaign(campaign);const label='장착 부하 '+p.growth.equipped.length+'/'+activeLayoutSlots(p.growth.ringLayouts).length;
 const signature=JSON.stringify([p.growth.ringLayouts,p.growth.ringRotationSteps,p.growth.formation,p.growth.followers,p.growth.areaFollowerUpgrades,p.growth.relics,p.growth.partEquipped,p.growth.partInventory,p.growth.areaSlots,snapshot?.shopLevels,snapshot?.livesUsed,snapshot?.growthVersion,snapshot?.betaUsed]);
 useEffect(()=>{const canvas=ref.current,ctx=canvas?.getContext('2d');if(!ctx)return;const e=shipPreviewState(campaign,snapshot),reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(formation&&!battleFormation)e.showSectors=false;let raf=0,last=-Infinity,origin=performance.now(),stopped=false;const showDemo=demo&&!formation&&!reduced;if(showDemo)createPreviewDemo(e);const scale=formation?128/sectorBands(e)[1].outer:145/Math.max(145,sectorBands(e)[1].outer+(showDemo?92:20));let previous=origin,acc=0;
 const draw=now=>{if(stopped)return;if(showDemo){acc+=Math.min(.1,Math.max(0,(now-previous)/1000));while(acc>=1/60){stepPreviewDemo(e,1/60);acc-=1/60;}}previous=now;if(now-last>=(showDemo?30:66)||reduced){last=now;if(!showDemo)e.state.elapsedTime=reduced?0:(now-origin)/1000;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(canvas.width/(formation?300:310)*scale,canvas.height/(formation?300:310)*scale);drawBase(ctx,e,{brushedSlots:battleFormation});if(className==="sr34-map-ship"){ctx.save();ctx.filter="brightness(0.81) saturate(0.78)";drawCore(ctx,e);ctx.restore();}else drawCore(ctx,e);if(!formation||battleFormation)for(const u of e.fleet.units)drawModule(ctx,u,e,formation);if(showDemo)drawPreviewDemo(ctx,e);}if(!reduced&&!battleFormation)raf=requestAnimationFrame(draw);};draw(origin);return()=>{stopped=true;cancelAnimationFrame(raf);};},[signature,demo,formation,battleFormation]);
 return <canvas ref={ref} className={'sr34-ship-preview '+className} width={620} height={620} role={formation?undefined:"img"} aria-hidden={formation||undefined} aria-label={formation?undefined:label}/>;
}

export default localized(ShipPreview);
