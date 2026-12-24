/** 7-5's goodbye (DIRECT-63): he comes up the steps and stops at every spot of the two over his friends, looking either way, for 4 s. Do they lift their moss? npx tsx tools/engine/d75byes.ts [normal|easy] */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
const s = process.argv[2] === 'easy' ? 'easy' as const : 'normal' as const, M: any = MARKS_75[s], Z = M.sill;
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] }; setDifficulty(s);
const STEPS: Array<[number, number, number]> = [[-60, 80, 180], [-290, -100, 215], [70, 320, 295], [-50, 90, 505]];
withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
  for (const [a, z, up] of STEPS) for (const face of [-1, 1]) { const out: string[] = [];
    for (let at = a; at <= z; at += 32) {
      const r: any = new RealPlay(HALL75_TOY, 1), k = r.e.pieces.find((q: any) => q.kind === 'sentry'), go = pilot(M, {}); let f = 0;
      for (; f < 30 * 160; f++) { const w = { x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: k.halls, men: k.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) }; r.frame(go(w)); if (r.p.grounded && Math.abs(1000 - r.p.y - 130) < 4 && r.p.x > Z + 170) break; }
      // (up on the block beside the sill: from there he is set on the step, and his friends get their time to walk to the sill)
      for (let i = 0; i < 75; i++) r.frame({}); const said0 = k.log.some((q: any) => q.what === 'goodbye');
      r.stand(Z + at, 1000 - up); r.p.facing = face; let bye = -1; for (let i = 0; i < 120 && bye < 0; i++) { r.frame({}); if (k.log.some((q: any) => q.what === 'goodbye')) bye = i / 30; }
      out.push(`${at}:${said0 ? 'before' : bye < 0 ? 'NO' : bye.toFixed(1)}`);
    }
    console.log(`${s} step ${up} up, looks ${face < 0 ? 'left ' : 'right'}: ${out.join(' ')}`); }
});
