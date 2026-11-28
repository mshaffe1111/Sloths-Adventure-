import fs from 'fs';
const A = JSON.parse(fs.readFileSync(process.argv[2])), B = JSON.parse(fs.readFileSync(process.argv[3]));
const BW = Number(process.env.BW ?? 44), HEAD = 84, THROW = 265;
const keyOf = (p) => JSON.stringify({ ...p, id: 0 });
for (const k of Object.keys(A)) {
  const a = A[k], b = B[k];
  const sa = new Set(a.plats.map(keyOf)), sb = new Set(b.plats.map(keyOf));
  const rem = a.plats.filter((p) => !sb.has(keyOf(p))), add = b.plats.filter((p) => !sa.has(keyOf(p)));
  const bounces = a.plats.filter((p) => p.type === 'bouncy');
  const near = (p) => bounces.some((q) => q.x - BW / 2 < p.x + p.width && q.x + q.width + BW / 2 > p.x && p.y < q.y - 1 && q.y - p.y < THROW) ? 'THROW' : bounces.some((q) => q.x < p.x + p.width && q.x + q.width > p.x && Math.abs(q.y - p.y) > 1 && Math.abs(q.y - p.y) < HEAD) ? 'HEAD' : 'free';
  const sec = (p) => (a.secs.find((s) => p.x >= s[1] && p.x < s[2]) ?? ['?'])[0];
  const other = ['vines', 'ropes', 'zones', 'pickups', 'foes', 'flags'].filter((f) => a[f] !== b[f]).map((f) => `${f} ${a[f]}->${b[f]}`);
  console.log(`${k}: plat ${a.plats.length}->${b.plats.length} removed ${rem.length} added ${add.length} secsSame ${JSON.stringify(a.secs) === JSON.stringify(b.secs)} other [${other.join('; ')}]`);
  console.log('  removed: ' + rem.map((p) => `${p.type}${p.catch ?? ''} ${p.x}-${p.x + p.width}@${p.y} ${near(p)}`).join(' | '));
  console.log('  added:   ' + add.map((p) => `${p.type} ${p.x}-${p.x + p.width}@${p.y} ${near(p)}`).join(' | '));
}
const keys = new Set(); for (const k of Object.keys(A)) for (const p of A[k].plats) Object.keys(p).forEach((x) => keys.add(x)); console.log('keys', [...keys].join(','));
