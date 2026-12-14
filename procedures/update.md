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

## Local change

- Paths, workrooms, limits → local config.
- Tone, language, personal habits → the user's own rules file or memory.
- Never copy local content back into the skill repository.

## Applying a new skill version to an installed user

The user only has to say it once: "update OTB", "update one-thread-brain", "OTB 업데이트 해줘", "원스레드 브레인 업데이트해 줘" (or the same in their language). Do all steps from there; ask only where marked.

0. **Fetch, but explain first.**
   - Installed version: the top `## x.y.z` heading of `CHANGELOG.md` in the skill folder (and the `vX.Y.Z` on the installed block's start marker).
   - Latest version: if the skill folder is a git clone, `git -C <SKILL_DIR> fetch --tags` and take the highest `vX.Y.Z` tag; otherwise read the repository's latest release page (`https://github.com/tolarge/one-thread-brain/releases/latest`).
   - Same version → say so in one line and stop.
   - Newer → read the new `CHANGELOG.md` entries between the two versions (`git -C <SKILL_DIR> show origin/main:CHANGELOG.md`, or the release notes) and tell the user, in their language and plain words, **what gets better for them** — use the "What gets better" examples of each entry, not the file list. Ask once: "Update now?"
   - On yes: git clone with no local edits → `git -C <SKILL_DIR> pull --ff-only`. Local edits inside the skill folder → stop and show them; suggest moving them out (below) before pulling. Not a git clone → download the release archive and replace the folder's files, keeping nothing of the user's there (there shouldn't be anything — see "Keep your own changes outside").
1. Compare the installed block (between markers in their rules file) with `core-rules.md`.
2. Show the user the difference in plain words; on yes, replace only the text between the markers.
3. New config keys: show them with their defaults; the user's values are kept.
4. Hooks: check `settings.snippet.json` for new entries; add with consent. Paths in existing entries don't change.
5. Say in one or two lines what is now different, and anything the user may want to turn on (new optional hooks, new config keys).

## Keep your own changes outside

An update replaces the skill folder's files and the text between the core block's markers. So a user's own rules and tweaks belong:

- in their rules file **outside** the `one-thread-brain:core` markers (above or below the block) — a line there can override or extend a core rule;
- in the local config (`~/.claude/one-thread-brain.local.jsonc`) — paths, limits, on/off switches;
- in their own hooks, templates or folders outside the skill folder.

When the user asks to change how OTB behaves for them, put it in one of those places, never inside the markers or the skill folder, and tell them where it went.

## New-version notice (optional)

`hooks/update-check.js` (SessionStart, startup) can say in one line when a newer version exists. It is **off by default** because it makes one small request to GitHub: turn it on with `updateCheck.enabled: true`. It checks at most once per `updateCheck.everyHours` (default 24), never downloads or changes anything, and stays silent on any error. The user then says "update OTB" if they want it.

## Privacy check before every commit

Search the repository for personal names, emails, real paths of the author's machine, project names, amounts, session ids, and secrets. Nothing from the local layer may appear.
