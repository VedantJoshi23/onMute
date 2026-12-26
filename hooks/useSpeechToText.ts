import {
  ExpoSpeechRecognitionErrorCode,
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { LanguageCode } from '@/constants/languages';
import { getStrings, Strings } from '@/constants/strings';

// Normal in a conversation with pauses, so keep listening.
const RECOVERABLE: ExpoSpeechRecognitionErrorCode[] = ['no-speech', 'speech-timeout', 'aborted'];

export type ListenError = keyof Pick<
  Strings,
  | 'notAllowed'
  | 'languageNotSupported'
  | 'network'
  | 'audioCapture'
  | 'interrupted'
  | 'serviceNotAllowed'
  | 'busy'
  | 'unavailable'
  | 'listenFailed'
>;

const ERRORS: Partial<Record<ExpoSpeechRecognitionErrorCode, ListenError>> = {
  'not-allowed': 'notAllowed',
  'language-not-supported': 'languageNotSupported',
  network: 'network',
  'audio-capture': 'audioCapture',
  interrupted: 'interrupted',
  'service-not-allowed': 'serviceNotAllowed',
  busy: 'busy',
};

const RESTART_DELAY_MS = 300;
const MAX_QUICK_FAILURES = 4;

const sameLocale = (a: string, b: string) =>
  a.replace('_', '-').toLowerCase() === b.replace('_', '-').toLowerCase();

/**
 * Whether we can be sure this language is recognised without internet.
 * When unsure this returns false, so the user is asked before audio leaves the phone.
 */
async function isOfflineReady(language: LanguageCode): Promise<boolean> {
  if (!ExpoSpeechRecognitionModule.supportsOnDeviceRecognition()) return false;
  if (Platform.OS === 'ios') {
    // iOS only reports support for the phone's own locale, and the library silently
    // uses Apple's servers for a language without on-device support.
    return sameLocale(Intl.DateTimeFormat().resolvedOptions().locale, language);
  }
  try {
    const { installedLocales } = await ExpoSpeechRecognitionModule.getSupportedLocales({});
    return installedLocales.some((locale) => sameLocale(locale, language));
  } catch {
    return false;
  }
}

function askToGoOnline(language: LanguageCode): Promise<boolean> {
  const t = getStrings(language);
  const company = Platform.OS === 'ios' ? 'Apple' : t.otherCompany;
  return new Promise((resolve) => {
    Alert.alert(
      t.onlineTitle,
      t.onlineBody.replace('{company}', company),
      [
        { text: t.cancel, style: 'cancel', onPress: () => resolve(false) },
        { text: t.continue, onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}

/**
 * Continuous speech-to-text that keeps listening between sentences until stopped.
 * `onFinal` receives each finished sentence; `interim` is the text heard so far.
 */
export function useSpeechToText(language: LanguageCode, onFinal: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<ListenError | null>(null);

  const wanted = useRef(false); // the user wants to be listening
  const paused = useRef(false); // held while the app itself is speaking
  const active = useRef(false); // a native session exists
  const starting = useRef(false);
  const attempt = useRef(0); // stop() moves this on, which cancels a start in progress
  const onDevice = useRef(true);
  const activeLanguage = useRef(language);
  const onlineApproved = useRef<LanguageCode | null>(null);
  const interimRef = useRef('');
  const startedAt = useRef(0);
  const quickFailures = useRef(0);
  const restartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateInterim = useCallback((text: string) => {
    interimRef.current = text;
    setInterim(text);
  }, []);

  const begin = useCallback(() => {
    if (!wanted.current || paused.current || active.current) return;
    active.current = true;
    startedAt.current = Date.now();
    ExpoSpeechRecognitionModule.start({
      lang: activeLanguage.current,
      interimResults: true,
      continuous: true,
      maxAlternatives: 1,
      addsPunctuation: true,
      requiresOnDeviceRecognition: onDevice.current,
    });
  }, []);

  const stop = useCallback(() => {
    attempt.current++;
    starting.current = false;
    wanted.current = false;
    paused.current = false;
    if (restartTimer.current) clearTimeout(restartTimer.current);
    setIsListening(false);
    if (active.current) ExpoSpeechRecognitionModule.stop();
  }, []);

  const fail = useCallback(
    (reason: ListenError) => {
      setError(reason);
      stop();
    },
    [stop]
  );

  const start = useCallback(async () => {
    if (wanted.current || starting.current) return;
    starting.current = true;
    const current = ++attempt.current;
    const cancelled = () => attempt.current !== current;
    setError(null);
    try {
      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        setError('unavailable');
        return;
      }
      const offline = await isOfflineReady(language);
      if (cancelled()) return;
      if (!offline && onlineApproved.current !== language) {
        if (!(await askToGoOnline(language))) return;
        if (cancelled()) return;
        onlineApproved.current = language;
      }
      // On-device recognition only needs the microphone.
      const { granted } = offline
        ? await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync()
        : await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (cancelled()) return;
      if (!granted) {
        setError('notAllowed');
        return;
      }
      onDevice.current = offline;
      activeLanguage.current = language;
      quickFailures.current = 0;
      wanted.current = true;
      setIsListening(true);
      begin();
    } catch (e) {
      if (cancelled()) return;
      console.warn('Could not start speech recognition', e);
      fail('listenFailed');
    } finally {
      if (!cancelled()) starting.current = false;
    }
  }, [begin, fail, language]);

  /** Stop the microphone while the app speaks, so it doesn't transcribe itself. */
  const pause = useCallback(() => {
    // Also while still starting, or the microphone would open during speech.
    if (!wanted.current && !starting.current) return;
    paused.current = true;
    // Save what they said so far now, so it stays before the user's reply.
    if (interimRef.current) {
      onFinal(interimRef.current);
      updateInterim('');
    }
    if (active.current) ExpoSpeechRecognitionModule.abort();
  }, [onFinal, updateInterim]);

  const resume = useCallback(() => {
    if (!paused.current) return;
    paused.current = false;
    begin(); // if the old session is still closing, its 'end' event restarts instead
  }, [begin]);

  // The phone opens the microphone a moment after begin(). If the user stopped, or the app
  // began to speak, in that moment, close it again.
  useSpeechRecognitionEvent('start', () => {
    active.current = true;
    if (!wanted.current || paused.current) ExpoSpeechRecognitionModule.abort();
  });

  useSpeechRecognitionEvent('result', (event) => {
    if (paused.current) return; // already saved by pause()
    if (!wanted.current && !event.isFinal) return; // stopped: only the last sentence may still arrive
    const text = event.results[0]?.transcript?.trim() ?? '';
    if (event.isFinal) {
      updateInterim('');
      if (text) onFinal(text);
    } else {
      updateInterim(text);
    }
    if (text) quickFailures.current = 0;
  });

  useSpeechRecognitionEvent('error', (event) => {
    if (RECOVERABLE.includes(event.error)) return;
    console.warn('Speech recognition error', event.error, event.message);
    fail(ERRORS[event.error] ?? 'listenFailed');
  });

  useSpeechRecognitionEvent('end', () => {
    active.current = false;
    // Keep words that were heard but never marked final.
    if (interimRef.current) {
      onFinal(interimRef.current);
      updateInterim('');
    }
    if (!wanted.current || paused.current) return;

    // Phones end sessions after a pause or time limit. Restart, but not forever if it keeps failing.
    quickFailures.current = Date.now() - startedAt.current < 1000 ? quickFailures.current + 1 : 0;
    if (quickFailures.current >= MAX_QUICK_FAILURES) {
      fail('listenFailed');
      return;
    }
    restartTimer.current = setTimeout(begin, RESTART_DELAY_MS);
  });

  // Stop when the language changes or the screen goes away.
  useEffect(
    () => () => {
      stop();
      setError(null); // it was about the old language
    },
    [language, stop]
  );

  return { isListening, interim, error, start, stop, pause, resume };
}
