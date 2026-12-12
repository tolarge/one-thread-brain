# Handoff memo

The main thread will be compacted (summarized) when it gets long. The memo is what makes "where we are now" survive.

It is not only a safety net for compaction. It is **live memory**: read it, act on it, mine its past copies. Memory that is never re-read becomes a warehouse.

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

## Use it actively

| Moment | Do |
|---|---|
| The user asks about the past: "where were we?", "how far did that get?", "what's left?", "that thing from earlier" | Read the memo first — and the relevant past copy in `archive/` if the question goes back further — then answer. Never answer from the conversation alone. |
| A new topic comes up | If it touches a line in **2. Decisions awaiting the user** or **1. Open workers**, say so first in one line ("This connects to X, which we left undecided yesterday."). |
| A natural checkpoint: a worker reported, a job finished, the user decided something | Update the affected lines right away. Remove finished lines. Don't wait for the hook. |
| The `Stop` hook asks (context ~150k tokens, then every +120k) | Rewrite sections 1–5, set "last manual update", don't touch the auto section, end the turn with one line. |

## Mine past copies (so they don't become a warehouse)

`archive/` holds the memo as it was before each compaction and each compaction summary (last 20). A periodic pass — a morning routine, or the weekly note pass — reads the copies it has not seen yet:

1. List copies newer than the last mined one (keep their names in `archive/.mined`, one per line).
2. Pull out **unfinished decisions** — asked but never answered or acted on — and put them where today's to-dos live (section 4's memory/file), each with its date and original wording.
3. Pull out **moments worth recording** (only if `moments.enabled`) → the moments file.
4. Pull out **facts or decisions** that never reached memory → memory (see `records.md`).
5. Append the copy names to `archive/.mined`. Report in one line: "mined N copies: X to-dos, Y moments, Z records".

Without a scheduler, do it at the start of the first conversation of the day.

## After compaction

The `SessionStart(compact)` hook injects the memo. Before answering the user:

1. Read the memo (the injected copy; the file if it was cut).
2. Check live worker status (Claude Code desktop: `list_sessions {"linked": true}`) — the memo's list is from before compaction.
3. If sections 1–5 are older than the auto section, refresh them this turn.

## Starting a new main thread

Register it (`node <SKILL_DIR>/hooks/main-handoff.js register`), remove the old id from `main-session.txt`, and read the memo first.

## Without hooks

Follow core rule 7 by hand: refresh the memo at checkpoints, whenever the app warns about context length, before switching machines, and at the end of a long day. Save a dated copy into `archive/` before you summarize or restart the thread, so the mining pass has something to read.
