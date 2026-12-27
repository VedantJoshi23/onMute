---
id: DISC-RECOMMENDATIONS
title: "onMute — Discovery and recommendations"
version: 0.1.0
status: Draft
owner: Vedant
reviewers:
  - AI proxy for Vedant (confirmed by owner 2026-12-27)
created: 2026-12-27
updated: 2026-12-27
milestone: M1
category: Discovery
priority: High
depends_on: []
required_by: []
related_documents: []
related_domains: []
related_features: []
related_decisions: []
tags:
  - discovery
risk: Medium
complexity: Low
---

# Discovery and recommendations

One document covers Oriveda's ten investigations, at the depth the first feature needs (Oriveda `ADR-0005`, walking
skeleton). Claims are in `evidence/README.md`. An area gets its own document when a feature needs more detail.

| Investigation | What we know | Claims | Confidence |
| --- | --- | --- | --- |
| Repository structure | One small app, grouped by technical role. Eleven starter files are unused. | KC-010, KC-011 | 95 |
| Business vision | Two-way communication for deaf and non-speaking people, offline first, clear at a glance. | KC-001, KC-002, KC-040, KC-041 | 100 |
| Feature inventory | Speaking, captions, fixed phrases and face to face exist. Custom phrases and translation were promised but don't exist. | KC-003, KC-004, KC-012 to KC-014 | 95 |
| User journeys | A loop with a hearing person, often unplanned and under pressure. **Gap: no evidence from real users.** | KC-005, KC-006, KC-030, KC-032 | 80 |
| Data model | One settings value on the phone. Messages live only in memory. | KC-015 | 100 |
| Domain discovery | One domain. Everything meets on the Talk screen. No domain events exist. | KC-021, KC-022 | 95 |
| Technical architecture | A client-only app. Speech comes from the phone. **Gap: no performance targets.** | KC-016 | 85 |
| Hidden business rules | Ask before audio goes online, never caption the phone's own voice, show failures visibly. | KC-017 to KC-019 | 95 |
| Technical debt | No tests, unchecked translations, and no real-phone or screen-reader testing. | KC-020, KC-023, KC-031 | 95 |

**Non-functional requirements found:** offline use (KC-002), clear at a glance (KC-040). None for performance.

## What not to assume

- "Deaf" is not one group. Many deaf people sign, and written English, Hindi or Gujarati may be a second language.
- "Works offline" is not yet true for every language or phone. See KC-017.
- The README is the vision, not a description of the app today. Its comparison with other apps has no source.
- Accessibility labels in code are not proof that the app works with a screen reader.

## Recommendations

| ID | Recommendation | Source |
| --- | --- | --- |
| R1 Keep | Ask before audio goes online | KC-017 |
| R2 Keep | Show every failure on screen | KC-019 |
| R3 Keep | Two actions that keep their colour and place | KC-040 |
| R4 Keep | Conversations only in memory | KC-015 |
| R5 Improve | Let people add their own phrases | KC-003, KC-013 |
| R6 Improve | Add automated tests, starting with stored data | KC-020 |
| R7 Improve | Get the Hindi and Gujarati checked | KC-023 |
| R8 Improve | Announce captions to VoiceOver | KC-031 |
| R9 Improve | Study offline translation before promising it | KC-004, KC-014 |
| R10 Remove | Unused starter files, once the owner agrees | KC-011 |
