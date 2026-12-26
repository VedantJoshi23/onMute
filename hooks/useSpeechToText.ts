import {
  ExpoSpeechRecognitionErrorCode,
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { getLanguage, LanguageCode } from '@/constants/languages';

// Normal in a conversation with pauses, so keep listening.
const RECOVERABLE: ExpoSpeechRecognitionErrorCode[] = ['no-speech', 'speech-timeout', 'aborted'];

const ERROR_MESSAGES: Partial<Record<ExpoSpeechRecognitionErrorCode, string>> = {
  'not-allowed': 'Allow microphone and speech recognition for onMute in your phone settings.',
  'language-not-supported': 'This language is not available on this phone. Try another in Settings.',
  network: 'Speech recognition needs internet for this language, and you appear to be offline.',
  'audio-capture': 'The microphone could not be used. Is another app using it?',
  interrupted: 'Listening was interrupted. Tap the microphone to start again.',
  'service-not-allowed': 'Speech recognition is turned off on this phone.',
  busy: 'Speech recognition is busy. Wait a moment, then try again.',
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
  const company = Platform.OS === 'ios' ? 'Apple' : 'your speech provider (usually Google)';
  return new Promise((resolve) => {
    Alert.alert(
      'Use online recognition?',
      `onMute can't confirm that ${getLanguage(language).label} works offline on this phone. ` +
        `If you continue, what the microphone hears may be sent to ${company}.`,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Continue', onPress: () => resolve(true) },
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
  const [error, setError] = useState<string | null>(null);

  const wanted = useRef(false); // the user wants to be listening
  const paused = useRef(false); // held while the app itself is speaking
  const active = useRef(false); // a native session exists
  const starting = useRef(false);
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
    wanted.current = false;
    paused.current = false;
    if (restartTimer.current) clearTimeout(restartTimer.current);
    setIsListening(false);
    if (active.current) ExpoSpeechRecognitionModule.stop();
  }, []);

  const fail = useCallback(
    (message: string) => {
      setError(message);
      stop();
    },
    [stop]
  );

  const start = useCallback(async () => {
    if (wanted.current || starting.current) return;
    starting.current = true;
    setError(null);
    try {
      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        setError('Speech recognition is not available on this phone.');
        return;
      }
      const offline = await isOfflineReady(language);
      if (!offline && onlineApproved.current !== language) {
        if (!(await askToGoOnline(language))) return;
        onlineApproved.current = language;
      }
      // On-device recognition only needs the microphone.
      const { granted } = offline
        ? await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync()
        : await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!granted) {
        setError(ERROR_MESSAGES['not-allowed']!);
        return;
      }
      onDevice.current = offline;
      activeLanguage.current = language;
      quickFailures.current = 0;
      wanted.current = true;
      setIsListening(true);
      begin();
    } catch (e) {
      console.warn('Could not start speech recognition', e);
      fail('Speech recognition could not start. Please try again.');
    } finally {
      starting.current = false;
    }
  }, [begin, fail, language]);

  /** Stop the microphone while the app speaks, so it doesn't transcribe itself. */
  const pause = useCallback(() => {
    if (!wanted.current) return;
    paused.current = true;
    if (active.current) ExpoSpeechRecognitionModule.abort();
  }, []);

  const resume = useCallback(() => {
    if (!paused.current) return;
    paused.current = false;
    begin(); // if the old session is still closing, its 'end' event restarts instead
  }, [begin]);

  useSpeechRecognitionEvent('result', (event) => {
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
    fail(ERROR_MESSAGES[event.error] ?? 'Speech recognition stopped. Please try again.');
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
      fail('Speech recognition keeps stopping. Please try again.');
      return;
    }
    restartTimer.current = setTimeout(begin, RESTART_DELAY_MS);
  });

  // Stop when the language changes or the screen goes away.
  useEffect(() => stop, [language, stop]);

  return { isListening, interim, error, start, stop, pause, resume };
}
