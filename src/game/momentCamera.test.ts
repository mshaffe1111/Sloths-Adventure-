/**
 * A MONKEY AT ITS MOMENT IS ON SCREEN, WHOLE (ENG-48A; the lead's ruling 12-15 on the stills: "a monkey that is the point of the moment is
 * cut at the screen's edge UPRIGHT"; w4Play.ts look -> the engine's camera, as the knot view and the mist's look do). On the real engine, the
 * view sized as a phone held upright (390 x 844) and sideways (844 x 390):
 *   - the gatekeeper eating (4-60), he at the foot of its stair slipping past: the eating monkey is whole in the view;
 *   - the horn lookout fumbling its horn (4-64), he at the top: the lookout is whole in the view.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LOOKOUT_ROW, LOOKOUT_TOY, lookoutToyLayout } from './direct/lookoutHarness.ts';
import { HORN_LOOK_ROW, HORN_LOOK_TOY, hornLookToyLayout } from './direct/hornLookHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { frameMoment, MOMENT } from './w4Play.ts';

type W4 = Record<string, any>;
const SHAPES = { upright: [390, 844], sideways: [844, 390] } as const;
function onToy<R>(id: string, lay: (s: Setting) => DirectLayout, shape: keyof typeof SHAPES, fn: (sim: RealPlay) => R): R {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const sim = new RealPlay(id, 1);
      const e = sim.e as unknown as { canvas: { getBoundingClientRect: () => unknown }; resizeCanvas(): void };
      const [w, h] = SHAPES[shape];
      e.canvas.getBoundingClientRect = () => ({ width: w, height: h, left: 0, top: 0 });
      e.resizeCanvas();
      // (RealPlay stubs the camera as cosmetic; here it is the thing under test: the engine's own updateCamera runs)
      delete (sim.e as unknown as Record<string, unknown>).updateCamera;
      return fn(sim);
    });
  } finally {
    delete DIRECT_LEVELS[id];
  }
}
/** is the monkey (its middle x, its sprite about 70 px wide) whole in the view now? */
const whole = (sim: RealPlay, mx: number) => {
  const c = (sim.e as unknown as { camera: { x: number; viewportWidth: number } }).camera;
  return { ok: c.x <= mx - 35 && c.x + c.viewportWidth >= mx + 35, view: `${Math.round(c.x)}..${Math.round(c.x + c.viewportWidth)}` };
};

test('the gatekeeper eating while he slips past to its stair: the eating monkey is whole on screen, upright and sideways', () => {
  const T = LOOKOUT_ROW;
  for (const shape of ['upright', 'sideways'] as const) onToy(LOOKOUT_TOY, lookoutToyLayout, shape, (sim) => {
    const s = () => sim.w4!.monkeys[0];
    sim.stand(T.tree - 80, T.floor);
    sim.frame({ right: true });
    sim.stand(T.tree - 40, T.floor);
    for (let f = 0; f < 30 && s().mode !== 'lured'; f++) sim.frame(f % 12 === 0 ? { punch: true } : {});
    for (let f = 0; f < 60 && s().mode !== 'eat'; f++) sim.frame();
    assert.equal(s().mode, 'eat', shape);
    // (he walks past it to the foot of its stair, and stands there a moment)
    for (let f = 0; f < 90 && sim.p.x < T.climb - 30; f++) sim.frame({ right: true });
    for (let f = 0; f < 40; f++) sim.frame();
    assert.equal(s().mode, 'eat', `${shape}: still eating`);
    const w = whole(sim, s().x);
    assert.ok(w.ok, `${shape}: the eating monkey at ${Math.round(s().x)} is cut (view ${w.view}, he at ${Math.round(sim.p.x)})`);
  });
});

test('the horn lookout fumbling its horn as he reaches the top: the lookout is whole on screen, upright and sideways', () => {
  const T = HORN_LOOK_ROW;
  for (const shape of ['upright', 'sideways'] as const) onToy(HORN_LOOK_TOY, hornLookToyLayout, shape, (sim) => {
    const s = () => sim.w4!.monkeys[0];
    sim.stand(T.fumble, T.top);
    sim.frame();
    assert.equal(s().mode, 'fumble', shape);
    for (let f = 0; f < 36; f++) sim.frame();
    const w = whole(sim, s().x);
    assert.ok(w.ok, `${shape}: the fumbling lookout at ${Math.round(s().x)} is cut (view ${w.view}, he at ${Math.round(sim.p.x)})`);
  });
});

test('frameMoment: both whole when the view holds both; when it cannot, the monkey whole first (it is the point of the moment)', () => {
  const view = (c: number, vw: number) => [c - vw / 2, c + vw / 2];
  // (near: both in)
  let [a, b] = view(frameMoment(1000, 1250, 440), 440);
  assert.ok(a <= 1000 - MOMENT.him && b >= 1250 + MOMENT.monkey, `both: ${a}..${b}`);
  // (far apart on an upright view: the monkey whole)
  [a, b] = view(frameMoment(1000, 1500, 440), 440);
  assert.ok(a <= 1500 - MOMENT.monkey && b >= 1500 + MOMENT.monkey, `the monkey first: ${a}..${b}`);
  [a, b] = view(frameMoment(1500, 1000, 440), 440);
  assert.ok(a <= 1000 - MOMENT.monkey && b >= 1000 + MOMENT.monkey, `the monkey first, the other side: ${a}..${b}`);
});
