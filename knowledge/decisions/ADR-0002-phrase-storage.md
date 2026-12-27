---
id: ADR-0002
title: "Store phrases in the phone's secure storage"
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
  - CONST-CORE
  - ARCH-SYSTEM
required_by: []
related_documents: []
related_domains: []
related_features:
  - FEAT-MY-PHRASES
related_decisions: []
tags:
  - privacy
risk: High
complexity: Low
---

# ADR-0002 — Store phrases in the phone's secure storage

## Context

Personal phrases may contain a name, an address or a medical need. Law 3 keeps them on the phone. Two facts matter:

- On Android, `allowBackup` is on. `expo-secure-store` ships rules that keep its data out of backups, but only if its
  plugin is listed in `app.json`, and it isn't.
- On iPhone, stored values can move to a new phone through a backup unless they are marked for this device only.

## Options Considered

- **`expo-secure-store`, this device only.** Encrypted and already installed. Phrases must be typed again on a new phone.
- **`expo-secure-store`, allowed to move.** Convenient, but private text would enter a backup without the user being asked.
- **AsyncStorage or a file.** Simpler for long lists, but not encrypted, included in backups, and a new dependency.

## Decision

Use `expo-secure-store`, marked `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, and add its plugin to `app.json` so Android leaves it out
of backups and phone-to-phone transfers. Set the plugin's `faceIDPermission` to `false`, because the app doesn't use
Face ID. Pass the device-only option on every write: an update doesn't change how an existing iPhone item is kept. Use one
key per language, separate from settings.

## Consequences

- The app can truthfully say that phrases stay on this phone. It must also say that they won't move to a new one.
- Android needs its native folder regenerated (`npx expo prebuild`) before the backup rules apply. Check the generated
  manifest afterwards.
- On iPhone, stored values can remain after the app is deleted, and may reappear if it is reinstalled. We chose
  not to detect a reinstall, so the phrases screen tells iPhone users to remove phrases first.
- On Android, if the phone can no longer decrypt a value, the library may delete it and report that nothing was saved. The
  app can't tell this apart from an empty list.

## Revisit Criteria

Users ask to move phrases to a new phone, or a list outgrows the limits in `FEAT-MY-PHRASES`.
