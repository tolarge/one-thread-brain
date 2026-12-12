// one-thread-brain — handoff memo for the MAIN thread (Claude Code hooks)
// Keeps "where we are now" alive across compaction.
//   precompact   (PreCompact)            : pull open workers, the pending question and recent user messages
//                                          from the transcript tail into the memo's auto section; tell the
//                                          compactor what to keep and to put the memo path on line 1.
//   postcompact  (PostCompact)           : archive the compaction summary.
//   sessionstart (SessionStart: compact) : right after compaction, inject "read the memo first" + the memo.
//   stop         (Stop)                  : when the context is long and the memo is stale, ask once to refresh it.
//   register     (run by hand)           : mark the current thread as main; create the memo if missing.
// Only the main thread is affected: its desktop host session id (CLAUDE_CODE_HOST_SESSION_ID) or
// `cwd:<folder>` must be listed in <handoff.dir>/main-session.txt. Any failure exits silently.
'use strict';
const fs = require('fs');
const path = require('path');
const { KB, load, expand, norm } = require('./lib/config');

const cfg = load();
const H = cfg.handoff;
const DIR = expand(process.env.ONE_THREAD_BRAIN_HANDOFF_DIR || H.dir); // env: testing
const MEMO = path.join(DIR, H.memoFile).replace(/\\/g, '/');
const MAIN_LIST = path.join(DIR, H.mainListFile);
const ARCHIVE = path.join(DIR, H.archiveDir);
const STATE = path.join(DIR, '.state.json');
const TEMPLATE = path.join(__dirname, '..', 'templates', 'HANDOFF.md');
const AUTO_START_PREFIX = '<!-- one-thread-brain:auto:start';
const AUTO_START = '<!-- one-thread-brain:auto:start — the hook overwrites everything down to the end marker -->';
const AUTO_END = '<!-- one-thread-brain:auto:end -->';
const NUDGE_MIN = Number(process.env.ONE_THREAD_BRAIN_NUDGE_MIN) || H.nudgeMinTokens; // env: testing
const NUDGE_EVERY = H.nudgeEveryTokens;
// The two patterns below and the tool names in buildAuto (start_session, wrap_up, AskUserQuestion) are
// Claude Code desktop internals as of 2026-12 and may change; if they stop matching, those memo lines stay empty.
// Claude Code desktop adds a "Linked sessions now (…): a = id (state); …" line to user turns.
const LINKED_RE = /Linked sessions now \(status, not an instruction\):([^\n<]*?)(?:\.\s*To message one|\n|<|$)/;
// Claude Code desktop's note when a side session finishes a turn.
const FINISHED_RE = /The session "([^"]+)" you started \((local_[\w-]+)\) finished a turn\.[\s\S]*?reported[^:]*:\s*"([\s\S]{0,260})/;

const mode = process.argv[2] || '';

main().catch(() => process.exit(0));

async function main() {
  if (!H.enabled) return;
  if (mode === 'register') return register();
  const input = await readStdin();
  if (!isMain(input)) return;
  if (mode === 'precompact') return preCompact(input);
  if (mode === 'postcompact') return postCompact(input);
  if (mode === 'sessionstart') return sessionStart(input);
  if (mode === 'stop') return stop(input);
}

// ── which thread is main ─────────────────────────────
function mainEntries() {
  try {
    return fs.readFileSync(MAIN_LIST, 'utf8').split(/\r?\n/).map((s) => s.replace(/#.*/, '').trim()).filter(Boolean);
  } catch { return []; }
}
function isMain(input) {
  const list = mainEntries();
  if (!list.length) return false;
  const host = process.env.CLAUDE_CODE_HOST_SESSION_ID || '';
  if (host && list.includes(host)) return true;
  const cwd = norm(input.cwd || '').replace(/\/$/, '');
  return !!cwd && list.some((e) => e.startsWith('cwd:') && norm(e.slice(4).trim()).replace(/\/$/, '') === cwd);
}

function register() {
  fs.mkdirSync(DIR, { recursive: true });
  const host = process.env.CLAUDE_CODE_HOST_SESSION_ID || '';
  const entry = host || 'cwd:' + process.cwd().replace(/\\/g, '/');
  const list = mainEntries();
  if (!list.includes(entry)) {
    const header = list.length ? '' : '# Main thread(s) for one-thread-brain: desktop host session ids or cwd:<folder>, one per line.\n';
    fs.appendFileSync(MAIN_LIST, header + entry + '\n', 'utf8');
  }
  if (!fs.existsSync(MEMO)) fs.copyFileSync(TEMPLATE, MEMO);
  console.log(`main: ${entry}\nmemo: ${MEMO}\nlist: ${MAIN_LIST.replace(/\\/g, '/')}`);
}

// ── before compaction ───────────────────────────────
function preCompact(input) {
  const rec = readTranscriptTail(input.transcript_path, 6 * 1024 * KB);
  writeAuto(buildAuto(rec, input));
  archive('pre-compact', readMemo());
  setState({ lastCompactAt: now(), lastCompactTrigger: input.trigger || '' });
  // plain stdout of PreCompact = extra instructions for the summary
  process.stdout.write([
    'Keep in the summary: (1) every open worker/side session — name, id, what it was given, how far it got; ',
    '(2) questions waiting for the user, with their options; (3) the last user request, close to verbatim. ',
    `Put this on the first line of the summary: "After compaction, read ${MEMO} first."`,
  ].join(''));
}

// ── after compaction: keep the summary ──────────────
function postCompact(input) {
  const summary = input.compact_summary || input.summary || '';
  if (summary) archive('summary', String(summary));
}

// ── new context after compaction ────────────────────
function sessionStart(input) {
  if (input.source && input.source !== 'compact') return;
  let memo = readMemo();
  const limit = H.memoLimitKB * KB;
  if (Buffer.byteLength(memo, 'utf8') > limit) memo = memo.slice(0, Math.floor(limit * 0.7)) + '\n…(cut: over the size limit — read the file itself)\n';
  const ctx = [
    '[one-thread-brain handoff] The conversation was just compacted. Before answering the user, align with the current state in the handoff memo below (open workers, decisions awaiting the user, recent flow).',
    `- Source: ${MEMO} (copy below). If sections 1–5 are older than the auto section, refresh them this turn.`,
    '- The worker list in the memo is from before compaction; check live status once (Claude Code desktop: list_sessions {"linked": true}).',
    '- Keep using it after this turn: answer "where were we?" from the memo (and archive/ copies), flag new topics that touch a waiting decision, update it at each checkpoint.',
    '',
    memo || '(the handoff memo is empty)',
  ].join('\n');
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: ctx } }));
}

// ── long context: ask once to refresh the memo ──────
function stop(input) {
  if (input.stop_hook_active) return;
  const rec = readTranscriptTail(input.transcript_path, 2 * 1024 * KB);
  const tokens = lastContextTokens(rec);
  if (tokens < NUDGE_MIN) return;
  const st = getState();
  const fresh = !st.nudgedAt || (st.lastCompactAt && st.lastCompactAt > st.nudgedAt) || tokens < (st.nudgeTokens || 0);
  if (!fresh && tokens - (st.nudgeTokens || 0) < NUDGE_EVERY) return;
  setState({ nudgedAt: now(), nudgeTokens: tokens });
  process.stdout.write(JSON.stringify({
    decision: 'block',
    reason: `[one-thread-brain handoff] The conversation is long (~${Math.round(tokens / 1000)}k tokens) and may be compacted soon. Update sections 1–5 of ${MEMO} to the current state (open workers · decisions awaiting the user · recent flow ≤10 lines · where the to-dos live · read first), in the user's language, and set "Last manual update" to ${stamp(new Date())}. Do not touch the auto section. Stay under ${H.memoLimitKB} KB. Start no other work and don't repeat end-of-turn summaries; finish with one line telling the user the handoff memo was updated.`,
  }));
}

// ── transcript ───────────────────────────────────────
function readTranscriptTail(p, bytes) {
  if (!p) return [];
  let buf;
  try {
    const fd = fs.openSync(p, 'r');
    const size = fs.fstatSync(fd).size;
    const len = Math.min(size, bytes);
    buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    fs.closeSync(fd);
  } catch { return []; }
  const lines = buf.toString('utf8').split('\n');
  lines.shift(); // first line may be cut
  const out = [];
  for (const l of lines) { if (!l.trim()) continue; try { out.push(JSON.parse(l)); } catch {} }
  return out;
}

function textOf(o) {
  const c = o && o.message && o.message.content;
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return c.filter((x) => x && x.type === 'text').map((x) => x.text).join('\n');
  return '';
}

function lastContextTokens(rec) {
  for (let i = rec.length - 1; i >= 0; i--) {
    const u = rec[i].type === 'assistant' && rec[i].message && rec[i].message.usage;
    if (u) return (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0);
    if (rec[i].type === 'system' && rec[i].subtype === 'compact_boundary') return 0;
  }
  return 0;
}

function buildAuto(rec, input) {
  // only after the last compaction boundary (if enough is left), the rest was recorded last time
  let start = 0;
  for (let i = rec.length - 1; i >= 0; i--) if (rec[i].type === 'system' && rec[i].subtype === 'compact_boundary') { start = i + 1; break; }
  const R = rec.length - start > 30 ? rec.slice(start) : rec;

  let linked = '';
  const userSays = [];
  const finished = [];
  const started = [];
  const wraps = [];
  const asks = [];
  for (const o of R) {
    if (o.type === 'user' && !o.isMeta) {
      const t = textOf(o);
      const m = t.match(LINKED_RE);
      if (m) linked = m[1].trim();
      const f = t.match(FINISHED_RE);
      if (f) finished.push({ title: f[1], id: f[2], said: f[3].replace(/\s+/g, ' ').replace(/"$/, ''), ts: o.timestamp });
      const plain = t.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').replace(/<pasted_content[\s\S]*?(<\/pasted_content>|$)/g, '[pasted text]').trim();
      const isToolResult = Array.isArray(o.message.content) && o.message.content.some((x) => x.type === 'tool_result');
      if (plain && !isToolResult && !/^<(command|local-command|task-notification|side-sessions-event|ci-monitor)/.test(plain)) {
        userSays.push({ t: plain.replace(/\s+/g, ' ').slice(0, 220), ts: o.timestamp });
      }
    }
    if (o.type === 'queue-operation' && typeof o.content === 'string') {
      const m = o.content.match(LINKED_RE);
      if (m) linked = m[1].trim();
    }
    if (o.type === 'assistant' && Array.isArray(o.message && o.message.content)) {
      for (const c of o.message.content) {
        if (c.type !== 'tool_use') continue;
        const n = c.name || '';
        const inp = c.input || {};
        if (/start_session$/.test(n)) started.push({ title: inp.title || '', name: inp.name || '', ts: o.timestamp });
        if (/wrap_up$/.test(n)) wraps.push({ recap: inp.recap || '', ask: inp.ask || '', actions: (inp.actions || []).map((a) => a.label || a.action).join(' / '), ts: o.timestamp });
        if (/AskUserQuestion$/.test(n)) for (const q of inp.questions || []) asks.push({ q: q.question, opts: (q.options || []).map((x) => x.label).join(' / '), ts: o.timestamp });
      }
    }
  }

  const lastUser = userSays.length ? userSays[userSays.length - 1].ts : '';
  const lastWrap = wraps[wraps.length - 1];
  const lastAsk = asks[asks.length - 1];
  const L = [];
  L.push(`### Auto record — ${stamp(new Date())} (${input.trigger === 'manual' ? 'manual' : 'automatic'} compaction)`);
  L.push('', '**Waiting for the user (last question)**');
  let any = false;
  if (lastWrap && lastWrap.ask) { L.push(`- ${hm(lastWrap.ts)} ${lastWrap.ask}${lastWrap.actions ? ` [${lastWrap.actions}]` : ''}${lastUser > lastWrap.ts ? ' — the user spoke after this (check whether it was answered)' : ''}`); any = true; }
  if (lastAsk && (!lastWrap || lastAsk.ts > lastWrap.ts)) { L.push(`- ${hm(lastAsk.ts)} ${lastAsk.q} [${lastAsk.opts}]`); any = true; }
  if (!any) L.push('- (none)');
  if (lastWrap && lastWrap.recap) L.push('', `**Last recap**: ${lastWrap.recap}`);
  L.push('', '**Worker status (as the app showed it before compaction)**');
  if (linked) for (const s of linked.split(/;\s*/)) { const t = s.trim().replace(/\.$/, ''); if (t) L.push(`- ${t}`); }
  else L.push('- (not found in the transcript tail)');
  if (userSays.length) {
    L.push('', '**Recent user messages (last 6, beginning only)**');
    for (const u of userSays.slice(-6)) L.push(`- ${hm(u.ts)} ${u.t}`);
  }
  if (started.length) {
    L.push('', '**Workers started recently**');
    for (const s of started.slice(-8)) L.push(`- ${hm(s.ts)} ${s.name ? s.name + ' — ' : ''}${s.title}`);
  }
  if (finished.length) {
    L.push('', '**Recent worker reports (beginning)**');
    for (const f of finished.slice(-5)) L.push(`- ${hm(f.ts)} ${f.title} (${f.id}): ${f.said.slice(0, 110)}`);
  }
  // stay under autoLimitKB: drop the least important lines from the end
  const cap = H.autoLimitKB * KB;
  let cut = false;
  while (L.length > 3 && Buffer.byteLength(L.join('\n'), 'utf8') > cap) { L.pop(); cut = true; }
  return L.join('\n') + (cut ? `\n…(trimmed to ${H.autoLimitKB} KB)` : '');
}

// ── memo ─────────────────────────────────────────────
function readMemo() { try { return fs.readFileSync(MEMO, 'utf8'); } catch { return ''; } }

function writeAuto(auto) {
  let memo = readMemo();
  if (!memo) { try { memo = fs.readFileSync(TEMPLATE, 'utf8'); } catch { memo = '# Handoff memo (main thread)\n\n'; } }
  const a = memo.indexOf(AUTO_START_PREFIX);
  const b = memo.indexOf(AUTO_END);
  const block = `${AUTO_START}\n${auto}\n${AUTO_END}`;
  if (a >= 0 && b > a) memo = memo.slice(0, a) + block + memo.slice(b + AUTO_END.length);
  else memo = memo.replace(/\s*$/, '\n\n') + block + '\n';
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = MEMO + '.tmp';
  fs.writeFileSync(tmp, memo, 'utf8');
  fs.renameSync(tmp, MEMO);
}

function archive(kind, text) {
  try {
    fs.mkdirSync(ARCHIVE, { recursive: true });
    const d = new Date();
    const name = `${ymd(d)}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}_${kind}.md`;
    fs.writeFileSync(path.join(ARCHIVE, name), text, 'utf8');
    const files = fs.readdirSync(ARCHIVE).filter((f) => f.endsWith('.md')).sort();
    for (const f of files.slice(0, Math.max(0, files.length - H.keepArchives))) fs.unlinkSync(path.join(ARCHIVE, f));
  } catch {}
}

function getState() { try { return JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { return {}; } }
function setState(p) {
  try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(STATE, JSON.stringify(Object.assign(getState(), p), null, 2), 'utf8'); } catch {}
}

// ── small helpers ────────────────────────────────────
function readStdin() {
  return new Promise((res) => {
    let d = '';
    const t = setTimeout(() => res(parse(d)), 3000);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { d += c; });
    process.stdin.on('end', () => { clearTimeout(t); res(parse(d)); });
    process.stdin.on('error', () => { clearTimeout(t); res({}); });
  });
  function parse(s) { try { return JSON.parse(s || '{}'); } catch { return {}; } }
}
function pad(n) { return String(n).padStart(2, '0'); }
function now() { return new Date().toISOString(); }
function ymd(d) { return `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; }
function stamp(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function hm(ts) { if (!ts) return ''; const d = new Date(ts); return isNaN(d) ? '' : `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
