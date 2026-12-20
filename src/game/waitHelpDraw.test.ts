/**
 * ENG-WAITHELP, SHOW THE PLACE (w4Kit.ts WAIT_CUE, stepWaitCue, dotWaitAt, dotAtKnot `waiting`; w4Play.ts drawKnot, drawSpotMark): every
 * World 4 wait place has the glowing mark (drawSpotMark, the knot spot's own), and Dot waits AT the place once he has kept still off it 2 s.
 * Drawn onto a recording context. RED on a base without the change (these exports are new).
 *   row 1  a knot on a net: its spot's mark (as before); Dot hovers at the spot, where she hovers as he asks, facing the knot
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { drawKnot } from './w4Play.ts';
import { DOT_HELP, WAIT_CUE, WAIT_LINE, dotAskAt, dotAtKnot, dotWaitAt, knotSpotX, knotWaitKind, newWaitCue, stepWaitCue, type DotKnot } from './w4Kit.ts';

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

test("the words are the lead's, one row each in dotLinesData.ts", () => {
  assert.equal(WAIT_LINE.netKnot, 'Not there! Hang still on the glowing spot.');
});

test('which wait a knot is in: a net knot while tied; never a far knot (the tear has its own cue)', () => {
  assert.equal(knotWaitKind(K1, 'tied'), 'netKnot');
  assert.equal(knotWaitKind({ ...K1, timed: true }, 'tied'), 'netKnot', 'a timed net knot too');
  assert.equal(knotWaitKind(K1, 'flying'), null, 'once she has gone, no wait');
  assert.equal(knotWaitKind({ ...K1, from: { x: 1, y: 1 } }, 'tied'), null, 'a far knot: the tear says where');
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
