import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { DEFAULT_LANGUAGE, LANGUAGES, LanguageCode } from '@/constants/languages';

interface Settings {
  language: LanguageCode;
  /** Show an upside-down panel at the top for the person opposite. */
  faceToFace: boolean;
}

interface SettingsContextType extends Settings {
  updateSettings: (changes: Partial<Settings>) => void;
}

const STORAGE_KEY = 'settings';
const DEFAULTS: Settings = { language: DEFAULT_LANGUAGE, faceToFace: false };

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

function parseSettings(raw: string): Partial<Settings> {
  const saved = JSON.parse(raw);
  const result: Partial<Settings> = {};
  if (LANGUAGES.some((l) => l.code === saved?.language)) result.language = saved.language;
  if (typeof saved?.faceToFace === 'boolean') result.faceToFace = saved.faceToFace;
  return result;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings((prev) => ({ ...prev, ...parseSettings(raw) }));
      })
      // SecureStore doesn't exist on web; defaults are fine there.
      .catch((error) => console.warn('Could not load settings', error));
  }, []);

  const updateSettings = useCallback(
    (changes: Partial<Settings>) => {
      const next = { ...settings, ...changes };
      setSettings(next);
      SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(next)).catch((error) =>
        console.warn('Could not save settings', error)
      );
    },
    [settings]
  );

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
