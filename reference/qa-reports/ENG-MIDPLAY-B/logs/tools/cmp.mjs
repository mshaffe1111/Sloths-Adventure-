// cmp.mjs <base.jsonl> <head.jsonl>: per bot+setting, base vs head: pass, median time, hits, lives, goal got; and seeds that changed.
import fs from 'node:fs';
const read = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const [b, h] = process.argv.slice(2).map(read);
const key = (r) => `${r.bot} ${r.setting}`;
const groups = [...new Set([...b, ...h].map(key))];
const med = (a) => { const s = a.filter((r) => r.pass).map((r) => r.time).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : '-'; };
const sum = (a, f) => a.reduce((t, r) => t + f(r), 0);
const stat = (a) => `pass ${a.filter((r) => r.pass).length}/${a.length} med ${med(a)} hits ${sum(a, (r) => r.hits)} lives ${sum(a, (r) => r.lives)} rescues ${sum(a, (r) => r.rescues)} got ${sum(a, (r) => r.goal?.got ?? 0)}`;
let same = true;
for (const g of groups) {
  const bb = b.filter((r) => key(r) === g).sort((x, y) => x.seed - y.seed), hh = h.filter((r) => key(r) === g).sort((x, y) => x.seed - y.seed);
  const sig = (r) => JSON.stringify([r.end, r.pass, r.time, r.goal, r.rescues, r.hits, r.lives, r.turnBacks]);
  const moved = bb.filter((r) => { const o = hh.find((x) => x.seed === r.seed); return !o || sig(o) !== sig(r); }).map((r) => r.seed);
  const sb = stat(bb), sh = stat(hh);
  if (moved.length || sb !== sh || bb.length !== hh.length) {
    same = false;
    const worse = hh.filter((r) => r.pass).length < bb.filter((r) => r.pass).length || sum(hh, (r) => r.lives) > sum(bb, (r) => r.lives) || sum(hh, (r) => r.hits) > sum(bb, (r) => r.hits);
    console.log(`${g.padEnd(13)} ${worse ? 'WORSE' : 'moved'} base: ${sb} | head: ${sh} | seeds moved ${moved.length}: ${moved.join(',')}`);
  }
}
if (same) console.log('IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs)');
