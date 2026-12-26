import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

const subscribe = () => () => {};

/**
 * Static rendering has no colour scheme, so use 'light' on the server and
 * during hydration, then the real value on the client.
 */
export function useColorScheme(): 'light' | 'dark' {
  const hasHydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const scheme = useRNColorScheme();
  return hasHydrated && scheme === 'dark' ? 'dark' : 'light';
}
