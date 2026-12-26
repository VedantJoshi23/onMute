import { useColorScheme as _useColorScheme } from 'react-native';

// Normalise the value: React Native now returns 'unspecified' on some
// platforms/versions. We always want a concrete 'light' | 'dark' result.
export function useColorScheme(): 'light' | 'dark' {
  const scheme = _useColorScheme();
  return scheme === 'dark' ? 'dark' : 'light';
}
