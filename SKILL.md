---
name: one-thread-brain
description: OTB (one-thread-brain) — operating mode where the user keeps ONE main conversation that remembers and orchestrates — it delegates each job to a fresh worker session and keeps memory in files (memory, workroom lists, a handoff memo). Use when installing, updating ("update OTB", "update one-thread-brain", "OTB 업데이트 해줘", "원스레드 브레인 업데이트"), undoing an update ("undo the OTB update", "OTB 업데이트 되돌려 줘") or uninstalling this mode, running its first-time tutorial, creating a workroom, briefing/delegating a job, keeping the team roster, splitting a heavy note, writing or reading the handoff memo around compaction, backfilling old material into a new path, or sorting a new rule into universal vs. local. Ordinary turns don't need this skill; the always-on rules live in the user's CLAUDE.md.
---

# one-thread-brain

*One conversation. Remembers everything. Delegates the rest.* — one conversation that remembers, and orchestrates.

The always-on contract is the core block (`core-rules.md`), installed into the user's rules file. This skill holds the long procedures. Read only the file you need.

## Before anything: local settings

Read the user's local config if it exists — it holds their real paths, workrooms and limits:

1. `$ONE_THREAD_BRAIN_CONFIG` (if set)
2. `~/.claude/one-thread-brain.local.jsonc`
3. `~/.one-thread-brain/config.jsonc`

Missing → defaults from `config.example.jsonc`. Never write the user's paths or names into this skill's folder; they belong in the local config.

## Which file to read

| Situation | Read |
|---|---|
| First time / "set this up" / "show me how it works" | `tutorial.md`, then `procedures/install.md` |
| "Uninstall one-thread-brain" | `procedures/install.md` → Uninstall |
| A recurring topic needs a home | `procedures/workroom.md` + `templates/workroom/` |
| Handing a job to a worker, or a worker report came back | `procedures/delegate.md` + `templates/job-brief.md` |
| Hook said a note is over its weight, or a note feels too long | `procedures/split-note.md` |
| Asked "where were we / what's left?", a checkpoint passed, context is long, compaction just happened, a new main thread starts, or past memo copies need mining | `procedures/handoff.md` + `templates/HANDOFF.md` |
| A new kind of output appeared; old material is piling up unused | `procedures/backfill.md` |
| End of a chunk of work; records scattered; sessions to tidy | `procedures/records.md` |
| "Update OTB" or "undo the OTB update" (any language), a new-version notice, the user set a new rule, or wants OTB to behave differently for them | `procedures/update.md` |
| Starting/archiving a worker (roster row), workers need to reach each other | `procedures/delegate.md` → Team roster + `templates/ROSTER.md` |
| Not Claude Code (another agent, own chat app, no hooks), or plugging in another AI / external CLI | `procedures/adapters.md` |
| Optional: flag moments worth telling later | `procedures/moments.md` (only if `moments.enabled`) |

## Language

- Files in this skill: English.
- To the user — talk, reports, the tutorial, workroom files you create, the handoff memo: **the user's language**, plain words, no jargon. Follow the tone rules in their own rules file.

## Hooks (Claude Code)

`hooks/` — `note-weight-warn.js` (PostToolUse Edit|Write), `note-weight-scan.js` (manual/weekly report, read-only), `main-handoff.js` (PreCompact, PostCompact, SessionStart:compact, Stop, plus `register`), `brief-checklist.js` (PreToolUse: worker start / long message — stops a brief once without a `check:` line), `update-check.js` (SessionStart:startup, off by default — one-line notice when a new release is published). All read the same local config through `hooks/lib/config.js`, and fail silently; only the brief checklist ever blocks, once, a brief with no `check:` line. Settings snippet: `hooks/settings.snippet.json`. Details: `hooks/README.md`.

## Never

- Insert the core block, change settings, or install hooks without the user's yes for that step.
- Put the user's names, paths, projects, numbers or secrets into the skill folder.
- Let a worker start its own sessions.
- Delete finished sessions or records when archiving/rolling over will do.
