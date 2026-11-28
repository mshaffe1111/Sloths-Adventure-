import fs from 'fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
for (let i = 0; i < a.length; i++) {
  const x = a[i], y = b[i];
  const tx = x.secs.map((s) => s.t).join(','), ty = y.secs.map((s) => s.t).join(',');
  const same = JSON.stringify(x.secs) === JSON.stringify(y.secs) && x.platforms === y.platforms;
  if (same) { console.log(`${x.d} ${x.seed} SAME`); continue; }
  let first = -1; for (let k = 0; k < Math.max(x.secs.length, y.secs.length); k++) if (JSON.stringify(x.secs[k]) !== JSON.stringify(y.secs[k])) { first = k; break; }
  console.log(`${x.d} ${x.seed} used ${x.used}->${y.used} rerolls ${x.rerolls}->${y.rerolls} plat ${x.platforms}->${y.platforms} seqSame ${tx === ty} nsec ${x.secs.length}->${y.secs.length} firstMoved#${first} ${JSON.stringify(x.secs[first])} -> ${JSON.stringify(y.secs[first])}`);
}
