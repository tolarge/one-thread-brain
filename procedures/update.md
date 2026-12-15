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

**Notice only, update on request.** A new version is never applied by itself. The optional notice (below) says one line; nothing changes until the user says "update OTB", "update one-thread-brain", "OTB 업데이트 해줘", "원스레드 브레인 업데이트해 줘" (or the same in their language). From there do all steps; ask only where marked. Talk in the user's language (local config `language`, else the language their rules file asks for, else the one they write in).

The user may have edited OTB's own text — inside the core block, or a file in the skill folder. An update **keeps those edits**: it compares three texts — the **original** (what OTB shipped when this copy was installed), the **user's** current text, and the **new** version — line by line:

| Line changed by | Result |
|---|---|
| OTB only (user's line = original) | take the new line |
| the user only (new line = original) | keep the user's line |
| both, differently | **conflict — ask** (step 5). Never re-add or blend lines on your own judgment |
| both, the same way | take it |

The same table applies to each value of a hook entry and to each file.

Places (`~` = the user's home folder):

| What | Where |
|---|---|
| Rules file | the file that holds the `one-thread-brain:core:start` marker — `~/.claude/CLAUDE.md`, a project `CLAUDE.md`, `AGENTS.md`, `GEMINI.md` …; `installed.json` → `rulesFile` once recorded. The saved copy under `~/one-thread-brain/` is not a rules file. More than one → ask which |
| Original copy | `~/one-thread-brain/state/pristine/` — `core-block.md` (the block exactly as OTB shipped it, markers included), `installed.json` (`version`, `tag`, `commit` — full hash, `null` without git —, `date` of this install or update, `rulesFile`), and for a non-git install `skill/` (the release files as installed) |
| Full backup before each update | `~/one-thread-brain/backup/<YYYY-MM-DD>-<old>-to-<new>/` (taken → add `-2`, `-3` …) |
| Update log | `~/one-thread-brain/update-log.md` (title `# OTB update log`, newest entry on top) |

**Line endings.** Run every `git` command here with `-c core.autocrlf=false`, and bring the three texts to the same line ending (LF) before comparing or merging; write the result back with the line ending the user's file had (a file that mixes them: keep the ending each part had — the block keeps the block's). Otherwise a one-line change looks like a whole file.

**The marker's version is not the release version.** The start marker carries the version in which the block last changed (0.5.0 ships a block marked `v0.4.0`). That is normal, not a mismatch.

### 0. Versions — and only a published release

- Installed version: the top `## x.y.z` heading of `CHANGELOG.md` in the skill folder (compare only the number at the start of the heading).
- Latest version: the repository's **latest published release** — `https://api.github.com/repos/tolarge/one-thread-brain/releases/latest` (`tag_name`; drafts and pre-releases are never returned), or the page `https://github.com/tolarge/one-thread-brain/releases/latest`. A tag with no release, or a newer commit on `main`, is **not** a version: never install it.
- Same version → say so in one line and stop. Installed is **newer** than the latest release (an unreleased copy) → say so and stop. Can't reach the release page → say so and stop (don't guess from tags or `main`).
- Fetch it without changing anything yet:
  - git clone: `git -C <SKILL_DIR> fetch --tags origin`. Check: the tag exists (`git -C <SKILL_DIR> rev-parse --verify "v<new>^{commit}"`), it is on `main` (`git -C <SKILL_DIR> merge-base --is-ancestor v<new> origin/main`), and the top heading of `git -C <SKILL_DIR> show v<new>:CHANGELOG.md` starts with `## <new>`.
  - not a git clone: download that release's source archive into a new temporary folder (outside the skill folder) and check its `CHANGELOG.md` the same way. (Whether the tag sits on `main` can't be checked here; the published release is the guarantee.)
  - Any check fails → stop and tell the user what didn't match. Install nothing.
- **Follow the new release's procedure.** If `procedures/update.md` of `v<new>` differs from the installed one, read the new one and follow it from here.

### 1. Explain, then ask once to start

Read the `CHANGELOG.md` entries between the two versions and tell the user, in plain words, **what gets better for them** (the "What gets better" rows, not the file list; if an entry has none, say in plain words what its "Changes" do for them). Then: "I'll back everything up first. Lines you changed yourself are kept; if one of them meets a change of ours, I'll show you both and you choose. Update now?"

Every later question (conflicts, new hooks, new keys, template news) is gathered in steps 3–4 and asked together in step 5, **before anything is written**.

### 2. Back up everything

Copy into the backup folder, **keeping the paths relative to the home folder** (so undo knows where each file goes back): the rules file, `~/.claude/settings.json`, the local config, the whole skill folder (with `.git` if it has one), `~/one-thread-brain/state/pristine/` and `update-log.md` if they exist. Add `restore.txt`: one line per item, `backup path → original absolute path`; items that didn't exist yet are listed as `(none) → path`, so undo removes them. A user file changed later in this update (a template part they said yes to) is copied in and listed before it is written. Compare the copies with the originals before going on.

### 3. Find the three texts

Work in a new temporary folder **outside the skill folder** (step 6 overwrites the skill folder).

**a. Core block** (between the markers, marker lines excluded):
- user = the block in the rules file now;
- new = the block in the new `core-rules.md`;
- original, first that exists:
  1. `pristine/core-block.md`, if its start-marker version equals the installed block's start-marker version;
  2. the block of the **installed release's** `core-rules.md` (`git -C <SKILL_DIR> show HEAD:core-rules.md`, or the installed version's archive), if its start-marker version equals the installed block's;
  3. the block of `core-rules.md` at the marker's version (`git show v<marker version>:core-rules.md`, or that release's archive);
  4. none → **no original**: every line where user and new differ is asked about (step 5), none decided alone.

**b. Skill folder files:**
- git clone: original = the commit checked out now (`HEAD`); user-edited files = modified or deleted tracked files in `git -C <SKILL_DIR> status --porcelain`; new = `v<new>`.
- not a git clone: original = `pristine/skill/`, or — if missing — the installed version's archive downloaded like step 0; user = the folder now; new = the new archive. A file that differs from the original is user-edited. Neither original available → every file that differs from the new one is asked about.
- **The user's own files** are files the original doesn't have (untracked, or ignored by git). They stay as they are. If the new version adds a file with the same name → conflict (step 5: keep theirs under that name, or take ours and keep theirs as `<name>.mine`).
- A file the new version deletes but the user edited, or one the user deleted but the new version changed → conflict.

**c. Hook entries** in `~/.claude/settings.json` that point to `<SKILL_DIR>/hooks/`. An entry is identified by **event + matcher + script name + its arguments** (`main-handoff.js` runs under several events with different arguments); its values are `timeout` and anything else in the entry. Original = `hooks/settings.snippet.json` of the installed version, new = of the new version (`<SKILL_DIR>` filled in both), user = the entries now. Apply the table per value: OTB-only change → write the new value; user-only change → keep; both changed → conflict (step 5). A new entry → offer to add. An entry OTB removed that the user didn't touch → offer to remove. Every other hook in the file is the user's: untouched.

**d. Local config:** the user's values are always kept. New keys → show them with their defaults and offer to add them; put each new key, with the comment line that belongs to it in `config.example.jsonc`, at the same place as in the example (or at the end of its section). A key the new version no longer reads → tell the user; remove only on yes.

**e. Files the user made from templates** (handoff memo, team roster, workroom files): never changed unasked. Compare `templates/` of the two versions (`git -C <SKILL_DIR> diff HEAD v<new> -- templates/`, or the two archives). A visible new part (a section, a column) → say in one line what it is and which of the user's files it would go into, and offer to add it there. Wording or comments only → say nothing.

### 4. Merge

For each block or file with an original, write the three texts (LF) into the temporary folder and run:

```
git -c core.autocrlf=false merge-file -p --diff3 user.txt original.txt new.txt > merged.txt
```

Exit code 0 = no conflict; a positive number = that many conflicts, marked `<<<<<<<` / `|||||||` / `=======` / `>>>>>>>` in `merged.txt`.

Keep a tally for the log, in **places** (a rule of the block, a line of a file, a hook value, a config key): updated from OTB, kept from the user, chosen by the user, OTB changes not taken. Files OTB replaced and the user never touched are one line: "other files: N updated".

### 5. Ask — all questions, one at a time

Number every question of this update together ("2 of 5"): block and file conflicts, hook values, new hooks, new keys, template news.

**Text conflicts.** First decide whether the two changes **contradict** each other:

> **Can someone follow both versions in the same situation without breaking either?** No → they contradict.

They contradict when one says do X and the other says don't or never X; they set different values for the same thing (a number, a limit, a path, on/off, who does it, when); one narrows or removes what the other keeps or widens; or one makes an exception the other forbids. They don't contradict when they talk about different things, one only adds a detail the other leaves alone, or one is a rewording. **Unsure → treat as contradicting.** Also read option 1's result against the rest of the block: if it clashes with another rule, say which.

Screen:

> **Two edits meet here — please choose (1 of 3)**
> Where: \<plain place, e.g. "your rules file, one-thread-brain block, rule 2"\>
>
> - Original: "…"
> - Your edit: "…"
> - New version: "…"
>
> 1. **Keep both** — "\<the exact text this gives\>". \<reason\>
> 2. **Keep yours** — the new version's change to this line is not taken. \<reason\>
> 3. **Take the new one** — your text is saved in the update log, not lost. \<reason\>
>
> Everything is backed up, so any choice can be undone.

- Option 1's text: the new version with what the user **added** put back in, at the same place they put it (after the same sentence, or at the end). If the user **rewrote** part of the line instead of adding, option 1 is the new line followed by the user's changed sentence as a whole sentence (not a fragment, not the line twice). Show the exact text.
- **Not contradicting**, and option 1's result clashes with no other rule → put "(recommended)" after option 1, with one line why ("they talk about different things, so both can hold"). It clashes with another rule (even one the user's edit already clashed with) → no recommendation; name that rule.
- **Contradicting** → no recommendation. Give each option its reason, and say plainly at option 1: "these two say opposite things — keeping both would leave two rules that clash, and I couldn't tell which to follow."
- **A single value** (a hook timeout, a number) → only options 2 and 3, no recommendation.

Write exactly what the user chose. If they write their own wording instead, use it as given.

### 6. Write and check

- Git clone: `git -c core.autocrlf=false -C <SKILL_DIR> checkout -f --detach v<new>`, then write the merged files back over it from the temporary folder. The folder now sits on the release tag with the user's edits on top — the next update finds them again the same way. Lines where the user took ours are simply no longer edits.
- Not a git clone: make the folder match the new archive — add and replace its files, delete files the new version deleted (unless step 5 kept them) — then write the merged files back. The user's own files stay.
- Core block: replace the text between the markers with the merged block; the start marker gets the new block's version.
- Hooks, config, template parts: write only what was agreed.
- Check: `settings.json` parses (`JSON.parse`); the local config parses as JSONC (`ONE_THREAD_BRAIN_CONFIG=<local config path> node -e "console.log(require('<SKILL_DIR>/hooks/lib/config.js').load()._source)"` prints that path — without the variable it reads the default location, which may be another file); the rules file has exactly one start and one end marker; no conflict markers are left in any written file.

### 7. Save the new original, write the log, report

- `pristine/core-block.md` = the **new version's** block as shipped (not the merged one); `installed.json` = new version, tag, commit, date, rules file; non-git: `pristine/skill/` = the new archive's files.
- Add an entry to the top of `update-log.md`, in the user's language:

```
## 2026-12-20 — 0.4.1 → 0.5.0
- Updated (OTB's changes): core rule 9 · procedures/delegate.md 1 line · other files: 23 updated
- Kept (your edits): core rule 4 (your sentence) · hook note-weight-warn timeout 20
- You chose: core rule 2 → keep both · core rule 6 → keep yours
- Not taken (new version): core rule 6 "…" · note-weight-warn timeout 15
- Saved, not applied (yours): —
- Added: config key fakeKey (off)
- Backup: ~/one-thread-brain/backup/2026-12-20-0.4.1-to-0.5.0/
- Undo: say "undo the OTB update"
```

- Report in two or three lines: how many places updated, kept, chosen; where the backup is; the undo line. Then anything new to turn on (new optional hooks, new keys), and that new hooks and rules take full effect in a new session.
- A template part the user declined is logged under "Not taken" and not offered again; the next update compares against this version.
- Delete the temporary folder.

### Undo

"Undo the OTB update" (any language): take the newest backup in the log, show its date and versions, and on yes put every item back as listed in its `restore.txt`: a folder is **replaced** (delete it, then copy the backup's — for a git clone `.git` included), a file is copied over, a `(none)` item is deleted — except `update-log.md`, which always stays. Add an "Undone" entry to the log.

### Installs from 0.4.1 and earlier

Their installed `procedures/update.md` is the old one; the 0.5.0 changelog entry tells the agent to switch to this procedure before changing anything. There is no `pristine/` yet: step 3 uses the fallbacks (the installed release's block, `HEAD` for a git clone, the installed version's archive otherwise). Only when none of those exists is every differing line asked about. After this first update `pristine/` exists.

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
