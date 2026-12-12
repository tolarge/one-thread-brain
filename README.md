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

## Other agents

The principles are agent-neutral. [`procedures/adapters.md`](procedures/adapters.md) maps them to Claude Code (desktop and CLI), other coding agents (`AGENTS.md`), and home-made chat apps.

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
