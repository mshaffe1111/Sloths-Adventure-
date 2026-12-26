import '../../src/game/headlessDom.ts';
import { DT, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { DUG_ROW } from '../../src/game/direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from '../../src/game/direct/digHarness.ts';
import { BAY, dugRoad } from '../../src/game/dugHall.ts';
import { digHand } from '../difficulty/digHand.ts';
import { playStep, roadTo, whereNow } from './dugPlay.ts';
const HAND: any = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } };
for (const [kind, way] of [['dig','short'],['dig','neat'],['dig-second','short'],['dig-second','neat'],['dig-deep','short'],['dig-deep','neat'],['dig-deep','greedy']] as const) for (const who of ['sure','child'] as const) for (const seed of [1,2,3]) {
  try {
  const sim: any = chairToy(DIG_TOY, (s: any) => digHallLayout(s, kind, seed), 'normal'); const pc = (k: string) => sim.e.pieces.find((q: any) => q.kind === k); const W = pc('picture'), H = pc('dugHall');
  let n = 0; const f0 = sim.frame.bind(sim); let climb = 0, air = 0, ground = 0, still = 0, count = false, maxStill = 0, run = 0;
  sim.frame = (p: any) => { n++; const x = sim.p.x, y = sim.p.y; f0(p); if (count) { const c = sim.p.climbing || sim.p.hanging || sim.p.creep || sim.p.claw || sim.p.clinging; if (sim.p.grounded) ground += DT; else if (c) climb += DT; else air += DT; if (Math.hypot(sim.p.x - x, sim.p.y - y) < 0.5) { still += DT; run += DT; maxStill = Math.max(maxStill, run); } else run = 0; } };
  const until = (fn: any, pad: any, s: number, w: string) => { for (let i = 0; i < s / DT && !fn(); i++) sim.frame(pad()); if (!fn()) throw new Error(w); };
  until(() => sim.p.x > DUG_ROW.x0 + BAY.w / 2 - 30, () => ({ right: true }), 10, 'walk'); until(() => !!W.run?.full, () => ({}), 5, 'in');
  const g = W.run.game.game, hand = digHand(g, who, seed, way); let a = n; until(() => W.run === null, () => { const w = hand(DT); return w ? HAND[w] : {}; }, 240, 'dig'); const digS = (n - a) * DT;
  a = n; until(() => H.mode === 'open', () => ({}), 12, 'fall'); const fallS = (n - a) * DT; a = n; count = true; const hp = sim.p.hp ?? sim.e.hp;
  const door = H.hall.falls.door; let bad = '';
  for (let k = 0; k < 90; k++) { const at = whereNow(H.hall, sim); if (!at) { sim.frame({}); continue; } if (at.c === 9 && at.r === door.r) break; const r = roadTo(H.hall, at, (q: any) => q.c === 9 && q.r === door.r, false); if (!r) { bad = 'noroad'; break; } const z = playStep(H.hall, sim, r[0].to); if (!z.ok) { bad = z.why; break; } }
  console.log(kind, way, who, seed, 'dig', digS.toFixed(1), 'fall', fallS.toFixed(1), 'hall', ((n - a) * DT).toFixed(1), 'ground', ground.toFixed(1), 'hand', climb.toFixed(1), 'air', air.toFixed(1), 'still', still.toFixed(1), 'maxstill', maxStill.toFixed(1), 'squares', g.squares.length, bad);
  } catch (e: any) { console.log(kind, way, who, seed, 'FAIL', e.message); }
}
