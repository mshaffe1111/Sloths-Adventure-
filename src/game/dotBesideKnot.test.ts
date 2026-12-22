/**
 * ENG-W4MID (the lead 12-20, 6:08 PM): once he is ON a knot's spot, Dot keeps beside him at his shoulders while he asks, never over his
 * body. Before, she hovered 22 px from the spot's middle at his head height: over his face (4-9's ground knot, 4-5's net knot). His drawn
 * body: about 31 px either side of his middle and 89 tall (heroSprite.ts); hers at her flying scale: about 40 by 32 from her middle (fly2,
 * 132 x 107 at 0.6). Wherever he stands on the spot, both settings, waiting for him first or not: the two boxes never meet, and her middle
 * is at his shoulders. No new import: this file loads on a base without the change and is RED there by behaviour.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DOT_HELP, DOT_HELP_EASY, dotAtKnot, type DotKnot, type KnotTimes } from './w4Kit.ts';

const BODY = { half: 31, height: 89 }, DOT = { half: 40, halfH: 32 };
const K3: DotKnot = { x: 7384, y: 2945, x0: 7340, x1: 7428, ground: 3244, releases: { kind: 'vine', id: 2 } };
const K1: DotKnot = { x: 2880, y: 3132, x0: 2640, x1: 2720, ground: 3430, releases: { kind: 'net', id: 3 }, mesh: true };

for (const [name, k] of [['4-9 ground knot', K3], ['4-5 net knot', K1]] as const) {
  for (const [setting, T] of [['Normal', DOT_HELP], ['Easy', DOT_HELP_EASY]] as Array<[string, KnotTimes]>) {
    test(`${name}, ${setting}: he on the spot (its ends and middle), she beside him at his shoulders, never over his body`, () => {
      for (const x of [k.x0, (k.x0 + k.x1) / 2, k.x1]) for (const waiting of [false, true]) {
        const him = { x, feet: k.ground };
        // (fully out by him: his ask's time, and the moment before she sets off)
        const d = (dotAtKnot as (...a: unknown[]) => ReturnType<typeof dotAtKnot>)(k, { phase: 'tied', t: T.ask }, 0, T, waiting, him);
        assert.ok(d, 'she is out');
        const apart = Math.abs(d.x - x) - (BODY.half + DOT.half);
        const overY = d.y + DOT.halfH > him.feet - BODY.height && d.y - DOT.halfH < him.feet;
        assert.ok(apart >= 0 || !overY, `${name} him ${x}${waiting ? ' (she waited)' : ''}: Dot at ${d.x.toFixed(0)},${d.y.toFixed(0)} is over his body`);
        assert.ok(Math.abs(d.y - (him.feet - 58)) <= 12, `at his shoulders (feet - 58), not ${(him.feet - d.y).toFixed(0)} over his feet`);
        assert.ok(Math.abs(d.x - x) <= 90, 'and beside him, not off away');
      }
    });
  }
}
