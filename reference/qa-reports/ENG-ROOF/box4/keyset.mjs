// key-set diff between two lockall JSONs: keys only in one, and per-key part diffs (lockall --check iterates only the candidate's keys)
import fs from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const ka = new Set(Object.keys(a)), kb = new Set(Object.keys(b));
const onlyA = [...ka].filter((k) => !kb.has(k)), onlyB = [...kb].filter((k) => !ka.has(k));
let diff = 0; const stages = new Set();
for (const k of ka) if (kb.has(k) && JSON.stringify(a[k]) !== JSON.stringify(b[k])) { diff++; stages.add(k.split(' ')[0]); }
const st = (s) => new Set([...s].map((k) => k.split(' ')[0])).size;
console.log(`base keys ${ka.size} (${st(ka)} stages), candidate keys ${kb.size} (${st(kb)} stages)`);
console.log(`only in base: ${onlyA.length}${onlyA.length ? ' ' + onlyA.slice(0, 10).join('; ') : ''}`);
console.log(`only in candidate: ${onlyB.length}${onlyB.length ? ' ' + onlyB.slice(0, 10).join('; ') : ''}`);
console.log(`shared keys differing: ${diff}${stages.size ? ' stages ' + [...stages].join(',') : ''}`);
process.exit(onlyA.length || onlyB.length || diff ? 1 : 0);
