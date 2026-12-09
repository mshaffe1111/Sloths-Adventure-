// npx tsx --test src/game/dotLightRung.test.ts
/**
 * THE JOIN: DOT IN THE LIGHT (ENG-34L, dotLight.ts) MEETS THE HELP RUNG PAST 1-1 (ENG-HL1, helpRung.ts). On the real engine, the hum toy
 * (threadFixtureStage.ts humToyLayout), its own camera running at a phone's size, upright 400x880 and sideways 880x400, Normal and Easy:
 *   he sets off on the creep's root on ONE and lets go over the water, three times. Each let-go during the phrase is a splash that puts
 *   him back on the creep's ledge (the creep's water is a teaching pool: engine.ts safeWater, rungPutBack, splashToLedge), and each is
 *   a put-back at ONE piece, the root (helpRung.ts). So:
 *   - touch: the rung's taught creep line ("Slide your thumb to creep along.", the game's own words) comes ONCE, at the 3rd, and a 4th
 *     says nothing (the recorder: `help move root:<id> 3 <E|N> creep`);
 *   - while that line is up he stands still on the ledge: Dot's guide reads the hum's light (GuideView.light.on), so DotGuide says the line
 *     from her place in the light (planFor's lit branch). Every frame her place is a LIT thing at or behind him, the creep ledge's ring
 *     (never the dark beyond it), and that place is IN VIEW on the screen as the engine's camera frames it, both orientations: she never
 *     flies into the dark to say it;
 *   - pad (the rung's UNTAUGHT list: no pad or keys words for a creep): three let-gos say nothing, logged `help untaught root:<id> 3`.
 * RED on 857e84cf6 (ENG-34Y's line, before 34L and HL1): no rung (no line at the 3rd) and no light read.
 * Only modules the base holds are imported, so the base's red is an assertion, not a missing file. (in src/game: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { HANG_DROP, ropeYAt } from './rope.ts';
import { tempoBar } from './tempo.ts';
import { emptyGuideView, toScreenX, toScreenY, type GuideView } from './dotGuideView.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, humToyLayout, threadFixtureLevel } from './threadFixtureStage.ts';
import { recorder } from './playRecorder.ts';
import { setControlStyle } from './controlPrefs.ts';
import { dotText } from './dotLines.ts';

const DT = 1 / 30;
const SETTINGS: Setting[] = ['normal', 'easy'];
const SIZES = { upright: { w: 400, h: 880 }, sideways: { w: 880, h: 400 } } as const;
type Shape = 'screen' | 'pad';
/** the rung's creep words for a touch screen: the game's own lesson line (dotLinesData.ts), never copied */
const CREEP = dotText('lesson.rope.creep');
/** her place counts as AT him this far ahead of his middle (dotLight.ts DOT_LIGHT.at: the ledge he stands on) */
const AT = 24;
/** a ring's place is this high over its ledge's top, or lifted over his head (DOT_LIGHT.ringUp / ringOver) */
const RING_UP = [58, 135];

/** the light as Dot's guide reads it (GuideView.light, dotLight.ts DotLight); read loosely so the base's red is an assertion */
type Light = { on: boolean; x: number; y: number; fly: boolean };

function withToy<T>(fn: () => T): T {
  const id = HUM_FIXTURE_ID;
  const lay = (s: Setting): DirectLayout => humToyLayout(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), fn);
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

/** the player's controls as lessonInputMode reads them (helpRungFlight.test.ts's way) */
function shape(s: Shape | 'keys') {
  const w = globalThis as unknown as { window: { matchMedia?: unknown } };
  w.window.matchMedia = () => ({ matches: s !== 'keys' });
  setControlStyle(s === 'pad' ? 'pad' : 'screen');
}

const view: GuideView = emptyGuideView();
function light(sim: RealPlay): { v: GuideView; L: Light } {
  sim.e.guideView(view);
  const L = (view as GuideView & { light?: Light }).light;
  assert.ok(L, 'GuideView.light: the engine gives Dot no read of the hum\'s light');
  return { v: view, L };
}
const mid = (sim: RealPlay) => sim.p.x + sim.p.width / 2;
const onOne = (sim: RealPlay, bar: number) => {
  for (let i = 0; i < 400; i++) {
    const k = Math.round(sim.t / bar);
    if (k > 0 && Math.abs(sim.t - k * bar) <= DT / 2 + 1e-9) return;
    sim.frame();
  }
  throw new Error('no ONE in 400 frames');
};

interface Run {
  /** the creep line's says, by put-back (1..4) */
  saysAt: number[];
  helps: string[];
  /** the frames read while the 3rd put-back's line is up (he stands still): how many, how many her place was the ring, the worst
   *  distance her place was off the screen (px, 0: in view), and the nearest it came to the screen's side (px) */
  seen: { frames: number; ring: number; shoulder: number; offBy: number; edge: number; lit: number; lightOn: number };
  root: number;
}

/** he stands on the creep's ledge, takes the root on ONE, creeps two notes in and lets go over the water: the creep's water is a teaching
 *  pool (engine.ts safeWater: a splash, rungPutBack, and back on the phrase's ledge by splashToLedge), so the put-back is him back on it */
function letGo(sim: RealPlay, bar: number) {
  sim.stand(HUM_TOY.ledge[0] + 120, 770);
  for (let i = 0; i < 60; i++) sim.frame();
  onOne(sim, bar);
  const root = sim.ropes[0];
  sim.hang(root, root.x0, ropeYAt(root, root.x0) + HANG_DROP);
  for (let i = 0; i < 900 && sim.p.x < HUM_TOY.water[0] + 220; i++) sim.frame({ right: true });
  assert.ok(sim.p.hanging && sim.p.x > HUM_TOY.water[0], `creeping on the root over the water (x ${sim.p.x.toFixed(0)})`);
  let i = 0;
  for (; i < 240 && !(sim.p.grounded && sim.p.x < HUM_TOY.ledge[1]); i++) sim.frame({ down: true });
  assert.ok(i < 240, 'one real put-back: the let-go splashes him back');
  assert.ok(sim.p.x > HUM_TOY.ledge[0] - 60 && sim.p.x < HUM_TOY.ledge[1], `put back on the creep's ledge (x ${sim.p.x.toFixed(0)})`);
}

function fly(setting: Setting, size: { w: number; h: number }, s: Shape): Run {
  setDifficulty(setting);
  shape(s);
  const events: string[] = [];
  const was = recorder.event;
  recorder.event = function (this: typeof recorder, what: string, detail?: string | number) {
    events.push(`${what} ${detail ?? ''}`.trim());
    return was.call(this, what, detail);
  } as typeof recorder.event;
  try {
    return withToy(() => {
      const sim = new RealPlay(HUM_FIXTURE_ID, 1);
      const e = sim.e;
      // (the engine's own camera at a phone's size: realPlay.ts turns it off; gaitFollowCam.test.ts's way)
      delete e.updateCamera;
      e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
      e.resizeCanvas();
      const bar = tempoBar(HUM_TEMPO, setting === 'easy');
      const says = () => sim.said.filter((l) => l.text === CREEP).length;
      const run: Run = { saysAt: [], helps: [], seen: { frames: 0, ring: 0, shoulder: 0, offBy: 0, edge: Infinity, lit: 0, lightOn: 0 }, root: sim.ropes[0].id };
      for (let k = 1; k <= 4; k++) {
        const before = says();
        letGo(sim, bar);
        // (he stands still on the ledge, as a child reading her line would: 3 s, the line's first half)
        for (let i = 0; i < 90; i++) {
          sim.frame();
          if (k !== 3 || says() === 0) continue;
          const { v, L } = light(sim);
          const S = run.seen;
          S.frames++;
          if (L.on) S.lightOn++;
          if (L.fly) continue;
          if (Number.isNaN(L.x)) {
            // (nothing lit behind him: her place is his shoulder, by him)
            S.shoulder++;
            continue;
          }
          // her place is a lit thing at or behind him: the ring of the ledge he stands on
          const ledge = sim.stage.ledges?.find((q) => L.x >= q.x0 - 0.5 && L.x <= q.x1 + 0.5 && RING_UP.some((up) => Math.abs(L.y - (q.floor - up)) < 1));
          if (ledge && ledge.id === 'creep' && L.x <= mid(sim) + AT) S.ring++;
          if (ledge || L.x <= mid(sim) + AT) S.lit++;
          // and in view on the screen as the engine's camera frames it (DotGuide's lightSpot: toScreenX/Y of her place)
          const sx = toScreenX(v, L.x), sy = toScreenY(v, L.y);
          const off = Math.max(0, -sx, sx - v.cssW, -sy, sy - v.cssH);
          S.offBy = Math.max(S.offBy, off);
          S.edge = Math.min(S.edge, sx, v.cssW - sx, sy, v.cssH - sy);
        }
        run.saysAt.push(says() - before);
      }
      run.helps = events.filter((v) => v.startsWith('help '));
      e.stop();
      return run;
    });
  } finally {
    recorder.event = was;
    setDifficulty('normal');
    shape('keys');
  }
}

for (const setting of SETTINGS) {
  for (const [orient, size] of Object.entries(SIZES)) {
    test(`hum toy ${setting} ${orient} (${size.w}x${size.h}), touch: three let-gos off the creep's root, the rung's creep line once at the 3rd, said in the light, in view; a 4th says nothing`, () => {
      const r = fly(setting, size, 'screen');
      const S = r.seen;
      console.log(`RUNG-IN-LIGHT ${setting} ${orient}: says by put-back ${r.saysAt.join(',')}; helps ${JSON.stringify(r.helps)}; while up: ${S.frames} frames, light on ${S.lightOn}, her place the creep ring ${S.ring}, at his shoulder ${S.shoulder}, worst off-screen ${S.offBy.toFixed(1)} px, nearest the screen's side ${S.edge.toFixed(0)} px`);
      assert.deepEqual(r.saysAt, [0, 0, 1, 0], 'the creep line: nothing at put-backs 1 and 2, once at the 3rd, nothing at the 4th');
      assert.deepEqual(r.helps, [`help move root:${r.root} 3 ${setting === 'easy' ? 'E' : 'N'} creep`], 'the recorder: the line given, its piece (the root), the count, the move');
      assert.equal(S.frames, 90, 'the line was up for the 90 frames read');
      assert.equal(S.lightOn, S.frames, 'Dot\'s guide reads the hum\'s light every frame the line is up (planFor\'s lit branch: said from her place in the light)');
      assert.ok(S.ring >= S.frames - 10, `her place is the creep ledge's ring (lit, at or behind him) after at most 10 frames: ${S.ring} of ${S.frames}`);
      assert.equal(S.ring + S.shoulder, S.frames, 'every frame her place is the ring or his shoulder: never a dark place, never ahead of him');
      assert.equal(S.offBy, 0, `her place is in view on the ${orient} screen every frame (worst ${S.offBy.toFixed(1)} px off)`);
    });
  }
}

test('hum toy, pad (the rung\'s UNTAUGHT list: a creep has no pad words): three let-gos say nothing, logged untaught', () => {
  for (const setting of SETTINGS) {
    const r = fly(setting, SIZES.upright, 'pad');
    console.log(`RUNG-UNTAUGHT ${setting} pad: says ${r.saysAt.join(',')}; helps ${JSON.stringify(r.helps)}`);
    assert.deepEqual(r.saysAt, [0, 0, 0, 0], `${setting}: no touch words on a pad`);
    assert.deepEqual(r.helps, [`help untaught root:${r.root} 3 ${setting === 'easy' ? 'E' : 'N'} creep`], `${setting}: the recorder says none was taught`);
  }
});
