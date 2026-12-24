/** THE GOODBYE AT 7-5's SILL, SPOT BY SPOT (DIRECT-63): his three friends stand before the sill; he comes up the steps over them and stops. On each step, every 15 px of it, looking left or right, 5 s: do they say
 *  goodbye?   npx tsx tools/engine/d75bye.ts [normal|easy]     exit 1 if on the slab over them (the 4th step) there is a spot where they never do */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
const STEPS: Array<[string, number, number, number]> = [['1st step, 60 up', 0, 160, 60], ['2nd, 130 up', 160, 560, 130], ['3rd, 180 up', -70, 90, 180], ['4th, 215 up, over them', -300, -90, 215], ['5th, 295 up', 60, 330, 295]]; let bad = 0;
for (const s of ['normal', 'easy'] as const) if (!process.argv[2] || process.argv[2] === s) { setDifficulty(s); const M: any = MARKS_75[s];
  withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    const r: any = new RealPlay(HALL75_TOY, 1), k = r.e.pieces.find((q: any) => q.kind === 'sentry'), go = pilot(M, { looks: 0 } as any); r.safe = false; let T = 0;
    // (he plays to the third door; then he waits on the first step till all three stand at the sill)
    while (T < 260 && !(r.p.x > M.sill + 40)) { r.frame(go({ x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: k.halls, men: k.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) })); T += 1 / 30; }
    const put = (x: number, up: number, f: number) => Object.assign(r.p, { x, y: 1000 - up, vx: 0, vy: 0, grounded: true, facing: f, hp: 5 });
    const men = () => k.men.men.filter((m: any) => m.row.comes); for (let i = 0; i < 400; i++) { put(M.sill + 400, 130, 1); r.frame({}); }
    console.log(`${s}: his friends stand at ${men().map((m: any) => Math.round(m.x - M.sill)).join(', ')} px from the sill`);
    for (const [name, a, z, up] of STEPS) for (const f of [1, -1]) { const no: number[] = [], yes: number[] = [];
      for (let q = a + 10; q <= z - 10; q += 15) {
        // (away from them all, their hats down again: as if he only now came there)
        for (let i = 0; i < 160; i++) { put(M.sill + 520, 580, 1); r.frame({}); } k.bye = false; k.looks = 0; const n = k.log.filter((e: any) => e.what === 'goodbye').length;
        put(M.sill + q, up, f); for (let i = 0; i < 150; i++) { r.frame({}); r.p.facing = f; } (k.log.filter((e: any) => e.what === 'goodbye').length > n ? yes : no).push(q);
      }
      if (name.startsWith('4th') && no.length) bad++; console.log(`  ${name}, he looks ${f > 0 ? 'right' : 'left '}: goodbye at ${yes.length} of ${yes.length + no.length} spots${no.length ? `; NOT from ${no.join(' ')}` : ''}`);
    }
  });
}
process.exit(bad ? 1 : 0);
