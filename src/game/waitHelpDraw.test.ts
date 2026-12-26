/**
 * ENG-WAITHELP, SHOW THE PLACE (w4Kit.ts WAIT_CUE, stepWaitCue, dotWaitAt, dotAtKnot `waiting`; w4Play.ts drawKnot, drawSpotMark): every
 * World 4 wait place has the glowing mark (drawSpotMark, the knot spot's own), and Dot waits AT the place once he has kept still off it 2 s.
 * Drawn onto a recording context. RED on a base without the change (these exports are new).
 *   row 1  a knot on a net: its spot's mark (as before); Dot waits just over the spot's mark, rising to his head as he asks
 *   row 2  the tangle: while she is caught the mark is at his place beside her (it had none), not at the knot's spot
 *   row 3  a knot over the ground: its spot's mark (as before); Dot waits just over it
 *   row 4  a frond: its spot has the mark (it had none), fading once it unrolls, none while it is shaded; Dot waits just over it
 * The buds and the mist bands are NOT changed (the lead's ruling): a bud's painted pad is the place, and the mist's settle glow is on the
 * ledge itself.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { drawFrondDot, drawFrondSpot, drawKnot } from './w4Play.ts';
import type { PatienceSpot } from './patience.ts';
import { CAUGHT, DOT_HELP, KNOT_MARK_FADE, WAIT_CUE, WAIT_LINE, besideDot, besidePlace, caughtAt, nearSpot, dotAskAt, dotAtKnot, dotWaitAt, knotSpotX, knotWaitKind, newWaitCue, stepWaitCue, type DotKnot } from './w4Kit.ts';

/** a context that records each ellipse (its middle and the alpha it was drawn at) and each Dot frame drawn (drawImage) */
function recorder() {
  const ellipses: Array<{ x: number; y: number; rx: number; alpha: number }> = [];
  const ctx = new Proxy({ strokeStyle: '', fillStyle: '', globalAlpha: 1, lineWidth: 1, lineCap: 'butt' } as Record<string, unknown>, {
    get(o, k) {
      if (k in o) return o[k as string];
      if (k === 'ellipse') return (x: number, y: number, rx: number) => ellipses.push({ x, y, rx, alpha: Number(o.globalAlpha) });
      if (k === 'createRadialGradient') return () => ({ addColorStop() {} });
      return () => undefined;
    },
    set(o, k, v) { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, ellipses };
}

/** 4-5's first knot as laid (j3-scan.txt): on net 2's mesh, his spot 2640..2720, feet 3430 */
const K1: DotKnot = { x: 2880, y: 3132, x0: 2640, x1: 2720, ground: 3430, releases: { kind: 'net', id: 3 }, mesh: true };

/** 4-5's tangle as laid (j3-scan.txt): a snag knot whose spot is on the floor at the net's foot */
const K2: DotKnot = { x: 12960, y: 2060, x0: 12900, x1: 12980, ground: 2300, releases: { kind: 'net', id: 14 }, mesh: true, snag: true };
/** 4-9's first knot (a vine's, over the ground) */
const K3: DotKnot = { x: 7384, y: 2945, x0: 7340, x1: 7428, ground: 3244, releases: { kind: 'vine', id: 2 } };
/** 4-3's first frond */
const F: PatienceSpot = { kind: 'frond', x0: 980, x1: 1100, y: 1500, fill: 4, platformId: 20, dir: 1 };
const st0 = { level: 0, stillFor: 0, done: false, lift: 0 };

test("the words are the lead's, one row each in dotLinesData.ts", () => {
  assert.equal(WAIT_LINE.netKnot, 'Not there! Hang still on the glowing spot.');
  assert.equal(WAIT_LINE.tangle, 'Over here! Hang still right beside me.');
  assert.equal(WAIT_LINE.groundKnot, 'Not there! Stand still on the glowing spot.');
  assert.equal(WAIT_LINE.frond, 'Stand still right here, by the frond.');
});

test('which wait a knot is in: a net knot while tied; never a far knot (the tear has its own cue)', () => {
  assert.equal(knotWaitKind(K1, 'tied'), 'netKnot');
  assert.equal(knotWaitKind({ ...K1, timed: true }, 'tied'), 'netKnot', 'a timed net knot too');
  assert.equal(knotWaitKind(K1, 'flying'), null, 'once she has gone, no wait');
  assert.equal(knotWaitKind({ ...K1, from: { x: 1, y: 1 } }, 'tied'), null, 'a far knot: the tear says where');
  assert.equal(knotWaitKind(K2, 'tied'), 'netKnot', 'the tangle\'s knot, before she is caught, as any net knot');
  assert.equal(knotWaitKind(K2, 'caught'), 'tangle', 'caught: he must come beside her');
  assert.equal(knotWaitKind(K2, 'free'), null);
  assert.equal(knotWaitKind(K3, 'tied'), 'groundKnot');
});

test('row 2: while she is caught, the mark is at his place beside her (in reach: besideDot), its ring filling as he keeps still; not at the knot\'s spot', () => {
  const b = besidePlace(K2);
  const d = caughtAt(K2);
  assert.ok(besideDot(K2, b.x, b.feet), 'standing on the mark counts as beside her');
  assert.ok(Math.hypot(b.x - d.x, b.feet - 45 - d.y) < CAUGHT.beside - 20, 'well inside her reach');
  assert.ok(b.x < d.x, 'on his side of her (the spot\'s side)');
  const marks = (st: Parameters<typeof drawKnot>[2], t: number) => {
    const { ctx, ellipses } = recorder();
    drawKnot(ctx, K2, st, t, DOT_HELP);
    return { beside: ellipses.filter((e) => e.x === b.x && e.y === b.feet - 2), spot: ellipses.filter((e) => e.x === knotSpotX(K2) && e.y === K2.ground - 2) };
  };
  const caught = marks({ phase: 'caught', t: 0 }, 1);
  assert.ok(caught.beside.length >= 2 && caught.beside.every((e) => e.alpha === 1), `the mark beside her (${JSON.stringify(caught)})`);
  assert.equal(caught.spot.length, 0, 'and none left at the knot\'s spot');
  const filling = marks({ phase: 'caught', t: DOT_HELP.free / 2 }, 1);
  assert.ok(filling.beside.length > caught.beside.length, 'its ring filling as he keeps still beside her');
  const tied = marks({ phase: 'tied', t: 0 }, 1);
  assert.equal(tied.beside.length, 0, 'before she is caught: the spot\'s mark, as before');
  assert.equal(tied.spot.length, 2);
  const fading = marks({ phase: 'free', t: 0, freedAt: 10 } as never, 10 + KNOT_MARK_FADE / 2);
  assert.ok(fading.beside.length && fading.beside.every((e) => e.alpha > 0 && e.alpha < 1), 'fading once she is free');
});

test('row 3: a ground knot\'s spot shows its mark (as before); Dot waits just over it; near is on its ground within WAIT_CUE.far', () => {
  const { ctx, ellipses } = recorder();
  drawKnot(ctx, K3, { phase: 'tied', t: 0 }, 1, DOT_HELP, true);
  assert.equal(ellipses.filter((e) => e.x === knotSpotX(K3) && e.y === K3.ground - 2).length, 2);
  const d = dotAtKnot(K3, { phase: 'tied', t: 0 }, 0, DOT_HELP, true)!;
  assert.equal(d.y, K3.ground - WAIT_CUE.over);
  assert.ok(nearSpot(K3, K3.ground, K3.x0 - WAIT_CUE.far, K3.ground) && nearSpot(K3, K3.ground, K3.x1 + WAIT_CUE.far, K3.ground));
  assert.ok(!nearSpot(K3, K3.ground, K3.x0 - WAIT_CUE.far - 1, K3.ground), 'not further');
  assert.ok(!nearSpot(K3, K3.ground, K3.x0 - 50, K3.ground - DOT_HELP.reach - 1), 'not on another floor');
});

test('row 4: a frond\'s spot has the mark (it had none), filling as he waits, fading once unrolled, none while shaded; Dot waits just over it', () => {
  const at = (st: typeof st0, since: number, shaded: boolean) => {
    const { ctx, ellipses } = recorder();
    drawFrondSpot(ctx, F, st, 1, since, shaded);
    return ellipses.filter((e) => e.x === (F.x0 + F.x1) / 2 && e.y === F.y - 2);
  };
  const shown = at(st0, 0, false);
  assert.ok(shown.length >= 2 && shown.every((e) => e.alpha === 1), `the glow and its rim on the spot (${JSON.stringify(shown)})`);
  assert.equal(shown[0].rx, Math.max(34, (F.x1 - F.x0) / 2 + 16));
  assert.ok(at({ ...st0, level: 0.5 }, 0, false).length > shown.length, 'its ring filling as he waits');
  const fading = at({ ...st0, level: 1, done: true }, KNOT_MARK_FADE / 2, false);
  assert.ok(fading.length && fading.every((e) => e.alpha > 0 && e.alpha < 1), 'fading once unrolled');
  assert.equal(at({ ...st0, level: 1, done: true }, KNOT_MARK_FADE + 0.1, false).length, 0, 'gone once faded');
  assert.equal(at(st0, 0, true).length, 0, 'none while a grown spot shades it (waiting there does nothing)');
  assert.equal(at({ ...st0, level: 1, done: true }, Infinity, false).length, 0, 'none on one unrolled with no time of its own');
  // (near: back from it on its own ground, never out over the gap it bridges)
  assert.ok(nearSpot(F, F.y, F.x0 - WAIT_CUE.far, F.y, F.dir) && nearSpot(F, F.y, F.x1, F.y, F.dir));
  assert.ok(!nearSpot(F, F.y, F.x1 + 1, F.y, F.dir), 'not past its edge, over the gap');
  assert.ok(nearSpot({ x0: 100, x1: 200 }, 0, 400, 0, -1) && !nearSpot({ x0: 100, x1: 200 }, 0, 99, 0, -1), 'a frond unrolling left: the same, mirrored');
  // (Dot: drawn just over the spot)
  const w = dotWaitAt((F.x0 + F.x1) / 2, F.y, 1);
  assert.equal(F.y - w.y, WAIT_CUE.over);
  drawFrondDot(recorder().ctx, F, 0);
});

test('row 1: a net knot\'s spot shows its glowing mark (as before), and Dot waits at it for him, where she hovers as he asks', () => {
  const { ctx, ellipses } = recorder();
  drawKnot(ctx, K1, { phase: 'tied', t: 0 }, 1, DOT_HELP, true);
  const at = ellipses.filter((e) => e.x === knotSpotX(K1) && e.y === K1.ground - 2);
  assert.equal(at.length, 2, 'its glow and its rim at the spot');
  assert.equal(dotAtKnot(K1, { phase: 'tied', t: 0 }, 0, DOT_HELP, false), null, 'not out before the cue');
  const d = dotAtKnot(K1, { phase: 'tied', t: 0 }, 0, DOT_HELP, true)!;
  const w = dotWaitAt(knotSpotX(K1), K1.ground, 1);
  const a = dotAskAt(knotSpotX(K1), K1.ground, 1);
  assert.deepEqual({ x: d.x, y: d.y, face: d.face }, { x: w.x, y: w.y, face: 1 }, 'just over the spot, facing the knot');
  // (once he asks there she rises from just over the mark to his head, as before)
  const ask = dotAtKnot(K1, { phase: 'tied', t: DOT_HELP.ask }, 0, DOT_HELP, true)!;
  const half = dotAtKnot(K1, { phase: 'tied', t: DOT_HELP.ask / 2 }, 0, DOT_HELP, true)!;
  assert.ok(half.y < w.y && half.y > a.y, 'rising, no jump');
  assert.deepEqual({ x: ask.x, y: ask.y }, { x: a.x, y: a.y }, 'as he asks she rises to his head');
  assert.ok(w.y > a.y && K1.ground - w.y === WAIT_CUE.over, 'waiting, she is low, just over the mark');
});

test('the cue: out and said after 2 s still off the place, not before; said once a stage; out only while he is near', () => {
  let c = newWaitCue('netKnot');
  const said: number[] = [];
  let clock = 0;
  let heard = false;
  const run = (secs: number, near: boolean, stuck: boolean) => {
    for (let i = 0; i < Math.round(secs * 30); i++) {
      clock += 1 / 30;
      const n = stepWaitCue(c, near, stuck, 1 / 30, clock, heard);
      if (n.say) { said.push(+clock.toFixed(2)); heard = true; }
      c = { kind: c.kind, t: n.t, at: n.at, out: n.out };
    }
  };
  run(1.9, true, true);
  assert.deepEqual(said, [], 'not before 2 s');
  assert.equal(c.out, false, 'not out before 2 s');
  run(0.2, true, true);
  assert.equal(said.length, 1, 'at 2 s');
  assert.equal(c.out, true, 'out at 2 s');
  run(1, true, false);
  assert.equal(c.out, true, 'she stays while he climbs to the place');
  run(0.1, false, false);
  assert.equal(c.out, false, 'back with him once he leaves the piece');
  run(5, true, true);
  assert.equal(said.length, 1, 'not again, however often he stops');
  // (a second piece of the same kind: the line was heard this stage, so she goes out but says nothing)
  let c2 = newWaitCue('netKnot');
  for (let i = 0; i < 90; i++) { const n = stepWaitCue(c2, true, true, 1 / 30, 9, true); assert.equal(n.say, false); c2 = { ...c2, t: n.t, at: n.at, out: n.out }; }
  assert.equal(c2.out, true);
  assert.equal(WAIT_CUE.stuck, 2);
});
