# Split a heavy note

Do it without asking. Report in one line afterwards.

## Limits (defaults; the local config may change them)

| Kind | Limit | Do |
|---|---|---|
| normal note | 40 KB | split; parent ≤ 20 KB after, children ~20 KB (leave room to grow) |
| hot note — read on every job (workroom list, status note, the latest note of a series) | 20 KB | lists: roll old lines to `LIST_YYYY-MM.md`; series: start the next numbered note |
| running log | this month's part 300 KB | never split; roll over monthly: last month → `log/YYYY-MM.md`, the live log keeps this month + a link |
| rules file (`CLAUDE.md`, `AGENTS.md`, …) | 40 KB | **report only** — splitting rules needs the user's yes |
| raw sources, archives, AI answer originals, audit records, skill files | — | never split |

Rough feel: 40 KB of text is about 10k+ tokens per read.

## Standard split

1. Read the note's structure (headings). Pick natural groups of sections.
2. Parent keeps: front matter, a summary (a few lines), a **table of children** (name · one line of what's inside), and anything that is genuinely short and central.
3. Children: one file per group, in a folder named after the parent (or an existing category folder). Move sections **verbatim** — do not rewrite, shorten, or "improve" while moving.
4. Each child starts with one line linking to the parent; keep front matter conventions of the notes system.
5. Fix links that pointed into moved sections (`[[Note#Section]]` → new place).
6. Register new notes in the index if the notes system has one; add one line to the log (what was split, which sections went where).
7. If the folder has its own rules file, follow it first.

## Safety

- Edit by parts; never rewrite a whole file through a script that reads, replaces and writes everything (non-ASCII text and line endings get damaged).
- After writing, check the diff size. Much bigger than expected = something went wrong.
- If another worker is editing the same note right now, or the note is unrelated to the current job, don't split — note it for the periodic pass.

## Periodic pass

`node <SKILL_DIR>/hooks/note-weight-scan.js` lists everything over its limit (read-only). A weekly pass splits what it lists by this procedure and logs it. Scheduling depends on the app (`adapters.md`).
