# OTB — one-thread-brain

**One conversation. Remembers everything. Delegates the rest.**

*One conversation that remembers — and orchestrates.*

[한국어 README](README.ko.md)

*Early version (0.2). Used daily by its author; packaged for others since December 2026. Tested with Claude Code on Windows; macOS/Linux and other agents: should work, not yet tested — reports welcome.*

**one-thread-brain (OTB)** is a skill for AI coding agents (built for Claude Code, portable to others) that turns a single ongoing conversation into a second brain and an orchestrator:

- You keep talking to **one main thread**. It decides, remembers and hands out the work; it doesn't do the heavy lifting.
- Each job goes to a **fresh worker**, which reports back a short summary and leaves its results in files.
- Memory lives in **files**, in three layers — so compaction, a new machine, or a different agent doesn't wipe it.

Once installed, it is an always-on way of working, not a command you have to remember.

## How it works

```mermaid
flowchart LR
    You((You)) <--> Main["Main thread<br/>decides · remembers"]
    Main -- "one-line brief" --> W1["Worker<br/>(fresh, one job)"]
    Main -- "one-line brief" --> W2["Worker<br/>(fresh, one job)"]
    W1 -- "short summary" --> Main
    W2 -- "short summary" --> Main
    W1 --> F[("Files<br/>memory · workroom list · handoff memo")]
    W2 --> F
    Main <--> F
```

| Without it | With it |
|---|---|
| One long chat. It gets compressed and forgets what you decided last week. | One main chat that reads its files first — decisions survive compression, a new machine, a new AI. |
| Big jobs (reading 100 files, analysing a video) fill the chat and slow it down. | Each job runs in a fresh worker; only a short summary comes back. |
| You re-explain the project every time you open a new chat. | Each recurring topic has a workroom folder; a new session reads it and knows the story. |
| Notes grow until nobody (human or AI) reads them. | Notes have a weight limit; heavy ones are split word-for-word. |

## Quick start (Claude Code)

**Easiest:** open Claude Code and say

> Install the skill from https://github.com/tolarge/one-thread-brain and run its tutorial.

**Or by hand:**

```bash
git clone https://github.com/tolarge/one-thread-brain ~/.claude/skills/one-thread-brain
```

then say **"Set up one-thread-brain"** in your main conversation.

**What happens next (about 10 minutes):** the tutorial checks your setup → shows the 10 core rules and asks before adding them → asks before adding the hooks → builds your first workroom with you → sends one tiny job to a fresh worker and shows you where its result and memory landed. Nothing is changed without your yes.

Requirements: Node.js 18+ for the hooks (everything else works without it).
Other agents (Codex, Cursor, Gemini CLI, your own app): see [Works with any AI](#works-with-any-ai--and-why).

Your personal settings (paths, workrooms, limits) live **outside** this repository in `~/.claude/one-thread-brain.local.jsonc` — see [`config.example.jsonc`](config.example.jsonc).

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

Lessons from running it daily (real numbers from the author's own use):

- A running log grew to **1,370 KB**; monthly rollover brought the live file down to **77 KB**. → notes have a weight limit.
- **18** heavy notes were split in one pass, without changing a word inside. → split verbatim, unasked.
- A video analysis read **101** frames; **5** well-chosen frames gave the same answer at about **1/9** of the tokens. → keep bulk reading out of the main thread.
- One worker kept getting new jobs and became heavy and slow. → one session per job; memory in files.
- A cloud project couldn't see the local state, and its conclusions drifted. → the workroom lives where the work lives.
- Creating a place where results get *used* — and backfilling old material into it — revived **89** forgotten candidates. → root fix first, then backfill.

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

## Who it's for

- You keep coming back to the same AI conversation for days or weeks, and it keeps forgetting.
- You run real projects with an AI agent — code, research, content — and the chat gets heavy.
- You are not a developer and want a way of working, not a framework. (It was made by one.)

Not for you if you only ask one-off questions — a fresh chat is fine for that.

## FAQ

**Does it cost more tokens?**
Usually fewer in the main thread: heavy reading happens in workers and only summaries come back. Each worker starts fresh, so very small jobs can cost a little more than doing them inline — the rules keep tiny things in main.

**Do I need Claude Code?**
No. Claude Code gets the most automation (side sessions, hooks). Anywhere you can read/write files and open a second conversation, the method works with a few manual steps. See "Works with any AI".

**What if I say no to the hooks?**
Everything still works; you refresh the handoff memo yourself (the agent reminds you), and you run the note-weight scan when you like.

**How is this different from the built-in memory?**
Built-in memory keeps facts. This adds two more layers — a list per recurring topic, and a "where are we now" memo — plus the habit of sending work to fresh workers so the main thread stays light.

**Will it change my files without asking?**
No. Every change to your rules file, settings or folders is shown first and needs your yes.

**Windows, macOS, Linux?**
Tested on Windows. The hooks use only Node's built-in `fs`, `os`, `path` and handle both slash styles; macOS/Linux reports are welcome.

## Update, uninstall, trouble

- **Update:** pull the new version into the skill folder, then say "update one-thread-brain". Only the text between the `one-thread-brain:core` markers in your rules file is replaced; your config, workrooms and memo are never touched. See [`procedures/update.md`](procedures/update.md) and [`CHANGELOG.md`](CHANGELOG.md).
- **Uninstall:** say "uninstall one-thread-brain", or by hand: remove the block between the markers, remove the hook entries pointing to this folder, delete the local config. Your workrooms and memos stay — they are your records. See [`procedures/install.md`](procedures/install.md#uninstall).
- **Something went wrong:** hooks silent → check `node --version` and that the hook paths in `settings.json` point to this folder; memo not read after compaction → run `node hooks/main-handoff.js register` once from your main conversation. Still stuck → [open an issue](https://github.com/tolarge/one-thread-brain/issues).

## Privacy

Everything stays on your computer. The hooks use only Node's built-in file functions and make no network calls. What they write, all in folders you choose:

- the handoff memo, which includes a short excerpt of your last few messages and of worker reports, so the next turn knows where you were;
- a copy of the conversation summary each time the chat is compacted (in the handoff archive folder);
- a note-weight log.

Your paths and names live in your local config, outside this repository. Don't put the handoff folder inside a repository you publish.

## Files

```
SKILL.md              entry point for the agent
core-rules.md         the always-on block (between markers)
tutorial.md           first-run conversation
procedures/           install · workroom · delegate · split-note · handoff · backfill · records · update · adapters · moments
templates/            workroom (rules, list, form, open items) · handoff memo · job brief
hooks/                note-weight-warn · note-weight-scan · main-handoff · settings snippet
config.example.jsonc  local settings example
DESIGN.md             design notes
```

## Language

Skill files are in English (the AI reads them). The agent talks to you, reports, and writes your workroom files **in your language**.

## Credits

Made by **Coding Illiterate (코딩 문맹)** — a YouTube series about building and running apps with AI as a non-developer.
Channel: https://www.youtube.com/@code-illiterate

**The story behind this skill:** in the series episodes on the channel — https://www.youtube.com/@code-illiterate

**Feedback:** questions, bugs and "it worked for me on …" reports → [Issues](https://github.com/tolarge/one-thread-brain/issues).

## License

[MIT](LICENSE)

*Not affiliated with or endorsed by Anthropic. "Claude" and "Claude Code" are trademarks of Anthropic.*
