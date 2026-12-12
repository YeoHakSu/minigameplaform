import { Capacitor, SystemBars } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';

export const isNativeAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
export const nativeAndroidApp = isNativeAndroid ? NativeApp : null;

const backHandlers = new Map();

export function registerAndroidBack(priority, handler) {
  const id = Symbol();
  backHandlers.set(id, {priority, handler});
  return () => backHandlers.delete(id);
}

export function dispatchAndroidBack() {
  for (const {handler} of [...backHandlers.values()].sort((a,b) => b.priority-a.priority)) {
    if (handler()) return true;
  }
  return false;
}

export function listenNative(app, event, callback) {
  let disposed = false;
  const handle = Promise.resolve(app.addListener(event, data => {
    if (!disposed) callback(data);
  }));
  handle.catch(error => console.warn('Native app listener:', event, error));
  return () => {
    disposed = true;
    void handle.then(listener => listener.remove()).catch(() => {});
  };
}

// Native activity state is authoritative on Android. On the web, retain
// the existing setting's visibility/focus behavior.
export function watchAppBackground({doc, win, app = null, nativeAudioBlur = false}, update) {
  let live = true, active = true, receivedNativeEvent = false;
  // Recents may blur the WebView while Android still reports the Activity
  // active. Only battle audio opts into that earlier fade signal.
  let blurred = Boolean(app && nativeAudioBlur && !doc.hasFocus());
  const sync = () => update(app ? !active || doc.hidden || blurred : doc.hidden || !doc.hasFocus());
  const hide = () => update(true);
  const nativeBlur = () => {blurred=true;sync();};
  const nativeFocus = () => {blurred=false;sync();};
  doc.addEventListener('visibilitychange', sync);
  win.addEventListener('pageshow', sync);
  win.addEventListener('pagehide', hide);
  if (!app) {
    win.addEventListener('focus', sync);
    win.addEventListener('blur', hide);
  } else if(nativeAudioBlur) {
    win.addEventListener('focus', nativeFocus);
    win.addEventListener('blur', nativeBlur);
  }
  const remove = app && listenNative(app, 'appStateChange', ({isActive}) => {
    receivedNativeEvent = true;
    active = isActive;
    if(active&&nativeAudioBlur&&doc.hasFocus())blurred=false;
    sync();
  });
  if (app) void app.getState().then(({isActive}) => {
    if (live && !receivedNativeEvent) {
      active = isActive;
      sync();
    }
  }).catch(() => {});
  sync();
  return () => {
    live = false;
    remove?.();
    doc.removeEventListener('visibilitychange', sync);
    win.removeEventListener('pageshow', sync);
    win.removeEventListener('pagehide', hide);
    if (!app) {
      win.removeEventListener('focus', sync);
      win.removeEventListener('blur', hide);
    } else if(nativeAudioBlur) {
      win.removeEventListener('focus', nativeFocus);
      win.removeEventListener('blur', nativeBlur);
    }
  };
}


// Keep standard navigation and transient system gestures; only suppress
// the persistent Android bars. Browser/PWA layout and full-screen APIs are untouched.
export function activateAndroidImmersive(doc = document, app = nativeAndroidApp, bars = SystemBars) {
  if (!app) return () => {};
  let active = true;
  const hide = () => void Promise.resolve().then(() => bars.hide()).then(() => {
    if (active) doc.documentElement.dataset.androidImmersive = '';
  }).catch(() => {
    if (active) delete doc.documentElement.dataset.androidImmersive;
  });
  const remove = listenNative(app,'appStateChange', state => {
    if (state.isActive) hide();
  });
  hide();
  return () => { active = false; remove(); };
}
