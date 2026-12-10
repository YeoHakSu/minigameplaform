import React from 'react';
import {translate} from './i18n.jsx';
import './LobbyReturnButton.css';

export default function LobbyReturnButton({locale,onClick,disabled=false,autoFocus=false,compact=false,label='메인 메뉴로 돌아가기'}) {
  return <button type="button" className="sr106-lobby-return" data-compact-back={compact||undefined} aria-label={translate(label,locale)} onClick={onClick} disabled={disabled} autoFocus={autoFocus}>
    <svg aria-hidden="true" focusable="false" width="26" height="26" viewBox="0 0 26 26">{compact?<path d="m15.5 7-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>:<path fill="currentColor" d="M6 13L20 5V21Z"/>}</svg>
  </button>;
}
