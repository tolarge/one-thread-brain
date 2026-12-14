#!/usr/bin/env node
// one-thread-brain — new-version notice (SessionStart, matcher "startup"). OFF by default.
// Turn on with updateCheck.enabled: true in the local config. At most once per updateCheck.everyHours (default 24)
// it asks GitHub for the repository's latest published release (drafts, pre-releases and bare tags don't count),
// compares it with the installed version (top heading of CHANGELOG.md),
// and if a newer one exists adds one line to the session: tell the user, they can say "update OTB".
// Never downloads or changes anything. Silent on any error or when offline.
'use strict';
const fs = require('fs');
const path = require('path');
const { load, expand } = require('./lib/config');

const SKILL_DIR = path.resolve(__dirname, '..');

function installedVersion() {
  const text = fs.readFileSync(path.join(SKILL_DIR, 'CHANGELOG.md'), 'utf8');
  const m = text.match(/^##\s+v?(\d+\.\d+\.\d+)/m);
  return m ? m[1] : '';
}

function cmp(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
}

async function main() {
  const cfg = load();
  const uc = cfg.updateCheck || {};
  if (!uc.enabled) return;
  const stateDir = expand(uc.stateDir || '~/one-thread-brain/state/update-check');
  const stateFile = path.join(stateDir, 'last.json');
  let state = {};
  try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch (_) { /* first run */ }
  const everyMs = Math.max(1, Number(uc.everyHours || 24)) * 3600 * 1000;
  const now = Date.now();
  const installed = installedVersion();
  if (!installed) return;

  let latest = state.latest || '';
  if (!state.checkedAt || now - state.checkedAt >= everyMs) {
    const repo = String(uc.repo || 'tolarge/one-thread-brain');
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    try {
      // ONE_THREAD_BRAIN_API_BASE: only for tests (a local stand-in for api.github.com).
      const base = String(process.env.ONE_THREAD_BRAIN_API_BASE || 'https://api.github.com').replace(/\/+$/, '');
      const res = await fetch(`${base}/repos/${repo}/releases/latest`, {
        headers: { 'User-Agent': 'one-thread-brain-update-check', Accept: 'application/vnd.github+json' },
        signal: ctrl.signal,
      });
      if (res.ok) {
        const rel = await res.json();
        const v = String((rel && rel.tag_name) || '').replace(/^v/, '');
        if (!rel.draft && !rel.prerelease && /^\d+\.\d+\.\d+$/.test(v)) latest = v;
      } else if (res.status === 404) {
        latest = ''; // no published release yet
      }
    } finally {
      clearTimeout(t);
    }
    fs.mkdirSync(stateDir, { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify({ checkedAt: now, latest }, null, 2));
  }

  if (latest && cmp(latest, installed) > 0 && state.toldFor !== latest) {
    process.stdout.write(
      `[one-thread-brain] A newer version is available: ${latest} (installed ${installed}). ` +
        `Tell the user in one plain line, in their language, and that saying "update OTB" will show what gets better and update it. Do not update unasked.`,
    );
    try {
      fs.writeFileSync(stateFile, JSON.stringify({ checkedAt: state.checkedAt && now - state.checkedAt < everyMs ? state.checkedAt : now, latest, toldFor: latest }, null, 2));
    } catch (_) { /* ignore */ }
  }
}

main().catch(() => {}).finally(() => { process.exitCode = 0; }); // no process.exit(): on Windows it can abort while fetch handles close
