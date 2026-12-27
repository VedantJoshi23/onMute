import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { getDefaultLanguage, LANGUAGES, LanguageCode } from '@/constants/languages';
import { Need, NEEDS } from '@/constants/needs';
import { TextSize, textSizes } from '@/constants/theme';
import { createSavedSettings, SettingsProblem } from '@/utils/savedSettings';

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
  /** Set when the phone could not open or keep the settings. */
  settingsProblem: SettingsProblem | null;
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

const saved = createSavedSettings<Settings>({
  defaults: DEFAULTS,
  parse: parseSettings,
  read: () => SecureStore.getItemAsync(STORAGE_KEY),
  write: (value) => SecureStore.setItemAsync(STORAGE_KEY, value),
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  // Null while loading, so the app never opens on the wrong screen or colours.
  const [settings, setSettings] = useState<Settings | null>(null);
  const [settingsProblem, setSettingsProblem] = useState<SettingsProblem | null>(null);

  const finish = useCallback((problem: SettingsProblem | null) => {
    setSettingsProblem(problem);
    setSettings(saved.get());
  }, []);

  useEffect(() => {
    saved.open().then(finish);
  }, [finish]);

  const updateSettings = useCallback(
    (changes: Partial<Settings>) => {
      const saving = saved.update(changes);
      setSettings(saved.get());
      saving.then(finish);
    },
    [finish]
  );

  if (!settings) return null;

  return (
    <SettingsContext.Provider value={{ ...settings, settingsProblem, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
}
