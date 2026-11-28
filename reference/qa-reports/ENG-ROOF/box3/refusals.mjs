// per (setting, seed): every roll's TowerRefusal (REFUSED, the Normal lay) and tower FAIL (unmendable miss on Easy's lay of the plan) from the PROBE log (stderr), attributed by the TRACE marker before each build
import fs from 'fs';
const by = new Map(); let cur = null;
for (const l of fs.readFileSync(process.argv[2], 'utf8').split('\n')) {
  const m = l.match(/^TRACE (\w+) (\d+)/); if (m) { cur = `${m[1]} ${m[2]}`; by.set(cur, []); continue; }
  if (cur && (l.includes('REFUSED') || (l.includes(' FAIL ') && l.includes('unmendable miss')))) by.get(cur).push(l.replace(/^PROBE /, '').replace('REFUSED tower: unmendable miss: tower: ', '').slice(0, 150));
}
let rolls = 0, refused = 0;
for (const [k, v] of by) { rolls++; if (v.length) refused++; console.log(`${k}: ${v.length} refusal(s)${v.length ? ' | ' + v.join(' | ') : ''}`); }
console.log(`TOTAL: ${refused} of ${rolls} seeds had a refused roll; ${[...by.values()].reduce((a, v) => a + v.length, 0)} refusals`);
