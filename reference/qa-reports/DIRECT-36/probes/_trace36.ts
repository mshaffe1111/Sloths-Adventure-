// DIRECT-36 probe: one bot run on 3-6, where he lost lives, was rescued, got stuck, and where the time went (x every 10 s)
// npx tsx reference/qa-reports/DIRECT-36/probes/_trace36.ts <bot> <setting> <seed>
import '../../../../src/game/headlessDom.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, FT_CHILD_EASY, FT_MIDDLE_EASY } from '../../../../tools/inspect/firsttimer.ts';
const [who = 'kid', s = 'normal', seed = '1'] = process.argv.slice(2);
const set = s as 'normal' | 'easy';
const B = { kid: FT_KID, adult: FT_ADULT, child: set === 'easy' ? FT_CHILD_EASY : FT_CHILD, middle: set === 'easy' ? FT_MIDDLE_EASY : FT_MIDDLE, expert: FT_EXPERT }[who]!;
setDifficulty(set);
const r = firstTimer('3-6', +seed, { ...B, setting: set }, { cap: 600 });
console.log(`${who} ${s} ${seed}: ${r.end} t ${r.time.toFixed(1)} x ${Math.round(r.x)} goal ${JSON.stringify(r.goal)} rescues ${r.rescues} at ${r.rescueXs.map(Math.round)} softFalls ${r.softFallXs.map(Math.round)}`);
for (const h of r.harms) console.log(`  ${h.kind} t ${h.t.toFixed(1)} x ${Math.round(h.x)} y ${Math.round(h.y)} ${h.cause}`);
for (const st of r.stuck) console.log('  stuck', JSON.stringify(st));
for (const l of r.loops.slice(0, 8)) console.log('  loop', JSON.stringify(l));
console.log('  puzzles', JSON.stringify(r.puzzles));
console.log('  x/10s', (r.xTrace ?? []).filter((_, i) => i % 20 === 0).map(Math.round).join(' '));
console.log('  dot', r.dot.lines.map((l) => `${l.t}:${l.text.slice(0, 28)}`).join(' | '));
// (each life lost: his jumps in the 2 s before it)
for (const h of r.harms.filter((q) => q.kind === 'life')) {
  const before = r.tries.filter((t) => t.t0 >= h.t - 2 && t.t0 <= h.t).map((t) => `${t.kind}${t.running ? ' running' : ' standing'} from x ${Math.round(t.x)} y ${Math.round(t.y)} dir ${t.dir} ok ${t.ok}${t.land ? ` land ${t.land.x},${t.land.y}` : ''}`);
  console.log(`  LIFE t ${h.t.toFixed(1)} x ${Math.round(h.x)} y ${Math.round(h.y)}: ${before.join(' | ') || 'no jump in the 2 s before (walked off)'}`);
}
// (seconds in each beat, from his x every 0.5 s: where the time goes)
{
  const { LEVEL_36 } = await import('../../../../src/game/direct/level36.ts');
  const beats = LEVEL_36.layouts[0][set].beats;
  const per = beats.map((b) => [b.name.split(' ')[0], (r.xTrace ?? []).filter((x) => x >= b.x0 && x < b.x1).length / 2]);
  console.log('  per beat (s): ' + per.map(([n, t]) => `${n}:${t}`).join(' '));
  const sf = r.softFallXs ?? [];
  console.log(`  soft falls ${sf.length}: ${sf.map(Math.round).join(' ')}`);
}
