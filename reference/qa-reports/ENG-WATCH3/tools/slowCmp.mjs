// ENG-WATCH3 job 2: the same play at two speeds (linesPage.mjs --frame): are the same cards said, in the same places?
//   node slowCmp.mjs full.jsonl slow.jsonl      a card is the same: its key, in the same order, landing within 90 px (three steps of a run and a bit)
import fs from 'node:fs';
const rd = (f) => new Map(fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((r) => [`${r.stage} ${r.bot} ${r.setting} ${r.shape}`, r]));
const [A, B] = [rd(process.argv[2]), rd(process.argv[3])];
let bad = 0, n = 0;
for (const [k, a] of A) {
  const b = B.get(k); if (!b) continue;
  const la = a.cards.filter((c) => c.land), lb = b.cards.filter((c) => c.land), off = [];
  for (let i = 0; i < Math.max(la.length, lb.length); i++) {
    const p = la[i], q = lb[i];
    if (!p || !q || p.key !== q.key) { off.push(`#${i + 1} ${p ? `${p.key} x${p.land.x}` : '-'} | ${q ? `${q.key} x${q.land.x}` : '-'}`); break; }
    if (Math.abs(p.land.x - q.land.x) > 90) off.push(`${p.key} x${p.land.x} | x${q.land.x}`);
  }
  n++; if (off.length) bad++;
  const far = Math.max(0, ...la.map((c, i) => (lb[i]?.key === c.key ? Math.abs(c.land.x - lb[i].land.x) : 0)));
  console.log(`${k}: frame ${a.frame} | ${b.frame}: steps ${a.steps} | ${b.steps}, cards ${la.length} | ${lb.length}, farthest apart ${far} px${off.length ? `  DIFFERS: ${off.join('; ')}` : '  SAME'}`);
}
console.log(`slowCmp: ${n} plays, ${bad} differ`);
process.exit(bad ? 1 : 0);
