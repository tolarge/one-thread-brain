# Changelog

All notable changes. Versions follow semver: patch = wording/fixes, minor = new procedure, config key or core-block change, major = breaking config change. See `procedures/update.md`.

## 0.1.0 — 2026-12-13

First skeleton.

- Core block (10 rules) with start/end markers for safe updates.
- Procedures: install, workroom, delegate, split-note, handoff, backfill, records, update, adapters, moments (optional).
- Templates: workroom rules / list / form / open items, handoff memo, job brief.
- Hooks (Node, no dependencies): note-weight warning, note-weight scan, main-thread handoff (PreCompact, PostCompact, SessionStart:compact, Stop, register) — all configured from the local config.
- `config.example.jsonc`, first-run tutorial, READMEs (en, ko), MIT license.
- Not yet: installer script, scheduled weekly pass, orphan-note checks, hook ports for other agents.
