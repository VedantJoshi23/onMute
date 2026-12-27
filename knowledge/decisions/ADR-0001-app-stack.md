---
id: ADR-0001
title: "Keep Expo, React Native and TypeScript"
version: 1.0.0
status: Frozen
owner: Vedant
reviewers:
  - AI proxy for Vedant (confirmed by owner 2026-12-27)
created: 2026-12-27
updated: 2026-12-27
milestone: M3
category: Decision
priority: High
depends_on:
  - ARCH-SYSTEM
required_by: []
related_documents: []
related_domains: []
related_features: []
related_decisions: []
tags:
  - technology
risk: High
complexity: Low
---

# ADR-0001 — Keep Expo, React Native and TypeScript

**Stack freedom:** Partial autonomy *(proxy inference, confirmed by owner 2026-12-27)*. The stack below is fixed, and the agent chooses within it.
Preferring free and open source tools is an assumption (55%), so it is an open question for the owner.

## Context

The app already runs on Expo SDK 56. It needs speech, a microphone, and iPhone and Android from a small team.

## Options Considered

- **Expo and React Native.** One codebase, and working speech modules already in use. Native bugs must wait for a module
  update or be patched with a plugin.
- **Native Swift and Kotlin.** Best control of speech and screen readers, but two apps to build and test.
- **Flutter.** One codebase, but a full rewrite with no gain for users.

## Decision

Keep Expo, React Native and TypeScript. The first feature adds no runtime dependency.

## Consequences

Both platforms stay in step. The `ios/` and `android/` folders are generated, so native settings belong in `app.json`.

## Revisit Criteria

A speech or screen-reader need that no maintained module can meet.
