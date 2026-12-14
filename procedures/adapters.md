# Adapters: any AI, any agent, any app

The method is four habits — one conversation, separate workers, file memory, size limits — and it needs only three capabilities from the environment:

| | Capability | Used for |
|---|---|---|
| (a) | read and write files | memory, workroom lists, handoff memo, rules |
| (b) | hand a job to a separate context that returns only a summary | workers, helper agents |
| (c) | a signal that the context is long, or a regular check | handoff refresh, weight checks, mining past copies |

Check which of the three the environment has, then use the matching layer below. A missing capability has a substitute; the principles stay the same. The reasoning is in `DESIGN.md` §3.

---

## Layer 1 — Claude Code (ready in this repository)

### Desktop app

- (b) Worker: `start_session` (side session) with the workroom as `cwd`; its report comes back to main automatically. It shows in the sidebar under main, and sessions can message each other. Archive when done. Helpers inside a worker: the Agent tool.
- (a) Rules: `~/.claude/CLAUDE.md`. Memory: the auto-memory folder and its `MEMORY.md` index.
- (c) Hooks: `PostToolUse` (note weight) + `PreCompact` / `PostCompact` / `SessionStart(compact)` / `Stop` (handoff). Main is identified by `CLAUDE_CODE_HOST_SESSION_ID`.
- Periodic pass (weight + mining memo copies): a scheduled task.

### CLI

- (b) Worker: Claude can't open a separate session on its own here. Its own helpers are subagents. Started from main, they run in the background (Ctrl+B sends one there by hand), and their results come back into the same conversation — so keep them to reading and small jobs. For a real worker, the user starts a separate session in the workroom folder: `claude --bg "<brief>"`, or `/bg` · `/fork` inside a conversation. `claude agents` lists them and `claude attach <id>` opens one. `claude -p "<brief>"` (output to a file) still works for unattended one-shot jobs.
- Sessions can message each other from v2.1.224 (macOS/Linux) or v2.1.234 (native Windows), with nothing to enable; `/list-agents` shows which sessions are reachable. Agent teams (several sessions working as one team) are an experimental feature, off by default (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); OTB doesn't rely on them.
- Main is identified by folder: `register` writes `cwd:<folder>`. Keep main in its own folder.
- (c) Periodic pass: cron / Windows Task Scheduler → `node hooks/note-weight-scan.js`, then a `claude -p` job that follows `split-note.md` and the mining steps of `handoff.md`.

---

## Layer 2 — Other environments (general guidance)

### Other coding agents (Codex, Cursor, Aider, Gemini CLI, …)

- (a) Rules: `AGENTS.md` or the tool's rules file — insert the core block with the same markers. Memory: a `memory/` folder, one fact per markdown file, plus `INDEX.md`; the rules say "read INDEX.md first".
- (b) Worker: the tool's sub-agent feature, or a new chat/thread opened in the workroom folder with the brief pasted.
- (c) No hooks → run the scan as a git pre-commit hook or on a schedule; refresh the memo by core rule 7 (checkpoints + every ~20 turns).

### Other agent tools — it works, it needs an adapter

Antigravity, Codex, Gemini CLI and similar agent tools can run OTB; what changes is how each piece is wired. None of these setups has been tested yet — this is the expected way to run it; reports welcome.

**Workers = the tool's internal sub-agents.** In a tool that can start sub-agents or agents of its own (Antigravity's agents, Codex, a Gemini CLI one-shot call), an OTB worker is one of those: one job per sub-agent, brief in, short summary out. Whether you can message the same worker again depends on the tool. A one-shot CLI call ends when it returns. Antigravity's sub-agents reportedly stay available inside the same main conversation and take follow-up messages (a Gemini agent reports sending one browser worker three messages in a row; not tested by us) — but none of these is a separate session you can open and talk to the way Claude Code's side sessions are. That is fine, because continuity never lived in the session: the workroom list and the handoff memo carry it.

**Short back-and-forth edits.** Iterative tweaks on one job ("4px less margin" → "now the color") go to the same worker when the tool lets you message it again. When workers are one-shot and can't be resumed, main may make a one- or two-line edit itself instead of briefing a new worker for each tweak; anything bigger gets a new worker with the current state and the tweaks so far (`delegate.md`, "When workers can't be resumed").

**What needs porting: the hooks.** The shipped hooks are written for Claude Code: `main-handoff.js` listens to `PreCompact`, `PostCompact`, `SessionStart(compact)` and `Stop`; `note-weight-warn.js` listens to `PostToolUse` on the `Edit|Write` tools; both are registered in `~/.claude/settings.json`. Don't register them unchanged in another tool — its event and tool names differ. Port them:

- If the tool has hook or event settings, point the same scripts' logic at its equivalent events and file-writing tool names.
- Where there is no compaction event, a rule replaces it: put "update the handoff memo at the end of each task, and before any compress / clear" into the rules file. Core rule 7 already says this; it becomes the trigger. Be clear that this is **weaker** than the hooks: the agent can't tell when the tool will compact on its own, so whatever happened since the last update can be lost. Update often (every checkpoint, about every 20 turns), and if the tool has a compaction or context-limit event of any kind, wire it up.
- Where there is no after-write event, run the note-weight scan on a schedule or as a git pre-commit hook.

**Still works unchanged**

- The core block — in whatever rules file the agent reads (`GEMINI.md`, `AGENTS.md`, a system prompt), between the same markers.
- Memory files, workroom folders (rules, list, form), the memo template — they are plain files.
- `node hooks/note-weight-scan.js [folder …]` — a plain script, not an event hook. Run it by hand, from a schedule or as a git pre-commit hook. It reports only; splitting follows `split-note.md`.
- An existing second brain plugs in as the memory layer: its status file is the memo, its notes are the records — don't add a second copy (README, "Already have a second brain?").

**Until the hooks are ported** (core rule 7 is the trigger)

- Refresh memo sections 1–5 at each checkpoint (a job finished, a decision made), about every 20 turns, and right before any compress / summarize / clear command the tool offers.
- Before starting a fresh conversation, save a dated copy of the memo into `archive/` — the mining pass in `handoff.md` reads those.
- Start each new conversation with "read the memory index and the memo first", or paste them in.
- Note weight: check sizes when you write a note, or run the scan weekly.

**Calling workers**

- **Internal sub-agent per job** — first choice where the tool has one (see above).
- **One-shot CLI call per job.** Most coding CLIs have a non-interactive mode (for example `gemini -p "<brief>"`, `codex exec "<brief>"`, `claude -p "<brief>"`; check your tool's help for the exact flag). Run it in the workroom folder, send the output to a file, and give main only the summary. On Windows, start it hidden so no console window pops up.
  - **Write permission.** In non-interactive mode there is no one to click "allow", so a one-shot worker (Gemini CLI, for example) may only write files if you start it with an auto-approve / "yes to all" option. That option removes a safety check: the worker can then change any file it can reach without asking. Check your tool's help for the exact option and for ways to narrow it — limit it to the workroom folder (start it there, use the tool's sandbox or allowed-folder setting if it has one), and never use it on folders holding keys, accounts or anything you can't restore. Keep the workroom under version control so a bad write can be undone.
- **Separate window per job.** Open a new chat, thread or agent window on the workroom folder, paste the brief (`templates/job-brief.md`), and paste back only its final summary into main.
- **Bulk reading inside a worker.** Use the tool's own sub-agent feature if it has one; otherwise another one-shot call that returns only the conclusion.

#### Quick start per tool

**Not tested yet — reports welcome.** Rules files and flags change between versions; where this table says "check", look at the tool's own help or docs before relying on it.

| Tool | Core rules block goes in | A worker is | Instead of the compaction hooks |
|---|---|---|---|
| **Codex** (CLI / app) | `AGENTS.md` (project root, or your global one) | one non-interactive call per job (`codex exec "<brief>"` — check `codex exec --help`), run in the workroom folder, output to a file; or a sub-agent if your version offers one | rule: "update the handoff memo at the end of each task"; note-weight scan on a schedule or pre-commit |
| **Antigravity** | the tool's rules / customization file (check its docs — it may read `GEMINI.md` or `AGENTS.md`) | one of its own agents per job, opened on the workroom folder; only the summary goes back to main. Follow-up tweaks of the same job can go to the same agent within one main conversation (reported by a Gemini agent, not tested by us) | same end-of-task rule; scan on a schedule |
| **Gemini CLI** | `GEMINI.md` (project or global — check `/memory` or the docs for the exact place) | one non-interactive call per job (`gemini -p "<brief>"` — check `gemini --help`), or a sub-agent if your version offers one. To write files it may need an auto-approve option, which removes a safety check — keep it to the workroom folder (see "Write permission" above) | same end-of-task rule; run the memo refresh before any compress command; scan on a schedule |
| **Cursor** | its project rules (check the docs: a rules folder, and newer versions also read `AGENTS.md`) | a new chat or background agent per job on the workroom folder | same end-of-task rule; scan on a schedule or pre-commit |
| **Others** | whatever file the tool reads on every turn | its sub-agent, a one-shot CLI call, or a second window | same end-of-task rule |

**For every row:** the end-of-task rule is weaker than the Claude Code hooks — compaction can come without warning, so whatever happened since the last memo update can be lost. Update at every checkpoint and before any compress / clear command, and wire up any compaction or context-limit event the tool has.

The pattern is the same everywhere: rules file → core block; one worker per job → summary back, results in files; "update the handoff at the end of each task" wherever there is no compaction event.

**The one case that runs by hand — web chat with no file access.** With no files and no way to start workers, the structure still applies but you do the wiring: you keep the files and paste them in, you open the second window per job, you refresh the memo. See "Plain chat with no tools" below.

### Your own chat app (API)

- Main: one long conversation; system prompt = core block + memory index.
- (b) Worker: a separate conversation per job; system prompt = the room's `CLAUDE.md` + recent `LIST.md`; file tools limited to the room. Only its final summary goes back to main.
- (c) Compaction: when you summarize main's history, write the handoff memo first (same sections), save a copy to `archive/`, put the memo path on line 1 of the summary, inject the memo after.
- Note weight: run the scan logic after each file write.

### Plain chat with no tools

- (a) The user keeps the files. The agent ends relevant turns with "save this to `memory/…`" blocks; a new session starts with the user pasting the memory index and the memo. Or connect a notes/drive connector if the app has one.
- (b) A second chat window per job; paste the brief; paste back only the summary.
- (c) A reminder: refresh the memo every ~20 turns and at the end of the day.

---

## Plugging in another AI or an external tool

Treat any outside tool — another company's model, an external CLI (a code agent, an image or video generator, a transcription tool) — as **a workroom with its own worker**:

1. Create a room for the tool (`workroom.md`). Its `CLAUDE.md` says: what the tool is for, how to call it (command, flags, where output goes), what it must not do (accounts, payments, deleting), and how to judge its output.
2. `LIST.md` records each call: what was asked, what came back, whether it was used.
3. `FORM.md` is the shape of one result, so outputs from different tools stay comparable.
4. Main never drives the tool directly. It briefs a worker in that room; the worker runs the tool (hidden window, output to a file), checks the result, writes it down, reports a summary.
5. Replacing the tool later changes that one room's rules — not the method, not the other rooms.

This is also how several AIs work together: each has its room; main decides which room gets the job; the files are the shared memory between them.

## Mapping table

| Principle | Desktop | CLI | Other agent | Own app | Plain chat |
|---|---|---|---|---|---|
| (b) worker per job | side session (Claude opens it) | background session you start (`claude --bg`) / `claude -p` | internal sub-agent / one-shot call | new conversation | second window |
| bulk reading out of main | Agent tool | Agent tool | sub-agent | separate summarizing call | second window |
| (a) always-on rules | CLAUDE.md | CLAUDE.md | AGENTS.md | system prompt | pasted at start |
| (a) facts & decisions | auto memory | auto memory | memory/ + INDEX.md | memory/ + INDEX.md | user-kept files |
| (c) weight warning | hook | hook | schedule / pre-commit | after write | reminder |
| (c) handoff | hooks | hooks | ported hook, or "end of each task" rule | your summarizer | by hand |
| external tool / other AI | its own workroom + worker | same | same | same | same |
