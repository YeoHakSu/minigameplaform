import React from 'react';
import {localized} from './i18n.jsx';
import ShopPaidPreview from './ShopPaidPreviewV84.jsx';
import './ShopV51.css';

// The storefront displays products only. Real billing is not connected here.
function Shop({locale='ko',p}){
 return <ShopPaidPreview locale={locale} p={p}/>;
}
export default localized(Shop);
