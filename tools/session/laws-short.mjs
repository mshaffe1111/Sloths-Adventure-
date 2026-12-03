// Session start (startup, resume, compact): the ten rules' headlines, read live from reference/RULES.md so they cannot drift,
// and where to start reading. Replaces the 23 laws' printout (12-03: Matt retired the old process; RULES.md is the one page).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const out = ['HOW WE WORK (reference/RULES.md, one page; it replaces every law, lesson list and role card before 12-03).'];
let inRules = false;
for (const line of readFileSync(join(root, 'reference/RULES.md'), 'utf8').split('\n')) {
  if (/^## /.test(line)) inRules = /^## The ten rules/.test(line);
  const m = inRules && line.match(/^(\d+)\. \*\*(.+?)\*\*/);
  if (m) out.push(`${m[1]}. ${m[2]}`);
}
out.push('',
  'START: the lead reads reference/RULES.md and reference/STATUS.md. A team member reads reference/RULES.md, its card in',
  'reference/cards/ (engine.md, level.md or release.md) and its brief; nothing else unless the brief names it.');
console.log(out.join('\n'));
