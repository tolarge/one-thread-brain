# Hooks

Small Node.js scripts (no dependencies). All read the same local config via `lib/config.js` and exit silently on any error. Only `brief-checklist.js` ever blocks, once, and only a brief without a `check:` line. Only `update-check.js` touches the network, and only when you turn it on.

| Script | Event | Does |
|---|---|---|
| `note-weight-warn.js` | `PostToolUse` (Edit\|Write) | after an edit, if the file is in a configured root and over its limit → tells the model "split before adding more" (once per file per session; again after +25% growth) |
| `note-weight-scan.js` | by hand / weekly | read-only report of everything over its limit, plus running logs by month |
| `main-handoff.js precompact` | `PreCompact` | writes the memo's auto section from the transcript tail; archives the memo; adds summary instructions |
| `main-handoff.js postcompact` | `PostCompact` | archives the compaction summary |
| `main-handoff.js sessionstart` | `SessionStart` (compact) | injects "read the memo first" + the memo |
| `main-handoff.js stop` | `Stop` | context > ~150k tokens (then every +120k) → asks main once to refresh sections 1–5 |
| `main-handoff.js register` | by hand | marks the current thread as main; creates the memo from the template |
| `brief-checklist.js` | `PreToolUse` (worker start · long message to a worker) | brief has no `check:` line → stops it once and shows the seven-point checklist; with the line it passes |
| `update-check.js` | `SessionStart` (startup) | **off unless `updateCheck.enabled`** — at most once a day asks GitHub for the latest **published release** (a bare tag doesn't count); a newer version → one line to tell the user. Downloads and changes nothing |

## Config keys used

- `noteWeight.roots` — folders of notes to watch: `[{ "path": "~/notes", "name": "notes" }]`
- `noteWeight.rules` — ordered `{ match (glob, relative to the root), kind: normal|hot|log|rules|skip, limitKB, label }`; first match wins
- `workrooms[].path` / `.list` — each workroom's list file is a hot file (`workroomListLimitKB`)
- `noteWeight.logMonthHeading` — how a month starts in a running log, e.g. `## [{YYYY}-{MM}-`
- `handoff.dir`, `memoFile`, `mainListFile`, `archiveDir`, `memoLimitKB`, `autoLimitKB`, `keepArchives`, `nudgeMinTokens`, `nudgeEveryTokens`
- `briefCheck.enabled`, `startTools`, `messageTools`, `messageMinChars`, `markers` (extra words accepted instead of `check`)
- `updateCheck.enabled` (default `false`), `everyHours` (default 24), `repo`, `stateDir`

See `../config.example.jsonc`.

## Which thread is main

`<handoff.dir>/main-session.txt`, one entry per line:

- `local_…` — Claude Code desktop host session id (env `CLAUDE_CODE_HOST_SESSION_ID`). The CLI session id changes over a long thread, so it is not used.
- `cwd:<folder>` — CLI: any session whose working folder is this one is main. Keep main in its own folder.

## Design notes

- Some apps protect files under `~/.claude/` from the agent's own edits, so the memo lives elsewhere by default.
- Edits made by shell scripts are not seen by `PostToolUse` (only Edit/Write); the periodic scan covers them.
- The desktop-specific extractors (linked-session status line, side-session reports, `wrap_up`, `AskUserQuestion`) are optional; in other setups those lines of the auto section are simply empty.

## Testing

- `NOTE_WEIGHT_TEST_ROOT=<folder>` — treat this folder as a note root.
- `ONE_THREAD_BRAIN_HANDOFF_DIR=<folder>` — use a scratch handoff folder.
- `ONE_THREAD_BRAIN_NUDGE_MIN=<tokens>` — lower the Stop threshold.
- `ONE_THREAD_BRAIN_CONFIG=<file>` — use a specific config file.
