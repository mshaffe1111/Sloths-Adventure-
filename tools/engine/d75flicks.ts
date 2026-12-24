/**
 * 7-5's holes BY FLICK (DIRECT-63, for the lead): the shared hand (tools/difficulty/hand.ts), its habits untouched, but whatever it does goes through a real finger on the phone's own gesture reader
 * (touchRig.ts): the left thumb leans, the right one flicks up. How many of 200 fall, at which leap, and by how many px.
 *   npx tsx tools/engine/d75flicks.ts [--setting normal|easy] [--n 200] [--who sure,ordinary,child] [--hole 5] [--width 844|390]
 */
import { TouchRig, stroke } from '../../src/game/touchRig.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import * as hand from '../difficulty/hand.ts';
/* eslint-disable @typescript-eslint/no-explicit-any */
const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const s = arg('--setting', 'normal') as 'normal' | 'easy', n = Number(arg('--n', '200')), W = Number(arg('--width', '844')), Y = 300;
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
setDifficulty(s); void RealPlay;
for (const h of arg('--hole', '0,1,2,3,4,5,6').split(',').map(Number)) for (const who of arg('--who', 'sure,ordinary,child').split(',')) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
  const M: any = MARKS_75[s], spots = M.leaps[h], rig: any = new TouchRig(HALL75_TOY, 1, W), r = rig.r, short: Record<string, number[]> = {}; let last: [number, number] | null = null;
  let dir = 0, held = false, id = 10, left = -1, right = -1; const ax = W * 0.12, bx = W * 0.8;
  const lift = () => { if (right >= 0) { rig.push([{ t: 0, k: 'u', id: right, x: bx, y: Y - 110 }]); right = -1; } };
  r.e.pricedFall = () => { r.died = true; return true; };
  r.frame = (pad: any = {}) => {
    const d = pad.right && !pad.left ? 1 : pad.left && !pad.right ? -1 : 0;
    if (d !== dir) {
      if (!d) { rig.push([{ t: 0, k: 'u', id: left, x: ax + 52 * dir, y: Y }]); left = -1; }
      else { const at = left < 0 ? ax : ax + 52 * dir; if (left < 0) { left = id++; rig.push([{ t: 0, k: 'd', id: left, x: ax, y: Y }]); } rig.push([{ t: 1, k: 'm', id: left, x: (at + ax + 52 * d) / 2, y: Y }, { t: 9, k: 'm', id: left, x: ax + 52 * d, y: Y }]); }
      dir = d;
    }
    if (pad.press) { lift(); right = id++; rig.push(stroke(right, [[0, bx, Y], [28, bx, Y - 110]], false)); held = true; } else if (held && !pad.jump) { lift(); held = false; }
    if (r.safe) r.p.invincibleTimer = Math.max(r.p.invincibleTimer, 1e9);
    const y0 = r.p.y; rig.runFrames(1);
    // (how far from the near side of the next one he is as he drops past its top, if he then falls)
    for (const [i, q] of spots.entries()) if (i && y0 <= q.y && r.p.y > q.y && !r.p.grounded) { const w = i === spots.length - 1 ? 50 : 45, from = spots[i - 1].x, side = q.x > from ? 1 : -1, d2 = (q.x - side * w - r.p.x) * side; if (d2 > 0 && (r.p.x - from) * side > -45) last = [i, Math.round(d2)]; }
    if (r.p.grounded) last = null; if (r.died && last) { (short[last[0]] ??= []).push(last[1]); last = null; }
  };
  const res = (hand as any).cross(r, spots, who, s, n), mean = (a: number[]) => Math.round(a.reduce((x, z) => x + z, 0) / a.length);
  console.log(`${s} hole ${h + 1} ${who} by flick, ${W} px wide: ${res.fell + res.low + res.lost} of ${n} miss (${res.fell} fall, ${res.low} low, ${res.lost} lost) ${Object.entries(res.at).map(([k, v]) => `${k}: ${v}`).join(', ')}${Object.keys(short).length ? ' | short by, mean and most: ' + Object.entries(short).map(([k, v]) => `leap ${k}: ${mean(v)}, ${Math.max(...v)} px (${v.length})`).join('; ') : ''}`);
});
