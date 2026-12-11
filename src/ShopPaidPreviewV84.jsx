import {AchievementCrystalIcon,crystalLabelFor} from './AchievementCrystalIcon.jsx';
import {CurrencyIcon} from './CurrencyIconV121.jsx';
import {DungeonEmblem} from './DungeonThemeV51.jsx';
import {DrawTicketAmount} from './DrawTicketV115.jsx';
import useSwipeTabsV108 from './useSwipeTabsV108.js';
import React,{useState} from 'react';
import {CRYSTAL_PREVIEW_PACKS,DUNGEON_PASS_PREVIEW,DUNGEON_SPECIFIC_PASS_PREVIEWS,DRAW_PREVIEW_PACKS} from './ShopPaidPreviewV84.js';

const tabs=['crystals','pass','draw'];
const copy={
 ko:{
  title:'유료 상품 미리보기',badge:'한국 출시 가격안 · 결제 불가',
  crystals:'크리스탈',pass:'던전 추가 입장권',draw:'뽑기 재료',commonPass:'공용 추가 입장권',specificPass:name=>name+' 입장권',
  crystalUse:'연구 시간 10분마다 크리스탈 1개로 즉시 완료합니다.',beta:'베타 잔액',balance:'보유',bonus:p=>'보너스 +'+p,bonusBasis:'기본 묶음 대비 같은 금액당 추가 지급 비율입니다.',
  passLimit:n=>`추가 입장은 던전별 하루 최대 ${n}회로 제한할 예정입니다.`,
  odds:'유료 뽑기 판매를 열기 전에 품목별 확률을 공개할 예정입니다.',
  weekly:n=>`상품별 주 ${n}회 구매 제한 예정`,
  quantity:n=>n+'장',draws:n=>`뽑기 ${n}회분`,
  names:{equipment:'장비 열쇠 조각',follower:'부하 호출 칩',ring1:'1번 영역 슬롯 조각',ring2:'2번 영역 슬롯 조각'},
 },
 en:{
  title:'Paid product preview',badge:'Proposed Korean prices · Purchases unavailable',
  crystals:'Crystals',pass:'Extra dungeon passes',draw:'Draw materials',commonPass:'Shared extra entry passes',specificPass:(_,kind)=>({0:'Equipment Depot',1:'Research Base',2:'Follower Training',3:'Follower Supply'})[kind]+' pass',
  crystalUse:'Finish research instantly for 1 crystal per 10 minutes remaining.',beta:'Beta balance',balance:'Balance',bonus:p=>'Bonus +'+p,bonusBasis:'Extra crystals per won versus the smallest pack.',
  passLimit:n=>`Planned limit: ${n} extra entry per dungeon per day.`,
  odds:'Item odds will be disclosed before paid draws are offered.',
  weekly:n=>`Planned limit: ${n} purchase per product per week.`,
  quantity:n=>n+' passes',draws:n=>`Enough for ${n} draws`,
  names:{equipment:'Equipment key fragments',follower:'Follower call chips',ring1:'Area 1 slot fragments',ring2:'Area 2 slot fragments'},
 }
};

export const paidPreviewTitle=locale=>(copy[locale]??copy.en).title;
export default function ShopPaidPreview({locale}){
 const [category,setCategory]=useState('crystals');
 const t=copy[locale]??copy.en;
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
    {category==='crystals'?<AchievementCrystalIcon className="sr-reference-crystal"/>:<CurrencyIcon kind={category==='pass'?'pass':'relic'}/>}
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
     <li><span className="sr-dungeon-pass-name"><CurrencyIcon kind="pass"/><span>{t.commonPass}<small>{t.quantity(number(DUNGEON_PASS_PREVIEW.quantity))}</small></span></span>{price(DUNGEON_PASS_PREVIEW.krw)}</li>
     {DUNGEON_SPECIFIC_PASS_PREVIEWS.map(({kind,name,quantity,krw})=><li key={kind} data-dungeon-pass={kind}>
      <span className="sr-dungeon-pass-name"><DungeonEmblem kind={kind} size={24}/><span>{t.specificPass(name,kind)}<small>{t.quantity(number(quantity))}</small></span></span>{price(krw)}
     </li>)}
    </ul>
    <small>{t.passLimit(number(DUNGEON_PASS_PREVIEW.dailyUsesPerDungeon))}</small>
   </>}
   {category==='draw'&&<>
    <ul className="sr76-crystal-packs">{DRAW_PREVIEW_PACKS.map(({id,krw,chips,draws})=><li key={id}>
     <span className="sr84-preview-draw-name">
      {id==='equipment'?<>{t.names[id]} {number(chips)}</>:<DrawTicketAmount kind={id==='follower'?'follower':'slot'} locale={locale} amount={chips}/>}
      <small>{t.draws(number(draws))}</small>
     </span>{price(krw)}
    </li>)}</ul>
    <small>{t.weekly(number(DRAW_PREVIEW_PACKS[0].weeklyPurchases))} · {t.odds}</small>
   </>}
 </section>;
}
