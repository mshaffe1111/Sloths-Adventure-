import '../../src/game/headlessDom.ts';
import { DT } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { DUG_ROW } from '../../src/game/direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from '../../src/game/direct/digHarness.ts';
import { BAY, rockAt } from '../../src/game/dugHall.ts';
import { digHand } from '../difficulty/digHand.ts';
const HAND: any = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } };
for (const x0 of [40, 130]) { // where he stands to go in: the frame's left edge, and its middle
  const sim: any = chairToy(DIG_TOY, (s: any) => digHallLayout(s, 'dig-second', 1), 'normal'); const pc = (k: string) => sim.e.pieces.find((q: any) => q.kind === k), W = pc('picture'), H = pc('dugHall');
  const until = (fn: any, pad: any, s: number) => { for (let i = 0; i < s / DT && !fn(); i++) sim.frame(pad()); return fn(); };
  sim.stand(DUG_ROW.x0 + x0, DUG_ROW.y); until(() => !!W.run?.full, () => ({}), 6); const hand = digHand(W.run.game.game, 'sure', 1, 'short'); until(() => W.run === null, () => { const w = hand(DT); return w ? HAND[w] : {}; }, 240);
  const fell = until(() => H.mode === 'open', () => ({}), 12); console.log('goes in at', DUG_ROW.x0 + x0, ': the hall', fell ? 'falls' : 'does NOT fall in 12 s'); if (!fell) continue;
  for (let r = 2; r < 8; r++) for (let c = 1; c < 9; c++) if (rockAt(H.hall, c, r) && !rockAt(H.hall, c, r - 1) && !rockAt(H.hall, c, r + 1)) {
    const x = DUG_ROW.x0 + (c + .5) * BAY.w, y = DUG_ROW.y + (r - 1) * BAY.h; sim.stand(x, y); const row: string[] = []; let t0 = -1;
    for (let i = 0; i < 130; i++) { sim.frame({}); const d = H.drops.find((q: any) => q.c === c && q.at <= sim.e.gameTime); if (sim.p.y > y + 1 && t0 < 0) t0 = i; if (t0 >= 0 && (i - t0) % 2 === 0 && row.length < 8) { const T = d ? sim.e.gameTime - d.at : null; row.push(`he +${Math.round(sim.p.y - y)}, stone ${T === null ? '-' : '+' + Math.round(750 * T * T)}`); } }
    console.log(`floor ${'ABCDEFGHI'[c]}${r}: holds ${(t0 * DT).toFixed(2)} s; then every ${(2 * DT).toFixed(2)} s: ${row.join(' | ')}; lands ${Math.round(sim.p.y - y)} down`); if (c > 0) break;
  }
}
