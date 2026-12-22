/** THE DRAWER UNDER THE POUR: he waits under the second table's far mouth, comes out at each fifth of a second of the beat, stands still by the ribbon 0.8 s, steps back under. Real engine */
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { MARKS_56 } from '../../../../src/game/direct/level56.ts';
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const M = MARKS_56[s], B = M.cloths.find((c) => c.id === 'long2')!, d = M.drawers[1], stand = B.x1 + 32, row: string[] = [];
  let out = 0;
  for (let t = 0; t < 40; t++) {
    const sim = new RealPlay('5-6', 1); sim.safe = false;
    const r = () => (sim.e as any).w5.rude;
    sim.stand(B.x0 - 40, B.y);
    for (let i = 0; i < 30 * 12 && sim.p.x < B.x1 - 60; i++) sim.frame({ right: true, down: true });
    for (let i = 0; i < 60 + t * 6; i++) sim.frame({ down: true });
    let hit = false; const go = (pad: any, until: () => boolean, max: number) => { for (let i = 0; i < max && !until() && !hit; i++) { sim.frame(pad); if (r().dozing || sim.p.hp < sim.p.maxHp) hit = true; } };
    go({ right: true, down: true }, () => sim.p.x >= stand, 60);
    go({}, () => r().view.tugs[2].phase !== 'in', 45);
    const asked = r().view.tugs[2].phase !== 'in';
    go({ left: true, down: true }, () => sim.p.x < B.x1 - 40, 60);
    for (let i = 0; i < 60; i++) { sim.frame({ down: true }); if (r().dozing || sim.p.hp < sim.p.maxHp) hit = true; }
    if (['back', 'out'].includes(r().view.tugs[2].phase)) out++;
    row.push(!asked ? '-' : hit ? 'x' : '.');
  }
  const str = row.join('');
  console.log(`${s}: he stands ${Math.round(d.x - stand)} px from the chest's middle; ${str}\n   (0.2 s apart; . asked Dot and back under, dry; x caught; - she was not asked) longest safe spell ${(Math.max(...str.split(/[x-]/).map((q) => q.length)) / 5).toFixed(1)} s; the drawer out in ${out}/40`);
}
