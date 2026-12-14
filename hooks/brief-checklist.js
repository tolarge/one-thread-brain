#!/usr/bin/env node
// one-thread-brain — brief checklist (PreToolUse).
// When main starts a worker or sends a long message to one, and the brief has no "check:" line,
// block once and show the seven-point checklist. Add the line ("check: 1-7 checked, 4 n/a") and send again.
// A reminder, not a gate: any brief with the line passes. Fails open (exit 0) on any error.
'use strict';
const { load } = require('./lib/config');

let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  try {
    const cfg = load().briefCheck || {};
    if (cfg.enabled === false) return process.exit(0);
    const j = JSON.parse(raw);
    const name = String(j.tool_name || '');
    const inp = j.tool_input || {};
    const startTools = cfg.startTools || ['mcp__ccd_session__start_session'];
    const messageTools = cfg.messageTools || ['SendMessage'];
    const minChars = Number(cfg.messageMinChars || 700);
    let text = '';
    if (startTools.includes(name)) {
      if (inp.proposal_id && !inp.prompt) return process.exit(0); // starting an existing proposal
      if (!inp.prompt) return process.exit(0); // title-only offer card
      text = String(inp.prompt || '') + '\n' + String(inp.background || '');
    } else if (messageTools.includes(name)) {
      text = String(inp.message || '');
      if (text.length < minChars) return process.exit(0); // short follow-ups pass
    } else {
      return process.exit(0);
    }
    const markers = ['check'].concat(cfg.markers || []);
    const re = new RegExp('(' + markers.map(esc).join('|') + ')\\s*[:：]', 'i');
    if (re.test(text)) return process.exit(0);
    const msg = [
      '[one-thread-brain: brief checklist] Before sending, go through these. For anything that will keep piling up (a store, a library, a records folder, a routine, a card queue) all seven matter:',
      '1 labels (what describes each item)  2 path of use (who picks from it, how)  3 one home (one original place)',
      '4 backfill (run what already exists through it)  5 rights and sources  6 what the user sees (plain words, a real preview, opened for them)',
      '7 memory (the list or note line that lets the next worker continue).',
      'Also: "read the team roster first", and "before reporting, look at the result with the user\'s eyes and fix the gaps".',
      'Fill in what is missing, then add one line at the end — "check: 1-7 checked" (name the ones that don\'t apply, e.g. "5 n/a") — and send again.',
    ].join('\n');
    process.stderr.write(msg);
    process.exit(2);
  } catch {
    process.exit(0);
  }
});

function esc(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
