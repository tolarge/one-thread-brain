# one-thread-brain

**One conversation. Remembers everything. Delegates the rest.**

[한국어 README](README.ko.md)

A skill for AI coding agents (built for Claude Code, portable to others) that turns a single ongoing conversation into a second brain:

- You keep talking to **one main thread**. It decides and remembers; it doesn't do the heavy lifting.
- Each job goes to a **fresh worker**, which reports back a short summary and leaves its results in files.
- Memory lives in **files**, in three layers — so compaction, a new machine, or a different agent doesn't wipe it.

Once installed, it is an always-on way of working, not a command you have to remember.

## How it is built

| Part | What | When it runs |
|---|---|---|
| Core rules | 10 lines added to your `CLAUDE.md` (with your consent) | every turn |
| Hooks | note-weight warning · handoff memo before/after compaction | automatically, on events |
| Skill body | procedures and templates: workrooms, delegating, splitting notes, handoff, backfill, updates | only when needed |

**Three layers of memory**

| Layer | Where |
|---|---|
| Facts & decisions | memory files |
| Working memory of a topic | the workroom's list |
| Where we are right now | the handoff memo |

**The handoff memo is live memory**, not just a backup for when the chat gets compressed: ask "where were we?" and the agent reads it before answering; when a new topic touches a decision left open, it says so first; it is updated at every checkpoint; and old copies are mined regularly so unfinished decisions come back as to-dos. Memory you never re-read is a warehouse.

**Workrooms**: a recurring topic gets a permanent folder (short rules, a list, a form). Every job there is a new session that reads the files first and adds one line to the list when it's done. The room remembers; sessions are disposable.

## Why it works this way

Lessons from running it daily (numbers from real use, anonymized):

- A running log grew to **1.4 MB**; monthly rollover brought the live file to **93 KB**. → notes have a weight limit.
- **18** heavy notes were split in one pass, without changing a word inside. → split verbatim, unasked.
- A video analysis read **101** frames; **5** well-chosen frames gave the same answer at about **1/9** of the tokens. → keep bulk reading out of the main thread.
- One worker kept getting new jobs and became heavy and slow. → one session per job; memory in files.
- A cloud project couldn't see the local state, and its conclusions drifted. → the workroom lives where the work lives.
- Creating a place where results get *used* — and backfilling old material into it — revived **89** forgotten candidates. → root fix first, then backfill.

## Install

1. Put this folder where your agent finds skills (Claude Code: `~/.claude/skills/one-thread-brain/`).
2. In your main conversation, say: **"Set up one-thread-brain"** (or "run the one-thread-brain tutorial").
3. The tutorial checks your setup, asks before adding the core rules and hooks, builds your first workroom with you, and runs a first delegated job so you can see where memory is kept.

Nothing is changed without your yes. Requirements: Node.js for the hooks (everything else works without it).

Your personal settings (paths, workrooms, limits) live **outside** this repository in `~/.claude/one-thread-brain.local.jsonc` — see [`config.example.jsonc`](config.example.jsonc).

## Works with any AI — and why

This is not a feature of one model. It is an operating method made of four habits: **one conversation** for deciding, **separate workers** for doing, **files** for remembering, **size limits** so the files stay readable. Habits don't care which model is underneath; they only need three things from the environment:

| | Needs | Without it |
|---|---|---|
| (a) | read and write files | you keep the files; the agent tells you what to save, you paste the index + memo at the start |
| (b) | hand a job to a separate context that returns only a summary (side session, sub-agent, second chat) | open a second chat window per job, or call the model once per job from a script |
| (c) | a signal that the context is long, or a regular check | refresh the memo every ~20 turns and at checkpoints; a calendar reminder for the weekly pass |

With all three, it runs fully; with fewer, it runs with more manual steps — the rules stay the same. The rules are plain language and the memory is plain files, so any model reads them the same way.

**Plugging in other AIs or tools**: give an external CLI or another company's model *its own workroom and worker*. The room's rules say how to call it; its list records what was asked and what came back. Main briefs a worker, the worker drives the tool, the result lands in files. Swap the tool later and only that room changes.

Two connection layers are kept apart: **Claude Code** (ready here: side sessions, hooks, auto memory) and **other environments** (general guidance for other coding agents via `AGENTS.md`, your own chat app, or plain chat). See [`procedures/adapters.md`](procedures/adapters.md) and `DESIGN.md` §3.

## Files

```
SKILL.md              entry point for the agent
core-rules.md         the always-on block (between markers)
tutorial.md           first-run conversation
procedures/           install · workroom · delegate · split-note · handoff · backfill · records · update · adapters · moments
templates/            workroom (rules, list, form, open items) · handoff memo · job brief
hooks/                note-weight-warn · note-weight-scan · main-handoff · settings snippet
config.example.jsonc  local settings example
DESIGN.md             design notes and open questions
```

## Language

Skill files are in English (the AI reads them). The agent talks to you, reports, and writes your workroom files **in your language**.

## Credits

Made by **Coding Illiterate (코딩 문맹)** — a YouTube series about building and running apps with AI as a non-developer.
Channel: https://www.youtube.com/@code-illiterate

**The story behind this skill**: *(episode link coming soon)*

## License

[MIT](LICENSE)
