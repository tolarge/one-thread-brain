# Changelog

All notable changes.

**How the version number moves** (`MAJOR.MINOR.PATCH`):
- **MINOR** (second digit, 0.1.0 → 0.2.0): a principle, procedure, template, hook feature or config key is added or changes meaning — including any change to the core block's rules.
- **PATCH** (third digit, 0.2.0 → 0.2.1): wording, typos, clearer examples, hook bug fixes — same meaning.
- **MAJOR** (first digit): an existing install would break (config key removed/renamed, files moved).

Details: `procedures/update.md`.

## 0.2.2 — 2026-12-13 — your second brain becomes OTB's memory

From the first outside review (an agent judging it for someone with their own second brain: a status file, a rules file, size limits and a lint step), which compared the two file by file and read them as alternatives.

- README (en, ko): new section **"Already have a second brain? Keep it — it becomes OTB's memory"** — a second brain is the record; OTB is the operating structure that makes it usable. The existing second brain plugs in as the memory layer (status file = handoff memo instead of adding `HANDOFF.md`; its rules file, size limits / lint, notes and project folders map onto OTB's pieces), and the section lists what OTB adds on top: main only judges, a worker per job, results in workroom lists, a live status file, readable notes. A **minimum starting point** (core lines such as rules 5 and 6, no hooks) is kept only for tools that can't start workers or run hooks.
- `procedures/adapters.md`: new note **"Other agent tools — it works, it needs an adapter"** (Antigravity, Codex, Gemini CLI) — an OTB worker is the tool's internal sub-agent (not a session you can reopen; the workroom list and handoff memo carry continuity); the hooks are written for Claude Code and need porting, or an "update the handoff at the end of each task" rule where there is no compaction event; what still works unchanged; how to call workers. Only web chat with no file access runs by hand. Mapping table updated. New **quick start per tool** table (Codex, Antigravity, Gemini CLI, Cursor, others): where the core block goes, how a worker starts, what replaces the compaction hooks; "check the tool's help" where a flag or file can't be confirmed. Not tested on those tools yet. README (en, ko) points to both in one paragraph.
- README (en, ko), near the top: **"Orchestration with no code to write"** — one main thread, disposable workers, file memory, as a 10-line rules block, a few markdown files and optional hooks.
- Core block and hooks unchanged.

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
