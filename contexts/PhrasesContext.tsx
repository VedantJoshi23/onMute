import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { useSettings } from '@/contexts/SettingsContext';
import { createPhraseStore, PhraseGroup, phraseGroup, PhraseList, TextStorage } from '@/utils/phrases';

// Encrypted, and never moved to another phone (ADR-0002).
const storage: TextStorage = {
  read: (key) => SecureStore.getItemAsync(key),
  write: (key, value) =>
    SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
};

interface PhrasesContextType {
  /** The language the list belongs to. */
  group: PhraseGroup;
  /** Undefined while loading. */
  list: PhraseList | undefined;
  /** Edits the latest list. Resolves to false if the phone did not keep the change. */
  change: (edit: (now: string[]) => string[]) => Promise<boolean>;
  eraseDamaged: () => Promise<boolean>;
  retry: () => void;
}

const PhrasesContext = createContext<PhrasesContextType | undefined>(undefined);

/** The user's own phrases, in the language they are using now. */
export function PhrasesProvider({ children }: { children: ReactNode }) {
  const group = phraseGroup(useSettings().language);
  const [lists, setLists] = useState<Partial<Record<PhraseGroup, PhraseList>>>({});
  const [store] = useState(() =>
    createPhraseStore(storage, (which, list) => setLists((all) => ({ ...all, [which]: list })))
  );

  useEffect(() => {
    store.load(group);
  }, [group, store]);

  return (
    <PhrasesContext.Provider
      value={{
        group,
        list: lists[group],
        change: (edit) => store.change(group, edit),
        eraseDamaged: () => store.change(group, (now) => now, true),
        retry: () => store.load(group),
      }}
    >
      {children}
    </PhrasesContext.Provider>
  );
}

export function usePhrases() {
  const context = useContext(PhrasesContext);
  if (!context) throw new Error('usePhrases must be used within a PhrasesProvider');
  return context;
}
