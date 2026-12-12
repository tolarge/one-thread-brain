// one-thread-brain — note-weight scan (read-only report for a periodic pass)
// Usage: node note-weight-scan.js [folder …]
//   no arguments → every configured note root and workroom
//   folders      → scan those as note roots (same rules)
// Prints notes over their limit (kind · KB · limit · path) and running logs by month. Changes nothing.
'use strict';
const fs = require('fs');
const path = require('path');
const { KB, load, expand, norm } = require('./lib/config');
const { roots, rule } = require('./note-weight-warn');

const cfg = load();
const args = process.argv.slice(2);
const targets = args.length
  ? args.map((p) => ({ type: 'notes', name: path.basename(expand(p)), abs: expand(p), prefix: norm(expand(p)).replace(/\/?$/, '/') }))
  : roots(cfg);
const SKIP = new Set(cfg.noteWeight.skipDirs || []);

if (!targets.length) {
  console.log('No roots configured. Add noteWeight.roots or workrooms to the local config, or pass folders as arguments.');
  process.exit(0);
}

const over = [];
const logs = [];

function walk(root, dir, relDir) {
  let ents;
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  if (relDir && ents.some((e) => e.name === '.git')) return; // another repository inside: skip
  for (const e of ents) {
    const abs = dir + '/' + e.name;
    const rel = relDir ? relDir + '/' + e.name : e.name;
    if (e.isDirectory()) {
      if (root.type === 'notes' && !SKIP.has(e.name)) walk(root, abs, rel);
      continue;
    }
    const r = rule(cfg, { root, rel: rel.normalize('NFC') });
    if (!r) continue;
    if (r.kind === 'log') { logs.push({ root, rel, abs }); continue; }
    const size = fs.statSync(abs).size;
    if (size > r.limit) over.push({ kind: r.kind, label: r.label, kb: Math.round(size / KB), limit: Math.round(r.limit / KB), where: `${root.name}/${rel}` });
  }
}

for (const t of targets) {
  if (t.type === 'workroom' && !t.listGlobs) t.listGlobs = cfg.noteWeight.workroomListGlobs;
  walk(t, t.abs.replace(/\/$/, ''), '');
}
over.sort((a, b) => b.kb - a.kb);

console.log(`# Over the limit — ${over.length}`);
console.log('kind\tKB\tlimit\tpath');
for (const o of over) console.log(`${o.kind} (${o.label})\t${o.kb}\t${o.limit}\t${o.where}`);

if (logs.length) {
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const head = (cfg.noteWeight.logMonthHeading || '## [{YYYY}-{MM}-');
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('^' + esc(head).replace(esc('{YYYY}'), '(\\d{4})').replace(esc('{MM}'), '(\\d{2})'));
  for (const l of logs) {
    const months = {};
    let cur = '(header)';
    for (const line of fs.readFileSync(l.abs, 'utf8').split('\n')) {
      const m = line.match(re);
      if (m) cur = `${m[1]}-${m[2]}`;
      months[cur] = (months[cur] || 0) + Buffer.byteLength(line, 'utf8') + 1;
    }
    console.log(`\n# ${l.root.name}/${l.rel} — total ${Math.round(fs.statSync(l.abs).size / KB)} KB, this month ${ym}`);
    for (const [k, v] of Object.entries(months)) {
      const old = k !== ym && k !== '(header)';
      console.log(`${k}\t${Math.round(v / KB)} KB${old ? `\t← roll over to log/${k}.md` : ''}`);
    }
  }
}
