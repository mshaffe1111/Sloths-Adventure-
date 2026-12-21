// cmpsub.mjs <base.jsonl> <head.jsonl> <replay.jsonl>...: each replay row against base and head rows of the same bot, setting, seed
import fs from 'node:fs';
const read = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const [bf, hf, ...rf] = process.argv.slice(2);
const b = read(bf), h = read(hf);
const k = (r) => `${r.bot} ${r.setting} ${r.seed}`;
const sig = (r) => r ? JSON.stringify([r.end, r.pass, r.time, r.goal, r.rescues, r.hits, r.lives, r.turnBacks]) : 'none';
const short = (r) => r ? `${r.end} pass ${r.pass} ${r.time}s got ${r.goal?.got}/${r.goal?.need} hits ${r.hits} lives ${r.lives} resc ${r.rescues}` : 'none';
for (const f of rf) {
  const rows = read(f).sort((x, y) => k(x).localeCompare(k(y)));
  let toBase = 0, toHead = 0, other = 0; const lines = [];
  for (const r of rows) {
    const bb = b.find((x) => k(x) === k(r)), hh = h.find((x) => k(x) === k(r));
    if (sig(bb) === sig(hh)) continue; // only the moved runs count
    const v = sig(r) === sig(bb) ? 'BASE' : sig(r) === sig(hh) ? 'head' : 'other';
    if (v === 'BASE') toBase++; else if (v === 'head') toHead++; else other++;
    lines.push(`  ${k(r).padEnd(18)} ${v.padEnd(5)} replay: ${short(r)} | base: ${short(bb)} | head: ${short(hh)}`);
  }
  console.log(`${f.split('/').pop()}: of the moved runs, back to base ${toBase}, as head ${toHead}, neither ${other}`);
  lines.forEach((l) => console.log(l));
}
