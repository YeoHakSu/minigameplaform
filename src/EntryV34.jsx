import React from 'react';
import {RELEASE_VERSION} from './releaseVersion.js';
import {localized} from './i18n.jsx';

function Entry({preparing}){
 return <main className="sr34-entry">
  <section className="sr34-entry-content">
   <span className="sr34-entry-signal" aria-hidden="true"><i/></span>
   <small className="sr34-entry-tag">SPACE DEFENSE</small>
   <h1>SUPER RUSH</h1>
   <div className="sr34-entry-buttons" role="status">
    <small>{preparing?'저장된 기체를 불러오는 중…':'게임 준비 중…'}</small>
   </div>
   <small className="sr34-entry-version">{RELEASE_VERSION}</small>
  </section>
 </main>;
}
export default localized(Entry);
