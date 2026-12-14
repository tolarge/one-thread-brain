# OTB — one-thread-brain

**One conversation. Remembers everything. Delegates the rest.**

*One conversation that remembers — and orchestrates.*

**Just one chat window. A second brain and orchestration — for anyone.** Install with one sentence; update with one word: "update OTB".

<a href="https://youtu.be/LEb1N4Umnmw"><img src="docs/otb-ad-thumbnail.png" alt="Watch: one chat window runs an AI team — OTB in 90 seconds" width="640"></a>

*▶ [Watch OTB in 90 seconds](https://youtu.be/LEb1N4Umnmw) — Korean audio, English subtitles.*

*▶ [1-minute tips version (Shorts)](https://youtube.com/shorts/EEjbnhIQna0)*

[한국어 README](README.ko.md)

*Early version (0.4). Used daily by its author; packaged for others since December 2026. Tested with Claude Code on Windows; macOS/Linux and other agents: should work, not yet tested — reports welcome.*

**one-thread-brain (OTB)** is a skill for AI coding agents (built for Claude Code, portable to others) that turns a single ongoing conversation into a second brain and an orchestrator:

- You keep talking to **one main thread**. It decides, remembers and hands out the work; it doesn't do the heavy lifting.
- Each job goes to a **fresh worker**, which reports back a short summary and leaves its results in files.
- Memory lives in **files**, in three layers — so compaction, a new machine, or a different agent doesn't wipe it.

Once installed, it is an always-on way of working, not a command you have to remember.

**Orchestration with no code to write.** One main thread that judges, disposable workers that do the work, files that carry the memory — that is agent orchestration. Here it is a 10-line rules block, a few markdown files and optional hooks; the agent tool you already use does the running. No framework, no SDK, no server.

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

## New in 0.3 and 0.4 — what gets better

| Before | Now |
|---|---|
| Workers needed each other's files, so the main thread relayed every message between them. | Workers read a **team roster** and contact each other directly; decisions, approvals and money still go through main. |
| A worker built something new but forgot labels, where it would be used, or the things that already existed — you had to point it out. | Every brief ends with a **`check:` line** after a seven-point checklist; an optional hook stops a brief once without it. |
| Reports came back as a path and a session number. | Results are checked **with your eyes before they reach you**: plain names first, files opened for you, **decisions** (need your answer) apart from **notices** (already done). |
| Updating meant pulling the folder yourself. | Say **"update OTB"** — it tells you what gets better, and updates on your yes. |
| *0.5:* An update could overwrite lines you had changed in OTB's own text. | **Your edits are kept.** It backs everything up first, keeps the lines you changed, and where one meets a change of ours it shows you both and you choose. "Undo the OTB update" puts it all back. |
| *0.4:* A worker waited for your yes, and you didn't know which of many windows was asking. | Main **opens that worker's window in front of you** and says in one line what to answer there (where your app can open windows; on by default, `openWaitingWorker` turns it off). |

Full list: [`CHANGELOG.md`](CHANGELOG.md).

## Quick start (Claude Code)

**Easiest:** open Claude Code and say

> Install the skill from https://github.com/tolarge/one-thread-brain and run its tutorial.

**Or by hand:**

```bash
git clone https://github.com/tolarge/one-thread-brain ~/.claude/skills/one-thread-brain
```

then say **"Set up one-thread-brain"** in your main conversation.

**What happens next (about 10 minutes):** the tutorial checks your setup → shows the 10 core rules and asks before adding them → asks before adding the hooks → builds your first workroom with you → sends one tiny job to a fresh worker and shows you where its result and memory landed → shows what happens when a helper needs your answer. Nothing is changed without your yes.

Requirements: Node.js 18+ for the hooks (everything else works without it).
Other agents (Codex, Cursor, Gemini CLI, your own app): see [Works with any AI](#works-with-any-ai--and-why).

Your personal settings (paths, workrooms, limits) live **outside** this repository in `~/.claude/one-thread-brain.local.jsonc` — see [`config.example.jsonc`](config.example.jsonc).

## How it is built

| Part | What | When it runs |
|---|---|---|
| Core rules | 10 lines added to your `CLAUDE.md` (with your consent) | every turn |
| Hooks | note-weight warning · handoff memo before/after compaction · brief checklist (optional) · new-version notice (optional, off by default) | automatically, on events |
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

Claude Code itself comes in two shapes, and workers look different in each:
- **Desktop app (Code tab):** Claude opens a separate session for each job by itself. It shows up in the sidebar under your main conversation, and the sessions can message each other.
- **Terminal (CLI):** Claude's own helpers are subagents. They run in the background and report back into the same conversation. Separate sessions are ones you start yourself: `claude --bg "<brief>"`, or `/bg` · `/fork` inside a conversation. List them with `claude agents` and open one with `claude attach <id>`. Sessions can message each other from v2.1.224 (macOS/Linux) or v2.1.234 (Windows); `/list-agents` shows which ones are reachable.

## Already have a second brain? Keep it — it becomes OTB's memory

A second brain is the **record**: what you keep — notes, decisions, a status file, rules. OTB is the **operating structure** that makes that record usable day to day: a main thread that only judges and remembers, disposable workers that do the work, workroom lists and a handoff memo that connect them, and a weight limit so notes stay readable. It is not either/or: your second brain plugs in as OTB's memory layer, and OTB adds how work flows through it.

**Plug your second brain in** — map, don't duplicate

| You already have | Becomes in OTB | Do this |
|---|---|---|
| A live status file (e.g. `STATE.md`) | handoff memo | Don't add `HANDOFF.md`. Tell the agent "our handoff memo is `STATE.md`". With hooks: set `handoff.dir` to that file's folder and `handoff.memoFile` to `"STATE.md"`. The hook writes only inside its own marked block at the end and leaves the rest alone; it also keeps `main-session.txt` and `archive/` in that folder (git-ignore them if the folder is published). Raise `memoLimitKB` if your file is bigger. |
| A rules file (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`) | core block | Put the block into that file between its markers — or only the lines you don't already have. Updates replace only the text between the markers. |
| Per-document size or line limits, a lint skill | note-weight limit + scan | Keep yours. Set `noteWeight.enabled` to `false`. If your lint only warns, keep rule 6's habit: split heavy notes word-for-word. |
| Your wiki / notes of facts and decisions | the records (facts & decisions layer) | Point rule 4 at it. OTB reads and writes there; it doesn't start a second store. If your rules say nothing enters the wiki until you approve it, that gate wins: OTB records on its own only in its operating files (workroom lists, handoff memo) and proposes everything else for your yes (rule 9). |
| Project folders with their own rules and log | workrooms | Such a folder already is a workroom; add a list file only if it has none. |

**What OTB adds on top** — the part a file-by-file comparison misses

- **Main only judges.** Real work goes to a fresh worker per job, so the conversation that holds your context fills up much more slowly. It still gets heavy over a long run; the handoff memo and the compaction hooks are there for that moment, so what matters survives it.
- **Results land where they are used.** Each job ends with a line in its workroom list and files in the room, not in a chat that scrolls away.
- **The status file is live.** It is read before answering "where were we?", updated at every checkpoint, and its past copies are mined so open decisions come back as to-dos.
- **The record stays readable.** Bulk reading happens outside main; notes over their limit are split word-for-word before they stop being read.
- **New kinds of output get a home first**, then what already piled up is run through it.

**Minimum starting point** — only when your tool can't start workers or run hooks: put the core block (or rules 5 and 6 to begin with) into your rules file and refresh your status file by hand — see "Without hooks" in [`procedures/handoff.md`](procedures/handoff.md). This is the floor, not the recommended setup; the structure pays off once workers do the work.

Other agent tools (Antigravity, Codex, Gemini CLI): it works, with an adapter — workers become the tool's internal sub-agents, the workroom list and handoff memo carry continuity, and the hooks are ported or replaced by an "update the handoff at the end of each task" rule. Only web chat with no file access runs by hand. Not tested there yet — see [`procedures/adapters.md`](procedures/adapters.md#other-agent-tools--it-works-it-needs-an-adapter), with a [quick start per tool](procedures/adapters.md#quick-start-per-tool) (Codex, Antigravity, Gemini CLI, Cursor: where the rules go, how a worker starts, what replaces the hooks).

## Who it's for

- You keep coming back to the same AI conversation for days or weeks, and it keeps forgetting.
- You run real projects with an AI agent — code, research, content — and the chat gets heavy.
- You are not a developer and want a way of working, not a framework. (It was made by one.)

Not for you if you only ask one-off questions — a fresh chat is fine for that.

## FAQ

**Does it cost more tokens?**
Usually fewer in the main thread: heavy reading happens in workers and only summaries come back. Each worker starts fresh, so very small jobs can cost a little more than doing them inline — the rules keep tiny things in main.

**Do I need Claude Code?**
No. Claude Code gets the most automation. In the desktop app, Claude opens and follows worker sessions by itself. In the terminal, Claude uses background subagents, and you start separate sessions with `claude --bg`. The hooks work in both. Anywhere you can read/write files and open a second conversation, the method works with a few manual steps. See "Works with any AI".

**What if I say no to the hooks?**
Everything still works; you refresh the handoff memo yourself (the agent reminds you), and you run the note-weight scan when you like.

**How is this different from the built-in memory?**
Built-in memory keeps facts. This adds two more layers — a list per recurring topic, and a "where are we now" memo — plus the habit of sending work to fresh workers so the main thread gets heavy much more slowly (and the memo covers it when it does).

**Will it change my files without asking?**
No. Every change to your rules file, settings or folders is shown first and needs your yes.

**Windows, macOS, Linux?**
Tested on Windows. The hooks use only Node's built-in `fs`, `os`, `path` and handle both slash styles; macOS/Linux reports are welcome.

## Update, uninstall, trouble

- **Update:** just say **"update OTB"** (or "update one-thread-brain"). It compares your version with the latest, tells you in plain words what gets better, and on your yes backs everything up and installs that published release: lines you changed yourself are kept, and where one meets a change of ours it shows you both and you choose. Your config, workrooms and memo are never touched. "Undo the OTB update" puts everything back. Optional: turn on `updateCheck.enabled` to get a one-line notice when a new version is out (checked at most once a day). Coming from 0.2.x, whose update steps assume the files are already there: the first time, say "pull the latest one-thread-brain and update OTB". See [`procedures/update.md`](procedures/update.md) and [`CHANGELOG.md`](CHANGELOG.md).
- **Make it yours:** the rules are plain text, so ask your agent to change how OTB works for you. Your own rules go in your rules file **outside** the `one-thread-brain:core` markers, and your settings in the local config — an update never even has to ask about those. Edits inside the markers or the skill folder are kept too, but may cost a question when we change the same line.
- **Uninstall:** say "uninstall one-thread-brain", or by hand: remove the block between the markers, remove the hook entries pointing to this folder, delete the local config. Your workrooms and memos stay — they are your records. See [`procedures/install.md`](procedures/install.md#uninstall).
- **Something went wrong:** hooks silent → check `node --version` and that the hook paths in `settings.json` point to this folder; memo not read after compaction → run `node hooks/main-handoff.js register` once from your main conversation. Still stuck → [open an issue](https://github.com/tolarge/one-thread-brain/issues).

## Privacy

Everything stays on your computer. The hooks use only Node's built-in functions and make no network calls — except the optional new-version notice, which is off unless you turn it on and then asks GitHub for the list of version tags at most once a day (nothing about you is sent beyond the request itself). What they write, all in folders you choose:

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
templates/            workroom (rules, list, form, open items) · handoff memo · job brief · team roster
hooks/                note-weight-warn · note-weight-scan · main-handoff · brief-checklist · update-check · settings snippet
config.example.jsonc  local settings example
DESIGN.md             design notes
FEATURES.md           what you can say, and what happens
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
