export type SettingsProblem = 'settingsNotSaved' | 'settingsNotOpened' | 'settingsDamaged';

interface Options<T> {
  defaults: T;
  read: () => Promise<string | null>;
  write: (value: string) => Promise<void>;
  /** Throws if the text makes no sense. */
  parse: (raw: string) => Partial<T>;
}

/** Keeps settings in step with the phone, and reports when it can't. */
export function createSavedSettings<T extends object>({ defaults, read, write, parse }: Options<T>) {
  let current = defaults;
  let changes: Partial<T> = {};
  let opened = false;
  let queue: Promise<unknown> = Promise.resolve();

  const open = async (): Promise<SettingsProblem | null> => {
    let raw: string | null;
    try {
      raw = await read();
    } catch {
      return 'settingsNotOpened';
    }
    opened = true;
    try {
      current = { ...defaults, ...(raw ? parse(raw) : {}), ...changes };
      return null;
    } catch {
      return 'settingsDamaged';
    }
  };

  const save = async (): Promise<SettingsProblem | null> => {
    // Never write over settings that could not be read.
    if (!opened && (await open()) === 'settingsNotOpened') return 'settingsNotSaved';
    try {
      await write(JSON.stringify(current));
      return null;
    } catch {
      return 'settingsNotSaved';
    }
  };

  return {
    get: () => current,
    open,
    /** Applies at once; the promise tells whether the phone kept it. */
    update(change: Partial<T>): Promise<SettingsProblem | null> {
      changes = { ...changes, ...change };
      current = { ...current, ...change };
      const saved = queue.then(save);
      queue = saved;
      return saved;
    },
  };
}
