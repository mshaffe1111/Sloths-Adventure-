/**
 * A PULL DOWN DUCKS HIM, ANY THUMB, AT ONCE (ENG-W5D, 12-30; Matt on 9-3: "it doesn't allow me to get down there in time"). In the game as it was a quick pull on the right half said duck and no duck in one breath, as the
 * finger lifted: on 100 levels 10 pulls of 796 ducked him, and of the thumb that ran him 12. How it is on every level: tools/qa/duckEverywhere.ts; that nothing else has changed: tools/qa/sameThumbs.ts.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, type TouchEv } from './touchRig.ts';
import { strokes } from '../../tools/qa/strokeTable.ts';
import type { Platform, Rope, Vine } from './types.ts';

const Y = 2000, floor = { id: 1, x: 0, y: Y, width: 9000, height: 600, type: 'solid' } as unknown as Platform, rope = { id: 9, x0: 3000, x1: 3600, y: Y - 360, sag: 0 } as unknown as Rope;
/** a finger through these legs [ms, dx, dy], a report every 12 ms; a phone keeps its first 15 px back */
function way(id: number, x: number, legs: Array<[number, number, number]>, from = 0): TouchEv[] {
  const out: TouchEv[] = [{ t: from, k: 'd', id, x, y: 560 }]; let t = from, px = x, py = 560, free = false;
  for (const [ms, dx, dy] of legs) { const t0 = t; for (t += 12; t < t0 + ms + 6; t += 12) { const u = Math.min(1, (t - t0) / ms), nx = px + dx * u, ny = py + dy * u; free ||= Math.hypot(nx - x, ny - 560) >= 15; if (free) out.push({ t, k: 'm', id, x: nx, y: ny }); } t = t0 + ms; px += dx; py += dy; }
  out.push({ t: t + 4, k: 'u', id, x: px, y: py }); return out;
}
const ledge = { id: 2, x: 6000, y: Y - 700, width: 300, height: 24, type: 'solid' } as unknown as Platform, tree = { id: 5, x: 6326, topY: Y - 710, bottomY: Y - 80, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' } as unknown as Vine;
const rigs = [390, 844].map((w) => { const r = new TouchRig('3-5', 1, w); r.r.bare([floor, ledge], [tree], [rope]); return r; });
/** he does it on both phones: when he is down first, from the start of the last stroke (ms), and for how long; null: not at all */
function does(evs: (w: number) => TouchEv[], at = 0): Array<{ first: number; long: number } | null> {
  return rigs.map((r) => { r.clear(); r.p.hanging = r.p.climbing = false; r.r.stand(900, Y); r.run(400); const t0 = r.now, e = evs(r.width); let first = NaN, long = 0; r.push(e); r.run(Math.max(...e.map((q) => q.t)) + 900, () => { if (r.p.ducking) { if (Number.isNaN(first)) first = r.now - t0 - at; long += 1000 / 30; } }); return Number.isNaN(first) ? null : { first, long }; });
}
const R = (w: number) => w * 0.7, L = (w: number) => w * 0.3, RUN: Array<[number, number, number]> = [[90, 44, 0], [500, 0, 0]];

for (const q of strokes(200, 'duck|pull down|pulls down')) test(q.name, () => {
  if (!q.meant) assert.equal(q.bad, 0, `${q.bad} of ${q.n}`);
  else assert.ok(q.bad <= (/quick flick up as far/.test(q.name) ? 45 : 1), `${q.bad} of ${q.n} lost`);
});
test('40 px in 0.12 s, with either thumb, the second one or the one that runs him: he is down within 0.14 s of its start, and up again by himself', () => {
  for (const [name, evs, at] of [['right', (w: number) => way(1, R(w), [[120, 0, 40]]), 0], ['left', (w: number) => way(1, L(w), [[120, 0, 40]]), 0], ['the other thumb', (w: number) => [...way(1, L(w), [...RUN, [900, 0, 0]]), ...way(2, R(w), [[120, 0, 40]], 500)], 500], ['the running thumb', (w: number) => way(1, L(w), [...RUN, [120, 0, 40], [60, 0, 0]]), 590]] as const)
    for (const d of does(evs as (w: number) => TouchEv[], at)) assert.ok(d && d.first <= 145 && d.long >= 300 && d.long <= 700, `${name}: ${JSON.stringify(d)}`);
});
test('50 px in 90, 200 and 260 ms, and in 320 with a thumb that does not run him, lifted at once or held, with every thumb, on a page that hears of it every 12 ms or only every 45 (the lead, 12-30): he ducks', () => {
  const bad: string[] = [];
  for (const every of [12, 45]) for (const [name, id, at] of [['right', 1, 0], ['left', 1, 0], ['the other thumb', 2, 500], ['the running thumb', 1, 590]] as const) for (const ms of [90, 200, 260, ...(name === 'the running thumb' ? [] : [320])]) for (const hold of [0, 400]) {
    const evs = (w: number): TouchEv[] => { const from = name === 'left' ? L(w) : name === 'the running thumb' ? L(w) + 44 : R(w), e: TouchEv[] = at ? way(1, L(w), [...RUN, ...(name === 'the running thumb' ? [] : [[1500, 0, 0] as [number, number, number]])]) : [{ t: 0, k: 'd', id: 1, x: from, y: 560 }]; if (name === 'the running thumb') e.pop(); if (id === 2) e.push({ t: at, k: 'd', id, x: from, y: 560 });
      for (let t = every; t < ms + every; t += every) e.push({ t: at + Math.min(ms, t), k: 'm', id, x: from, y: 560 + 50 * Math.min(1, t / ms) }); e.push({ t: at + ms + hold + 3, k: 'u', id, x: from, y: 610 }); return e.sort((a, b) => a.t - b.t); };
    does(evs, at).forEach((d, k) => { if (!d) bad.push(`${name}, ${ms} ms, ${hold ? 'held' : 'lifted'}, every ${every} ms, ${k ? 'sideways' : 'upright'}`); });
  }
  assert.deepEqual(bad, []);
});
test('down a little less, and off, is a pull too, however long it lay there first; 24 px are none', () => {
  for (const lies of [0, 120, 250]) for (const d of does((w) => way(1, R(w), [[90, 0, 31], [lies || 1, 0, 0]]))) assert.ok(d, `31 px, lies ${lies} ms`);
  for (const d of does((w) => way(1, R(w), [[90, 0, 24], [60, 0, 0]]))) assert.equal(d, null);
});
test('A THUMB THAT RUNS HIM AND SAGS pulls nothing, how far it may sag; nor one that turns him in an arc, comes home from its flick up, or lands and settles', () => {
  const none: Array<[string, (w: number) => TouchEv[]]> = [];
  for (const px of [20, 30, 40, 60, 80]) for (const v of [0.05, 0.1, 0.15]) none.push([`sags ${px} px, ${v} px/ms`, (w) => way(1, L(w), [...RUN, [px / v, 5, px], [300, 0, 0]])]);
  for (const down of [30, 60, 100]) for (const over of [0.6, 0.9]) none.push([`turns, ${down} px down`, (w) => way(1, L(w) + 40, [...RUN, [120, -down * over, down], [90, -60, 0], [400, 0, 0]])]);
  for (const up of [50, 90]) for (const more of [0, 30]) none.push([`home from ${up} px up, and ${more} more`, (w) => way(1, L(w), [...RUN, [100, 8, -up], [40, 0, 0], [110, -6, up + more], [300, 0, 0]])]);
  none.push(['flicks up 60 px, and comes home 50 px deeper', (w) => way(1, L(w), [...RUN, [100, 0, -60], [40, 0, 0], [130, 0, 110], [300, 0, 0]])]);
  none.push(['runs him, and goes out and back as it rolls down 40 px', (w) => way(1, L(w), [...RUN, [50, -11, 20], [50, 11, 20], [300, 0, 0]])]);
  none.push(['runs him, and sinks 41 px in 0.16 s', (w) => way(1, L(w), [...RUN, [164, 0, 41], [300, 0, 0]])]);
  none.push(['lands, sets out to one side, down, and turns to the other', (w) => way(1, L(w), [[70, -22, 14], [60, 14, 26], [300, 0, 0]])]);
  none.push(['lands, settles 22 px, runs him', (w) => way(1, L(w), [[160, 0, 0], [80, 3, 22], [120, 50, 4], [500, 0, 0]])]);
  // (what is asked is the quick pull: the slow slide down, 42 and running 61 px from its anchor, ducks him in some of these arcs as it always did)
  const bad = none.filter(([, e]) => rigs.some((r) => { r.clear(); r.r.stand(900, Y); r.run(400); r.said.length = 0; const q = e(r.width); r.push(q); r.run(Math.max(...q.map((z) => z.t)) + 200); return r.words().includes('pull'); })).map(([n]) => n); assert.deepEqual(bad, []);
});
test('a thumb that lands, settles further than that, and runs him: he is up again as he sets out', () => {
  for (const d of does((w) => way(1, L(w), [[160, 0, 0], [90, 2, 42], [90, 60, 0], [600, 0, 0]]))) assert.ok(!d || d.long <= 235, JSON.stringify(d));
});
test('its way back up is no hop; a flick from down there is', () => {
  const hops = (legs: Array<[number, number, number]>) => rigs.map((r) => { r.clear(); r.r.stand(900, Y); r.run(400); let up = false; const e = way(1, R(r.width), legs); r.push(e); r.run(e[e.length - 1].t + 500, () => { up ||= !r.p.grounded; }); return up; });
  for (const px of [40, 60, 90]) for (const back of [90, 160]) assert.deepEqual(hops([[110, 0, px], [back, 0, -px]]), [false, false], `${px} px down and back in ${back} ms`);
  assert.deepEqual(hops([[110, 0, 40], [250, 0, 0], [110, 0, -95]]), [true, true]);
});
test('off a rope he lets go, with any thumb', () => {
  for (const r of rigs) for (const x of [R, L]) { r.clear(); r.r.hang(rope, 3300, Y - 260); r.run(500); assert.ok(r.p.hanging); r.push(way(1, x(r.width), [[120, 0, 45]])); let at = NaN; const t0 = r.now; r.run(500, () => { if (Number.isNaN(at) && !r.p.hanging) at = r.now - t0; }); assert.ok(at <= 160, `${at}`); }
});
test('and he holds it as long as his finger lies where it pulled to', () => {
  for (const d of does((w) => way(1, R(w), [[110, 0, 45], [1400, 0, 0]]))) assert.ok(d && d.long >= 1300, JSON.stringify(d));
});
test('at a climb that hangs from where he stands the pull takes it, as a slide down always did, and he is no longer down', () => {
  for (const r of rigs) for (const x of [R, L]) { r.clear(); r.p.hanging = r.p.climbing = false; r.r.stand(6290, Y - 700); r.run(400); r.push(way(1, x(r.width), [[120, 0, 50]])); let took = false; r.run(900, () => { took ||= r.p.climbing; }); assert.ok(took, 'he takes it'); assert.equal(r.p.climbing && !!r.p.ducking, false, 'he hangs there ducked'); }
});
