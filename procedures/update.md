# Updates: universal vs. local

New rules come from use. Sort each one before writing it down.

## Sort

| Question | Universal | Local |
|---|---|---|
| Would it help anyone who runs one main thread? | yes | only this person / project |
| Contains names, paths, products, prices, thresholds, taste, tone? | no — or only as a config key with a default | yes |
| Goes to | core block · a procedure · a template · a hook default | local config · the user's own rules file · memory |

If a rule is mixed, split it: the principle goes to the skill, the specifics to the local layer (e.g. "lists are hot files" = universal; "my list is `목록.md`, limit 20 KB" = local).

## Universal change (in the skill repository)

1. Edit the right file. Keep the core block ≈ 10 lines — merge rather than add.
2. Version (`MAJOR.MINOR.PATCH`):
   - minor (second digit) — a principle, procedure, template, hook feature or config key is added or changes meaning; any change to the core block's rules
   - patch (third digit) — wording, typo, clearer example, hook bug fix; same meaning
   - major (first digit) — an existing install would break (config key removed/renamed, files moved)
3. Update the version in `core-rules.md` markers (if the block changed) and add a `CHANGELOG.md` entry: what changed, why (one line, anonymized), migration if any.
4. Run the privacy check (below) and commit.
5. A version exists for users only once it is a **published GitHub release** with tag `vX.Y.Z` — the notice and "update OTB" ignore bare tags and commits on `main`.

## Local change

- Paths, workrooms, limits → local config.
- Tone, language, personal habits → the user's own rules file or memory.
- Never copy local content back into the skill repository.

## Applying a new skill version to an installed user

**Notice only, update on request.** A new version is never applied by itself. The optional notice (below) says one line; nothing changes until the user says "update OTB", "update one-thread-brain", "OTB 업데이트 해줘", "원스레드 브레인 업데이트해 줘" (or the same in their language). From there do all steps; ask only where marked.

The user may have edited OTB's own text — inside the core block, or a file in the skill folder. An update **keeps those edits**: it compares three texts — the **original** (what OTB shipped when this copy was installed), the **user's** current text, and the **new** version — line by line:

| Line changed by | Result |
|---|---|
| OTB only (user's line = original) | take the new line |
| the user only (new line = original) | keep the user's line |
| both, differently | **conflict — stop and ask** (screen below). Never re-add or blend lines on your own judgment |
| both, the same way | take it |

Places (`~` = the user's home folder):

| What | Where |
|---|---|
| Original copy | `~/one-thread-brain/state/pristine/` — `core-block.md` (the block exactly as OTB shipped it, markers included), `installed.json` (`version`, `tag`, `commit`, `date`), and for a non-git install `skill/` (the release files as installed) |
| Full backup before each update | `~/one-thread-brain/backup/<YYYY-MM-DD>-<old>-to-<new>/` |
| Update log | `~/one-thread-brain/update-log.md` (newest on top) |

### 0. Versions — and only a published release

- Installed version: the top `## x.y.z` heading of `CHANGELOG.md` in the skill folder.
- Latest version: the repository's **latest published release** — `https://api.github.com/repos/tolarge/one-thread-brain/releases/latest` (`tag_name`; drafts and pre-releases are never returned), or the page `https://github.com/tolarge/one-thread-brain/releases/latest`. A tag with no release, or a newer commit on `main`, is **not** a version: never install it.
- Same version → say so in one line and stop. Can't reach the release page → say so and stop (don't guess from tags or `main`).
- Fetch it without changing anything yet:
  - git clone: `git -C <SKILL_DIR> fetch --tags origin`. Check: the tag exists (`git -C <SKILL_DIR> rev-parse --verify "v<new>^{commit}"`), it is on `main` (`git -C <SKILL_DIR> merge-base --is-ancestor v<new> origin/main`), and `git -C <SKILL_DIR> show v<new>:CHANGELOG.md` has `## <new>` as its top heading.
  - not a git clone: download that release's source archive into a new temporary folder (outside the skill folder) and check its `CHANGELOG.md` top heading.
  - Any check fails → stop and tell the user what didn't match. Install nothing.

### 1. Explain, then ask once

Read the `CHANGELOG.md` entries between the two versions and tell the user, in their language and plain words, **what gets better for them** (the "What gets better" rows, not the file list). Then: "I'll back everything up first. Lines you changed yourself are kept; if one of them meets a change of ours, I'll show you both and you choose. Update now?"

### 2. Back up everything

Copy into the backup folder, keeping their names: the rules file (whole file), `~/.claude/settings.json`, the local config, and the whole skill folder (with `.git`). Check the copies exist before going on.

### 3. Find the three texts

**a. Core block** (between `one-thread-brain:core:start` and `:end`, marker lines excluded):
- user = the block in the rules file now;
- new = the block in the new `core-rules.md`;
- original = `pristine/core-block.md` if its version matches the version on the installed start marker. Otherwise the block from `core-rules.md` of that version (`git -C <SKILL_DIR> show v<marker version>:core-rules.md`, or that release's archive). No version on the marker, or that version can't be fetched → **no original**: every line where user and new differ is asked about (step 5), none is decided alone.

**b. Skill folder files:**
- git clone: original = the commit checked out now (`HEAD`); user-edited files = `git -C <SKILL_DIR> status --porcelain` (modified and deleted tracked files; untracked files are the user's own and stay as they are); new = `v<new>`.
- not a git clone: original = `pristine/skill/`, or — if missing — the archive of the installed version (CHANGELOG top heading) downloaded like step 0; user = the folder now; new = the new archive. A file that differs from the original is user-edited. Neither original available → every file that differs from the new one is asked about.

**c. Hook entries** in `~/.claude/settings.json` that point to `<SKILL_DIR>/hooks/`: original = `hooks/settings.snippet.json` of the installed version, new = of the new version (`<SKILL_DIR>` filled in both), user = the entries now. Compare entry by entry with the table above: a new entry → offer to add (ask); an entry OTB removed that the user didn't touch → offer to remove (ask); a value only the user changed (a timeout, a matcher) → keep. Every other hook in the file is the user's: untouched.

**d. Local config:** user's values are always kept. New keys → show them with their defaults and add on yes. A key the new version no longer reads → tell the user; remove only on yes.

**e. Files the user made from templates** (handoff memo, team roster, workroom files): never changed. If `templates/` changed between the versions (`git -C <SKILL_DIR> diff HEAD v<new> -- templates/`), say in one line what is new there ("the roster template now has a 'waiting on' column") and offer to add it.

### 4. Merge

For each block or file with an original, write the three texts to a temporary folder and run:

```
git merge-file -p --diff3 user.txt original.txt new.txt > merged.txt
```

Exit code 0 = no conflict; a positive number = that many conflicts, marked `<<<<<<<` / `|||||||` / `=======` / `>>>>>>>` in `merged.txt`. Count, for the log, lines taken from OTB and lines kept from the user (`git diff --no-index original.txt user.txt` and `original.txt new.txt`).

A file the new version deletes but the user edited, or a file the user deleted but the new version changed → a conflict too.

### 5. Ask about each conflict

Show conflicts one at a time, in the user's language, plain words, no conflict markers. For each, first decide whether the two changes **contradict** each other:

> **Can someone follow both versions in the same situation without breaking either?** No → they contradict.

They contradict when one says do X and the other says don't or never X; they set different values for the same thing (a number, a limit, a path, on/off, who does it, when); one narrows or removes what the other keeps or widens; or one makes an exception the other forbids. They don't contradict when they talk about different things, one only adds a detail the other leaves alone, or one is a rewording. **Unsure → treat as contradicting.**

Screen:

> **Two edits meet here — please choose (1 of 2)**
> Where: \<plain place, e.g. "your rules file, one-thread-brain block, rule 2"\>
>
> - Original: "…"
> - Your edit: "…"
> - New version: "…"
>
> 1. **Keep both** — the new text, with your sentence added after it. \<reason\>
> 2. **Keep yours** — the new version's change to this line is not taken. \<reason\>
> 3. **Take the new one** — your sentence is saved in the update log, not lost. \<reason\>
>
> Everything is backed up, so any choice can be undone.

- **Not contradicting** → put "(recommended)" after option 1, with one line why ("they talk about different things, so both can hold").
- **Contradicting** → no recommendation. Give each option its reason, and say plainly at option 1: "these two say opposite things — keeping both would leave two rules that clash, and I couldn't tell which to follow."

Write exactly what the user chose. If they write their own wording instead, use it as given.

### 6. Write and check

- Git clone: `git -C <SKILL_DIR> checkout -f --detach v<new>` (the backup and the saved user texts come first), then write the merged files back over it. The folder now sits on the release tag with the user's edits on top — the next update finds them again the same way.
- Not a git clone: replace the folder's files with the new archive's, then write the merged files back. Keep files that are only the user's.
- Core block: replace the text between the markers with the merged block; the start marker gets the new version.
- Hooks, config: write only what was agreed.
- Check: `settings.json` and the local config still parse; the rules file has exactly one start and one end marker; no conflict markers are left in any file.

### 7. Save the new original, write the log, report

- `pristine/core-block.md` = the **new version's** block as shipped (not the merged one); `installed.json` = new version, tag, commit, date; non-git: `pristine/skill/` = the new archive's files.
- Add to the top of `update-log.md`, in the user's language:

```
## 2026-12-20 — 0.4.1 → 0.5.0
- Updated (OTB's changes): core rule 2, procedures/delegate.md — 6 lines
- Kept (your edits): core rule 7 (your sentence), hooks/note-weight-warn timeout 20
- You chose: core rule 2 → keep both
- Saved, not applied: "…" (your old sentence for rule 5)
- Backup: ~/one-thread-brain/backup/2026-12-20-0.4.1-to-0.5.0/
- Undo: say "undo the OTB update"
```

- Report in two or three lines: how many lines updated, kept, chosen; where the backup is; the undo line. Then anything new to turn on (new optional hooks, new keys).

### Undo

"Undo the OTB update" (any language): take the newest backup folder in the log, show its date and versions, and on yes copy back the rules file, `settings.json`, the local config and the whole skill folder. Restore `pristine/` to the old version (from the backup's skill folder: `core-rules.md` block and version). Add an "Undone" line to the log.

### Installs from 0.4.1 and earlier

There is no `pristine/` yet. Step 3 uses the fallbacks: the version on the start marker for the block (exact for nearly everyone), `HEAD` for a git clone, the installed version's archive otherwise. Only when none of those exists is every differing line asked about. After this first update `pristine/` exists.

## Keep your own changes outside — still the easiest

An update keeps edits inside OTB's text, but each one can meet a change of ours and cost a question. Changes that live outside never do:

- in the rules file **outside** the `one-thread-brain:core` markers (above or below the block) — a line there can override or extend a core rule;
- in the local config (`~/.claude/one-thread-brain.local.jsonc`) — paths, limits, on/off switches;
- in their own hooks, templates or folders outside the skill folder.

When the user asks to change how OTB behaves for them, put it in one of those places, not inside the markers or the skill folder, and tell them where it went.

## New-version notice (optional)

`hooks/update-check.js` (SessionStart, startup) says in one line when a newer **published release** exists (a tag alone doesn't count). It is **off by default** because it makes one small request to GitHub: turn it on with `updateCheck.enabled: true`. It checks at most once per `updateCheck.everyHours` (default 24), never downloads or changes anything, and stays silent on any error. The user then says "update OTB" if they want it.

## Privacy check before every commit

Search the repository for personal names, emails, real paths of the author's machine, project names, amounts, session ids, and secrets. Nothing from the local layer may appear.
