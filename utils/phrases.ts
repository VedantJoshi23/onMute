import type { LanguageCode } from '@/constants/languages';

/** Phrases belong to a language, not a region: both kinds of English share a list. */
export type PhraseGroup = 'en' | 'hi' | 'gu';
export const phraseGroup = (language: LanguageCode) => language.slice(0, 2) as PhraseGroup;

export const MAX_PHRASE_LENGTH = 120;
export const MAX_PHRASES = 20;

export interface PhraseList {
  /** Only a ready list may be saved over. See FEAT-MY-PHRASES. */
  status: 'ready' | 'unreadable' | 'damaged';
  phrases: string[];
  /** The user tried again and it still could not be read. */
  retried?: boolean;
}

/** The phone's storage. Both reject when the phone reports an error. */
export interface TextStorage {
  read: (key: string) => Promise<string | null>;
  write: (key: string, value: string) => Promise<void>;
}

const keyFor = (group: PhraseGroup) => `phrases.${group}`;

export async function loadPhrases(storage: TextStorage, group: PhraseGroup): Promise<PhraseList> {
  let raw: string | null;
  try {
    raw = await storage.read(keyFor(group));
  } catch {
    return { status: 'unreadable', phrases: [] };
  }
  if (raw === null) return { status: 'ready', phrases: [] };
  try {
    const saved: unknown = JSON.parse(raw);
    if (!Array.isArray(saved)) return { status: 'damaged', phrases: [] };
    const phrases = saved.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
    return { status: phrases.length === saved.length ? 'ready' : 'damaged', phrases };
  } catch {
    return { status: 'damaged', phrases: [] };
  }
}

/** True only once the phone has confirmed the save. */
export async function savePhrases(storage: TextStorage, group: PhraseGroup, phrases: string[]): Promise<boolean> {
  try {
    await storage.write(keyFor(group), JSON.stringify(phrases));
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads and saves each language's list one step at a time. Every change is applied to the latest
 * list, so two quick changes both survive.
 */
export function createPhraseStore(storage: TextStorage, onChange: (group: PhraseGroup, list: PhraseList) => void) {
  const lists: Partial<Record<PhraseGroup, PhraseList>> = {};
  const queues: Partial<Record<PhraseGroup, Promise<unknown>>> = {};

  const inTurn = <T>(group: PhraseGroup, step: () => Promise<T>): Promise<T> => {
    const result = (queues[group] ?? Promise.resolve()).then(step);
    queues[group] = result;
    return result;
  };
  const set = (group: PhraseGroup, list: PhraseList) => {
    lists[group] = list;
    onChange(group, list);
  };

  return {
    load: (group: PhraseGroup) =>
      inTurn(group, async () => {
        const before = lists[group]?.status;
        if (before && before !== 'unreadable') return; // already open
        const list = await loadPhrases(storage, group);
        set(group, before && list.status === 'unreadable' ? { ...list, retried: true } : list);
      }),
    /** False if the phone did not keep the change. Damaged lists change only when `erasing`. */
    change: (group: PhraseGroup, edit: (now: string[]) => string[], erasing = false) =>
      inTurn(group, async () => {
        const now = lists[group];
        if (now?.status !== 'ready' && !(erasing && now?.status === 'damaged')) return false;
        const phrases = edit(now.phrases);
        const saved = await savePhrases(storage, group, phrases);
        if (saved) set(group, { status: 'ready', phrases });
        return saved;
      }),
  };
}

export type PhraseProblem = 'blank' | 'duplicate' | 'full' | 'tooLong';

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Why this text can't be saved, or null if it can. `changing` is the phrase it replaces. */
export function findProblem(
  text: string,
  mine: string[],
  builtIn: string[],
  changing: string | null = null
): PhraseProblem | null {
  if (!text.trim()) return 'blank';
  if (text.trim().length > MAX_PHRASE_LENGTH) return 'tooLong';
  if ([...mine, ...builtIn].some((other) => other !== changing && same(other, text))) return 'duplicate';
  if (changing === null && mine.length >= MAX_PHRASES) return 'full';
  return null;
}

/** Adds to the end, or puts the new text in the old one's place, so positions stay easy to remember. */
export function withPhrase(mine: string[], text: string, changing: string | null = null): string[] {
  const phrase = text.trim();
  return changing === null ? [...mine, phrase] : mine.map((other) => (other === changing ? phrase : other));
}
