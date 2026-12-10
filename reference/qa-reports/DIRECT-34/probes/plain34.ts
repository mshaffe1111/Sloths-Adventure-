/** DIRECT-34's probe: the plain bots (tools/inspect/plainBots.ts) on 3-4 itself. argv: kind (new|careful), child (0|1), seeds (a-b) */
import '../../../../src/game/headlessDom.ts';
import { plainPlay, putsBy, spanLine } from '../../../../tools/inspect/plainBots.ts';
import { CAST_BOTS } from '../../../../tools/inspect/castBots.ts';
const [kind, child, seeds] = process.argv.slice(2) as ['new' | 'careful', string, string];
const [a, b] = seeds.split('-').map(Number);
const med = (v: number[]) => { const s = [...v].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
for (const s of ['normal', 'easy'] as const) {
  const rs = [];
  for (let seed = a; seed <= b; seed++) rs.push(plainPlay('3-4', '3-4', kind, s, seed, 900, Infinity, child === '1' ? CAST_BOTS.child[s] : undefined));
  const onLedge: Record<string, number> = {};
  let longest = 0;
  for (const r of rs) { const p = putsBy(r, r.waters); for (const [k, v] of Object.entries(p.ledges)) onLedge[k] = (onLedge[k] ?? 0) + v; longest = Math.max(longest, p.ledgeRun.n); }
  const bad = rs.filter((r) => r.end !== 'exit' || r.still.length);
  console.log(`plain ${kind}${child === '1' ? ' child' : ''} ${s} seeds ${a}-${b}: exit ${rs.filter((r) => r.end === 'exit').length}/${rs.length}, strands (still spans) ${rs.reduce((n, r) => n + r.still.length, 0)}, rescues 0; time median ${med(rs.map((r) => r.t)).toFixed(1)} s (min ${Math.min(...rs.map((r) => r.t)).toFixed(1)}); per run medians: lives ${med(rs.map((r) => r.lives))}, hits ${med(rs.map((r) => r.hits))}, splashes ${med(rs.map((r) => r.splashes))}, drip knocks ${med(rs.map((r) => r.knocks))}; put-backs onto ledges ${JSON.stringify(onLedge)}, longest run onto one ledge ${longest}`);
  for (const r of bad) console.log(`  NOT: seed ${r.seed}: ${r.end} at x ${r.x} after ${r.t} s; ${r.still.map(spanLine).join('; ')}; last: ${r.log.slice(-6).join(' / ')}`);
}
