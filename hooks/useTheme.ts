import { getStrings } from '@/constants/strings';
import { palettes, textSizes, type } from '@/constants/theme';
import { useSettings } from '@/contexts/SettingsContext';
import { useColorScheme } from '@/hooks/useColorScheme';

export function useStrings() {
  return getStrings(useSettings().language);
}

export function useTheme() {
  const scheme = useColorScheme();
  const { highContrast, textSize } = useSettings();
  const scale = textSizes[textSize];
  const scaled = (role: 'body' | 'message') => ({
    ...type[role],
    fontSize: type[role].fontSize * scale,
    lineHeight: type[role].lineHeight * scale,
  });

  return {
    isDark: scheme === 'dark',
    colors: palettes[scheme][highContrast ? 'high' : 'normal'],
    /** Text the user reads or writes in a conversation follows the text size setting. */
    inputType: scaled('body'),
    messageType: scaled('message'),
  };
}
