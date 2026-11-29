// castBots rows, base vs head: every row keyed by bot, setting, seed; the moved ones (any field but timing noise names) with end,
// time, rescues and the dark record; and the base rows with a give-up (the prediction: exactly these move)
const fs = require('node:fs');
const rd = (f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const A = rd(process.argv[2]), B = rd(process.argv[3]);
const key = (r) => `${r.bot ?? r.b ?? r.who} ${r.setting ?? r.d} ${r.seed ?? r.s}`;
const mb = new Map(B.map((r) => [key(r), r]));
const sum = (r) => `end ${r.end} t ${r.time} rescues ${r.rescues} gaveUp ${JSON.stringify(r.dark?.gaveUp ?? r.gaveUp)} unlit ${(r.dark?.unlit ?? r.unlit ?? []).length}`;
let moved = 0, same = 0; const gave = A.filter((r) => (r.dark?.gaveUp ?? r.gaveUp ?? []).length).map(key);
for (const a of A) { const b = mb.get(key(a)); if (!b) { console.log(`MISSING in head: ${key(a)}`); continue; }
  if (JSON.stringify(a) === JSON.stringify(b)) { same++; continue; }
  moved++; console.log(`MOVED ${key(a)}${gave.includes(key(a)) ? ' (base gave up)' : ' (NOT a base give-up)'}\n  base ${sum(a)}\n  head ${sum(b)}`); }
console.log(`rows base ${A.length} head ${B.length}: same ${same}, moved ${moved}; base rows with a give-up: ${gave.join(', ') || 'none'}`);
