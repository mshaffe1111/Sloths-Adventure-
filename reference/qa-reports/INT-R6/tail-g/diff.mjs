import fs from 'node:fs';
const [,, mainF, candF, stage] = process.argv;
const load = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
const M = load(mainF), C = load(candF);
const key = (r) => `${r.bot}|${r.setting}|${r.seed}`;
const mm = new Map(M.map((r) => [key(r), r])), cm = new Map(C.map((r) => [key(r), r]));
const bots = ['kid', 'adult', 'child', 'middle', 'expert'], sets = ['normal', 'easy'];
const agg = (R) => ({ n: R.length, shrine: R.filter((r) => r.end === 'shrine').length, pass: R.filter((r) => r.pass).length, hits: R.reduce((s, r) => s + r.hits, 0), lives: R.reduce((s, r) => s + r.lives, 0), resc: R.reduce((s, r) => s + r.rescues, 0), gave: R.filter((r) => r.end !== 'shrine' && r.end !== 'stranded').length, strand: R.filter((r) => r.end === 'stranded').length, err: R.filter((r) => r.error).length });
console.log(`| ${stage} | setting | bot | shrine | pass | hits | lives | rescues | gave up/other end | stranded |`);
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const s of sets) for (const b of bots) {
  const a = agg(M.filter((r) => r.bot === b && r.setting === s)), c = agg(C.filter((r) => r.bot === b && r.setting === s));
  if (!a.n && !c.n) continue;
  const f = (k) => (a[k] === c[k] ? `${c[k]}` : `${a[k]} -> **${c[k]}**`);
  console.log(`| ${stage} | ${s} | ${b} | ${f('shrine')}/${c.n} | ${f('pass')} | ${f('hits')} | ${f('lives')} | ${f('resc')} | ${f('gave')} | ${f('strand')} |`);
}
console.log(`\nmain rows ${M.length}, cand rows ${C.length}, errors main ${M.filter(r=>r.error).length} cand ${C.filter(r=>r.error).length}`);
console.log('\nmoved rows (end/pass/rescues/hits/lives/goal changed; time alone listed separately):');
const timeOnly = [];
for (const [k, c] of cm) {
  const m = mm.get(k); if (!m) { console.log(`MISSING in main: ${k}`); continue; }
  const sig = (r) => JSON.stringify([r.end, r.pass, r.rescues, r.hits, r.lives, r.goal, r.hitBy]);
  if (sig(m) !== sig(c)) console.log(`${k}: main ${m.end} pass=${m.pass} t=${m.time} hits=${m.hits}${JSON.stringify(m.hitBy)} lives=${m.lives} resc=${m.rescues} goal=${JSON.stringify(m.goal)} stuck=${JSON.stringify(m.stuck)}  ->  cand ${c.end} pass=${c.pass} t=${c.time} hits=${c.hits}${JSON.stringify(c.hitBy)} lives=${c.lives} resc=${c.rescues} goal=${JSON.stringify(c.goal)} stuck=${JSON.stringify(c.stuck)}`);
  else if (m.time !== c.time) timeOnly.push(`${k} ${m.time}->${c.time}`);
}
console.log(`\ntime-only moves (${timeOnly.length}): ${timeOnly.join('; ')}`);
