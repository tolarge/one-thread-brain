// one-thread-brain — note-weight warning (Claude Code hook: PostToolUse, matcher Edit|Write)
// When a note inside a configured root is over its size limit after an edit, tell the model
// "split before adding more". Warns once per file per session; again only after it grows by
// `remindGrowth` of its limit. Never blocks; any failure exits silently.
// Roots and limits come from the local config (see config.example.jsonc).
'use strict';
const fs = require('fs');
const path = require('path');
const { KB, load, expand, norm, globToRegExp } = require('./lib/config');

const SPLIT_DOC = path.join(__dirname, '..', 'procedures', 'split-note.md').replace(/\\/g, '/');

// Configured roots: note roots + every registered workroom (only its list files are watched).
function roots(cfg) {
  const nw = cfg.noteWeight;
  const out = [];
  for (const r of nw.roots || []) {
    const p = typeof r === 'string' ? r : r.path;
    if (!p) continue;
    out.push({ type: 'notes', name: (r && r.name) || path.basename(expand(p)), abs: expand(p), prefix: norm(expand(p)).replace(/\/?$/, '/') });
  }
  for (const w of cfg.workrooms || []) {
    if (!w || !w.path) continue;
    const globs = (w.list ? [w.list] : []).concat(nw.workroomListGlobs || []);
    out.push({ type: 'workroom', name: w.name || path.basename(expand(w.path)), abs: expand(w.path), prefix: norm(expand(w.path)).replace(/\/?$/, '/'), listGlobs: globs });
  }
  if (process.env.NOTE_WEIGHT_TEST_ROOT) { // testing only
    const t = expand(process.env.NOTE_WEIGHT_TEST_ROOT);
    out.push({ type: 'notes', name: 'test', abs: t, prefix: norm(t).replace(/\/?$/, '/') });
  }
  return out;
}

// Which root a file is in, and its path relative to that root.
// Claude Code worktree copies (…/.claude/worktrees/<name>/…) count as the path inside the copy.
function locate(cfg, file) {
  const abs = norm(file);
  for (const r of roots(cfg)) {
    if (!abs.startsWith(r.prefix)) continue;
    let rel = String(file).normalize('NFC').replace(/\\/g, '/').replace(/\/+/g, '/').slice(-(abs.length - r.prefix.length));
    const m = rel.match(/^(?:.*\/)?\.claude\/worktrees\/[^/]+\/(.*)$/);
    if (m) rel = m[1];
    return { root: r, rel };
  }
  return null;
}

// The rule for a file, or null when it is not watched.
function rule(cfg, loc) {
  const nw = cfg.noteWeight;
  const rel = loc.rel;
  if (!/\.md$/i.test(rel)) return null;
  if (loc.root.type === 'workroom') {
    if (rel.includes('/')) return null;
    if (loc.root.listGlobs.some((g) => globToRegExp(g).test(rel))) {
      return { kind: 'hot', limit: nw.workroomListLimitKB * KB, label: `workroom list (${loc.root.name})` };
    }
    return null;
  }
  for (const r of nw.rules || []) {
    if (!r || !r.match) continue;
    if (!globToRegExp(r.match).test(rel)) continue;
    if (r.kind === 'skip') return null;
    return { kind: r.kind || 'normal', limit: (r.limitKB || 40) * KB, label: r.label || r.kind || 'note' };
  }
  return null;
}

// Running logs are measured from this month's first heading to the end.
function logMonthBytes(cfg, file) {
  const buf = fs.readFileSync(file);
  const now = new Date();
  const head = (cfg.noteWeight.logMonthHeading || '## [{YYYY}-{MM}-')
    .replace('{YYYY}', String(now.getFullYear()))
    .replace('{MM}', String(now.getMonth() + 1).padStart(2, '0'));
  const at = buf.indexOf(Buffer.from('\n' + head, 'utf8'));
  return at < 0 ? 0 : buf.length - at;
}

function message(r, shown, sizeKB) {
  const lim = Math.round(r.limit / KB);
  const head = `[note weight] ${shown} — ${sizeKB} KB (limit ${lim} KB, ${r.label}).`;
  const busy = 'If another worker is editing this note right now, or it is unrelated to the current job, do not split — mention it in one line of your report (the periodic pass will handle it).';
  switch (r.kind) {
    case 'log':
      return `${head} Running logs are never split; they roll over monthly (last month → log/YYYY-MM.md). This month alone is over the limit: keep appending, and add one line to your report: "log this month ${sizeKB} KB".`;
    case 'rules':
      return `${head} Rules files are not split without the user's yes — just report the size in one line.`;
    case 'hot':
      return `${head} This file is read on every job. Before adding, move older lines to an archive file (e.g. LIST_YYYY-MM.md) and keep recent lines + a link here — or, for a numbered series, start the next note. ${busy}`;
    default:
      return `${head} Split before adding more: parent keeps a summary + table of sub-notes; sections move verbatim (no rewriting); fix links; record the split in the index/log. Procedure: ${SPLIT_DOC}. ${busy}`;
  }
}

function main(raw) {
  const cfg = load();
  if (!cfg.noteWeight.enabled) return;
  const input = JSON.parse(raw || '{}');
  const ti = input.tool_input || {};
  const tr = input.tool_response || {};
  const file = ti.file_path || tr.filePath;
  if (!file) return;
  const loc = locate(cfg, file);
  if (!loc) return;
  const r = rule(cfg, loc);
  if (!r) return;

  const size = r.kind === 'log' ? logMonthBytes(cfg, file) : fs.statSync(file).size;
  if (size <= r.limit) return;

  // once per session and file; again after growing by remindGrowth × limit
  const stateDir = expand(cfg.noteWeight.stateDir);
  const sid = String(input.session_id || 'nosession').replace(/[^\w.-]/g, '_');
  const stateFile = path.join(stateDir, sid + '.json');
  const key = norm(file);
  let state = {};
  try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch (_) {}
  const last = state[key];
  if (last && size < last + r.limit * (cfg.noteWeight.remindGrowth || 0.25)) return;
  state[key] = size;
  try {
    fs.mkdirSync(stateDir, { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify(state));
    pruneOld(stateDir);
  } catch (_) {}

  const shown = `${loc.root.name}/${loc.rel}`;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message(r, shown, Math.round(size / KB)) },
  }));
}

// Occasionally remove session state older than 7 days.
function pruneOld(dir) {
  if (Math.random() > 0.05) return;
  const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    try { if (fs.statSync(p).mtimeMs < cutoff) fs.unlinkSync(p); } catch (_) {}
  }
}

module.exports = { roots, locate, rule, logMonthBytes };

if (require.main === module) {
  let data = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (c) => { data += c; });
  process.stdin.on('end', () => {
    try { main(data); } catch (_) {}
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 4000).unref();
}
