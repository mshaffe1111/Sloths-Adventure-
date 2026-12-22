// ENG-WATCH3: is any lesson the live game sends or says in a run lost on the head?   node lostLessons.mjs live.jsonl head.jsonl
// SENT: the engine fires it (once a run); SAID: Dot's card for its first line starts. A run that says one more or one less of another lesson is named.
import fs from 'node:fs';
const rd = (f) => new Map(fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [`${r.stage} ${r.bot} ${r.setting} ${r.seed}`, r]));
const [A, B] = [rd(process.argv[2]), rd(process.argv[3])];
const sent = (r) => new Map(r.ev.filter((e) => e.kind === 'lesson').map((e) => [e.key, e]));
const said = (r) => new Map(r.ev.filter((e) => e.kind === 'tip' && /^lesson:/.test(e.key)).reverse().map((e) => [e.key.split(':')[1], e]));
let ls = 0, gs = 0, lt = 0, gt = 0, n = 0;
const at = (e) => (e ? `${e.t}s x${e.x}` : '-');
for (const [k, a] of A) {
  const b = B.get(k); if (!b) continue; n++;
  const [sa, sb, ta, tb] = [sent(a), sent(b), said(a), said(b)];
  const L = [...sa.keys()].filter((q) => !sb.has(q)), G = [...sb.keys()].filter((q) => !sa.has(q));
  const TL = [...ta.keys()].filter((q) => !tb.has(q)), TG = [...tb.keys()].filter((q) => !ta.has(q));
  ls += L.length; gs += G.length; lt += TL.length; gt += TG.length;
  if (L.length || TL.length || G.length || TG.length) console.log(`${k}: not sent [${L.map((q) => `${q} ${at(sa.get(q))}`)}] not said [${TL.map((q) => `${q} ${at(ta.get(q))}; sent ${at(sb.get(q))}`)}] new sent [${G}] new said [${TG}] | hits ${a.hits} -> ${b.hits}, lives ${a.lives} -> ${b.lives}, ${a.end} -> ${b.end}`);
}
console.log(`lostLessons: ${n} runs; sent: ${ls} lost, ${gs} gained; said: ${lt} lost, ${gt} gained`);
