/**
 * 7-9 PLAYED WHOLE, from the first step to the opened eyes (ENG-BOTS2, for the tests that ask how long a level is): DIRECT-59's two hands, the one that knows the halls (hall.test.ts `good`) and the one
 * on the brow (brow.test.ts `play`), one after the other, by the shared hand's lateness (hand.ts HANDS). It knows every hall; how long somebody looks for the way it cannot say.
 *   npx tsx tools/difficulty/hall79Hand.ts [normal|easy] [sure|ordinary|child] [seed]
 */
import { pathToFileURL } from 'node:url';
import '../../src/game/headlessDom.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { DT } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { hallsToyLayout, LEVEL_79_TOY } from '../../src/game/direct/hallHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { colAt, hisPiece, left, walkRun, wayAt, wayOut, type HallRow, type HallRun } from '../../src/game/hall.ts';
import { shaft } from '../../src/game/hallPalm.ts';
import { breathOf, BROW, gripAt, levelAt, levelOf, PARTS } from '../../src/game/brow.ts';
import type { HallPiece } from '../../src/game/pieces/hallPiece.ts';
import { HABITS, HANDS, type Who } from './hand.ts';

/** the next step of one who knows this hall: on to the next piece with the three behind him, stand, hop if it lies still; then out. null: he is stuck */
function next(h: HallPiece, r: HallRow, s: HallRun, x: number, vx: number): Pad | null {
  if (h.palms.alone(s)) {
    // (down on a lower floor by himself: on to the hand under the hole he came through, and still)
    const f = h.palms.f, q = h.palms.list.find((o) => o.ph === 'lies' && o.from === f);
    if (!q) return null;
    const [a, b] = shaft(r, q.c), to = (a + b) / 2, d = Math.sign(to - x);
    if (Math.abs(to - x) < 12) return {};
    return { right: d > 0, left: d < 0, ...(colAt(r, x + d * 26) !== q.c && wayAt(r, { ...s, g: f }, x + d * 26) === null ? { press: true, jump: true } : {}) };
  }
  const go = (to: number): Pad => ({ right: x < to - 4, left: x > to + 4 }), out = wayOut(r, s.pieces, s.g, x), k = out?.next ?? null, [a, b] = walkRun(r, s.pieces, s.g, x), them = s.three[0].x, [c, d] = walkRun(r, s.pieces, s.g, them);
  // (over a hole from them: back to them, through it if need be)
  if (c !== a || d !== b) return go(them);
  if (!out) return null;
  // (up the stair behind the wall, while somebody is left up there to ride)
  if (r.stair && s.g === r.floors - 1 && out.rides) return { right: true };
  if (k === null) return r.out[0] < 0 ? { left: true } : { right: true };
  const on = hisPiece(r, s, x), to = left(k) + 95 + (them < left(k) + 95 ? 12 : -12);
  if (on?.c === k && Math.abs(x - to) <= 8 && Math.abs(vx) < 20) return s.three.every((q) => colAt(r, q.x) === k && !q.goes) && (!on.armed || s.first === k) ? { press: true, jump: true } : {};
  return go(to);
}
/** on the brow: how far off he guesses the right place, and how long before the hand he sets off (s) */
const OFF: Record<Who, { off: number; lead: number }> = { sure: { off: 18, lead: 0.9 }, ordinary: { off: 45, lead: 0.5 }, child: { off: 75, lead: 0.2 } };

export function play79(setting: Setting, who: Who, seed: number, cap = 900): { done: boolean; at: string } {
  const sim: RealPlay = chairToy(LEVEL_79_TOY, hallsToyLayout, setting), e = sim.e as unknown as { pieces: Array<{ kind: string }>; exitOn: boolean }, h = e.pieces.find((q) => q.kind === 'hall') as unknown as HallPiece, p = sim.p, late = HANDS[who].late;
  let z = seed * 7919 + 13; const rnd = () => (z = (Math.imul(z, 1664525) + 1013904223) >>> 0) / 4294967296, end = (at: string, done = false) => ({ done, at: `${at} (x ${Math.round(p.x)}, y ${Math.round(p.y)})` });
  // ── the halls. After every ride, and in every new hall, he looks first
  let t = 0, look = 0, busy = false, was = -1;
  for (; t < cap && !h.brow!.log.length && !e.exitOn; t += DT) {
    const r = h.rows[h.now], s = h.runs[h.now], x = p.x - r.x, rides = !!s.ride || !!h.palms.lifts;
    if ((busy && !rides) || was !== h.now) look = t + HABITS.see + rnd() * late;
    busy = rides; was = h.now;
    if (!p.grounded) { sim.frame({ jump: true }); continue; }
    if (rides || t < look) { sim.frame({}); continue; }
    const last = h.now === h.rows.length - 1 && !!wayOut(r, s.pieces, s.g, x) && wayOut(r, s.pieces, s.g, x)!.next === null && x > left(r.cols.length), pad = last ? { right: p.x < h.brow!.at.x - 8 } : next(h, r, s, x, p.vx);
    if (!pad) return end(`hall ${h.now + 1}: no way on`);
    sim.frame(pad);
  }
  if (!h.brow!.log.length) return end(`hall ${h.now + 1}`);
  // ── the brow
  const room = h.brow!, H = OFF[who], g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, saw: Array<[number, number]> = [];
  let n = -1, aim = 0, err = 0, skill = 1, lost = 0, moving = 0;
  for (; t < cap && !room.run.done; t += DT) {
    const s = room.run, x = p.x - room.at.x, side = s.three.reduce((a, q) => a + Math.sign(q.x - x), 0) > 0 ? 1 : -1, b = breathOf(s);
    saw.push([s.t, s.tilt]);
    while (saw.length > 1 && saw[1][0] <= s.t - HABITS.see - late / 2) saw.shift();
    const tilt = saw[0][1];
    if (s.lost > lost) { lost = s.lost; skill *= 0.6; n = -1; }
    if (s.part && s.n !== n && s.part.t > b - H.lead) { n = s.n; err = g() * H.off * skill; aim = levelAt(n, -PARTS[n][1]) + err; }
    // (before the hand comes: to where it is level without one)
    if (s.part && s.part.t < b - H.lead && n !== s.n) aim = side < 0 ? 48 : -48;
    if (s.part && s.part.t > b + 0.5 && n === s.n && s.y > s.n * BROW.notch + 6) { aim = levelAt(n, side, gripAt(s) + 30 * late) + err; err += (-tilt * 110 * DT) / 0.5; } else if (s.part && s.part.t > b + 0.5 && Math.abs(tilt) > levelOf(s) * 0.8) aim += (-tilt * 110 * DT) / 0.35;
    aim = Math.max(-BROW.edge, Math.min(BROW.edge, aim));
    const m = aim - x, dir = s.back > 0 ? 0 : Math.abs(m) < (moving ? 6 : 24) ? 0 : Math.sign(m);
    moving = dir;
    sim.frame({ left: dir < 0, right: dir > 0 });
  }
  if (!room.run.done) return end('the brow');
  for (let k = 0; k < 40 / DT && !e.exitOn; k++) sim.frame({});
  return end('the end', e.exitOn);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(play79((process.argv[2] ?? 'normal') as Setting, (process.argv[3] ?? 'ordinary') as Who, Number(process.argv[4] ?? 1)));
