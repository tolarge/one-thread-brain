# Delegate a job

The main thread talks, decides and records. Workers do.

## Main does it itself only if

- it is a direct answer, a judgment, or a one-line record (one memory line, one commit), **and**
- it needs only a few tool calls, little reading, and no images.

Everything else goes to a worker. Opening a picture just to show the user is fine in main.

## New worker or the same one?

| Situation | Where |
|---|---|
| Finishing touches of the same job: fix before merge, verification, a missing part of the report | the worker that did the job |
| Back-and-forth tweaks on the same job ("4px less margin" → "now change the color" → "a bit darker") | the **same** worker each time — it keeps the context, so each tweak is one short message, not a new brief |
| A new job, even on a similar topic | a **new** worker (in the topic's workroom if there is one) |
| A worker got heavy | finish its job, archive it; the next job starts fresh |

### When workers can't be resumed

Some tools only offer one-shot workers: an invisible sub-agent or a single CLI call that ends when it returns and can't be messaged again. There, a round of tiny tweaks would mean a fresh brief each time. So:

- A one- or two-line edit (a number, a color, a word) on something a worker just finished — main may make it itself, then record it as usual.
- Anything bigger, or a third tweak in a row on the same thing → a new worker, briefed with the current state and the list of tweaks so far.

Where workers can be resumed (Claude Code side sessions, a second chat window, and reportedly Antigravity's sub-agents within one main conversation), send tweaks to the worker instead.

## The brief

Use `templates/job-brief.md`. A brief stands alone: the worker knows only what it says and what the files say.

- Goal and what "done" looks like (files, list line, commit).
- What is already decided — with the user's own words when they matter.
- Where to read first (room rules, list, notes), and what is read-only.
- What not to do (installs, accounts, pushes, deleting).
- Report shape: short, in the user's language, what changed + where + what is open.
- "Leave what the next worker must know in the files" — the job is not done until that line exists.

## When the report comes back

1. A report is a claim, not proof: check the file / list line / commit exists.
2. Tell the user the gist in plain words (a few lines), plus anything they must decide.
3. Record decisions the user makes in reply (memory or room file).
4. Archive the worker when the chunk is done (merged, checked). Workroom jobs: archive right after checking.

## Workers

- Do the job themselves; never re-delegate to new sessions. Bulk reading → a helper agent.
- One blocking question to main at most; otherwise decide sensibly and note the assumption.
- End by writing the result and the "next worker should know" line.
