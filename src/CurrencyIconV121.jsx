import React from 'react';
import gold from './art/currency-gold-stack-v121.svg';
import relic from './art/currency-gear-key-cut-v121.svg';
import crystal from './art/currency-crystal-twin-v121.svg';
import pass from './art/currency-dungeon-pass-v121.svg';
import './CurrencyIconV121.css';

const icons={gold,relic,crystal,pass};
export function CurrencyIcon({kind,className=''}) {
 const source=icons[kind];
 return source?<img src={source} className={('sr121-currency-icon '+className).trim()} data-currency-icon={kind}
   width="18" height="18" alt="" aria-hidden="true" draggable={false}/>:null;
}
