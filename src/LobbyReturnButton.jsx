import React from 'react';
import {translate} from './i18n.jsx';
import './LobbyReturnButton.css';

export default function LobbyReturnButton({locale,onClick,disabled=false}) {
  return <button type="button" className="sr106-lobby-return" aria-label={translate('메인 메뉴로 돌아가기',locale)} onClick={onClick} disabled={disabled}>
    <svg aria-hidden="true" focusable="false" width="26" height="26" viewBox="0 0 26 26"><path fill="currentColor" d="M6 13L20 5V21Z"/></svg>
  </button>;
}
