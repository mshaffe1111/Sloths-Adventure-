import '../../src/game/headlessDom.ts';
import { DT, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { DUG_ROW } from '../../src/game/direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from '../../src/game/direct/digHarness.ts';
import { BAY, dugRoad } from '../../src/game/dugHall.ts';
import { digHand } from '../difficulty/digHand.ts';
import { playStep, roadTo, whereNow } from './dugPlay.ts';
const HAND: any = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } };
for (const [kind, way] of [['dig','short'],['dig-second','short'],['dig-deep','short'],['dig-deep','neat'],['dig-deep','greedy']] as const) for (const who of ['sure','child'] as const) for (const seed of [1,2,3]) {
  try {
  const sim: any = chairToy(DIG_TOY, (s: any) => digHallLayout(s, kind, seed), 'normal'); const pc = (k: string) => sim.e.pieces.find((q: any) => q.kind === k); const W = pc('picture'), H = pc('dugHall');
  let n = 0; const f0 = sim.frame.bind(sim); let climb = 0, air = 0, ground = 0, still = 0, count = false, maxStill = 0, run = 0;
  sim.frame = (p: any) => { n++; const x = sim.p.x, y = sim.p.y; f0(p); if (count) { const c = sim.p.climbing || sim.p.hanging || sim.p.creep || sim.p.claw || sim.p.clinging; if (sim.p.grounded) ground += DT; else if (c) climb += DT; else air += DT; if (Math.hypot(sim.p.x - x, sim.p.y - y) < 0.5) { still += DT; run += DT; maxStill = Math.max(maxStill, run); } else run = 0; } };
  const until = (fn: any, pad: any, s: number, w: string) => { for (let i = 0; i < s / DT && !fn(); i++) sim.frame(pad()); if (!fn()) throw new Error(w); };
  until(() => sim.p.x > DUG_ROW.x0 + BAY.w / 2 - 30, () => ({ right: true }), 10, 'walk'); until(() => !!W.run?.full, () => ({}), 5, 'in');
  const g = W.run.game.game, hand = digHand(g, who, seed, way); let a = n; until(() => W.run === null, () => { const w = hand(DT); return w ? HAND[w] : {}; }, 240, 'dig'); const digS = (n - a) * DT;
  const his = new Set(g.squares.map((q: any) => `${q.x},${q.y}`)); const h = (c: number, r: number) => r === 0 || his.has(`${c},${r}`); let thin = 0, mid: string[] = [];
  for (let r = 1; r < 8; r++) for (let c = 0; c < 9; c++) if (!h(c, r) && h(c, r - 1) && h(c, r + 1) && !(c === 0 && r === 1)) { if (r === 1) thin++; else mid.push('ABCDEFGHI'[c] + r); }
  console.log(kind, way, who, seed, 'squares', his.size, 'gone bays', [0,1,2,3,4,5,6,7,8].filter((c) => his.has(`${c},1`)).map((c) => 'ABCDEFGHI'[c]).join(''), 'thin', thin, 'floors between his own tunnels:', mid.join(' ') || 'none', 'ALL', [...his].join(' '));
  } catch (e: any) { console.log(kind, way, who, seed, 'FAIL', e.message); }
}
