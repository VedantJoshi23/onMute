# Evidence Log

Evidence about onMute and the claims drawn from it, per Oriveda `OV-000`. Entries are appended, never renumbered or
deleted. Confidence: Fact 90-100, Inference 60-89, Assumption 0-59.

## EVD-001

```yaml
id: EVD-001
type: vision
source: README.md (project document by the owners)
received: 2026-12-27
summary: Problem, users, features and workflows for an offline two-way communication app.
pipeline: vision
processed: true
claims:
  - {id: KC-001, statement: "onMute is meant for deaf people, people who cannot speak, and people who need both.", status: fact, confidence: 100, evidence_ids: [EVD-001], investigation: business-vision}
  - {id: KC-002, statement: "The vision promises that every feature works without internet.", status: fact, confidence: 100, evidence_ids: [EVD-001], investigation: business-vision}
  - {id: KC-003, statement: "The vision promises one-tap quick replies and custom templates.", status: fact, confidence: 100, evidence_ids: [EVD-001], investigation: feature-inventory}
  - {id: KC-004, statement: "The vision promises offline translation between languages.", status: fact, confidence: 100, evidence_ids: [EVD-001], investigation: feature-inventory}
  - {id: KC-005, statement: "The main journey is a loop with a hearing person: they speak and the user reads, then the user types and the phone speaks.", status: fact, confidence: 100, evidence_ids: [EVD-001], investigation: user-journeys}
  - {id: KC-006, statement: "The app is meant for unplanned situations such as restaurants, travel and emergencies.", status: fact, confidence: 95, evidence_ids: [EVD-001], investigation: user-journeys}
```

## EVD-002

```yaml
id: EVD-002
type: repository
source: this repository at 03f5ae6
received: 2026-12-27
summary: Expo SDK 56 app in TypeScript with four routes and no backend.
pipeline: repository
processed: true
claims:
  - {id: KC-010, statement: "Code is grouped by technical role (app, components, constants, contexts, hooks), not by domain.", status: fact, confidence: 100, evidence_ids: [EVD-002], investigation: repo-structure}
  - {id: KC-011, statement: "Eleven starter files in components/, hooks/ and constants/ are used by no screen.", status: fact, confidence: 95, evidence_ids: [EVD-002], investigation: repo-structure, notes: "Collapsible, ExternalLink, HapticTab, HelloWave, ParallaxScrollView, ThemedText, ThemedView, TabBarBackground (two files), Colors, useThemeColor. Checked by name search."}
  - {id: KC-012, statement: "Users can type or tap a phrase to have it spoken, read live captions, and turn the top of the screen to the other person.", status: fact, confidence: 95, evidence_ids: [EVD-002, EVD-003], investigation: feature-inventory}
  - {id: KC-013, statement: "The eight phrases per language are fixed in code; users cannot add, change or remove any.", status: fact, confidence: 100, evidence_ids: [EVD-002], investigation: feature-inventory}
  - {id: KC-014, statement: "There is no translation in the app.", status: fact, confidence: 100, evidence_ids: [EVD-002], investigation: feature-inventory}
  - {id: KC-015, statement: "Settings are one JSON value in expo-secure-store; conversations are held only in memory.", status: fact, confidence: 100, evidence_ids: [EVD-002], investigation: data-model}
  - {id: KC-016, statement: "The app makes no network calls of its own; only the phone's speech service may use the network.", status: inference, confidence: 85, evidence_ids: [EVD-002], investigation: technical-architecture}
  - {id: KC-017, statement: "The app asks before audio may go online whenever it cannot be sure the language works offline.", status: fact, confidence: 95, evidence_ids: [EVD-002], investigation: hidden-business-rules}
  - {id: KC-018, statement: "The microphone is held off while the phone speaks, so the app does not caption itself.", status: fact, confidence: 95, evidence_ids: [EVD-002], investigation: hidden-business-rules, notes: "Fact about the code. Not verified with real sound."}
  - {id: KC-019, statement: "The user is told visibly, not only by sound, when a message was not spoken.", status: fact, confidence: 95, evidence_ids: [EVD-002], investigation: hidden-business-rules}
  - {id: KC-020, statement: "There are no automated tests.", status: fact, confidence: 100, evidence_ids: [EVD-002], investigation: technical-debt}
  - {id: KC-021, statement: "Speaking, listening and phrases meet only in app/talk.tsx, which is about 500 lines.", status: fact, confidence: 95, evidence_ids: [EVD-002], investigation: domain-discovery}
  - {id: KC-022, statement: "The code has no domain events; parts talk through function calls and React state.", status: fact, confidence: 95, evidence_ids: [EVD-002], investigation: domain-discovery}
  - {id: KC-023, statement: "The Hindi and Gujarati text was written by an AI and has not been checked by a native speaker.", status: fact, confidence: 95, evidence_ids: [EVD-002, EVD-004], investigation: technical-debt}
```

## EVD-003

```yaml
id: EVD-003
type: screenshot
source: iPhone 18 Pro simulator (iOS 27.3) runs and five critique rounds during the redesign, December 2026
received: 2026-12-27
summary: An AI critic scored screenshots and code. Listening screens used sample text.
pipeline: screenshots
processed: true
claims:
  - {id: KC-030, statement: "Typing, speaking, three interface languages, text sizes and face to face work on the simulator.", status: fact, confidence: 95, evidence_ids: [EVD-003], investigation: user-journeys}
  - {id: KC-031, statement: "Real speech recognition, real phones, Android devices and screen readers are untested.", status: fact, confidence: 100, evidence_ids: [EVD-003], investigation: technical-debt}
  - {id: KC-032, statement: "No deaf or non-speaking person has tried the app.", status: inference, confidence: 80, evidence_ids: [EVD-003], investigation: user-journeys, notes: "None is recorded. The owner may know otherwise."}
```

## EVD-004

```yaml
id: EVD-004
type: conversation
source: the owner's messages to the coding agent, December 2026
received: 2026-12-27
summary: Goals, interface standard and working instructions in the owner's own words.
pipeline: vision
processed: true
claims:
  - {id: KC-040, statement: "The owner wants an interface that is easy to use, predictable at a glance and not straining.", status: fact, confidence: 100, evidence_ids: [EVD-004], investigation: business-vision}
  - {id: KC-041, statement: "Disabled users' needs come first, without excluding anyone else.", status: fact, confidence: 100, evidence_ids: [EVD-004], investigation: business-vision}
  - {id: KC-042, statement: "The owner delegated owner answers for this run to an AI proxy.", status: fact, confidence: 100, evidence_ids: [EVD-004], investigation: recommendations}
```

## Open gaps

- **user-journeys:** nothing from real users. The most useful evidence would be a short recording or notes of one deaf
  and one non-speaking person using the app at a real counter.
- **Performance:** no targets and no measurements.
- **Pricing, analytics, support, distribution:** no evidence, and nothing here depends on it yet.
