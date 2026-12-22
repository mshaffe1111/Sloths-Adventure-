// ENG-WATCH3: the 183 plays, live against head, one row a stage: what moved FIRST in each play that moved (the watch's own doing; the rest follow).
//   node moveTable.mjs live.jsonl head.jsonl
import fs from 'node:fs';
const rd = (f) => new Map(fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [`${r.stage} ${r.bot} ${r.setting}`, r]));
const [A, B] = [rd(process.argv[2]), rd(process.argv[3])];
const idx = (r) => { const n = new Map(); return new Map(r.ev.map((e) => { const k = `${e.kind} ${e.key}`; n.set(k, (n.get(k) ?? 0) + 1); return [`${k} #${n.get(k)}`, e]; })); };
const by = new Map(); const T = { sooner: 0, later: 0, gained: 0, lost: 0 };
for (const [k, a] of A) {
  const b = B.get(k); const ia = idx(a), ib = idx(b), mv = [];
  for (const [n, e] of ia) { const f = ib.get(n); if (!f) mv.push({ n, d: 'lost', t: e.t }); else if (Math.abs(f.t - e.t) > 0.3) mv.push({ n, d: f.t < e.t ? 'sooner' : 'later', by: Math.abs(f.t - e.t), t: Math.min(e.t, f.t), e, f }); }
  for (const [n, f] of ib) if (!ia.has(n)) mv.push({ n, d: 'gained', t: f.t });
  if (!mv.length) continue;
  mv.sort((x, y) => x.t - y.t || (x.n < y.n ? -1 : 1));
  const m = mv[0]; T[m.d]++;
  const w = m.n.replace(/ #1$/, '').replace(/^(lesson|tip) /, '').replace('lesson:', '').replace(/^engine:/, '');
  (by.get(a.stage) ?? by.set(a.stage, []).get(a.stage)).push(`${a.bot} ${a.setting === 'normal' ? 'N' : 'E'}: ${w.slice(0, 26)} ${m.d}${m.by ? ` ${m.by.toFixed(1)} s` : ''}${a.hits !== b.hits || a.lives !== b.lives ? ` (hits ${a.hits} -> ${b.hits}, lives ${a.lives} -> ${b.lives})` : ''}`);
}
for (const [s, R] of by) console.log(`| ${s} | ${R.join('; ')} |`);
console.log(`stages ${by.size}, plays moved ${[...by.values()].flat().length} of ${A.size}; the first move: ${JSON.stringify(T)}`);
