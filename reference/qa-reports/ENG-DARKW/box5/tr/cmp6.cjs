const fs = require('node:fs'); const S = process.argv[2];
const A = JSON.parse(fs.readFileSync(`${S}/tr6-base.json`)), B = JSON.parse(fs.readFileSync(`${S}/tr6-d603f.json`));
for (let i = 0; i < A.length; i++) {
  const a = A[i], b = B[i];
  let div = null;
  for (let k = 0; k < Math.min(a.P.length, b.P.length); k++) if (Math.hypot(a.P[k][1] - b.P[k][1], a.P[k][2] - b.P[k][2]) > 40) { div = k; break; }
  const st = b.stuck.find((s) => s.includes('RESCUED')); const m = st.match(/^([\d.]+)s x(\d+) y(\d+)/); const [T, X, Y] = [+m[1], +m[2], +m[3]];
  const near = (P) => P.filter((p) => Math.abs(p[1] - X) < 80 && Math.abs(p[2] - Y) < 30);
  const nb = near(a.P), nd = near(b.P);
  const fmt = (p) => p ? `${p[0]}s ${p[1]},${p[2]}` : '-';
  console.log(`${a.b} ${a.d} ${a.s}: diverge at ${div === null ? 'never' : `${fmt(a.P[div])} (base) vs ${fmt(b.P[div])} (draft)`}; draft rescue ${T}s @${X},${Y}; base at that spot ${nb.length ? `${fmt(nb[0])}..${fmt(nb[nb.length - 1])} (${(nb.length / 2).toFixed(1)} s)` : 'never'}; draft there ${fmt(nd[0])}..${fmt(nd[nd.length - 1])} (${(nd.length / 2).toFixed(1)} s)`);
  if (div !== null) console.log(`   before: base ${a.P.slice(Math.max(0, div - 6), div + 4).map(fmt).join(' ')}\n           draft ${b.P.slice(Math.max(0, div - 6), div + 4).map(fmt).join(' ')}`);
}
