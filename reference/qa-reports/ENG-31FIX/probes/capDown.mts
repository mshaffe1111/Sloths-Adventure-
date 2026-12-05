// ENG-31FIX probe: 3-1's raw rolls (seeds from..to, both settings, judged as the list search judges them): which lay w3-cap-down /
// w3-root-down, and what refuses each roll that does
import '../../../../src/game/headlessDom.ts';
import { rollSeed, kindOf } from '../../../../tools/engine/libstage.ts';
const [from, to] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 40)];
const bricks = ['w3-cap-down', 'w3-cap-steps', 'w3-root-down', 'w3-two-roots'];
const tally: Record<string, { rolls: number; kept: number; why: Record<string, number> }> = {};
let seeds = 0, kept = 0;
for (let seed = from; seed <= to; seed++) {
  const rows = rollSeed('3-1', seed);
  const ok = rows.every((r) => r.clean && !r.list);
  seeds++; if (ok) kept++;
  const plan = new Set(rows.flatMap((r) => r.plan));
  const why = rows.flatMap((r) => [...(r.thrown ? [`${r.d} THROWN ${kindOf(r.thrown)}`] : []), ...r.errors.map((e) => `${r.d} ${kindOf(e)}`), ...(r.list ? [`list ${r.list.by}: ${kindOf(r.list.lines[0] ?? '')}`] : [])]);
  for (const b of bricks) if (plan.has(b)) {
    const t = (tally[b] ??= { rolls: 0, kept: 0, why: {} });
    t.rolls++; if (ok) t.kept++;
    for (const w of new Set(why)) t.why[w] = (t.why[w] ?? 0) + 1;
  }
  if (!plan.size) for (const w of new Set(why)) { const t = (tally['(no plan: thrown)'] ??= { rolls: 0, kept: 0, why: {} }); t.why[w] = (t.why[w] ?? 0) + 1; }
}
console.log(`CAPDOWN counts: 3-1 seeds ${from}-${to}: ${seeds} seeds, ${kept} kept by the list's rule`);
for (const [b, t] of Object.entries(tally)) { console.log(`  ${b}: laid on ${t.rolls} seeds, ${t.kept} kept`); for (const [w, n] of Object.entries(t.why).sort((a, c) => c[1] - a[1]).slice(0, 8)) console.log(`      ${n} x ${w}`); }
