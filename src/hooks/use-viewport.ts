import { useSyncExternalStore } from 'react';
import { Dimensions } from 'react-native';

// The server has no screen dimensions. Use the same initial layout during web hydration.
const initial = { width: 390, fontScale: 1 };

function subscribe(notify: () => void) {
  const listener = Dimensions.addEventListener('change', notify);
  return () => listener.remove();
}

export function useViewport() {
  return useSyncExternalStore(subscribe, () => Dimensions.get('window'), () => initial);
}
