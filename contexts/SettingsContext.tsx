import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { getDefaultLanguage, LANGUAGES, LanguageCode } from '@/constants/languages';
import { Need, NEEDS } from '@/constants/needs';
import { TextSize, textSizes } from '@/constants/theme';

interface Settings {
  /** Null until the user has chosen on the welcome screen. */
  need: Need | null;
  language: LanguageCode;
  /** Show an upside-down panel at the top for the person opposite. */
  faceToFace: boolean;
  textSize: TextSize;
  highContrast: boolean;
}

interface SettingsContextType extends Settings {
  updateSettings: (changes: Partial<Settings>) => void;
}

const STORAGE_KEY = 'settings';
const DEFAULTS: Settings = {
  need: null,
  language: getDefaultLanguage(),
  faceToFace: false,
  textSize: 'standard',
  highContrast: false,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

function parseSettings(raw: string): Partial<Settings> {
  const saved = JSON.parse(raw);
  const result: Partial<Settings> = {};
  if (NEEDS.some((n) => n.need === saved?.need)) result.need = saved.need;
  if (LANGUAGES.some((l) => l.code === saved?.language)) result.language = saved.language;
  if (typeof saved?.faceToFace === 'boolean') result.faceToFace = saved.faceToFace;
  if (Object.keys(textSizes).includes(saved?.textSize)) result.textSize = saved.textSize;
  if (typeof saved?.highContrast === 'boolean') result.highContrast = saved.highContrast;
  return result;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  // Null while loading, so the app never opens on the wrong screen or colours.
  const [settings, setSettings] = useState<Settings | null>(null);
  const latest = useRef<Settings>(DEFAULTS);

  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((raw) => {
        if (raw) latest.current = { ...DEFAULTS, ...parseSettings(raw) };
      })
      // SecureStore doesn't exist on web; defaults are fine there.
      .catch((error) => console.warn('Could not load settings', error))
      .finally(() => setSettings(latest.current));
  }, []);

  const updateSettings = useCallback((changes: Partial<Settings>) => {
    latest.current = { ...latest.current, ...changes };
    setSettings(latest.current);
    SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(latest.current)).catch((error) =>
      console.warn('Could not save settings', error)
    );
  }, []);

  if (!settings) return null;

  return (
    <SettingsContext.Provider value={{ ...settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
}
