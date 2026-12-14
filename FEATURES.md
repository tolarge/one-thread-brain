# Features — what you say, what happens

One line per feature. Read this before a large rework of OTB and check afterwards that nothing went missing. When a feature is added or removed, change only its line; a feature removed on purpose stays here as "removed (date · why)".

## Setting up

- "Install the skill from https://github.com/tolarge/one-thread-brain and run its tutorial" → checks your app, Node and rules file, then walks you through the tutorial (`tutorial.md`).
- "Set up one-thread-brain" → inserts the core block, creates the local config, adds hooks — each only after your yes (`procedures/install.md`).
- Install → uses the latest published release, and saves OTB's original text so later updates can keep your edits (0.5.0).
- "Uninstall one-thread-brain" → removes the block and hook entries; your workrooms and memos stay.

## Every day (core block, always on)

- Ask for real work → main hands it to a fresh worker and gets back a short summary plus files (rule 1).
- A worker needs another worker's files → they talk directly using the team roster; decisions, approvals and money still go through main (rule 5, `templates/ROSTER.md`).
- A worker waits for your yes or your choice → main opens that worker's window in front of you and says what to answer (rule 10, `openWaitingWorker`).
- A brief without a `check:` line → the optional brief-checklist hook stops it once (`hooks/brief-checklist.js`).
- A recurring topic → main suggests a workroom (rules, list, form) (`procedures/workroom.md`).
- A note grows past its weight limit → the note-weight hook warns, and the note is split (`hooks/note-weight-warn.js`, `procedures/split-note.md`).
- The chat gets long or is compacted → the handoff memo is saved before and read right after (`hooks/main-handoff.js`).
- "Where were we?" / "What's left?" → answered from the handoff memo and its past copies (rule 7).
- A new kind of output appears → set up where it will be used, then run old material through it (rule 8, `procedures/backfill.md`).
- Weekly / manual note check → `hooks/note-weight-scan.js` reports heavy notes, read-only.
- Optional: moments worth telling later are flagged (`procedures/moments.md`, `moments.enabled`).

## Updating

- New release published → one-line notice, if you turned it on (`updateCheck.enabled`); never installs by itself. Bare tags don't count (0.5.0).
- "Update OTB" / "OTB 업데이트 해줘" → tells you what gets better, backs everything up, installs the published release, keeps lines you changed, and asks when one of yours meets a change of ours (`procedures/update.md`, 0.5.0).
- A conflict → shows original, yours and new side by side with three choices; recommends "keep both" only when the two don't contradict (0.5.0).
- After an update → a line in `~/one-thread-brain/update-log.md`: updated, kept, chosen, backup, undo (0.5.0).
- "Undo the OTB update" → puts back the rules file, settings, config and skill folder from the last backup (0.5.0).
- "Change how OTB works for me" → your change goes outside the core block's markers or into the local config, and you're told where.

## Other tools

- Not Claude Code (Codex, Antigravity, Gemini CLI, Cursor, others) → adapter guide and quick start per tool (`procedures/adapters.md`).
