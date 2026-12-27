---
id: FEAT-MY-PHRASES
title: "onMute — Feature: My phrases"
version: 1.1.0
status: Frozen
owner: Vedant
reviewers:
  - AI proxy for Vedant (confirmed by owner 2026-12-27)
created: 2026-12-27
updated: 2026-12-27
milestone: M6
category: Features
priority: High
depends_on:
  - DOM-TALK
  - CONST-CORE
  - STD-CORE
  - ADR-0002
required_by: []
related_documents: []
related_domains:
  - DOM-TALK
related_features: []
related_decisions:
  - ADR-0002
tags:
  - feature
  - privacy
risk: High
complexity: Medium
---

# Feature: My phrases

**Tier:** High, because it stores personal text.

## 1. Overview

A person saves the sentences they need often, such as "I have an appointment at 3", and says one with a single tap. The
eight built-in phrases can't cover a name, an address or a medical need.

## 2. Owning Domain

`DOM-TALK`. No other domain is involved.

## 3. Acceptance Criteria

**Managing**

- [x] AC1. Settings has a "My phrases" row that opens the phrases screen. In "Listen for me" the row is not shown.
- [x] AC2. When the conversation is empty, Talk shows "Add your own phrase" last, in neutral colours. It opens the same
      screen.
- [x] AC3. A phrase can be added, changed and removed with buttons that carry a word. Nothing needs a swipe or long press.
- [x] AC4. Removing asks first and shows the phrase. Cancel leaves the list unchanged.
- [x] AC5. Blank text is not saved. A phrase the user already has, or a built-in one, is refused with a visible reason.
      Letter case and outer spaces don't make a phrase different.
- [x] AC6. A phrase has at most 120 characters, and a language at most 20 phrases. A visible message appears at each limit.
- [x] AC7. The screen names the language its list belongs to.

**Using**

- [x] AC8. On Talk, the user's phrases come before the built-in ones, in the order they were added. A changed phrase keeps
      its place.
- [x] AC9. One tap speaks the phrase exactly as typed. A half-typed message stays in the box.
- [x] AC10. Phrases belong to a language. Switching from Hindi to Gujarati shows the Gujarati ones, and switching back shows
      the Hindi ones unchanged. English (India) and English (US) share a list.
- [x] AC11. A message said in one language is replayed in that language after the language changes.
- [x] AC12. Phrases never move by themselves. They may move after the user adds, changes or removes a phrase, taps
      Try again, or changes language. Talk waits up to one second for the user's phrases. After that it shows the
      built-in ones, and adds the user's after them if they arrive late, until the app is next opened. Typing and listening never wait.
      *Test: delay the read.*
- [x] AC13. In the scrolling row during a conversation, a phrase takes at most 80% of the screen width and two lines, then an
      ellipsis. The empty screen, the spoken message and the screen-reader label have the full text.
- [ ] AC14. A phrase that can't be spoken shows the existing "Not said out loud" notice.

**Keeping**

- [x] AC15. Phrases are still there after the app is closed and opened again.
- [x] AC16. If adding or changing fails, a visible message says so and the typed text stays. If removing fails, a visible
      message says so and the phrase stays. The list on screen always matches what is stored.
- [x] AC17. **Unreadable** (the phone returns an error): Talk and the phrases screen say so. Saving is blocked until "Try
      again" works, so unread phrases are never overwritten.
- [x] AC18. **Damaged** (the text was read but makes no sense): valid phrases still work, and the user is told. Nothing is
      overwritten until the user confirms erasing the damaged part. Other languages and settings are not affected.
- [x] AC19. The phrases screen says where phrases are kept and who can read them. On iPhone it also says that deleting the
      app may not erase them.
- [x] AC20. Phrase text never appears in logs.

**Access**

- [x] AC21. The phrases screen and Talk have no cut-off controls or unreachable buttons at Largest, in Hindi, with stronger
      contrast, in dark mode, and with the keyboard open. Tested with 20 phrases of 120 characters.
- [x] AC22. Screen-reader labels include the phrase, such as "Remove: I have an appointment at 3".

## 4. API Surface

A new screen, `/phrases`. No endpoints.

## 5. Events

None.

## 6. Data Changes

A list of texts per language, stored as decided in `ADR-0002`.

## 7. Edge Cases & Validations

- Two taps on Add save one phrase.
- Removing a phrase while another is still being added keeps both changes.
- Removing a phrase while it is being changed ends the change.
- Leaving the screen with unsaved text drops that text.

**Words on screen (English)**

| Where | Text |
| --- | --- |
| Settings section | Phrases |
| Settings row and title | My phrases |
| Talk | Add your own phrase |
| Note | Saved only on this phone. They will not move to a new phone. Anyone who can see your screen can read them. |
| Note, iPhone only | Deleting the app may not erase them. Remove them here first. |
| Field | Type a phrase |
| Buttons | Add, Save, Cancel, Change, Remove, Try again |
| Empty | You have not added any phrases yet. |
| Blank | Type a phrase first. |
| Duplicate | You already have this phrase. |
| Longest | That is the longest a phrase can be. |
| Full | You have 20 phrases. Remove one to add another. |
| Remove question | Remove this phrase? |
| Save failed | Not saved. Please try again. |
| Remove failed | Not removed. Please try again. |
| Read failed | Your phrases could not be opened. Try again. |
| Read failed again | Still not opened. Close the app, open it and try again. |
| Damaged | Some saved phrases are damaged and cannot be shown. |
| Damaged button | Erase damaged phrases |
| Damaged question | Erase the damaged phrases? The phrases you can see will stay. |
| Damaged confirm | Erase |
| Settings not saved | Your last choice was not saved. It may be lost when the app closes. |
| Settings not opened | Your saved settings could not be opened. |
| Settings damaged | Your saved settings were damaged. Please choose them again. |

**Not in this version:** reordering, groups, icons, sync, import, export, suggestions, saving from conversations, and changing
the built-in phrases.

## 8. Non-Functional Considerations

| Standard | Relevant? | Notes |
| --- | --- | --- |
| `STD-CORE` Code | Yes | All text in every language |
| `STD-CORE` Testing | Yes | AC5, AC6, AC10 and AC15 to AC18 have automated tests |
| `STD-CORE` Security | Yes | AC19, AC20, `ADR-0002` |
| `STD-CORE` Accessibility | Yes | AC3, AC21, AC22 |

## 9. Definition of Done

- [x] `npm run check` passes.
- [x] Every criterion is checked on the iPhone simulator, or its result says why not. AC14 is the exception and stays open.
- [x] The largest possible Gujarati list is saved and read back.

### Results, 2026-12-27

**Simulator** is the app on iPhone 18 Pro, iOS 27.3. **Simulated** is the same with temporary test storage, settings or
messages. No real phone was used.

| Criteria | Result |
| --- | --- |
| AC1 to AC5, AC7, AC8, AC15, AC22 | Simulator. AC1 in "Listen for me" was simulated. AC5, AC8 and AC15 also have unit tests |
| AC6, AC16, AC17, AC18 | Simulated, and unit tests |
| AC9, AC13 | Simulated |
| AC10 | Simulator for Hindi and English, unit test for Gujarati |
| AC11 | Simulator, reading the language passed to the voice from a temporary log |
| AC12 | Simulated with a 15 second read |
| AC14 | Untested here. The existing notice was not changed |
| AC19 | Simulator on iPhone. The Android wording was checked in code only |
| AC20 | Code only |
| AC21 | Simulated in Hindi at Largest. Face to face was also checked, idle and listening. Gujarati was not seen on screen |

**Known issues**

- After a phrase of two or more lines is saved, the box can stay tall until the screen is reopened.
- Very fast simulated typing lost or reordered some words in the box. Not seen at normal speed. Check on a real phone.
- The length message is not announced to a screen reader when typing reaches the limit.

**Before a release, by people:** a real iPhone and Android phone, VoiceOver and TalkBack, and native Hindi and Gujarati
readers.
