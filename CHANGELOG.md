# Changelog

All notable changes.

**How the version number moves** (`MAJOR.MINOR.PATCH`):
- **MINOR** (second digit, 0.1.0 → 0.2.0): a principle, procedure, template, hook feature or config key is added or changes meaning — including any change to the core block's rules.
- **PATCH** (third digit, 0.2.0 → 0.2.1): wording, typos, clearer examples, hook bug fixes — same meaning.
- **MAJOR** (first digit): an existing install would break (config key removed/renamed, files moved).

Details: `procedures/update.md`.

## 0.5.0 — 2026-12-15 — updates keep your edits

**What gets better**

| Before | Now |
|---|---|
| "Update OTB" replaced the whole core block. A line you had changed inside it was gone, without a word. | It compares three texts — OTB's original, yours, the new one. Lines only we changed are updated, lines only you changed are kept, and where both changed the same line it **stops and shows you both**: you choose. Nothing is re-added or blended on its own. |
| Your edits inside the skill folder stopped the update ("move them out first"). | They're kept the same way, file by file. |
| An update took whatever was newest on `main`, even work not released yet. A tag pushed early could trigger the notice. | Only a **published release** counts — for the notice and for the update. It checks the tag exists, sits on `main`, and matches the changelog before installing. |
| No backup, no record, no way back. | Everything is **backed up first** (rules file, settings, config, skill folder). An update log says what was updated, what was kept, what you chose, and how to undo. **"Undo the OTB update"** puts it all back. |

**Changes**

- `procedures/update.md`: "Applying a new skill version" rewritten — notice only, update on request; step 0 checks a published release (API `releases/latest`, tag on `main`, changelog heading); full backup; three-way merge with `git merge-file` for the core block, edited skill files and hook entries; config keeps the user's values; template changes only announced; conflicts asked one at a time, with a rule for when the two edits **contradict** (no recommendation then, and a warning that keeping both leaves two clashing rules) and when they don't ("keep both" recommended with a reason); write and check; save the new original; update log; undo. "Keep your own changes outside" stays as the easiest path.
- New local folders (outside the skill folder): `~/one-thread-brain/state/pristine/` (the original as shipped), `~/one-thread-brain/backup/`, `~/one-thread-brain/update-log.md`.
- `procedures/install.md`: install the latest release tag, not `main`; save the original after inserting the block; settings backup goes to the backup folder.
- `hooks/update-check.js`: reads the latest published release instead of tags (`ONE_THREAD_BRAIN_API_BASE` is for tests only).
- `tutorial.md` step 6b, README (en, ko) table row and Update lines, `SKILL.md` ("undo the OTB update"), `hooks/README.md`. New `FEATURES.md`: what you can say and what happens.
- Core block unchanged (stays `v0.4.0`).
- **Agents updating from 0.4.1 or earlier:** the installed `procedures/update.md` is the old one (it pulls `main` and replaces the whole block). Do not follow it. Before changing anything, read the procedure of the release you are updating to (`git -C <SKILL_DIR> show v<new>:procedures/update.md`, or that release's archive) and follow that instead. Don't pull `main` — it may hold unreleased work.
- Migration: say "update OTB". Installs from 0.4.1 and earlier have no saved original yet; the update uses the version on your block's start marker (or the installed release) as the original, and asks about every differing line only if that can't be found.

## 0.4.1 — 2026-12-15 — desktop app and terminal, told apart

**What gets better**

| Before | Now |
|---|---|
| The README said "Claude Code: side sessions" as if every Claude Code worked the same. A terminal user looked for side sessions Claude would open by itself, and didn't find them. | Two lines say what each shape does. **Desktop app (Code tab):** Claude opens a session per job, it shows in the sidebar, and sessions message each other. **Terminal:** Claude's own helpers are background subagents that report into the same conversation; separate sessions are ones you start (`claude --bg`, `/bg`, `/fork`; `claude agents`, `claude attach <id>`). |

**Changes** (wording only — no rule, key or hook changes)

- README (en, ko): the Claude Code layer paragraph gets a desktop-app line and a terminal line; the FAQ "Do I need Claude Code?" says the same in one sentence.
- `procedures/adapters.md`: the CLI worker line follows the docs (subagents run in the background; separate sessions are user-started; cross-session messaging from v2.1.224 macOS/Linux, v2.1.234 Windows; agent teams experimental and not relied on). The desktop line notes the sidebar and messaging; the mapping table's CLI cell is updated.
- `procedures/delegate.md`: "workers that can be resumed" names both shapes.
- Source: the Claude Code docs pages `desktop`, `sub-agents`, `agent-view`, `cross-session-messaging`, `agent-teams` at code.claude.com/docs/en/, checked on 2026-12-15.
- Migration: nothing to do. "update OTB" picks it up.

## 0.4.0 — 2026-12-14 — the window that needs you comes to you

**What gets better**

| Before | Now |
|---|---|
| A worker stopped to wait for the user's yes (merge, publish, a choice). The user had many windows open and didn't know which one was asking. | Main **opens that worker's window in front of the user** (pinned, side by side, or brought forward — wherever the tool can open windows) and says in one line what to answer there: "In the window I just opened, answer 'yes, merge'." |
| Where the app can't open windows, "a worker is waiting" left the user to search. | Main names the worker and the exact line to answer there. |

**Changes**

- Core block → `v0.4.0`, still ten rules. Rule 10: when a worker waits on something only the user can give, bring its window in front of the user if the tool can, and say in one line what to answer.
- `procedures/delegate.md`: new "When a worker waits for the user" — open the window if the tool can, otherwise name the worker and the line to answer; one window per waiting question; main still explains and recommends.
- `tutorial.md`: new step 5b "When a helper needs you" — the first-time user sees it happen once.
- New config key `openWaitingWorker` (default `true`; `false` = only the one-line pointer). Defaults in `hooks/lib/config.js`, example in `config.example.jsonc`. Hooks unchanged.
- Migration: say "update OTB". Nothing else to do; turn it off with `openWaitingWorker: false` if you prefer.

## 0.3.0 — 2026-12-14 — a team that talks to itself, and one word to update

From a day of running OTB with several workers at once. Everything here was a real snag first.

**What gets better**

| Before | Now |
|---|---|
| Two workers needed each other's files, so main relayed every address and message between them — slow, and things fell through the gap. | Workers read a **team roster** and contact each other directly for materials, overlaps, "done" and "this will break yours". Decisions, approvals, money and new jobs still go through main. |
| A worker built a new parts store but forgot labels, or where it would be used, or the things that already existed — and the user had to point it out each time. | Every brief ends with a **`check:` line** after a seven-point checklist (labels · path of use · one home · backfill · rights · what the user sees · memory). An optional hook stops a brief once if the line is missing. |
| Reports came back as "done — see `…/parts/x.png`, session a1b2…", and the user had to open the path and decode the numbers. | Workers and main look at a result **with the user's eyes before reporting** and fix the gaps. Plain names come before ids, files are opened for the user, and reports split **decisions** (needs your answer) from **notices** (already done). |
| A voice-call session forgot everything when it was reset, and passed on its own guess of what the user meant. | Any other session that faces the user keeps **its own memory file** and passes tasks to main **in the user's exact words**. |
| Updating meant pulling the folder yourself, then asking for the update. | Say **"update OTB"** (or "OTB 업데이트 해줘"). It checks the latest version, tells you what gets better in plain words, and on your yes fetches it and updates the block. An optional notice says once a day when a new version is out. |

**Changes**

- Core block → `v0.3.0`, still ten rules. Rule 2: a brief stands alone and ends with a check line; workers look at results with the user's eyes before reporting. Rule 5: workers read the team roster and may contact each other directly; decisions, approvals, money and new jobs go through main. Rule 10: no bare internal ids, put files where the user can open them, ask only what needs an answer (what's done is a notice).
- New `templates/ROSTER.md`; `procedures/delegate.md` gains "Team roster", the report check and "Other sessions that face the user"; `templates/job-brief.md` gains the roster line, the gap check and the `check:` line with the seven points.
- New hook `hooks/brief-checklist.js` (PreToolUse; tool names configurable; any brief with `check:` passes).
- New hook `hooks/update-check.js` (SessionStart:startup) — **off by default**; when on, one request to GitHub at most every `updateCheck.everyHours` (24); downloads and changes nothing.
- `procedures/update.md`: step 0 (compare installed and latest, explain what gets better, fetch on yes), "Keep your own changes outside" (outside the markers, in the local config, in your own files), the optional notice. `SKILL.md` recognises "update OTB" in English and Korean.
- New config keys `roster`, `briefCheck`, `updateCheck` (defaults in `hooks/lib/config.js`, example in `config.example.jsonc`). Existing configs keep working.
- Migration: 0.2.x's update steps assume the new files are already in the folder, so the first time say "pull the latest one-thread-brain and update OTB"; from 0.3.0 on, "update OTB" alone does it. The release needs a `v0.3.0` tag — the update check and the notice read tags. The block between the markers is replaced; add the two new hooks only if you want them.

## 0.2.4 — 2026-12-13 — a clean start for a trial

From the third outside review (the same agent, verdict now "mostly sufficient"), which left four small points. Same meaning as 0.2.3 — the rules now say in the core block what the procedures already said.

- **Core rule 6 vs rule 9.** Rule 6 ("split a heavy note unasked") now says that where an approval gate covers the folder, the split is proposed instead (rule 9).
- **The one- or two-line exception is in core rule 1.** It lived only in `procedures/delegate.md`, which isn't read every turn. Rule 1 now says main may make a one- or two-line edit itself; anything bigger, or a third tweak in a row, goes to a worker.
- **"Weaker than hooks" applies to every tool.** In the quick-start table (`procedures/adapters.md`) the note sat only in the Gemini CLI row; it is now a common note under the table.
- **Antigravity sub-agents can take follow-ups.** Reported by a Gemini agent, not tested by us: within one main conversation the same sub-agent stays available and can be messaged again (it sent one browser worker three messages in a row). It is still not a separate session you can open. `procedures/adapters.md` (worker note, Antigravity row), `procedures/delegate.md`.
- Core block marker → `v0.2.4` (rules 1 and 6). An update replaces only the text between the markers. Hooks unchanged.

## 0.2.3 — 2026-12-13 — living next to your own rules

From the second outside review (the same agent, verdict moved from "don't install" to "trial only"), which raised four points.

- **Your approval gates win.** If your rules already say nothing enters permanent knowledge (a wiki, notes) until you approve it, OTB's "record without asking" covers only its own operating files (workroom lists, the handoff memo); everything else is proposed and waits for your yes. Core rule 9, README (en, ko) second-brain table, `procedures/install.md` step 0 (check for conflicting rules at install).
- **Short back-and-forth edits.** Iterative tweaks on one job ("4px less margin" → "now the color") go to the same worker, which keeps its context (core rule 2 widened, `procedures/delegate.md` table). Where workers are one-shot and can't be resumed, main may make a one- or two-line edit itself; anything bigger gets a new worker with the current state (`delegate.md` "When workers can't be resumed", `procedures/adapters.md`).
- **Honest wording on main-thread weight.** The main thread doesn't stay light forever: it gets heavy much more slowly, and the handoff memo and compaction hooks are there for when it does. `DESIGN.md` §1, README (en, ko) "What OTB adds" and FAQ.
- **Gemini CLI / one-shot worker caveats** (`procedures/adapters.md`): a non-interactive worker may need an auto-approve option to write files, which removes a safety check — keep it to the workroom folder, check your tool's help for the exact option. Replacing the compaction hooks with an "update the handoff at the end of each task" rule is weaker, because the agent can't tell when compaction will happen; update often and wire up any context-limit event the tool has.
- Core block marker → `v0.2.3` (rules 2 and 9). An update replaces only the text between the markers. Hooks unchanged.

## 0.2.2 — 2026-12-13 — your second brain becomes OTB's memory

From the first outside review (an agent judging it for someone with their own second brain: a status file, a rules file, size limits and a lint step), which compared the two file by file and read them as alternatives.

- README (en, ko): new section **"Already have a second brain? Keep it — it becomes OTB's memory"** — a second brain is the record; OTB is the operating structure that makes it usable. The existing second brain plugs in as the memory layer (status file = handoff memo instead of adding `HANDOFF.md`; its rules file, size limits / lint, notes and project folders map onto OTB's pieces), and the section lists what OTB adds on top: main only judges, a worker per job, results in workroom lists, a live status file, readable notes. A **minimum starting point** (core lines such as rules 5 and 6, no hooks) is kept only for tools that can't start workers or run hooks.
- `procedures/adapters.md`: new note **"Other agent tools — it works, it needs an adapter"** (Antigravity, Codex, Gemini CLI) — an OTB worker is the tool's internal sub-agent (not a session you can reopen; the workroom list and handoff memo carry continuity); the hooks are written for Claude Code and need porting, or an "update the handoff at the end of each task" rule where there is no compaction event; what still works unchanged; how to call workers. Only web chat with no file access runs by hand. Mapping table updated. New **quick start per tool** table (Codex, Antigravity, Gemini CLI, Cursor, others): where the core block goes, how a worker starts, what replaces the compaction hooks; "check the tool's help" where a flag or file can't be confirmed. Not tested on those tools yet. README (en, ko) points to both in one paragraph.
- README (en, ko), near the top: **"Orchestration with no code to write"** — one main thread, disposable workers, file memory, as a 10-line rules block, a few markdown files and optional hooks.
- Core block and hooks unchanged.

## 0.2.1 — 2026-12-13 — one conversation that remembers, and orchestrates

- README (en, ko) rewritten for first-time readers: status line, how-it-works diagram + before/after, quick start with a copy-paste command, who it's for, FAQ, update/uninstall/trouble, privacy, files (now in Korean too), feedback, not-affiliated note; "orchestrates" in the promise and the skill description. Log numbers corrected (1,370 KB → 77 KB right after rollover).
- DESIGN: open questions limited to design questions; neutral wording. Small fixes in the tutorial, hooks README, `SKILL.md` (uninstall route) and a comment in `main-handoff.js`. Core block unchanged (stays v0.2.0).
- Short name **OTB** in the README titles (en, ko), the first introduction and the skill description, so it can be found by that name.

## 0.2.0 — 2026-12-13

- New principle: **the handoff memo is live memory** — answer "where were we?" from the memo and its past copies, flag new topics that touch a waiting decision, update at every checkpoint, and mine past copies regularly (unfinished decisions → to-dos, moments → moments file). Core rule 7, `procedures/handoff.md`, tutorial step 6, memo template, after-compaction hook message.
- New section **"Works with any AI — and why"**: the method needs only (a) files, (b) a separate context per job, (c) a length signal or regular check; substitutes when one is missing; other AIs and external CLIs plug in as their own workroom + worker. Claude Code layer and general layer shown separately (`DESIGN.md` §3, READMEs, `procedures/adapters.md`).
- Version-number rules written down (here, `DESIGN.md` §11, `procedures/update.md`).

## 0.1.0 — 2026-12-13

First skeleton.

- Core block (10 rules) with start/end markers for safe updates.
- Procedures: install, workroom, delegate, split-note, handoff, backfill, records, update, adapters, moments (optional).
- Templates: workroom rules / list / form / open items, handoff memo, job brief.
- Hooks (Node, no dependencies): note-weight warning, note-weight scan, main-thread handoff (PreCompact, PostCompact, SessionStart:compact, Stop, register) — all configured from the local config.
- `config.example.jsonc`, first-run tutorial, READMEs (en, ko), MIT license.
- Not yet: installer script, scheduled weekly pass, orphan-note checks, hook ports for other agents.
