# Handoff memo

The main thread will be compacted (summarized) when it gets long. The memo is what makes "where we are now" survive.

Location: `<handoff.dir>/HANDOFF.md` (local config). Template: `templates/HANDOFF.md`. Written in the user's language. ≤ 10 KB — delete lines that are finished.

## Sections

Hand-written (by main):

1. **Open workers** — name · id · what it was given · how far.
2. **Decisions awaiting the user** — what was asked · the options · when.
3. **Recent flow** — ≤ 10 lines, newest last.
4. **Where the to-dos live** — memory names / files for tomorrow.
5. **Read first** — the files a fresh main should read, in order.

Auto (by the hook, between `<!-- one-thread-brain:auto:start -->` and `:end`): last pending question, last recap, session status line, last user messages, workers started, worker reports. Never edit by hand.

Decisions and rules do **not** go here — they belong in memory. The memo is only the current state.

## When to update

- The `Stop` hook asks once when the context passes ~150k tokens and again every +120k. Then: rewrite sections 1–5, set "last manual update", don't touch the auto section, end the turn with one line.
- Also update after a big change of state (several workers started or finished, the user made a decision that changes the plan).

## After compaction

The `SessionStart(compact)` hook injects the memo. Before answering the user:

1. Read the memo (the injected copy; the file if it was cut).
2. Check live worker status (Claude Code desktop: `list_sessions {"linked": true}`) — the memo's list is from before compaction.
3. If sections 1–5 are older than the auto section, refresh them this turn.

## Starting a new main thread

Register it (`node <SKILL_DIR>/hooks/main-handoff.js register`), remove the old id from `main-session.txt`, and read the memo first.

## Without hooks

Follow core rule 7 by hand: refresh the memo whenever the app warns about context length, before switching machines, and at the end of a long day.
