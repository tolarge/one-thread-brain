// one-thread-brain — shared config loader for the hooks.
// Reads the user's local config (JSON with comments allowed) and fills in defaults.
// Lookup order: $ONE_THREAD_BRAIN_CONFIG → ~/.claude/one-thread-brain.local.jsonc (.json)
//               → ~/.one-thread-brain/config.jsonc (.json) → defaults only.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const KB = 1024;

const DEFAULT_RULES = [
  { match: 'raw/**', kind: 'skip' },
  { match: '**/archive/**', kind: 'skip' },
  { match: '**/skills/**', kind: 'skip' },
  { match: '**/SKILL.md', kind: 'skip' },
  { match: '**/{CLAUDE,AGENTS,GEMINI}.md', kind: 'rules', limitKB: 40, label: 'rules file' },
  { match: '**/log.md', kind: 'log', limitKB: 300, label: 'running log (this month)' },
  { match: '**/*.md', kind: 'normal', limitKB: 40, label: 'note' },
];

const DEFAULTS = {
  language: '',
  workroomsDir: '~/one-thread-brain/workrooms',
  workrooms: [],
  handoff: {
    enabled: true,
    dir: '~/one-thread-brain/handoff',
    memoFile: 'HANDOFF.md',
    mainListFile: 'main-session.txt',
    archiveDir: 'archive',
    memoLimitKB: 10,
    autoLimitKB: 4.5,
    keepArchives: 20,
    nudgeMinTokens: 150000,
    nudgeEveryTokens: 120000,
  },
  noteWeight: {
    enabled: true,
    roots: [],
    rules: DEFAULT_RULES,
    workroomListGlobs: ['LIST*.md'],
    workroomListLimitKB: 20,
    logMonthHeading: '## [{YYYY}-{MM}-',
    remindGrowth: 0.25,
    skipDirs: ['.git', '.claude', '.obsidian', '.trash', 'node_modules'],
    stateDir: '~/one-thread-brain/state/note-weight',
  },
  moments: { enabled: false, file: '' },
  roster: { file: '~/one-thread-brain/handoff/ROSTER.md' },
  openWaitingWorker: true,
  briefCheck: {
    enabled: true,
    startTools: ['mcp__ccd_session__start_session'],
    messageTools: ['SendMessage'],
    messageMinChars: 700,
    markers: [],
  },
  updateCheck: {
    enabled: false,
    everyHours: 24,
    repo: 'tolarge/one-thread-brain',
    stateDir: '~/one-thread-brain/state/update-check',
  },
};

function candidates() {
  const home = os.homedir();
  const out = [];
  if (process.env.ONE_THREAD_BRAIN_CONFIG) out.push(process.env.ONE_THREAD_BRAIN_CONFIG);
  out.push(
    path.join(home, '.claude', 'one-thread-brain.local.jsonc'),
    path.join(home, '.claude', 'one-thread-brain.local.json'),
    path.join(home, '.one-thread-brain', 'config.jsonc'),
    path.join(home, '.one-thread-brain', 'config.json'),
  );
  return out;
}

// Remove // and /* */ comments and trailing commas, leaving strings intact.
function stripJsonc(text) {
  let out = '';
  let i = 0;
  let inStr = false;
  while (i < text.length) {
    const c = text[i];
    const n = text[i + 1];
    if (inStr) {
      out += c;
      if (c === '\\') { out += n || ''; i += 2; continue; }
      if (c === '"') inStr = false;
      i++;
      continue;
    }
    if (c === '"') { inStr = true; out += c; i++; continue; }
    if (c === '/' && n === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { i += 2; while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++; i += 2; continue; }
    out += c;
    i++;
  }
  // trailing commas (outside strings)
  let res = '';
  inStr = false;
  for (let j = 0; j < out.length; j++) {
    const c = out[j];
    if (inStr) {
      res += c;
      if (c === '\\') { res += out[j + 1] || ''; j++; continue; }
      if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; res += c; continue; }
    if (c === ',') {
      let k = j + 1;
      while (k < out.length && /\s/.test(out[k])) k++;
      if (out[k] === '}' || out[k] === ']') continue;
    }
    res += c;
  }
  return res.replace(/^\uFEFF/, '');
}

function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
function merge(base, over) {
  if (!isObj(over)) return base;
  const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
  for (const [k, v] of Object.entries(over)) {
    if (k.startsWith('$') || k.startsWith('_')) continue; // $schema, _comment …
    out[k] = isObj(v) && isObj(base[k]) ? merge(base[k], v) : v; // arrays replace
  }
  return out;
}

let cached = null;
function load() {
  if (cached) return cached;
  let user = {};
  let source = '';
  for (const p of candidates()) {
    try {
      const text = fs.readFileSync(p, 'utf8');
      user = JSON.parse(stripJsonc(text));
      source = p;
      break;
    } catch (_) { /* next */ }
  }
  cached = merge(DEFAULTS, user);
  cached._source = source;
  return cached;
}

function expand(p) {
  if (!p) return '';
  let s = String(p);
  if (s === '~' || s.startsWith('~/') || s.startsWith('~\\')) s = path.join(os.homedir(), s.slice(1));
  return s.replace(/\\/g, '/');
}

// Comparable form: NFC, forward slashes, git-bash /d/ → d:/, lower case.
function norm(p) {
  let s = String(p || '').normalize('NFC').replace(/\\/g, '/').replace(/\/+/g, '/');
  s = s.replace(/^\/([a-zA-Z])\//, '$1:/');
  return s.toLowerCase();
}

// Minimal glob → RegExp: ** (any depth), * (within a segment), ?, {a,b}. Case-insensitive.
function globToRegExp(glob) {
  let re = '';
  const g = String(glob).replace(/\\/g, '/');
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') {
      if (g[i + 1] === '*') {
        if (g[i + 2] === '/') { re += '(?:.*/)?'; i += 2; } else { re += '.*'; i += 1; }
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else if (c === '{') {
      const end = g.indexOf('}', i);
      if (end < 0) { re += '\\{'; continue; }
      re += '(?:' + g.slice(i + 1, end).split(',').map(escapeRe).join('|') + ')';
      i = end;
    } else re += escapeRe(c);
  }
  return new RegExp('^' + re + '$', 'i');
}
function escapeRe(s) { return s.replace(/[.+^${}()|[\]\\]/g, '\\$&'); }

module.exports = { KB, DEFAULTS, load, expand, norm, globToRegExp, stripJsonc };
