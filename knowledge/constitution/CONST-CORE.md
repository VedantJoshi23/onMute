---
id: CONST-CORE
title: "onMute — Engineering Constitution"
version: 1.0.0
status: Frozen
owner: Vedant
reviewers:
  - AI proxy for Vedant (confirmed by owner 2026-12-27)
created: 2026-12-27
updated: 2026-12-27
milestone: M2
category: Constitution
priority: Critical
depends_on:
  - DISC-RECOMMENDATIONS
required_by: []
related_documents: []
related_domains: []
related_features: []
related_decisions: []
tags:
  - constitution
risk: High
complexity: Low
---

# onMute — Engineering Constitution

**Confirmed by the owner on 2026-12-27.** An AI proxy first made these choices while the owner had delegated the run
(KC-042). The owner then confirmed the Laws and the proxy's other decisions.

## 1. Engineering Philosophy

People use onMute when they can't fall back on speech or hearing. Good means they can trust what the screen says and act
without thinking. When simple and clever compete, simple wins.

## 2. Rigor Level

**Chosen:** Production-grade *(proxy inference, confirmed by owner)*

- **Included:** this Constitution, a spec or spec card per feature, a divergence log, type checks, lint, tests for stored
  data, and the checks in `DESIGN.md`.
- **Not included:** an RFC process, a decision record per change, coverage targets, or a separate document for each
  Discovery area.

## 3. AI Collaboration Contract

**Chosen:** Principal Engineer *(proxy inference, confirmed by owner)*

The agent challenges weak requests, gives a recommendation, and reports what was not tested. It asks the owner before
pushing, merging, publishing, spending, creating accounts, or sending data to an outside service.

## 4. Architecture Ambition

**Chosen:** Monolith *(proxy inference, confirmed by owner)*. One app with no server.

## 5. Laws

### Law 1 — Tell the truth

> The app never shows or implies something that isn't true, including whether the microphone is on, whether words were
> spoken, whether something was saved, and whether it works offline.

**Source:** `DISC-RECOMMENDATIONS` R2; `DESIGN.md` rule 1.

### Law 2 — Ask before audio goes online

> When the app can't be sure that listening stays on the phone, it asks before the microphone opens.

**Source:** `DISC-RECOMMENDATIONS` R1, KC-017.

### Law 3 — Private words stay private

> Conversations are never saved. Personal phrases are stored only on the phone, and our code never sends
> either anywhere.

**Source:** `DISC-RECOMMENDATIONS` R4, KC-015. As a Law: proxy inference, confirmed by owner.

### Law 4 — Every event can be seen

> Every event and failure that matters to the user has a visible sign, never only a sound or a vibration.

**Source:** `DISC-RECOMMENDATIONS` R2, KC-019.

### Law 5 — The user chooses the words

> The phone says something aloud only when the user asked for those exact words.

**Source:** KC-012 (current behaviour). As a Law: proxy inference, confirmed by owner.

### Law 6 — No account, and no hidden need for internet

> Speaking, typing and reading never need an account. Anything that needs the internet says so first.

**Source:** KC-002. "No account" is a proxy inference, confirmed by owner.

### Law 7 — Actions stay where people learned them

> Speak and Listen keep their meaning and colour on every screen, and their side whenever both are shown. Labels
> such as Type, Close and Stop may change as `DESIGN.md` allows.

**Source:** `DISC-RECOMMENDATIONS` R3, KC-040.

## 6. Amendment Process

A Frozen version changes only through a decision record giving the reason, plus a list of existing work that would no
longer comply. The exception is section 2 to 4 confirmations by the owner, which only record who decided.
