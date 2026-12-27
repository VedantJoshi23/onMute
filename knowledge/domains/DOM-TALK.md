---
id: DOM-TALK
title: "onMute — Domain: Talk"
version: 1.0.0
status: Frozen
owner: Vedant
reviewers:
  - AI proxy for Vedant (confirmed by owner 2026-12-27)
created: 2026-12-27
updated: 2026-12-27
milestone: M5
category: Domains
priority: High
depends_on:
  - ARCH-SYSTEM
  - CONST-CORE
required_by: []
related_documents: []
related_domains: []
related_features:
  - FEAT-MY-PHRASES
related_decisions:
  - ADR-0002
tags:
  - domain
risk: High
complexity: Medium
---

# Domain: Talk

**Depth:** Full. **Rigor:** High

## 1. Overview

Lets one person who can't hear, can't speak, or both, hold a conversation with someone nearby, using one phone.

## 2. Ownership

**Owns:** the conversation on screen, speaking, listening, the user's phrases and settings.

**Does not own:** speech engines, voices, or the phone's permissions.

## 3. Invariants

1. The microphone is closed while the phone speaks. **Source:** KC-018, Law 1.
2. A message that wasn't spoken is marked on screen. **Source:** KC-019, Law 4.
3. Messages exist only in memory. **Source:** KC-015, Law 3.
4. A phrase or message is always spoken in the language it was written in, even after the language changes. **Source:**
   new, so that Gujarati is never read by an English voice.
5. A phrase is shown and spoken exactly as the user typed it, apart from spaces at the ends. **Source:** Law 5.
6. A list is reported as saved only after the phone confirms it. **Source:** Law 1.

## 4. API Surface

No endpoints. Screens: `/welcome`, `/talk`, `/settings`, and `/phrases`.

## 5. Events

None (`ARCH-SYSTEM` section 3).

## 6. Data Ownership

Settings (key `settings`) and phrases (keys `phrases.en`, `phrases.hi`, `phrases.gu`), in the phone's secure storage.

## 7. Dependencies

**Allowed:** the phone's speech, storage and vibration, through Expo modules.

**Forbidden:** any server of our own, analytics, and any network request from app code.

```yaml oriveda-boundary
domain: DOM-TALK
paths:
  - "app/**"
  - "components/**"
  - "constants/**"
  - "contexts/**"
  - "hooks/**"
  - "utils/**"
allowed_dependencies: []
forbidden_dependencies: []
```

## 8. Edge Cases & Validations

- The language changes while listening: listening stops.
- Saving fails: the user is told and nothing already saved is lost.
- Stored data is damaged: other stored data still works.

## 9. Open Questions

- Does the phone's own voice engine ever send text online? Not verified (`technical-architecture`).
