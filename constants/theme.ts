/**
 * Design tokens. See DESIGN.md for the rules behind them.
 *
 * Two colours carry meaning everywhere in the app:
 *   speak  (blue)  - my words, said out loud by the phone
 *   listen (amber) - other people's words, shown as text
 * Never use them for anything else, and never without an icon and a word.
 */
export interface Palette {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  speak: string;
  onSpeak: string;
  listen: string;
  onListen: string;
  /** Edge that keeps amber visible against a white background. */
  listenEdge: string;
  listenSoft: string;
  onListenSoft: string;
  danger: string;
  onDanger: string;
}

const light: Palette = {
  background: '#FFFFFF',
  surface: '#F1F3F6',
  text: '#14171C',
  textMuted: '#4A515B',
  border: '#7A828D',
  speak: '#1746B4',
  onSpeak: '#FFFFFF',
  listen: '#FFC640',
  onListen: '#1C1500',
  listenEdge: '#8A6100',
  listenSoft: '#FFF1CC',
  onListenSoft: '#241B00',
  danger: '#A3161F',
  onDanger: '#FFFFFF',
};

const dark: Palette = {
  background: '#101215',
  surface: '#1E2227',
  text: '#F4F5F7',
  textMuted: '#B6BCC5',
  border: '#7E8691',
  speak: '#A9C4FF',
  onSpeak: '#06183F',
  listen: '#FFC640',
  onListen: '#1C1500',
  listenEdge: '#FFC640',
  listenSoft: '#3A2D0A',
  onListenSoft: '#FFEBB8',
  danger: '#FFB3B0',
  onDanger: '#3D0004',
};

const lightContrast: Palette = {
  ...light,
  surface: '#FFFFFF',
  text: '#000000',
  textMuted: '#000000',
  border: '#000000',
  speak: '#002B8F',
  onListen: '#000000',
  listenEdge: '#000000',
  listenSoft: '#FFF1CC',
  onListenSoft: '#000000',
  danger: '#7A0009',
};

const darkContrast: Palette = {
  ...dark,
  background: '#000000',
  surface: '#000000',
  text: '#FFFFFF',
  textMuted: '#FFFFFF',
  border: '#FFFFFF',
  speak: '#C9DAFF',
  onSpeak: '#000000',
  listen: '#FFD665',
  onListen: '#000000',
  listenEdge: '#FFD665',
  listenSoft: '#2E2300',
  onListenSoft: '#FFFFFF',
};

export const palettes = {
  light: { normal: light, high: lightContrast },
  dark: { normal: dark, high: darkContrast },
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24 };

/** One corner radius for controls and messages. */
export const radius = 16;

/** Smallest height of anything that can be tapped, and of the main actions. */
export const target = { min: 56, action: 72 };

// Line heights are about 1.5x the size: Hindi and Gujarati marks are cut off below that.
export const type = {
  title: { fontSize: 30, lineHeight: 45, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 30, fontWeight: '700' },
  action: { fontSize: 22, lineHeight: 34, fontWeight: '700' },
  /** Phrases and typed text use this size too, scaled by the text size setting. */
  body: { fontSize: 18, lineHeight: 27, fontWeight: '500' },
  /** Conversation text. Scaled by the text size setting. */
  message: { fontSize: 24, lineHeight: 36, fontWeight: '500' },
  /** Text for the person opposite, already large; the size setting is the user's own. */
  partner: { fontSize: 34, lineHeight: 51, fontWeight: '700' },
} as const;

export const textSizes = { standard: 1, large: 1.3, largest: 1.65 };
export type TextSize = keyof typeof textSizes;
