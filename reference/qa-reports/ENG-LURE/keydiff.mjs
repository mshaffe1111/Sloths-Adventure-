// key-set diff of two lockall --out files: keys only in one, then per key the parts that differ, grouped by stage
import fs from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const onlyA = Object.keys(a).filter((k) => !(k in b)), onlyB = Object.keys(b).filter((k) => !(k in a));
console.log(`keys: base ${Object.keys(a).length}, cand ${Object.keys(b).length}; only base ${onlyA.length}, only cand ${onlyB.length}`);
for (const k of onlyA.slice(0, 10)) console.log(`  only base: ${k}`);
for (const k of onlyB.slice(0, 10)) console.log(`  only cand: ${k}`);
const byStage = {};
for (const k of Object.keys(a)) {
  if (!(k in b)) continue;
  const pa = a[k], pb = b[k];
  const parts = [...new Set([...Object.keys(pa), ...Object.keys(pb)])].filter((p) => pa[p] !== pb[p]);
  if (!parts.length) continue;
  const s = k.split(' ')[0];
  (byStage[s] ??= { rows: [], parts: new Set() }).rows.push(k);
  parts.forEach((p) => byStage[s].parts.add(p));
}
const st = Object.keys(byStage);
console.log(`moved stages: ${st.length}${st.length ? ' (' + st.join(', ') + ')' : ''}`);
for (const s of st) console.log(`  ${s}: ${byStage[s].rows.length} rows [${[...byStage[s].parts].join(', ')}] e.g. ${byStage[s].rows.slice(0, 4).join(' | ')}`);
