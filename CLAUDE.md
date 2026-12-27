# onMute: agent bootstrap

This project is governed by [Oriveda](https://github.com/VedantJoshi23/Oriveda), kept as a git submodule at
`.oriveda-framework/`. If that folder is empty, run `git submodule update --init`.

**This file is a pointer, not a copy.** If rules start being restated here, that is a mistake to fix.

## Before any action

1. Pick the prompt that fits the task from
   `.oriveda-framework/knowledge/prompts/OV-008-prompt-library-protocol.md`. Everyday work is `PRM-FEATURE`;
   checking a change is `PRM-REVIEW`.
2. Load the specs it points to, and note which are Frozen and which are Draft. `knowledge/manifest.yaml` lists them.
3. Frozen specs bind the work. Draft specs inform it. Log any disagreement with a Draft spec in
   `knowledge/decisions/DIVERGENCE-LOG.md`, in the same change (Oriveda `ADR-0005`).

## This project's specs

- Constitution: `knowledge/constitution/CONST-CORE.md`. Its Laws must never be silently violated.
- Architecture: `knowledge/architecture/ARCH-SYSTEM.md`
- Domains, features and standards: `knowledge/domains/`, `knowledge/features/`, `knowledge/standards/`
- Interface rules: `DESIGN.md`

## Checks

Run `npm run check` before calling a change done.
