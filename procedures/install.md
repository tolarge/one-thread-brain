# Install

Goal: the core block is always read, hooks are on (where the agent supports them), a local config exists, and this thread is registered as **main**. Every step that changes the user's environment needs their **yes for that step**. Speak in the user's language.

If the agent is not allowed to edit a file (some apps protect `~/.claude/`), show the exact text and where to paste it, and let the user do that step.

## 0. Check the environment

Find out and tell the user in one short paragraph:

- Which agent/app: Claude Code desktop (env `CLAUDE_CODE_HOST_SESSION_ID` is set), Claude Code CLI, or something else → if something else, switch to `adapters.md`.
- Node.js available? (`node --version`) — hooks need it. No Node → skip hooks, keep everything else.
- Rules file: `~/.claude/CLAUDE.md` (global) — or project `CLAUDE.md` if the user wants it per project.
- Memory: does the agent already keep memory files? (Claude Code: `~/.claude/projects/<project>/memory/`.)
- Is the block already installed? Search the rules file for `one-thread-brain:core:start`.
- Which version is this? Install only a published release: if the skill folder is a git clone, switch it to the latest release tag (`git -C <SKILL_DIR> fetch --tags` then `git -C <SKILL_DIR> checkout --detach v<latest>`, latest = the `tag_name` of the repository's latest release) — a fresh clone sits on `main`, which may be ahead of the release.
- **Conflicting rules?** Read the user's existing rules files for approval gates on permanent knowledge (e.g. "nothing goes into the wiki until I approve it", "show changes before writing notes"). If there are any, tell the user plainly: their gate wins. OTB then records without asking only in its own operating files (workroom lists, the handoff memo) and proposes everything else for approval — core rule 9 already says this. Point `handoff.dir` and workrooms at folders outside the gated area, or ask the user to exempt those operating files from the gate.

## 1. Core block (consent)

1. Show the block from `core-rules.md` (between the markers). Explain each line in one plain sentence, in the user's language.
2. Ask: insert into the global rules file, a project rules file, or not now.
3. On yes: append the block (markers included) to the end of that file. If an older block exists, replace only the text between its markers.
4. The block's text stays English (it is read by the model). Tell the user that is intentional.
5. Save the original: write the block exactly as inserted (markers included) to `~/one-thread-brain/state/pristine/core-block.md`, and `installed.json` beside it (`version`, `tag`, `commit` — full hash, `null` without git —, `date`, `rulesFile` — the file the block went into). If the skill folder is not a git clone, copy its files to `pristine/skill/` too. Updates compare against this so the user's own edits survive (`update.md`). No question needed — it is OTB's own file.

## 2. Local config (consent)

1. Copy `config.example.jsonc` to `~/.claude/one-thread-brain.local.jsonc` (fallback `~/.one-thread-brain/config.jsonc` if `~/.claude` is protected).
2. Fill in with the user: `language`, `handoff.dir`, note roots (where their notes live, if any). Leave workrooms empty — the tutorial adds the first one.
3. This file may be written in the user's language (comments, labels). It never goes into the skill repository.

## 3. Hooks (consent, Claude Code + Node only)

1. Open `hooks/settings.snippet.json`. Replace `<SKILL_DIR>` with the absolute path of this skill folder (forward slashes).
2. Show the user the merged `hooks` section of `~/.claude/settings.json` (before → after). Keep every existing hook; only add entries.
3. On yes: back up `settings.json` (`~/one-thread-brain/backup/<YYYY-MM-DD>-install/settings.json`), then write. Verify it still parses as JSON.
4. Hooks take effect in new sessions (or after the app reloads settings).
5. Two hooks are optional — ask about each in one plain line: **brief checklist** (stops a worker brief once if it has no `check:` line; the tool names are Claude Code desktop's — set `briefCheck.startTools` for another app) and **new-version notice** (off until `updateCheck.enabled: true`; one small request to GitHub at most once a day). Leave out the entries the user declines.
6. Create the team roster from `templates/ROSTER.md` at `roster.file` (default: next to the handoff memo), with main's row filled in.

## 4. Register this thread as main

Run `node <SKILL_DIR>/hooks/main-handoff.js register` from this thread (via the shell tool). It appends this thread's host session id (desktop) or `cwd:<folder>` (CLI) to `<handoff.dir>/main-session.txt` and creates `HANDOFF.md` from the template if missing. Show the user where the memo is.

To move "main" later: edit `main-session.txt` (one id per line; `#` comments allowed).

## 5. Done

Say in one or two lines what is now on, where the memo and config are, and how to undo (remove the block between markers, remove the hook entries, delete the config). Tell them how to update later: a new version only sends a notice (if they turned it on); nothing changes until they say "update OTB". An update backs everything up first, keeps lines they changed themselves, and asks when one of their lines meets a change of ours; "undo the OTB update" puts everything back. Changes kept outside the core block's markers or in the local config never even need a question. Then continue with the tutorial's workroom step if it was not done.

## Uninstall

- Remove the text between `one-thread-brain:core:start` and `:end` (markers included).
- Remove the hook entries that point to `<SKILL_DIR>/hooks/`.
- Keep the handoff folder and workrooms unless the user asks — they are the user's records.
