---
id: STD-CORE
title: "onMute — Standards"
version: 0.1.0
status: Draft
owner: Vedant
reviewers:
  - AI proxy for Vedant (confirmed by owner 2026-12-27)
created: 2026-12-27
updated: 2026-12-27
milestone: M4
category: Standards
priority: High
depends_on:
  - CONST-CORE
  - ARCH-SYSTEM
required_by: []
related_documents:
  - DESIGN.md
related_domains: []
related_features: []
related_decisions: []
tags:
  - standards
risk: Medium
complexity: Low
---

# Standards

One short document instead of one per category, because the project is small. Split a category out when it outgrows a
few rules.

## Applicability

| Category | Applies? | Why |
| --- | --- | --- |
| Code, Testing, Security, Accessibility | Yes | Below |
| Performance | Not yet | No targets or measurements exist (Discovery gap) |
| CI/CD | Not yet | Nothing is released. `npm run check` runs by hand. Add it to CI before the first release |
| Observability | Not yet | Sending logs would break Law 3. Failures are shown to the user instead |
| API, Database, SEO | No | No server, no database, no public web page |

## Code

- **Scope:** all TypeScript.
- **Rules:** user-facing text lives only in `constants/strings.ts`, in every language. Logic that handles stored data has no
  React in it. Unused features and files are removed.
- **Example:** `t.save`, not `'Save'`.
- **Exceptions:** names of languages, written in their own script.
- **Enforcement:** TypeScript fails when a language lacks a string. The rest is review.

## Testing

- **Scope:** logic that can lose or change a user's words.
- **Rules:** each acceptance criterion about stored data has a test, including failure. Screens are checked by running the app.
  Reports say what was simulated and what was real.
- **Example:** a test where saving fails and the old list survives. Not: a test that a constant equals itself.
- **Exceptions:** speech and native modules, which are checked on a phone.
- **Enforcement:** `npm test`.

## Security

- **Scope:** anything the user types, says or hears.
- **Rules:** personal text goes only into secure storage and never into logs. New native permissions need a decision record.
- **Example:** `console.warn('Could not save phrases')`, without the phrases.
- **Exceptions:** none.
- **Enforcement:** review.

## Accessibility

- **Scope:** every screen.
- **Rules:** the numbers and checks in `DESIGN.md` apply. Every action has a labelled button. No action needs a swipe or a
  long press.
- **Example:** a Remove button with the word on it. Not: swipe to delete.
- **Exceptions:** none.
- **Enforcement:** the checks in `DESIGN.md`, and VoiceOver and TalkBack on real phones before a release.
