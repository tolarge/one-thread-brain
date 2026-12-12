# Adapters: other agents and apps

The principles hold anywhere: one main thread, a fresh worker per job, memory in files. Only the plumbing changes.

## Claude Code — desktop app

- Worker: `start_session` (side session) with the workroom as `cwd`; the report comes back to main automatically. Archive when done.
- Helper inside a worker: the Agent tool.
- Rules file: `~/.claude/CLAUDE.md`. Memory: the auto-memory folder with its `MEMORY.md` index.
- Hooks: all four handoff events + PostToolUse. Main is identified by `CLAUDE_CODE_HOST_SESSION_ID`.
- Weekly pass: a scheduled task running the scan and the split procedure.

## Claude Code — CLI

- Worker: open a new terminal in the workroom folder and run `claude` with the one-line brief (or `claude -p "<brief>"` for unattended jobs, output to a file). For small jobs, the Agent tool inside main is acceptable — but its findings return into main's context, so keep it to reading tasks.
- Main is identified by working folder: `register` writes `cwd:<folder>`. Keep main in its own folder.
- Weekly pass: cron / Windows Task Scheduler running `node hooks/note-weight-scan.js` and then a `claude -p` job that splits by `procedures/split-note.md`.

## Other coding agents (Codex, Cursor, Aider, Gemini CLI, …)

- Rules file: `AGENTS.md` (or the tool's equivalent). Insert the core block there with the same markers.
- Worker: a new chat/thread opened in the workroom folder; paste the brief. Use the tool's sub-agent feature for bulk reading if it has one.
- Memory: a `memory/` folder with one small markdown file per fact and an `INDEX.md`; the rules file says "read INDEX.md first".
- Hooks: if the tool has none, run the scan on a schedule or as a git pre-commit hook; follow core rule 7 by hand for the memo.

## Your own chat app (API)

- Main: one long conversation; system prompt = core block + the memory index.
- Worker: a separate conversation per job, system prompt = the workroom's `CLAUDE.md` + recent `LIST.md`; it gets file tools for the room only. Return only its final summary to main.
- Compaction: when you summarize main's history, first write the handoff memo (same sections), then build the summary with the memo path on line 1, and inject the memo after.
- Note weight: run the scan script (or its logic) after each file write.

## Mapping table

| Principle | Desktop | CLI | Other agent | Own app |
|---|---|---|---|---|
| fresh worker per job | side session | new terminal / `claude -p` | new thread | new conversation |
| bulk reading out of main | Agent tool | Agent tool | sub-agent | separate summarizing call |
| always-on rules | CLAUDE.md | CLAUDE.md | AGENTS.md | system prompt |
| facts & decisions | auto memory | auto memory | memory/ + INDEX.md | memory/ + INDEX.md |
| weight warning | hook | hook | schedule / pre-commit | after write |
| handoff | hooks | hooks | by hand | your summarizer |
