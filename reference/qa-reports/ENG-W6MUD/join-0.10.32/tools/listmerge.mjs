// three-way join of src/game/stageFiles.json by picture NAME: node listmerge.mjs <mergebase> <ours> <theirs>
import { execFileSync as x } from 'node:child_process'; import fs from 'node:fs';
const F = 'src/game/stageFiles.json', raw = (r) => x('git', ['show', r + ':' + F], { encoding: 'utf8', maxBuffer: 1e8 });
const named = (r) => { const j = JSON.parse(raw(r)); return { j, L: Object.fromEntries(Object.entries(j.levels).map(([k, v]) => [k, v.map((p) => p.map((i) => j.files[i]))])) }; };
const [b, o, t] = process.argv.slice(2, 5).map(named), S = (v) => JSON.stringify((v ?? []).map((p) => [...p].sort())), out = {}, took = [], both = [];
for (const k of [...Object.keys(o.L), ...Object.keys(t.L).filter((k) => !(k in o.L))]) {
  const ch = (z) => S(z.L[k]) !== S(b.L[k]);
  if (ch(t) && ch(o) && S(t.L[k]) !== S(o.L[k])) { both.push(k); const have = new Set(o.L[k].flat()), was = new Set((b.L[k] ?? []).flat()), now = new Set(t.L[k].flat()); out[k] = o.L[k].map((p, i) => [...p.filter((f) => !(was.has(f) && !now.has(f))), ...(t.L[k][i] ?? []).filter((f) => !was.has(f) && !have.has(f))]); }
  else if (ch(t) && !ch(o)) { took.push(k); if (t.L[k]) out[k] = t.L[k]; }
  else if (o.L[k]) out[k] = o.L[k];
}
console.log('taken from theirs:', took.join(' ') || 'none', '| changed on BOTH sides (changes of both laid in):', both.join(' ') || 'none');
for (const k of [...took, ...both]) [0, 1, 2].forEach((p) => { const A = new Set(o.L[k]?.[p]), B = new Set(t.L[k]?.[p]); console.log(' ', k, 'part', p, '+', [...B].filter((f) => !A.has(f)).join(' ') || '-', '| -', [...A].filter((f) => !B.has(f)).join(' ') || '-'); });
fs.writeFileSync('/tmp/claude-0/s/721601433028/scratchpad/list.out.json', JSON.stringify(out));
if (process.argv[5] === 'write') { const files = [...new Set(Object.values(out).flat(2))], at = new Map(files.map((n, i) => [n, i])); fs.writeFileSync(F, `{"files":[\n${files.map((n) => JSON.stringify(n)).join(',\n')}\n],"levels":{\n${Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v.map((g) => g.map((n) => at.get(n))))}`).join(',\n')}\n}}\n`); console.log('written', Object.keys(out).length, 'levels', files.length, 'files'); }
