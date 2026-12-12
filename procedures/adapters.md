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

- (b) Worker: `start_session` (side session) with the workroom as `cwd`; its report comes back to main automatically. Archive when done. Helpers inside a worker: the Agent tool.
- (a) Rules: `~/.claude/CLAUDE.md`. Memory: the auto-memory folder and its `MEMORY.md` index.
- (c) Hooks: `PostToolUse` (note weight) + `PreCompact` / `PostCompact` / `SessionStart(compact)` / `Stop` (handoff). Main is identified by `CLAUDE_CODE_HOST_SESSION_ID`.
- Periodic pass (weight + mining memo copies): a scheduled task.

### CLI

- (b) Worker: a new terminal in the workroom folder running `claude` with the brief, or `claude -p "<brief>"` for unattended jobs (output to a file). The Agent tool inside main is fine for small reading tasks only — its findings flow back into main.
- Main is identified by folder: `register` writes `cwd:<folder>`. Keep main in its own folder.
- (c) Periodic pass: cron / Windows Task Scheduler → `node hooks/note-weight-scan.js`, then a `claude -p` job that follows `split-note.md` and the mining steps of `handoff.md`.

---

## Layer 2 — Other environments (general guidance)

### Other coding agents (Codex, Cursor, Aider, Gemini CLI, …)

- (a) Rules: `AGENTS.md` or the tool's rules file — insert the core block with the same markers. Memory: a `memory/` folder, one fact per markdown file, plus `INDEX.md`; the rules say "read INDEX.md first".
- (b) Worker: the tool's sub-agent feature, or a new chat/thread opened in the workroom folder with the brief pasted.
- (c) No hooks → run the scan as a git pre-commit hook or on a schedule; refresh the memo by core rule 7 (checkpoints + every ~20 turns).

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
| (b) worker per job | side session | new terminal / `claude -p` | sub-agent / new thread | new conversation | second window |
| bulk reading out of main | Agent tool | Agent tool | sub-agent | separate summarizing call | second window |
| (a) always-on rules | CLAUDE.md | CLAUDE.md | AGENTS.md | system prompt | pasted at start |
| (a) facts & decisions | auto memory | auto memory | memory/ + INDEX.md | memory/ + INDEX.md | user-kept files |
| (c) weight warning | hook | hook | schedule / pre-commit | after write | reminder |
| (c) handoff | hooks | hooks | by hand | your summarizer | by hand |
| external tool / other AI | its own workroom + worker | same | same | same | same |
