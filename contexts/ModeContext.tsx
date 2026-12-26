import React, { createContext, useContext, useState } from 'react';

export type AppMode = 'deaf' | 'mute' | 'deaf-mute' | 'general' | null;

interface ModeContextType {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  isTTSEnabled: boolean;
  isSTTEnabled: boolean;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<AppMode>(null);

  // Derive feature flags from mode
  const isTTSEnabled = mode === 'mute' || mode === 'deaf-mute' || mode === 'general';
  const isSTTEnabled = mode === 'deaf' || mode === 'deaf-mute' || mode === 'general';

  return (
    <ModeContext.Provider value={{ mode, setMode, isTTSEnabled, isSTTEnabled }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  const context = useContext(ModeContext);
  if (!context) throw new Error('useMode must be used within a ModeProvider');
  return context;
}
