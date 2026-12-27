/** THE CHILD WHO RUNS ON at 7-5's end (DIRECT-63; the lead, 12-24: "most children run on, and it is what 7-5 is about"): whole engine plays at a real phone's size; he never stops after the third door. Do his friends say
 *  goodbye, where is he then, and is each of them in the picture while his own moss is up (70 % of that time, or he does not count as seen)?
 *    npx tsx tools/engine/d75runner.ts [--n 12] [--stops 4] (he stands so long over them instead)     exit 1 if fewer than 9 in 10 see it, or if they do it twice */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { GameEngine } from '../../src/game/engine.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
const arg = (k: string, d: number) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; }, n = arg('--n', 12), stops = arg('--stops', 0); let bad = 0;
for (const [shape, W, H] of [['upright', 390, 844], ['sideways', 844, 390]] as const) for (const s of ['normal', 'easy'] as const) { setDifficulty(s); const M: any = MARKS_75[s]; let out = 0, ever = 0, saw = 0, twice = 0; let two = 0; const where: string[] = [], time: number[] = [], least: number[] = []; let view = '';
  for (let k = 0; k < n; k++) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    let seed = 11 + k * 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, r: any = new RealPlay(HALL75_TOY, 1), e = r.e, q = e.pieces.find((z: any) => z.kind === 'sentry'), go = pilot(M, { looks: stops, sloppy: 0.02 + 0.1 * rnd(), rnd } as any); r.safe = false;
    e.canvas.getBoundingClientRect = () => ({ width: W, height: H, left: 0, top: 0, right: W, bottom: H }); e.updateCamera = (GameEngine.prototype as any).updateCamera.bind(e); e.introT = 0; e.resizeCanvas(); /* (RealPlay plays with the camera off: here the picture is the question) */ view = `${Math.round(e.camera.viewportWidth)} x ${Math.round(e.camera.viewportHeight)}`;
    let T = 0, done = false, said = -1, open = -1; const up: number[] = [], seen: number[] = [];
    while (T < 260 && !done) {
      r.frame(go({ x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: q.halls, men: q.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) })); T += 1 / 30; if (open < 0 && q.halls[2].open) open = T;
      if (said < 0 && q.log.some((z: any) => z.what === 'goodbye')) { said = T; where.push(`${Math.round(1000 - r.p.y)}`); time.push(T - open); }
      // (each of them by himself: is he in the picture while his own moss is up?)
      if (said >= 0 && T <= said + 3) { const v = e.camera; q.men.men.filter((m: any) => m.row.comes).forEach((m: any, i: number) => { if (m.moss < 0.15) return; up[i] = (up[i] ?? 0) + 1; if (m.x > v.x + 8 && m.x < v.x + v.viewportWidth - 8 && m.y - 80 > v.y && m.y - 34 < v.y + v.viewportHeight) seen[i] = (seen[i] ?? 0) + 1; }); }
      done = Math.abs(r.p.x - M.exit.x) < 60 && Math.abs(r.p.y - M.exit.floor) < 8;
    }
    if (done) out++; if (said >= 0) ever++; const part = up.map((u, i) => (seen[i] ?? 0) / u); if (part.length === 3) { least.push(Math.min(...part)); if (Math.min(...part) >= 0.7) saw++; if (part.filter((z) => z >= 0.7).length >= 2) two++; } if (q.log.filter((z: any) => z.what === 'goodbye').length > 1) twice++;
  });
  if (saw < n * 0.9 || twice || out < n) bad++; time.sort((a, b) => a - b);
  console.log(`${shape} (${view} px of world), ${s}, ${stops ? `he stops ${stops} s` : 'he runs on'}: out ${out} of ${n}; goodbye ${ever}, all three seen ${saw}, two or more ${two}${least.length ? ` (the worst one seen ${Math.round(Math.min(...least) * 100)} % of his)` : ''}${twice ? `, TWICE in ${twice}` : ''}${time.length ? `; ${time[0].toFixed(1)} to ${time.at(-1)!.toFixed(1)} s after the door opens, he is then ${[...new Set(where)].join('/')} px up` : ''}`);
}
process.exit(bad ? 1 : 0);
