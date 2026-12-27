---
id: ARCH-SYSTEM
title: "onMute — System architecture"
version: 1.0.0
status: Frozen
owner: Vedant
reviewers:
  - AI proxy for Vedant (confirmed by owner 2026-12-27)
created: 2026-12-27
updated: 2026-12-27
milestone: M3
category: Architecture
priority: High
depends_on:
  - CONST-CORE
required_by: []
related_documents: []
related_domains:
  - DOM-TALK
related_features: []
related_decisions: []
tags:
  - architecture
risk: High
complexity: Low
---

# System architecture

## 1. Service boundaries — Adopted (KC-021)

| Context | Owns | Does not own |
| --- | --- | --- |
| `DOM-TALK` | The conversation on screen, speaking, listening, the user's phrases and settings | Speech engines, voices, the phone's permissions |

One context is enough today. Split it when a second part needs different rules or its own data, such as translation.

**External:** the phone's text-to-speech and speech recognition. Recognition may use the network (Law 2).

## 2. Domain model — Adapted (KC-015)

| Thing | Kept | Notes |
| --- | --- | --- |
| Message | In memory only | Said by the user, or heard from the other person |
| Settings | On the phone | One value |
| Phrase | On the phone | Text belonging to one language. New with `FEAT-MY-PHRASES` |

## 3. Events — not used

A monolith doesn't need them, and the code has none (KC-022).

## 4. Folder structure — Adopted (KC-010)

Folders stay grouped by technical role: `app/` screens, `components/`, `contexts/` shared state, `hooks/`, `constants/`,
and `utils/` for logic with no React in it, so it can be tested alone.

## 5. Scalability — Designed

There is no server to scale. What grows is data on the phone, so every stored list has a limit.
