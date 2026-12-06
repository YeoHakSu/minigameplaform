import {useLayoutEffect, useRef} from 'react';
import {isNativeAndroid, registerAndroidBack} from './androidLifecycle.js';

export default function useAndroidBack(priority, handler) {
  const latest = useRef(handler);
  useLayoutEffect(() => { latest.current = handler; });
  useLayoutEffect(() => {
    if (isNativeAndroid) return registerAndroidBack(priority, () => latest.current());
  }, [priority]);
}
