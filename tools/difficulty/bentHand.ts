/**
 * 9-7 PLAYED WHOLE BY ITS BUILDER'S HAND (ENG-STEPFOOT; tools/inspect/wayHands.ts, directLevel97.test.ts): no bot can read a tree that throws him. It walks the three walks, and on every tree pulls by a real thumb of its own
 * (PullThumb), to the bend the tree asks for and at its moment.
 *   sure       knows both, sees where he is for 0.35 s, and never misses
 *   ordinary   looks for 0.8 s, lets go 0.2 s late, and on every second tree its first pull is a third too short: that miss it learns from
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { bentPaintLayout, BENT_PAINT_TOY } from '../../src/game/direct/bentTreeHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { BENT, type Bend, type BentTreeRow, type PullThumb } from '../../src/game/bentTree.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';

type Trees = { kind: string; state: string; at: BentTreeRow | null; rows: readonly BentTreeRow[]; thumb: PullThumb; asks: Bend | null; bend: Bend; wind: number; seat: number; shots: ReadonlyArray<{ fell: boolean }>; ends(): boolean };
export function playTrees(s: Setting, w: 'quick' | 'typical', seed = 1, most = 420): { out: boolean; at: string; misses: number; seconds: number; sim: RealPlay } {
  const sim = chairToy(BENT_PAINT_TOY, (q) => bentPaintLayout(q), s) as unknown as RealPlay, P = (sim.e as unknown as { pieces: Trees[] }).pieces.find((q) => q.kind === 'bentTree')!, p = sim.p, late = w !== 'quick';
  let n = 0, id = 1, x0 = -1, hop = -99, misses = 0; const time = () => Math.round((n / 30) * 1000), tried = new Set<number>();
  const frame = (pad: Pad = {}) => { sim.frame(pad); n++; }, on = () => P.state === 'on', go = () => n < most * 30;
  const till = (f: () => boolean, secs: number) => { for (let k = 0; k < secs * 30 && !f() && go(); k++) frame(); };
  while (go() && !P.ends()) {
    if (P.state === 'off') { const stood = Math.abs(p.x - x0) < 1; x0 = p.x; if (stood && p.grounded && n - hop > 14) hop = n; frame({ right: true, press: n === hop, jump: n - hop < 9 }); continue; }
    if (!on()) { frame(); continue; }
    const r = P.at!, i = P.rows.indexOf(r);
    if (r.still && P.seat < 0) { till(() => P.state === 'sits' && P.seat > (late ? 2.5 : 1), 12); P.thumb.down(++id, 200, 520, time()); frame(); P.thumb.up(id, time() + 60); till(on, 4); continue; }
    till(() => !on(), late ? 0.8 : 0.4); if (!on() || P.at !== r) continue;
    const want = P.asks!, own = want.k - (r.lean ?? 0) * want.side, short = late && (i + seed) % 2 === 0 && !tried.has(i), whole = r.old || (!!r.breath && !r.still && own > 1); tried.add(i);
    const px = (r.mouth ? 50 : BENT.dead + (whole ? 1 : Math.min(1, own)) * (BENT.pull - BENT.dead)) * (short && !r.mouth ? 0.66 : 1);
    if (r.old) till(() => P.wind * -want.side <= 0, 6);
    const was = P.shots.length, steps = r.bed ? 20 : 6; P.thumb.down(++id, want.side < 0 ? 220 : 170, 520, time());
    for (let k = 1; k <= steps && on(); k++) { P.thumb.move(id, (want.side < 0 ? 220 : 170) + (want.side * px * k) / steps, 520); frame(); }
    till(() => !on() || (r.mouth ? P.wind < -0.4 : !r.breath || !!r.still || short || (whole ? P.bend.k >= want.k - 0.05 && P.bend.side === want.side : Math.abs(P.bend.k - want.k) < 0.08)), 9);
    if (late) { frame(); frame(); } // (an ordinary phone's finger)
    P.thumb.up(id, time() + 500); till(() => P.shots.length > was || P.state === 'gulp', 6); if (P.shots[was]?.fell) misses++;
  }
  // (he is in the light; the level ends by itself)
  for (let k = 0; k < 120; k++) frame();
  return { out: P.ends(), at: `tree ${P.at ? P.rows.indexOf(P.at) + 1 : 0}, ${P.state}, x ${Math.round(p.x)}, y ${Math.round(p.y)}, ${misses} misses`, misses, seconds: n / 30, sim };
}
