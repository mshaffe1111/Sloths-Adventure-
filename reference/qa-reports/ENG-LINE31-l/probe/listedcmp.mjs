// compare the kit lane's listed builds (as is) against kit+fix: moved and refused/unclean, over the builds both have
import fs from 'node:fs';
const read = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
const [a, b] = process.argv.slice(2).map(read);
const A = new Map(a.map((r) => [`${r.seed} ${r.d}`, r]));
let n = 0; const moved = [], refused = [], unclean = [];
for (const r of b) { const k = `${r.seed} ${r.d}`, q = A.get(k); if (!q) continue; n++;
  if (r.throws) refused.push(`${k}: ${r.throws.slice(0, 140)}`); else if (q.hash !== r.hash) moved.push(k);
  if (!r.throws && r.errors) unclean.push(`${k}: ${JSON.stringify(r.err ?? r.errors).slice(0, 160)}`); }
const seeds = new Set(b.filter((r) => A.has(`${r.seed} ${r.d}`)).map((r) => r.seed));
console.log(`3-1 listed (kit d9109fb91 vs kit + this fix): compared ${n} of 200 builds (${seeds.size} of 100 seeds); moved ${moved.length}: ${moved.join(', ') || 'none'}; refused ${refused.length}${refused.length ? ': ' + refused.join(' | ') : ''}`);
console.log(`kit+fix builds with gen2 errors: ${unclean.length}${unclean.length ? ': ' + unclean.join(' | ') : ''}; kit as is with errors (same builds): ${b.filter((r) => A.has(`${r.seed} ${r.d}`)).map((r) => A.get(`${r.seed} ${r.d}`)).filter((q) => q.throws || q.errors).length}`);
