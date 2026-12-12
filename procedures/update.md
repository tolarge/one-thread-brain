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

1. Compare the installed block (between markers in their rules file) with `core-rules.md`.
2. Show the user the difference in plain words; on yes, replace only the text between the markers.
3. New config keys: show them with their defaults; the user's values are kept.
4. Hooks: check `settings.snippet.json` for new entries; add with consent.

## Privacy check before every commit

Search the repository for personal names, emails, real paths of the author's machine, project names, amounts, session ids, and secrets. Nothing from the local layer may appear.
