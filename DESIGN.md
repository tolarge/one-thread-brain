# one-thread-brain — Design (v0.1)

> *One conversation. Remembers everything. Delegates the rest.*

## 한국어 요약 (한 쪽)

**무엇인가** — 사람은 AI와 **대화 하나**만 계속 이어 가고, 실제 일(파일 고치기 · 조사 · 실행)은 그때그때 **새 일꾼 세션**에 맡기며, 기억은 대화가 아니라 **파일**에 쌓는 운영 방식을 누구나 설치해 쓰게 만든 스킬이다. 설치하면 "늘 켜진 운영 방식"이 된다.

**세 부분**
1. **핵심 규칙 10줄** — 설치 때 동의를 받고 사용자의 `CLAUDE.md`(또는 그 에이전트의 규칙 파일)에 표시된 묶음으로 넣는다. 늘 읽힌다.
2. **훅** — 프로그램이 강제하는 두 가지: 노트가 무거워지면 "나누기 먼저" 경고, 대화가 압축되기 직전 인계 메모 저장 · 압축 직후 메모 다시 읽히기.
3. **스킬 본문** — 작업실 만들기 · 일 맡기기 · 노트 나누기 · 인계 메모 · 소급 · 업데이트 같은 자세한 절차. 필요할 때만 읽힌다.

**기억 세 층** — 사실 · 결정 = 메모리 / 한 주제의 작업 기억 = 작업실 목록 / 지금 상태 = 인계 메모. 대화 자체는 기억으로 믿지 않는다.

**원리 층과 연결 층** — 원리(대화 하나 · 일은 새 일꾼 · 기억은 파일)는 어느 에이전트에나 맞고, Claude Code 연결(하위 세션 · 훅 · 메모리 폴더)은 따로 적어 다른 에이전트 · 직접 만든 채팅 앱에서는 보조 에이전트 · 새 대화 · 예약 실행으로 대신하는 길을 둔다.

**언어** — 스킬 파일 · 견본 · 설치 문구는 영어(기계가 읽는 것). 사용자에게 하는 말 · 보고 · 튜토리얼 진행 · 작업실 파일은 사용자의 언어로.

**개인 설정은 저장소 밖** — 실제 경로 · 작업실 목록 · 기준 숫자는 `~/.claude/one-thread-brain.local.jsonc`에. 저장소에는 `config.example.jsonc`만.

**0.1의 범위** — 규칙 · 절차 · 견본 · 훅 세 개 · 튜토리얼 · 설치 절차까지. 자동 설치 프로그램, 매주 점검 예약 자동 등록, 다른 에이전트용 훅 이식은 뒤로.

**열린 질문** — 맨 아래 "Open questions"에 사용자가 정할 것을 모았다.

---

## 1. Goal

Give anyone the effect of a "second brain" with a single ongoing conversation:

- The person talks to **one main thread** forever. It never gets so full that it forgets what matters.
- **Work happens elsewhere** — in a fresh worker per job — and comes back as a short summary plus files.
- **Memory lives in files**, so compaction, a new machine, or a different agent does not erase it.
- Old records stay **understood**, not just stored: they are split before they get too heavy, indexed in lists, and pulled back into use when a new path appears.

Non-goals: being a note-taking app, a task tracker, or a vector database. The skill is an operating discipline plus a few small scripts.

## 2. Three parts

| Part | What | Loaded | Enforced by |
|---|---|---|---|
| ① Core rules | ~10 lines, the always-on contract | every turn (in `CLAUDE.md` / `AGENTS.md` / system prompt) | the model |
| ② Hooks | note-weight warning, pre-compaction handoff | on events | the harness |
| ③ Skill body | step-by-step procedures, templates, tutorial | on demand | the model, when a procedure is needed |

Why split this way: rules that must hold every turn are cheap only if short (①). Things the model forgets under load are better enforced by a program (②). Everything long and situational should cost nothing until needed (③).

The core block is inserted **only with the user's consent** and lives between markers (`<!-- one-thread-brain:core:start vX -->` … `end`), so updates replace exactly that block and nothing else.

## 3. Principle layer vs. Claude Code layer

The repository keeps the two apart so the method can move to other agents or a home-made chat app.

| Principle (any agent) | Claude Code desktop | Claude Code CLI | Other agents / own app |
|---|---|---|---|
| Delegate a job to a fresh worker | `start_session` (side session) | a new `claude` run in the workroom folder, or the Agent tool | new chat/thread whose system prompt is the workroom rules + list; or the agent's own sub-agent |
| Bulk reading stays out of the main thread | Agent tool inside the worker | Agent tool | sub-agent, or a separate summarizing call |
| Always-on rules | `~/.claude/CLAUDE.md` | same | `AGENTS.md`, `.cursorrules`, system prompt |
| Facts & decisions memory | auto-memory folder + `MEMORY.md` index | same | a `memory/` folder of small markdown files + an index file |
| Note-weight warning | `PostToolUse` hook | same | run `note-weight-scan.js` on a schedule, or before each commit |
| Handoff before compaction | `PreCompact` / `PostCompact` / `SessionStart(compact)` / `Stop` hooks | same | rule 7 by hand: update the memo every N turns or when the app says the context is long |
| Archive finished workers | archive session | close the terminal; transcript stays | archive the chat |

Details for each column: `procedures/adapters.md`.

## 4. Memory in three layers

| Layer | Holds | Lives in | Written when | Read when |
|---|---|---|---|---|
| Facts & decisions | who the user is, rules they set, decisions with their reason | memory files (one fact each) + index | a decision or correction happens | every session (index), details on demand |
| Working memory | what was done in a topic, results, what is open | the workroom's list (and result files) | a job ends — one line per job | a worker starts a job in that room |
| Current state | open workers, questions awaiting the user, recent flow, what to read first | the handoff memo (≤10 KB) | before compaction (hook) + when the thread gets long (nudge) | right after compaction, or when a new main thread starts |

The chat is never treated as memory. If something matters after this turn, it goes to one of the three.

## 5. Workrooms and one session per job

- A **workroom** is a folder for a recurring topic (research of a kind, recurring checks, a project area). It holds: a short rules file (`CLAUDE.md`), a **list** (one line per job), a **form** (shape of a result), optional tools, and result files. Optionally an **open items** table for check-type rooms, so problems are followed until closed.
- The room is permanent; **sessions are not**. Each job starts a new worker in the room with a one-line brief. The worker reads the rules + list, does the job, writes the result to a file, adds one line to the list, commits if the room is a git repo, and reports a short summary to the main thread.
- Finishing touches of the same job (fix before merge, verification, a missing part of the report) go back to the worker that did it. **A new job goes to a new worker even if the topic is similar.**
- A worker does not start its own sessions. Bulk reading goes to a helper agent inside the worker; only the conclusion comes back.
- Finished workers are **archived, not deleted** — out of the way, still openable.
- A worker ends by writing what the next worker must know into the room's files ("lessons learned" line). The job is not done until that line exists.

## 6. Note weight

Files that are read often must stay small, or every read costs too much and the important part drowns.

Default limits (configurable):

| Kind | Limit | Action |
|---|---|---|
| normal note | 40 KB | split; parent ≤ 20 KB afterwards, children ~20 KB |
| hot note (read every time: workroom list, status notes) | 20 KB | roll old lines into `LIST_YYYY-MM.md`, keep recent + link |
| running log | this month's part ≤ 300 KB | never split; roll over monthly (`log/YYYY-MM.md`) |
| rules file (`CLAUDE.md`, `AGENTS.md`) | 40 KB | report only — splitting rules needs the user |
| skipped | raw sources, archives, skill files, one-off audit records | — |

Standard split: the parent keeps a summary + a table of children (name, one line); sections move **verbatim** to children (never rewritten or shortened); children link back to the parent; links to moved sections are fixed; the index/log records the split.

Enforcement: the `PostToolUse` hook warns once per file per session (again only after +25% growth); a scan script reports everything over limit for a periodic pass. Splitting is done without asking the user, then reported in one line.

## 7. Compaction safety (handoff memo)

The main thread will be compacted. What must survive is the *current state*, not the history.

- The memo has hand-written sections (1 open workers · 2 decisions awaiting the user · 3 recent flow, ≤10 lines · 4 where tomorrow's to-dos live · 5 what to read first) and an **auto section** the hook overwrites.
- `Stop` hook: when the context passes ~150k tokens (then every +120k), ask the main thread once to refresh sections 1–5.
- `PreCompact`: extract from the transcript tail — last pending question, last recap, linked-session status line, last 6 user messages, recently started workers, recent worker reports — into the auto section (≤4.5 KB), copy the memo to the archive, and tell the compactor to keep workers/questions/last request and put the memo path on line 1 of the summary.
- `PostCompact`: save the summary text to the archive (last 20 kept).
- `SessionStart(compact)`: inject "read the memo before answering" + the memo itself.
- Only the registered **main** thread is affected (by desktop host session id, or by working folder). Workers are untouched.

## 8. Root fix first, then backfill

When a new *kind* of thing appears (a research result type, a candidate part, a check finding), the first question is **"where will this be used?"** — before making or storing it.

- The path's usual shape: put results where the consumer reads (a list, a candidate box, a parts index, a routine's instructions), with "when it fits" next to each item; the consumer picks by situation; unused items surface after a while.
- Once the path exists, **run everything that already piled up through it too** — not just new items. Report scope and count.
- The goal is "used appropriately", not "works / doesn't work".

## 9. Record first, tidy sessions

- Before ending a turn: did the decision/result land in its file? Records scattered across worker reports or cards get gathered into one memory or note — suggest it before the user asks.
- Records that exist only on a side branch or in a worktree are not "recorded" until merged into the main copy — flag and recommend.
- When one chunk of work is done (merged, report checked), archive its worker(s). Workroom jobs: archive right after checking.

## 10. Tutorial flow (first run)

Runs conversationally, in the user's language:

1. **Three-line intro** — one thread, workers do the work, memory in files.
2. **Environment check** — which agent/app, hooks available, Node available, where the rules file is, existing memory folder.
3. **Consent to insert the core rules** — show the block, explain each line in plain words, insert on yes (or show where to paste if the agent cannot edit that file).
4. **First workroom together** — ask for one recurring topic; create the room from templates (files in the user's language); register it in the local config.
5. **First delegated job** — a tiny job in that room via a fresh worker; show the result file and the new list line: "this is where it remembers".
6. **Where the handoff memo lives** — register this thread as main; show the memo; explain what happens at compaction.
7. **"From now on, just keep talking here."**

Source: `tutorial.md` (English script; the agent speaks it in the user's language).

## 11. Update procedure

New rules arrive from use. Each one is sorted before it is written:

| Question | Universal → skill | Local → user |
|---|---|---|
| Would it help anyone who runs one main thread? | yes | only this person / project |
| Contains names, paths, products, thresholds, taste? | no (or as a config key) | yes |
| Where it goes | core block / procedure / template / hook default | local config, user's `CLAUDE.md`, memory |
| Versioning | semver bump + `CHANGELOG.md` | none |

A universal rule that changes the core block bumps the minor version; the installed block is replaced between markers after showing the diff and getting consent. Details: `procedures/update.md`.

## 12. What 0.1 includes / leaves out

**Includes**: `SKILL.md`, `core-rules.md`, procedures (install, workroom, delegate, split-note, handoff, backfill, records, update, adapters, moments), templates (workroom rules/list/form/open items, handoff memo, job brief), three hooks + shared config loader + settings snippet, `config.example.jsonc`, `tutorial.md`, READMEs (en/ko), MIT license, changelog.

**Leaves out (later)**:
- An installer script (0.1 installs by following `procedures/install.md` with consent at each step).
- Automatic registration of the weekly note-weight pass (needs a scheduler; differs by app).
- Orphan-note / broken-link checks from the original weekly pass.
- "Numbered series where only the latest file is hot" rule (too project-specific).
- Hook ports for other agents.
- Localized templates (the agent translates on creation).

**Optional module**: *worth-recording moments* — generalized from a build-in-public habit: when a moment worth telling appears (a new mechanism, a mistake and its fix, a changed mind, a visible number), the agent flags it in one line and appends it to a configured file. Off by default (`moments.enabled`).

## 13. Lessons behind the rules (anonymized)

| What happened | Rule it produced |
|---|---|
| A running log grew to 1.4 MB; monthly rollover took the live file to 93 KB | note weight, log rollover |
| 18 heavy notes split in one pass | standard split, do it unasked |
| Video analysis read 101 frames; 5 chosen frames gave the same answer at ~1/9 the tokens | bulk reading in a helper, keep the conclusion |
| One worker kept receiving new jobs and became heavy and slow | one session per job, memory in files |
| A cloud project could not see local state, so its conclusions drifted | the room lives where the work lives; files are the source of truth |
| Building a "candidate box" and backfilling old material revived 89 candidates | root fix first, then backfill |

## 14. Open questions (for the user)

1. **Install scope** — insert the core block into the *global* rules file (every project) or let the user choose per project? (0.1 default: global, with a project-level option.)
2. **Weekly pass** — ship a scheduler recipe per app (desktop scheduled task / cron / Windows Task Scheduler), or leave it manual in 0.1?
3. **Moments module** — keep in the public skill (off by default) or move to the local layer only?
4. **Handoff location** — default `~/one-thread-brain/handoff` (visible folder) vs. hidden `~/.one-thread-brain`.
5. **Version of the rules in the block** — show the version in the user's rules file (helps updates) or keep the block clean?
6. **Commit identity** — `gh` was not available here; set the GitHub noreply email before the first public push.
7. **Name** — no exact match found; close neighbours exist ("OneBrain Rooms", "thread-keeper", "brain-thread", "project-brain"). Keep `one-thread-brain`?
