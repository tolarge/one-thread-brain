# Workrooms

A workroom is a permanent folder for a recurring topic. Sessions come and go; the room remembers.

## When to make one

- The same kind of job has come up twice (research of a kind, a recurring check, one area of a project), or the user says it will recur.
- A worker keeps receiving jobs on one topic and getting heavy — move the topic into a room and start fresh workers there.
- Not for one-off jobs: those can be a worker in an existing folder.

Before creating, apply `backfill.md`: where will this room's results be **used**? Put that in the room's rules.

## Create

1. Pick the place: next to where the work lives (same machine, same repo family). A room that cannot see the real state will drift.
   Default parent: `workroomsDir` in the local config.
2. Copy `templates/workroom/` and fill it in **in the user's language** (file names may be localized too; record the list file name in the config):
   - `CLAUDE.md` — purpose, job shapes ("`<verb> <thing>`" one-liners), how a job runs, what not to do, where results go, how to report.
   - `LIST.md` — one line per job (date · what · conclusion · file · revisit when).
   - `FORM.md` — shape of one result.
   - `OPEN.md` — only for check-type rooms: open problems followed until closed.
3. `git init` the room and commit (local only, unless the user wants a remote).
4. Register in the local config: `workrooms: [{ "name", "path", "purpose", "list": "LIST.md" }]`. The note-weight hook then watches the list (hot, 20 KB).
5. Backfill: if material for this topic already exists elsewhere (old reports, notes, cloud projects), carry it into the list as the first rows — mark where it came from and re-judge it against the current state.

## Run a job in a room

1. Main writes a one-line brief (see `delegate.md`) and starts a **new** worker with the room as its working folder.
2. The worker reads `CLAUDE.md`, `LIST.md` (recent part), and `OPEN.md` if present.
3. Heavy reading → a helper agent; only conclusions come back.
4. Result → a file shaped like `FORM.md`; one line → `LIST.md`; open items updated; commit.
5. A "lessons learned" line, if any, is applied to the room's own files by this worker (small edit, same commit).
6. Short report to main. Main checks the file exists, tells the user the gist, archives the worker.

## Keep the room light

- The list is a hot file (20 KB). When it passes, roll older lines into `LIST_YYYY-MM.md` and keep recent lines + a link.
- `CLAUDE.md` of a room stays short (aim < 8 KB). Long background goes into a separate file the rules point to.
