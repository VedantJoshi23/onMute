---
id: DIVERGENCE-LOG
title: "onMute — Divergence Log"
version: 0.1.0
status: Draft
owner: Vedant
reviewers: []
created: 2026-12-27
updated: 2026-12-27
milestone: M8
category: Decision
priority: High
depends_on: []
required_by: []
related_documents: []
related_domains: []
related_features: []
related_decisions:
  - ADR-0005
  - ADR-0007
tags:
  - divergence
risk: Medium
complexity: Low
---

# Divergence Log

The rules are in Oriveda `ADR-0005` rule 4 and `ADR-0007` rule 2. Entries are never deleted.

## Entries

| ID | Spec § | Spec says | Code does | Found in | Status | Due | Resolved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DIV-001 | `CONST-CORE` §5 Law 4 | Every failure that matters is visible | A failed save of settings only writes to the console | adoption, 03f5ae6 | code-fixed | 2027-01-31 | 2026-12-27 |
| DIV-002 | `CONST-CORE` §5 Law 4 | Every failure that matters is visible | A failed load of settings only writes to the console, and the defaults can then overwrite the saved settings | adoption, 03f5ae6 | code-fixed | 2027-01-31 | 2026-12-27 |
| DIV-003 | `DOM-TALK` §3.4 | A message is spoken in the language it was written in | Replaying a message uses the current language | adoption, 03f5ae6 | code-fixed | 2027-01-31 | 2026-12-27 |
| DIV-004 | `STD-CORE` Code | Unused files are removed | Eleven unused starter files remain. The owner agreed to delete them on 2026-12-27 | adoption, 03f5ae6 | code-fixed | | 2026-12-27 |
