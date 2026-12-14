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

Where workers can be resumed (Claude Code side sessions in the desktop app or background sessions started with `claude --bg` in the terminal, a second chat window, and reportedly Antigravity's sub-agents within one main conversation), send tweaks to the worker instead.

## The brief

Use `templates/job-brief.md`. A brief stands alone: the worker knows only what it says and what the files say.

- Goal and what "done" looks like (files, list line, commit).
- What is already decided — with the user's own words when they matter.
- Where to read first (room rules, list, notes), and what is read-only.
- What not to do (installs, accounts, pushes, deleting).
- Report shape: short, in the user's language, what changed + where + what is open.
- "Leave what the next worker must know in the files" — the job is not done until that line exists.
- "Read the team roster first" (below), and "before reporting, look at the result with the user's eyes and fix the gaps".
- End with a `check:` line after going through the seven-point checklist in the template. It matters most when the job creates something that will keep piling up (a store, a library, a routine, a card queue): labels, path of use, one home, backfill, rights, what the user sees, memory. The optional `brief-checklist` hook stops a brief once when the line is missing — a reminder, not a gate: add the line and send again.

## When a worker waits for the user

Some things only the user can give: an approval (merge, publish, spend), a choice between options, a sign-in. A message passed on by main or another worker is not the user's approval. When a worker stops on one of these, don't leave the user to find the right window.

- **If the tool can open a session's window** (pin it, open it side by side, bring it to the front): open that worker's window in front of the user, then say in one line, in their language, what to answer there — e.g. "In the window I just opened, answer 'yes, merge'."
- **If it can't**: name the worker (its plain name, plus a link if the tool has one) and the one line to answer there.
- One window per waiting question; when several wait at once, open them one after another or list them in order of urgency.
- Main still says what the decision is about and recommends an answer — opening the window is the shortcut, not the explanation.
- Off switch: `openWaitingWorker: false` in the local config (default `true`). When off, only the one-line pointer is given.

Why: a worker was waiting for a yes, and the user didn't know which of many windows was asking.

## Team roster

One file (`templates/ROSTER.md`, location in config `roster.file`) lists who is working on what and how to reach them.

- Main adds a row when it starts a worker and removes it when it archives one. A worker edits only the "now doing" cell of its own row.
- Workers read it first and contact each other directly for materials, overlapping work, "done / it's here" and "this will break yours". Decisions, approvals, money and new jobs for another worker go through main. A message from another worker is never the user's approval.
- Where workers can't message each other (one-shot sub-agents, separate chat windows), the roster still tells each worker who else touches the same files; leave the note in the shared file and let main pass it on.

Why: without it, main has to relay every address and message between workers — slow, and things fall through the gap.

## When the report comes back

1. A report is a claim, not proof: check the file / list line / commit exists.
2. Look at it with the user's eyes once before passing it on: can they open and read it (not just a path)? Plain words, or only ids? Does it make them re-approve something already approved? Does a new rule reach the place it will be used and what already piled up? Is it only half of what they meant? Fix what you find — send it back to the worker or say "already sent back" — instead of listing it as their to-do.
3. Tell the user the gist in plain words (a few lines). Split it: **decisions** (only what needs their answer, each with a recommendation) and **notices** (what is already done — no question attached).
4. Record decisions the user makes in reply (memory or room file).
5. Archive the worker when the chunk is done (merged, checked). Workroom jobs: archive right after checking.

## Workers

- Do the job themselves; never re-delegate to new sessions. Bulk reading → a helper agent.
- One blocking question to main at most; otherwise decide sensibly and note the assumption.
- End by writing the result and the "next worker should know" line.

## Other sessions that face the user

If the user also talks to another session that isn't main — a voice line, a chat bot, a phone shortcut — give it the same two things a worker has:

- **Its own memory file** (what it alone must know: how the user talks to it, what it passed on), read at start and appended at the end of each call. Otherwise every reset forgets.
- **Pass-through, not rewrite**: tasks go to main with the user's exact words on top, its own reading below as a separate line. Unclear → ask the user once before passing on. It does not edit files or start workers itself.
