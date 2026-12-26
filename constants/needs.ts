/** What the user wants the phone to do for them. */
export type Need = 'speak' | 'listen' | 'both';

export const NEEDS = [
  { need: 'speak', title: 'speakTitle', detail: 'speakDetail' },
  { need: 'listen', title: 'listenTitle', detail: 'listenDetail' },
  { need: 'both', title: 'bothTitle', detail: 'bothDetail' },
] as const;
