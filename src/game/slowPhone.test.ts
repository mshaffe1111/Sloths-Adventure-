/**
 * ON A SLOW PHONE A SHORT NUDGE IS A STEP TOO (ENG-W5D and the lead, 12-31). A phone that draws 15 or 8 pictures a second hands the game a whole nudge at once, "right" and "stop", and no step of the game ever saw it: of 200
 * nudges of 27 to 40 px 32 and 114 did nothing, of 17 to 26 px 126 and 168. Flicks, pulls and taps are kept by their own buffers. Now a side no step has heard stands for one, and no longer (a slow phone plays up to three in
 * a row); only where the pictures come late, only on the ground and in the air.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, type TouchEv } from './touchRig.ts';
import type { Platform, Vine } from './types.ts';

const Y = 3000, floor = { id: 1, x: 0, y: Y, width: 90000, height: 600, type: 'solid' } as unknown as Platform, vine = { id: 3, x: 6000, topY: Y - 900, bottomY: Y - 100, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' } as unknown as Vine;
const rigs = [390, 844].map((w) => { const r = new TouchRig('3-5', 1, w); r.r.bare([floor], [vine], []); return r; });
let seed = 7; const rnd = (a: number, b: number) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
const line = (x: number, dx: number, dy: number, ms: number): TouchEv[] => { const e: TouchEv[] = [{ t: 0, k: 'd', id: 1, x, y: 500 }]; for (let t = 9; t < ms + 9; t += 9) { const u = Math.min(1, t / ms); e.push({ t: Math.min(t, ms), k: 'm', id: 1, x: x + dx * u, y: 500 + dy * u }); } e.push({ t: ms + 6, k: 'u', id: 1, x: x + dx, y: 500 + dy }); return e; };
/** what the steps of the game saw of one stroke: in how many a side was held, what was said, and how far he went */
function sees(r: TouchRig, e: TouchEv[], gap: number, at: 'ground' | 'air' | 'top') {
  const E = r.r.e as unknown as { update(dt: number): void }; r.slow = null; r.clear(); r.p.climbing = false; r.p.vx = 0; r.r.stand(4000, Y); r.run(500);
  if (at === 'air') { r.p.y = Y - 900; r.p.grounded = false; r.p.vy = 0; r.run(100); } if (at === 'top') { r.r.climb(vine, vine.topY! + 4); r.run(200); }
  let q = Math.round(rnd(0, 40)); r.slow = gap ? () => { q = (q * 37 + 11) % 41; return gap * (0.9 + q / 200); } : null; r.run(260); r.said.length = 0; const x = r.p.x, y = r.p.y; let held = 0; const u = E.update; E.update = function (this: unknown, dt: number) { u.call(E, dt); if (r.input.state.left || r.input.state.right) held++; }; r.push(e); r.run(e[e.length - 1].t + 420); E.update = u; r.slow = null;
  const says = r.said.filter((w) => w.what === 'move'), whole = says.length === 2 && says[0].t === says[1].t; /* (said and over in the same moment: all of it between two pictures) */
  return { held, whole, said: r.words().some((w) => /^move:(left|right)/.test(w)), dx: r.p.x - x, dy: r.p.y - y, on: r.p.climbing };
}
const sides = (w: number) => [w * 0.27, w * 0.72];
test('a nudge of 17 to 40 px is heard, on the ground and in the air, with either thumb, on 15 and on 8 pictures a second, and it goes the way it was made', () => {
  const bad: string[] = [];
  for (const gap of [1000 / 15, 125]) for (const at of ['ground', 'air'] as const) for (const r of rigs) for (const x of sides(r.width)) for (let k = 0; k < 20; k++) { const d = rnd(17, 40) * (k % 2 ? 1 : -1), ms = rnd(40, 160), s = sees(r, line(x, d, rnd(-4, 4), ms), gap, at); if (s.said && (!s.held || s.dx * d <= 0)) bad.push(`${at}, ${Math.round(1000 / gap)} a second, ${Math.round(d)} px in ${Math.round(ms)} ms: ${s.held} steps, ${s.dx.toFixed(1)} px`); }
  assert.deepEqual(bad.slice(0, 6), [], `${bad.length} of 320`);
});
test('and for one step, no longer: a nudge over before any step came takes him no further than a quick phone\'s', () => {
  const far: number[] = [], quick: number[] = []; for (const r of rigs) for (const x of sides(r.width)) for (let k = 0; k < 15; k++) { const e = line(x, 24 * (k % 2 ? 1 : -1), 0, 50); quick.push(Math.abs(sees(r, e, 0, 'ground').dx)); const s = sees(r, e, 125, 'ground'); if (!s.whole) continue; assert.equal(s.held, 1); far.push(Math.abs(s.dx)); }
  assert.ok(far.length > 20, `${far.length}`); assert.ok(Math.max(...far) <= Math.max(...quick) + 0.01, `${Math.max(...far)} and ${Math.max(...quick)}`);
});
test('at a vine\'s top, where a side takes him out over it, a nudge does nothing it does not do on a quick phone; and a tap that slid is a tap, no step', () => {
  for (const r of rigs) for (const x of sides(r.width)) for (let k = 0; k < 10; k++) { const s = sees(r, line(x, 24 * (k % 2 ? 1 : -1), 0, 50), 125, 'top'); assert.ok(s.on && Math.abs(s.dx) < 1 && Math.abs(s.dy) < 1, `${s.dx}, ${s.dy}`); }
  for (const r of rigs) for (const x of sides(r.width)) for (let k = 0; k < 10; k++) { const s = sees(r, line(x, rnd(-6, 6), rnd(-6, 6), 60), 125, 'ground'); assert.equal(s.held, 0); }
});
test('AT AN EDGE (the lead, 12-31) a nudge that a slow phone now hears never walks him off where the same nudge on a quick phone would not', () => {
  const shelf = { id: 1, x: 3000, y: Y, width: 1000, height: 60, type: 'solid' } as unknown as Platform, bad: string[] = []; let heard = 0;
  for (const w of [390, 844]) {
    const r = new TouchRig('3-5', 1, w); r.r.bare([shelf], [], []);
    const falls = (from: number, e: TouchEv[], gap: number, wait: number) => { r.slow = null; r.clear(); r.p.vx = r.p.vy = 0; r.r.stand(from, Y); r.run(400 + wait); if (!r.p.grounded) return null; let q = wait; r.slow = gap ? () => { q = (q * 37 + 11) % 41; return gap * (0.9 + q / 200); } : null; r.run(260); r.said.length = 0; r.push(e); r.run(e[e.length - 1].t + 500); r.slow = null; const m = r.said.filter((z) => z.what === 'move'); return { off: !r.p.grounded || r.p.y > Y + 4, whole: m.length === 2 && m[0].t === m[1].t }; };
    // (where he just still stands, to half a pixel; then every place up to 14 px in from there)
    let edge = 4000; while (falls(edge, [{ t: 0, k: 'd', id: 1, x: 100, y: 500 }, { t: 5, k: 'u', id: 1, x: 100, y: 500 }], 0, 0) !== null && edge < 4060) edge += 0.5; edge -= 0.5;
    for (let d = 0; d <= 14; d += 1) for (const px of [18, 24, 32, 40]) for (const ms of [50, 90]) {
      const e = line(w * 0.4, px, 0, ms), quick = [0, 5, 10, 15, 20, 25, 30].some((k) => falls(edge - d, e, 0, k)?.off);
      for (const gap of [1000 / 15, 125]) for (const k of [0, 9, 21]) { const s = falls(edge - d, e, gap, k); if (!s?.whole) continue; heard++; if (s.off && !quick) bad.push(`${w}: ${d} px from the edge, ${px} px in ${ms} ms, ${Math.round(1000 / gap)} a second`); }
    }
  }
  assert.ok(heard > 200, `${heard}`); assert.deepEqual(bad.slice(0, 8), [], `${bad.length} of ${heard}`);
});
