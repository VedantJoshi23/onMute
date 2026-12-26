# onMute design rules

People use this app under pressure: at a counter, on a platform, in a hospital. Many cannot hear, speak or see
well. Every screen must be understood at a glance and work the same way every time.

## The idea: two actions

| | Speak | Listen |
|---|---|---|
| Means | My words, said out loud | Their words, shown as text |
| Colour | Blue | Amber |
| Icon | Speaker | Ear |
| Side | Right | Left |

- Use blue and amber for nothing else. Settings, selection and Face to face are black, white and grey.
- Never rely on colour alone. The main buttons always have the icon and a word; messages also differ by side.
- A running action keeps its colour and place. Only the icon and word change, to Stop.
- With nothing to say yet, the blue button says Type, or Close while the keyboard is open, because that is what it does.

## Rules

1. **Say what is true.** "Please talk now" shows only while the microphone is on. If speech fails, say so.
2. **Show, don't sound.** Every event needs a visible sign. Vibration is an extra.
3. **Words, not jargon.** "Speak for me", not "Mute mode". Describe what the phone does, not the person.
4. **No dead controls.** Don't show a feature until it works.
5. **Remove first.** If an element does no job, delete it. No emoji, gradients, shadows or decorative motion.
6. **Their words come first.** When space is short, keep the newest words from the other person visible,
   starting from their first word.

## Numbers

Defined in `constants/theme.ts`.

- Tap targets are at least 56 pt high. Main actions are 72 pt.
- Text contrast is at least 7:1, and borders at least 3:1, in light, dark and stronger contrast.
- Line height is about 1.5 times the text size, or Hindi and Gujarati marks are cut off.
- One corner radius, 16.
- The message size setting scales messages, phrases and typed text. Layouts must also survive the phone's own large text.

## Before merging a UI change

- All text is in `constants/strings.ts`, in every language, and checked by a native speaker.
- Look at the running app in dark mode, stronger contrast, Largest, Hindi, and with the keyboard open.
- Look at Face to face, both idle and listening.
- Spoken phrases contain no slashes and avoid gendered wording.
