import {activateAndroidImmersive,isNativeAndroid} from './androidLifecycle.js';
import './AndroidSafeArea.css';

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./style.css";
import "./RewardAlignmentV49.css";
import "./ActionColorsV77.css";
import "./NeonV99.css";
import "./SettingsButtonsV104.css";
import "./LobbyV105.css";
import "./MenuSurfaceV120.css";
import "./OrbitalScreensV124.css";
import "./HangarAndResultsV125.css";
import "./OrbitalSubmenus.css";
import "./OrbitalStartup.css";
import "./OrbitalReferenceFinish.css";
import "./OrbitalControlFinish.css";
import "./GameTextSelection.css";
import {preventGameTextSelection} from "./gameTextSelection.js";

for (const event of ["selectstart", "contextmenu"]) {
  document.addEventListener(event, preventGameTextSelection, {capture: true});
}

if (isNativeAndroid) {
  document.documentElement.dataset.nativeAndroid = "";
  activateAndroidImmersive();
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Service workers require HTTPS (or localhost); don't interfere with Vite HMR.
if (!isNativeAndroid && import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(console.warn));
}
