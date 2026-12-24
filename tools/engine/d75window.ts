/**
 * HOW WIDE IS THE FIRST LEAP OF EACH DARK HOLE FOR A PLAIN THUMB (DIRECT-63): he runs at the edge, one flick held 200 ms goes through the phone's own gesture reader (touchRig.ts) at x; does he land on the first
 * slab? Printed: the stretch of road, before the edge, where that flick works, in px and in ms of running; and what is left when he starts where a fall puts him back.   npx tsx tools/engine/d75window.ts [--setting easy] [--hold 200] [--again 400] (a second flick in the air, so many ms after the first)
 */
import { TouchRig, stroke } from '../../src/game/touchRig.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
/* eslint-disable @typescript-eslint/no-explicit-any */
const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const s = arg('--setting', 'normal') as 'normal' | 'easy', hold = Number(arg('--hold', '200')), again = Number(arg('--again', '0'));
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
setDifficulty(s);
withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
  const M: any = MARKS_75[s];
  if (process.argv.includes('--climb')) { // the steps after the last door: from each to the next, running from its far end, one flick (or two) at x: does he land on it?
    const Z = M.sill, S: Array<[number, number, number]> = [[0, 160, 60], [160, 560, 130], [-70, 90, 180], [-300, -90, 215], [60, 330, 295], [400, 560, 365], [170, 330, 440], [-60, 100, 505], [170, 560, 580]];
    S.slice(1).forEach(([a, z, up], i) => {
      const [a0, z0, up0] = S[i], dir = (a + z) / 2 > (a0 + z0) / 2 ? 1 : -1, edge = dir > 0 ? (i === 0 ? z0 : Math.min(z0, i === 1 ? z0 : z0)) : a0, ok: number[] = []; let n = 0;
      for (let before = 200; before >= -45; before -= 5) {
        if (before > z0 - a0 - 25) continue; n++;
        const rig: any = new TouchRig(HALL75_TOY, 1, 844), r = rig.r, e = r.e, p = e.player; r.safe = false; p.x = Z + (dir > 0 ? a0 + 12 : z0 - 12); p.y = 1000 - up0; p.vx = p.vy = 0; p.grounded = true; r.frame({});
        rig.push(stroke(1, dir > 0 ? [[0, 101, 304], [60, 153, 304]] : [[0, 101, 304], [60, 49, 304]], false)); let done = false, res = '';
        for (let q = 0; q < 200 && !res; q++) { if (!done && (p.x - (Z + edge)) * dir >= -before) { done = true; rig.push(stroke(2, [[0, 658, 280], [50, 658, 170], [hold, 658, 170]])); if (again) rig.push(stroke(3, [[again, 658, 280], [again + 50, 658, 170], [again + hold, 658, 170]])); } rig.run(1000 / 30); if (done && p.grounded && Math.abs(p.y - (1000 - up0)) > 6) res = Math.abs(p.y - (1000 - up)) < 6 ? 'lands' : 'low'; else if (done && q > 120) res = 'back'; }
        if (res === 'lands') ok.push(before);
      }
      const wide = ok.length * 5; console.log(`${s} step ${i + 1} (${up0} up) to ${i + 2} (${up} up), ${dir > 0 ? 'right' : 'left'}: ${dir > 0 ? a - z0 : a0 - z} px between them, ${up - up0} up; works from ${ok.length ? `${Math.max(...ok)} to ${Math.min(...ok)}` : 'NOWHERE'} px before the edge: ${wide} px, ${Math.round((wide / 285) * 1000)} ms`);
    }); return;
  }
  M.leaps.forEach((spots: any[], h: number) => {
    const edge = M.holes[h][0], to = spots[1], ok: number[] = [], why: Record<string, number> = {}; let back = 0;
    for (let before = 240; before >= -40; before -= 5) {
      const rig: any = new TouchRig(HALL75_TOY, 1, 390), r = rig.r, e = r.e, p = e.player; let fell = false;
      p.x = Math.max(edge - 420, h ? M.holes[h - 1][1] + 40 : 0, ...M.doors.map((q: any) => q.door + 60).filter((x: number) => x < edge)); p.y = spots[0].y; p.vx = p.vy = 0; r.frame({});
      const was = e.pricedFall.bind(e); e.pricedFall = (...a: any[]) => { fell = true; const q = was(...a); back = Math.round(edge - p.x); return q; };
      rig.push(stroke(1, [[0, 97, 658], [60, 149, 658]], false)); let done = false, res = 'nothing';
      for (let i = 0; i < 240 && res === 'nothing'; i++) {
        if (!done && p.x >= edge - before) { done = true; rig.push(stroke(2, [[0, 304, 608], [50, 304, 498], [hold, 304, 498]])); if (again) rig.push(stroke(3, [[again, 304, 608], [again + 50, 304, 498], [again + hold, 304, 498]])); }
        rig.run(1000 / 30); if (fell) res = 'fell'; else if (done && p.grounded && p.x > edge + 20) res = Math.abs(p.y - to.y) < 6 ? 'lands' : 'elsewhere';
      }
      if (res === 'lands') ok.push(before); else why[res] = (why[res] ?? 0) + 1;
    }
    const wide = ok.length ? Math.max(...ok) - Math.min(...ok) + 5 : 0;
    console.log(`${s} hole ${h + 1}: first slab ${to.x - edge} px on, ${spots[0].y - to.y} up; the flick works from ${ok.length ? `${Math.max(...ok)} to ${Math.min(...ok)}` : 'NOWHERE'} px before the edge: ${wide} px, ${Math.round((wide / 285) * 1000)} ms${ok.length * 5 < wide ? ' (WITH GAPS)' : ''}; a fall puts him ${back} px before the edge; else ${JSON.stringify(why)}`);
  });
});
