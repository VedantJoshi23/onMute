export type LanguageCode = 'en-IN' | 'en-US' | 'hi-IN' | 'gu-IN';

interface Language {
  code: LanguageCode;
  /** Shown in the language picker, in its own script. */
  label: string;
  /** Short, frequent answers first. Keep the order the same in every language. */
  quickReplies: string[];
}

// Phrases are spoken as written, so avoid slashes and gendered wording.
// The Hindi and Gujarati phrases need review by a native speaker.
export const LANGUAGES: Language[] = [
  {
    code: 'en-IN',
    label: 'English (India)',
    quickReplies: [
      'Yes',
      'No',
      'Thank you',
      'I understand',
      'One moment please',
      'Please slow down.',
      'Can you write that?',
      "I can't speak, please read this.",
    ],
  },
  {
    code: 'en-US',
    label: 'English (US)',
    quickReplies: [
      'Yes',
      'No',
      'Thank you',
      'I understand',
      'One moment please',
      'Please slow down.',
      'Can you write that?',
      "I can't speak, please read this.",
    ],
  },
  {
    code: 'hi-IN',
    label: 'हिन्दी',
    quickReplies: [
      'हाँ',
      'नहीं',
      'धन्यवाद',
      'समझ में आ गया',
      'कृपया एक मिनट रुकें',
      'कृपया धीरे बोलें।',
      'क्या आप इसे लिख सकते हैं?',
      'मुझसे बोला नहीं जाता, कृपया इसे पढ़ें।',
    ],
  },
  {
    code: 'gu-IN',
    label: 'ગુજરાતી',
    quickReplies: [
      'હા',
      'ના',
      'આભાર',
      'સમજાઈ ગયું',
      'કૃપા કરીને એક મિનિટ થોભો',
      'કૃપા કરીને ધીમે બોલો.',
      'શું તમે તે લખી શકો?',
      'મારાથી બોલાતું નથી, કૃપા કરીને આ વાંચો.',
    ],
  },
];

/** The phone's own language when we support it, otherwise Indian English. */
export function getDefaultLanguage(): LanguageCode {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale;
  const match =
    LANGUAGES.find((l) => l.code === locale) ??
    LANGUAGES.find((l) => l.code.split('-')[0] === locale.split('-')[0]);
  return match?.code ?? 'en-IN';
}

export function getLanguage(code: LanguageCode): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
