// KIT-W3a box x: OFFLINE recount of 'every asked beat' with r1n.mts's fixed comparator over a recorded R1 file's laid= lines (no new
// roll: the laid strings as the pipeline wrote them). The comparator is imported from nowhere: it is r1n.mts's, copied line for line;
// the next full R1 (r1n.mts) is the proof, this is the cross-read. Usage: npx tsx <this> <r1n output file>
import { readFileSync } from 'node:fs';
const ARC = 'A Tg1:#soft D_ Pf1<:#dark Xg1>:#dark R Dc1_ Wf1>:#dark@puff R Pb1< Cg1>:#dark@puff R Sg1_<:#dark E';
const tok = (t = '') => { const m = /^([A-Z])([a-z]?)([12]?)/.exec(t); return m ? { j: m[1], c: m[2], n: m[3] } : { j: '', c: '', n: '' }; };
const moveOf = (t: { c: string; n: string }) => t.n || (t.c === 'b' ? '1' : '');
const same = (a: string, b?: string) => { const x = tok(a), y = tok(b); return x.j === y.j && (!x.c || x.c === y.c) && (!x.n || x.n === moveOf(y)); };
const asked = ARC.split(' ');
const laids = readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => /^\s+laid=/.test(l)).map((l) => l.trim().slice(5).split(' '));
let all = 0;
for (const laid of laids) { const miss = asked.map((t, i) => (same(t, laid[i]) ? '' : `n${i} ${t}->${laid[i]}`)).filter(Boolean); if (!miss.length && laid.length === asked.length) all++; else console.log(`RECOUNT miss: ${miss.join('; ')}`); }
console.log(`RECOUNT COUNTS: ${laids.length} recorded rolls; ${all}/${laids.length} lay every asked beat with the fixed comparator`);
