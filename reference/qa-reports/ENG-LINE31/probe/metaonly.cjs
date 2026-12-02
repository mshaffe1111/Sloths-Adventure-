// ENG-LINE31-a: two lockpart.mts dumps of one stage (main, head): which parts differ per build, and inside gen2 the JSON paths that differ
// (a metadata-only move shows gen2 alone, at paths under gen2.graph). Usage: node <this> <mainDir> <headDir> <stage>
const fs = require('fs');
const [A, B, id] = process.argv.slice(2);
const diffPaths = (a, b, p, out) => {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffPaths(a[k], b[k], `${p}.${k}`, out); return; }
  out.push(`${p}: ${JSON.stringify(a)?.slice(0, 60)} -> ${JSON.stringify(b)?.slice(0, 60)}`);
};
const parts = new Map(), paths = new Map();
let builds = 0, moved = 0;
for (const s of ['normal', 'easy']) for (let v = 1; v <= 16; v++) {
  builds++;
  const ha = fs.readFileSync(`${A}/${id}-${s}-${v}.hashes`, 'utf8').trim().split('\n'), hb = fs.readFileSync(`${B}/${id}-${s}-${v}.hashes`, 'utf8').trim().split('\n');
  const changed = ha.filter((l, i) => l !== hb[i]).map((l) => l.split('=')[0]);
  if (ha.length !== hb.length) changed.push('(part list)');
  if (changed.length) moved++;
  for (const c of changed) parts.set(c, (parts.get(c) ?? 0) + 1);
  if (changed.includes('gen2')) {
    const out = [];
    diffPaths(JSON.parse(fs.readFileSync(`${A}/${id}-${s}-${v}.gen2.json`)), JSON.parse(fs.readFileSync(`${B}/${id}-${s}-${v}.gen2.json`)), 'gen2', out);
    for (const o of out) { const key = o.split(':')[0].replace(/\.\d+(?=\.|$)/g, '.#'); paths.set(key, (paths.get(key) ?? 0) + 1); }
  }
}
console.log(`metaonly ${id}: ${moved}/${builds} builds moved; parts moved: ${[...parts].map(([k, n]) => `${k} x${n}`).join(', ') || 'none'}`);
for (const [k, n] of paths) console.log(`   gen2 path ${k} x${n}`);
