// ENG-WATCH3 job 1: which of Dot's tips and which lessons move between two trees' watchRun.mts rows, by stage.
//   node watchCmp.mjs live.jsonl head.jsonl [--all]
// A line is matched by its key and which time it was said in the run. MOVED: over 0.3 s apart. After a run's FIRST moved line the play itself
// can differ (the bot heeds what it is told), so each run's first move is the watch's own doing; the rest follow from it.
import fs from 'node:fs';
const rd = (f) => new Map(fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [`${r.stage} ${r.bot} ${r.setting} ${r.seed}`, r]));
const [A, B] = [rd(process.argv[2]), rd(process.argv[3])];
const idx = (r) => { const n = new Map(); return new Map(r.ev.map((e) => { const k = `${e.kind} ${e.key}`; n.set(k, (n.get(k) ?? 0) + 1); return [`${k} #${n.get(k)}`, e]; })); };
const by = new Map();
let runs = 0, same = 0;
const sum = { left: 0, play: 0, tipNewOnly: 0, tipOldOnly: 0, tipNewOnlyLeft: 0, tipOldOnlyLeft: 0, cardOldOnly: 0, cardNewOnly: 0 };
for (const [k, a] of A) {
  const b = B.get(k); if (!b) continue;
  runs++;
  for (const q of Object.keys(sum)) sum[q] += b.sec[q];
  const ia = idx(a), ib = idx(b), mv = [];
  for (const [n, e] of ia) { const f = ib.get(n); if (!f) mv.push({ n, a: e, b: null, t: e.t }); else if (Math.abs(f.t - e.t) > 0.3) mv.push({ n, a: e, b: f, t: Math.min(e.t, f.t) }); }
  for (const [n, f] of ib) if (!ia.has(n)) mv.push({ n, a: null, b: f, t: f.t });
  mv.sort((x, y) => x.t - y.t);
  const res = (r) => `${r.end} ${r.time}s h${r.hits} l${r.lives} r${r.rescues}`;
  if (!mv.length && res(a) === res(b)) { same++; continue; }
  const st = by.get(a.stage) ?? []; by.set(a.stage, st);
  st.push({ k, mv, a: res(a), b: res(b) });
}
const f = (e) => (e ? `${e.t}s x${e.x} ${e.f > 0 ? '>' : '<'} foe +${e.foe[0] ?? '-'}/-${e.foe[1] ?? '-'}` : 'NOT SAID');
for (const [s, R] of by) {
  console.log(`== ${s}: ${R.length} run(s) moved`);
  for (const r of R) {
    console.log(`  ${r.k}: ${r.mv.length} lines | ${r.a} -> ${r.b}`);
    for (const m of process.argv.includes('--all') ? r.mv : r.mv.slice(0, 2)) console.log(`     ${m.n}: ${f(m.a)}  =>  ${f(m.b)}`);
  }
}
const tot = (M) => [...M.values()].reduce((t, r) => ({ hits: t.hits + r.hits, lives: t.lives + r.lives, rescues: t.rescues + r.rescues, shrine: t.shrine + (r.end === 'shrine' ? 1 : 0) }), { hits: 0, lives: 0, rescues: 0, shrine: 0 });
console.log(`runs ${runs}, the same in every line and result ${same}, moved ${runs - same} on ${by.size} stages: ${[...by.keys()].join(' ')}`);
console.log('A', JSON.stringify(tot(A)), 'B', JSON.stringify(tot(B)));
console.log('seconds on B\'s own frames', JSON.stringify(Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v)]))));
