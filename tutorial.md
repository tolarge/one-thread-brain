# First-run tutorial

A conversation, not a lecture. Run it **in the user's language**, in plain words, one step per turn, waiting for the user where marked ⏸. Keep each turn short. Adapt examples to what the user actually does.

## 1. Three-line intro

Say (in the user's language), roughly:

> From now on you only need this one conversation.
> Real work goes to fresh helpers, one per job, and what they learn is saved in files — so I don't forget even when this chat gets long.
> Let me check your setup and make your first "workroom" together; it takes a few minutes.

## 2. Environment check

Run `procedures/install.md` step 0 quietly, then tell the user the result in two or three lines: which app, whether automatic helpers (hooks) can run, where the rules file is. If something is missing (no Node, not Claude Code), say what still works and what will be manual — see `procedures/adapters.md`.

## 3. Core rules — consent ⏸

Show the ten lines from `core-rules.md`. Explain each in one plain sentence. Mention: the rules stay in English because the AI reads them; everything you see stays in your language.

Ask: "Shall I add these to your rules file so they are always on?" — options: add globally / only this project / not now.

On yes: `install.md` steps 1–3 (block, local config, hooks), each with its own short yes. If the agent cannot edit the file, show the exact text and where to paste it.

## 4. First workroom together ⏸

Ask: "What is something you do again and again?" (examples to offer: researching tools, reviewing your app weekly, collecting ideas, reading papers, checking competitors).

Then `procedures/workroom.md` → create the room from `templates/workroom/`, files written in the user's language. Show the three files in one line each:

- rules — how a job runs here
- list — one line per finished job (this is the memory)
- form — what a result looks like

Register it in the local config.

## 5. First delegated job ⏸

Pick a tiny real job for that room (5 minutes of work). Brief a **new** worker with `templates/job-brief.md` (Claude Code desktop: a side session in the room's folder; elsewhere: see `adapters.md`).

When the report returns, show the user:

1. the result file,
2. the new line in the list,
3. "the helper is done and archived — its memory lives in these files, not in the chat."

## 5b. When a helper needs you ⏸

Show it once, on purpose. Give the same room's worker (or a new tiny one) a step that needs the user's own answer — e.g. "before saving the result, ask the user to pick one of two titles".

When it stops to ask, follow `procedures/delegate.md` → "When a worker waits for the user": open that worker's window in front of the user if your tool can, and say in one line what to answer there. Then tell the user, in plain words:

> When a helper needs your yes or your choice, I'll open its window for you and tell you what to answer. You don't have to hunt for it.

Mention the off switch (`openWaitingWorker: false` in the local config). If the tool can't open windows, show the one-line pointer instead (the helper's name and what to answer).

## 6. Where the handoff memo lives

Run `node <SKILL_DIR>/hooks/main-handoff.js register` (or explain the manual version). Show the memo's five sections in one line each, and say what happens when the chat gets long: the memo is saved automatically before the chat is compressed, and read first right after.

Then say it is more than a safety net, in three plain lines:

- Ask me "where were we?" any time — I check the memo before answering, not my impression.
- When you bring up something new that connects to a decision we left open, I'll point it out first.
- Old copies of the memo get read again regularly: unfinished decisions come back as to-dos.

Try it once: ask the user to ask "what's still open?" and answer from the memo.

## 6b. When a new version comes out

Three plain lines, no demo:

- A new version never installs itself. If you turned on the notice, I'll say in one line that one is out — that's all.
- Say "update OTB" when you want it: I back everything up first, keep the lines you changed yourself, and if one of them meets a change of ours I show you both and you choose.
- Changed your mind? "Undo the OTB update" puts everything back.

## 7. "From now on, just keep talking here."

Close with four lines:

- Keep talking in this one conversation; I'll hand work to helpers.
- Ask "where were we?" whenever — I'll answer from the memo, not from guesswork.
- New recurring topic → I'll suggest a workroom.
- Notes too big, records scattered, old material unused → I'll tell you and tidy them.

Record in memory that the tutorial was completed (date), so it is not offered again.
