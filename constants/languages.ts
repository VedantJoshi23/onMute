export type LanguageCode = 'en-IN' | 'en-US' | 'hi-IN' | 'gu-IN';

interface Language {
  code: LanguageCode;
  /** Shown in the language picker, in its own script. */
  label: string;
  quickReplies: string[];
}

// The Hindi and Gujarati phrases need review by a native speaker.
export const LANGUAGES: Language[] = [
  {
    code: 'en-IN',
    label: 'English (India)',
    quickReplies: [
      "I can't speak, please read this.",
      'Please slow down.',
      'Can you write that?',
      'Yes',
      'No',
      'Thank you',
      'One moment please',
      'I understand',
    ],
  },
  {
    code: 'en-US',
    label: 'English (US)',
    quickReplies: [
      "I can't speak, please read this.",
      'Please slow down.',
      'Can you write that?',
      'Yes',
      'No',
      'Thank you',
      'One moment please',
      'I understand',
    ],
  },
  {
    code: 'hi-IN',
    label: 'हिन्दी',
    quickReplies: [
      'मैं बोल नहीं सकता/सकती, कृपया इसे पढ़ें।',
      'कृपया धीरे बोलें।',
      'क्या आप इसे लिख सकते हैं?',
      'हाँ',
      'नहीं',
      'धन्यवाद',
      'कृपया एक मिनट रुकें',
      'मैं समझ गया/गई',
    ],
  },
  {
    code: 'gu-IN',
    label: 'ગુજરાતી',
    quickReplies: [
      'હું બોલી શકતો/શકતી નથી, કૃપા કરીને આ વાંચો.',
      'કૃપા કરીને ધીમે બોલો.',
      'શું તમે તે લખી શકો?',
      'હા',
      'ના',
      'આભાર',
      'કૃપા કરીને એક મિનિટ થોભો',
      'હું સમજી ગયો/ગઈ',
    ],
  },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en-IN';

export function getLanguage(code: LanguageCode): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
