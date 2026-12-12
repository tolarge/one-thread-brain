# Changelog

All notable changes.

**How the version number moves** (`MAJOR.MINOR.PATCH`):
- **MINOR** (second digit, 0.1.0 → 0.2.0): a principle, procedure, template, hook feature or config key is added or changes meaning — including any change to the core block's rules.
- **PATCH** (third digit, 0.2.0 → 0.2.1): wording, typos, clearer examples, hook bug fixes — same meaning.
- **MAJOR** (first digit): an existing install would break (config key removed/renamed, files moved).

Details: `procedures/update.md`.

## 0.2.1 — 2026-12-13 — one conversation that remembers, and orchestrates

- README (en, ko) rewritten for first-time readers: status line, how-it-works diagram + before/after, quick start with a copy-paste command, who it's for, FAQ, update/uninstall/trouble, privacy, files (now in Korean too), feedback, not-affiliated note; "orchestrates" in the promise and the skill description. Log numbers corrected (1,370 KB → 77 KB right after rollover).
- DESIGN: open questions limited to design questions; neutral wording. Small fixes in the tutorial, hooks README, `SKILL.md` (uninstall route) and a comment in `main-handoff.js`. Core block unchanged (stays v0.2.0).
- Short name **OTB** in the README titles (en, ko), the first introduction and the skill description, so it can be found by that name.

## 0.2.0 — 2026-12-13

- New principle: **the handoff memo is live memory** — answer "where were we?" from the memo and its past copies, flag new topics that touch a waiting decision, update at every checkpoint, and mine past copies regularly (unfinished decisions → to-dos, moments → moments file). Core rule 7, `procedures/handoff.md`, tutorial step 6, memo template, after-compaction hook message.
- New section **"Works with any AI — and why"**: the method needs only (a) files, (b) a separate context per job, (c) a length signal or regular check; substitutes when one is missing; other AIs and external CLIs plug in as their own workroom + worker. Claude Code layer and general layer shown separately (`DESIGN.md` §3, READMEs, `procedures/adapters.md`).
- Version-number rules written down (here, `DESIGN.md` §11, `procedures/update.md`).

## 0.1.0 — 2026-12-13

First skeleton.

- Core block (10 rules) with start/end markers for safe updates.
- Procedures: install, workroom, delegate, split-note, handoff, backfill, records, update, adapters, moments (optional).
- Templates: workroom rules / list / form / open items, handoff memo, job brief.
- Hooks (Node, no dependencies): note-weight warning, note-weight scan, main-thread handoff (PreCompact, PostCompact, SessionStart:compact, Stop, register) — all configured from the local config.
- `config.example.jsonc`, first-run tutorial, READMEs (en, ko), MIT license.
- Not yet: installer script, scheduled weekly pass, orphan-note checks, hook ports for other agents.
