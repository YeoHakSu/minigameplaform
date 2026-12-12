import {AchievementCrystalIcon,crystalLabelFor} from './AchievementCrystalIcon.jsx';
import {CurrencyIcon} from './CurrencyIconV121.jsx';
import {DungeonEmblem} from './DungeonThemeV51.jsx';
import {translate} from './i18n.jsx';
import useSwipeTabsV108 from './useSwipeTabsV108.js';
import React,{useState} from 'react';
import {CRYSTAL_PREVIEW_PACKS,DUNGEON_PASS_BUNDLE} from './ShopPaidPreviewV84.js';

const tabs=['crystals','pass'];
const copy={
 ko:{
  title:'유료 상품 미리보기',badge:'한국 출시 가격안 · 결제 불가',
  crystals:'크리스탈',pass:'던전 추가 입장권',
  crystalUse:'연구 시간 10분마다 크리스탈 1개로 즉시 완료합니다.',beta:'베타 잔액',balance:'보유',bonus:p=>'보너스 +'+p,bonusBasis:'기본 묶음 대비 같은 금액당 추가 지급 비율입니다.',
  passLimit:n=>`추가 입장은 던전별 하루 최대 ${n}회로 제한할 예정입니다.`,

 },
 en:{
  title:'Paid product preview',badge:'Proposed Korean prices · Purchases unavailable',
  crystals:'Crystals',pass:'Extra dungeon passes',
  crystalUse:'Finish research instantly for 1 crystal per 10 minutes remaining.',beta:'Beta balance',balance:'Balance',bonus:p=>'Bonus +'+p,bonusBasis:'Extra crystals per won versus the smallest pack.',
  passLimit:n=>`Planned limit: ${n} extra entry per dungeon per day.`,

 }
};

const bundleCopy={
 ko:['일일 던전 입장권 묶음',n=>`총 ${n}장`,n=>n+'장'],
 en:['Daily dungeon pass bundle',n=>`${n} passes total`,n=>n+' passes'],
 ja:['デイリーダンジョン入場券セット',n=>`合計${n}枚`,n=>n+'枚'],
 'zh-CN':['每日副本入场券礼包',n=>`共 ${n} 张`,n=>n+' 张'],
 es:['Paquete de pases diarios',n=>`${n} pases en total`,n=>n+' pases'],
 fr:['Lot de tickets de donjon quotidien',n=>`${n} tickets au total`,n=>n+' tickets'],
 de:['Tagesdungeon-Ticketpaket',n=>`Insgesamt ${n} Tickets`,n=>n+' Tickets'],
 pt:['Pacote de passes de masmorra diária',n=>`${n} passes no total`,n=>n+' passes'],
};

export const paidPreviewTitle=locale=>(copy[locale]??copy.en).title;
export default function ShopPaidPreview({locale}){
 const [category,setCategory]=useState('crystals');
 const t=copy[locale]??copy.en;
 const [bundleTitle,bundleTotal,entryCount]=bundleCopy[locale]??bundleCopy.en;
 const label=id=>id==='crystals'?crystalLabelFor(locale):t[id];
 const swipe=useSwipeTabsV108(direction=>setCategory(current=>tabs[tabs.indexOf(current)+direction]??current));
 const number=n=>n.toLocaleString(locale);
 const percent=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:1});
 const currency=new Intl.NumberFormat(locale,{style:'currency',currency:'KRW',maximumFractionDigits:0});
 const price=krw=><span className="sr84-preview-price" aria-label={currency.format(krw)+' · '+t.badge}>{currency.format(krw)}</span>;
 return <section className="sr76-crystal-store sr84-paid-preview" data-checkout-available="false" aria-label={t.title} {...swipe}>
   <nav aria-label={t.title} className="sr84-preview-nav">{tabs.map(id=><button key={id} type="button" aria-pressed={category===id} onClick={()=>setCategory(id)}>{label(id)}</button>)}</nav>
   <div className="sr124-shop-hero" key={category} data-shop-category={category}>
    <div><h2>{label(category)}</h2>{category==='crystals'&&<p>{t.crystalUse}</p>}</div>
    {category==='crystals'?<AchievementCrystalIcon className="sr-reference-crystal"/>:<CurrencyIcon kind="pass"/>}
   </div>
   <header className="sr86-paid-heading"><h3>{t.title}</h3><small className="sr84-preview-badge">{t.badge}</small></header>
   {category==='crystals'&&<>
    <table className="sr124-crystal-prices">
     <thead><tr><th scope="col">{locale==='ko'?'수량':'Quantity'}</th><th scope="col">{locale==='ko'?'보너스':'Bonus'}</th><th scope="col">{locale==='ko'?'가격':'Price'}</th></tr></thead>
     <tbody>{CRYSTAL_PREVIEW_PACKS.map(({krw,crystals,bonusRate})=><tr key={krw}>
      <td><span><AchievementCrystalIcon className="sr121-currency-icon"/>{number(crystals)}</span></td>
      <td>{bonusRate>0?'+'+percent.format(bonusRate):'—'}</td>
      <td>{price(krw)}</td>
     </tr>)}</tbody>
    </table>
    <small>{t.bonusBasis}</small>
   </>}
   {category==='pass'&&<>
    <ul className="sr76-crystal-packs sr-dungeon-pass-products">
      <li data-dungeon-pass-bundle>
       <span className="sr-dungeon-pass-name"><CurrencyIcon kind="pass"/><span>{bundleTitle}<small>{bundleTotal(number(DUNGEON_PASS_BUNDLE.totalQuantity))}</small></span></span>
       {price(DUNGEON_PASS_BUNDLE.krw)}
      </li>
    </ul>
    <ul className="sr-dungeon-pass-contents" aria-label={bundleTitle}>
     {DUNGEON_PASS_BUNDLE.entries.map(({kind,name,quantity})=><li key={kind} data-dungeon-pass-kind={kind}>
      <DungeonEmblem kind={kind} size={23}/><span>{translate(name,locale)}</span><strong>{entryCount(number(quantity))}</strong>
     </li>)}
    </ul>
    <small>{t.passLimit(number(DUNGEON_PASS_BUNDLE.dailyUsesPerDungeon))}</small>
   </>}
 </section>;
}
