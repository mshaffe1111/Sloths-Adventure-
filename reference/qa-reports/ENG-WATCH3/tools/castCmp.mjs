// castBots rows beside the base's: node castCmp.mjs <dir> <stage> [...]   (<stage>-c1.jsonl the base cc375e9a0, <stage>-h1.jsonl the head)
import fs from 'node:fs';
const [dir, ...stages] = process.argv.slice(2);
const rd = (f) => new Map(fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [`${r.bot} ${r.setting} ${r.seed}`, r]));
const key = (r) => JSON.stringify([r.end, r.pass, r.time, r.goal, r.rescues, r.hits, r.lives, r.turnBacks]);
const T = { runs: 0, same: 0, pf: [], fp: [] };
for (const s of stages) {
  if (!fs.existsSync(`${dir}/${s}-h1.jsonl`) || !fs.existsSync(`${dir}/${s}-c1.jsonl`)) { console.log(`${s}: not run yet`); continue; }
  const A = rd(`${dir}/${s}-c1.jsonl`), B = rd(`${dir}/${s}-h1.jsonl`);
  const tiers = new Map();
  for (const [k, a] of A) {
    const b = B.get(k), t = k.replace(/ \d+$/, ''), q = tiers.get(t) ?? { n: 0, moved: [], a: [0, 0, 0, 0], b: [0, 0, 0, 0] };
    tiers.set(t, q); q.n++; T.runs++;
    for (const [w, r] of [[q.a, a], [q.b, b]]) { w[0] += r.pass ? 1 : 0; w[1] += r.hits; w[2] += r.lives; w[3] += r.rescues; }
    if (key(a) === key(b)) T.same++; else q.moved.push(a.seed);
    if (a.pass && !b.pass) T.pf.push(`${s} ${k}`); if (!a.pass && b.pass) T.fp.push(`${s} ${k}`);
  }
  const mv = [...tiers].filter(([, q]) => q.moved.length);
  console.log(`${s}: ${A.size} runs, ${mv.length ? '' : 'IDENTICAL'}${mv.map(([t, q]) => `${t} seeds ${q.moved.join(',')}: pass ${q.a[0]} -> ${q.b[0]}/${q.n}, hits ${q.a[1]} -> ${q.b[1]}, lives ${q.a[2]} -> ${q.b[2]}, rescues ${q.a[3]} -> ${q.b[3]}`).join('; ')}`);
}
console.log(`castCmp: ${T.runs} runs, ${T.same} the same, PASS to FAIL ${T.pf.length} [${T.pf.join(', ')}], FAIL to PASS ${T.fp.length} [${T.fp.join(', ')}]`);
