import React from 'react';
import {translate} from './i18n.jsx';
import './LobbyReturnButton.css';

export default function LobbyReturnButton({locale,onClick,disabled=false,autoFocus=false,label='메인 메뉴로 돌아가기'}) {
  return <button type="button" className="sr106-lobby-return" aria-label={translate(label,locale)} onClick={onClick} disabled={disabled} autoFocus={autoFocus}>
    <svg aria-hidden="true" focusable="false" width="26" height="26" viewBox="0 0 26 26"><path fill="currentColor" d="M6 13L20 5V21Z"/></svg>
  </button>;
}
