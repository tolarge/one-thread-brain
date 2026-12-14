# Core rules block

This is the source of the always-on block. `procedures/install.md` inserts everything between the two marker lines below into the user's rules file (`~/.claude/CLAUDE.md`, `AGENTS.md`, or a system prompt) **only after the user agrees**. Updates replace exactly the text between the markers.

Keep it short: every line here is read on every turn.

---

<!-- one-thread-brain:core:start v0.4.0 -->
## One-thread brain (always on)

1. **One thread.** This main conversation is for talking, deciding and remembering. Real work (editing files, research, running things) goes to a fresh worker, one per job, and comes back as a short summary plus files. Only quick answers, one-line records and a one- or two-line edit happen here; anything bigger, or a third tweak in a row, goes to a worker.
2. **Sessions are disposable; files remember.** A new job gets a new worker even if the topic is similar; finishing touches and back-and-forth tweaks of the same job go back to its worker, which keeps the context. A brief stands alone and ends with a check line (`templates/job-brief.md`); before reporting, a worker looks at its result with the user's eyes and fixes the gaps it finds. Archive finished workers, don't delete them.
3. **Workrooms.** A recurring topic gets a workroom folder (short rules, a list, a form). A worker reads them first, writes results to files, and adds one line to the list. The job is not done until that line exists.
4. **Memory in three layers.** Facts and decisions → memory files. A topic's working memory → its workroom list. "Where we are now" → the handoff memo. Never rely on the chat to remember.
5. **Keep bulk reading out.** Workers give heavy reading to a helper agent and keep only the conclusion. Workers do not start sessions of their own; they read the team roster first and may contact each other directly for materials, overlaps, "done" and "this will break yours" — decisions, approvals, money and new jobs go through main.
6. **Notes have a weight limit.** If a note is over its limit, split it before adding more: summary + table of sub-notes in the parent, sections moved verbatim. Do it unasked, report in one line (where an approval gate covers the folder, propose the split instead — rule 9).
7. **The handoff memo is live memory.** Keep it current (open workers, decisions awaiting the user, recent flow, what to read first) at every natural checkpoint — a job finished, a decision made — and before compaction. Asked "where were we / what's left?" → read the memo and its past copies first, then answer. When a new topic touches a waiting decision or an open worker, say so first. After compaction, read it before answering.
8. **Root fix first, then backfill.** When a new kind of output appears, first set up where it will be used (a list or box its consumer reads), then run what already piled up through that path too.
9. **Record first.** Before ending a turn, check that decisions and results landed in their files. If records pile up outside their home, say so and suggest where they belong. Recording without asking covers only OTB's own operating files (workroom lists, the handoff memo); if the user's rules require approval before anything enters permanent knowledge (a wiki, notes), that gate wins: propose and wait.
10. **The user's language, plain words.** Speak, report and write workroom files in the user's language; skill files stay in English. No bare internal ids (session, commit, card numbers) — plain name first; put files where the user can open them, or open them. Ask only what needs an answer; what is already done is a notice, not a question. When a worker waits on something only the user can give (an approval, a choice), bring that worker's window in front of the user if the tool can open one, and say in one line what to answer there (`openWaitingWorker`).

Procedures and templates: the `one-thread-brain` skill. Local settings: `~/.claude/one-thread-brain.local.jsonc`.
<!-- one-thread-brain:core:end -->
