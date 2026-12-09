// npx tsx --test src/game/hush.test.ts
/**
 * THE HUNTED GROUND (3-5's pieces, ENG-35G; hush.ts, hushArt.ts, direct/lay.ts rows `lanterns` `leaves` `curtains` and `border`).
 * The pure rules, each row's checks in lay.ts (a planted fault each), and the real engine on the toy row (hushFixtureStage.ts, 3-98):
 *   - a LANTERN is a checkpoint and a lure post for 'lantern', and Dot's place is the last lantern behind him;
 *   - the TANGLE: an ocelot carrying catch 'tangle' (this toy only) catches him: no hurt, the world holds, he is back at the LAST LANTERN he
 *     reached; Normal costs a heart, Easy none; it is a put-back for the help ladder (rungPutBack, at his x, as a fall); the hunter is reset;
 *   - the BORDER: the hush is 0 before its x, comes to 1 past it, goes back over it; past it the hum's cues are not sounded;
 *   - DRY LEAVES: a step on them is a noise in the cast's channel and a ring; a creep's is quieter; standing still makes none;
 *   - the MOSS CURTAIN: in it and still, he is covered (stillness.ts inCover) and unseen by a watcher that sees still sloths in the open.
 * RED on c5d66fd1a: hush.ts and the toy do not exist there (the import fails).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HUSH, edgeGlow, hushFaults, lastLantern, leafStep, newLeaves, stepHush } from './hush.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HUSH_FIXTURE_ID, HUSH_TOY, hushToyLayout } from './hushFixtureStage.ts';
import { inCover, watcherSees } from './stillness.ts';
import { sound } from './audio.ts';
import { recorder } from './playRecorder.ts';

const cfg = () => threadFixtureLevel(HUSH_FIXTURE_ID);
const Y = HUSH_TOY.y;
// (the engine's own fields, read loosely: a test of the real thing, not a copy)
type Eng = { hushK: number; rings: unknown[]; tangle: unknown; checkpoint: { x: number; y: number }; cast: { take(e: unknown): void; calmNow(easy: boolean): number } | null; rungPutBack(x: number, later?: boolean): void; humMusic: unknown; humStep(): void; guideView(v: unknown): void };

function withToy<T>(setting: Setting, fn: (sim: RealPlay, e: Eng) => T, lay: (s: Setting) => DirectLayout = hushToyLayout): T {
  const id = HUSH_FIXTURE_ID;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(cfg(), () => {
      const sim = new RealPlay(id, 1);
      return fn(sim, sim.e as unknown as Eng);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

test('dry leaves: a sound every step walked, a creep quieter, standing none, off the leaves none', () => {
  const strips = [{ x0: 100, x1: 600, y: 500 }];
  const walk = (vx: number, frames: number, y = 500, x0 = 120) => {
    const s = newLeaves();
    const out: number[] = [];
    let x = x0;
    for (let i = 0; i < frames; i++) {
      x += vx / 30;
      const n = leafStep(s, strips, { x, y, vx, grounded: true }, 1 / 30, i / 30);
      if (n) out.push(n.r);
    }
    return out;
  };
  const w = walk(200, 60);
  // (60 frames at 200 px/s: 400 px, a step each HUSH.leaves.step, the first at once)
  assert.equal(w.length, 1 + Math.floor((400 - 200 / 30) / HUSH.leaves.step), `walk steps ${w.length}`);
  assert.ok(w.every((r) => r === HUSH.leaves.walk));
  const c = walk(90, 60);
  assert.ok(c.length > 0 && c.every((r) => r === HUSH.leaves.creep && r < HUSH.leaves.walk), 'a creep is quieter');
  assert.equal(walk(0, 60).length, 0, 'standing still on leaves: silent');
  assert.equal(walk(200, 60, 300).length, 0, 'on another floor: no leaves');
  assert.equal(walk(200, 20, 500, 700).length, 0, 'off the strip: silent');
});

test('the border: the hush is 0 before its x, 1 past it, and goes back over it', () => {
  const b = { x: 1000, dir: 1 as const };
  let k = 0;
  for (let i = 0; i < 90; i++) k = stepHush(k, b, 900, 1 / 30);
  assert.equal(k, 0);
  for (let i = 0; i < Math.ceil(HUSH.border.fade * 30) + 1; i++) k = stepHush(k, b, 1100, 1 / 30);
  assert.equal(k, 1);
  for (let i = 0; i < Math.ceil(HUSH.border.fade * 30) + 1; i++) k = stepHush(k, b, 900, 1 / 30);
  assert.equal(k, 0);
  assert.equal(stepHush(0.4, undefined, 5000, 1), 0, 'no border: never hushed');
});

test('the last lantern and the edge glow', () => {
  assert.deepEqual(lastLantern([{ x: 100, y: 0, reached: true }, { x: 900, y: 0, reached: true }, { x: 1500, y: 0 }]), { x: 900, y: 0, reached: true });
  assert.equal(lastLantern([{ x: 100, y: 0 }]), null);
  assert.equal(edgeGlow([{ x: 500, y: 0 }], 0, 800), null, 'one in view: no glow');
  assert.equal(edgeGlow([{ x: 100, y: 0 }], 1000, 1800)?.side, -1);
  assert.equal(edgeGlow([{ x: 2200, y: 0 }, { x: 100, y: 0 }], 1000, 1800)?.side, 1, 'the nearer one');
});

test('each row is checked in lay.ts (a planted fault each)', () => {
  const floors = [{ x: 0, y: 500, width: 2000 }];
  assert.deepEqual(hushFaults({ lanterns: [{ x: 300, y: 500 }], leaves: [{ x0: 600, x1: 900, y: 500 }], curtains: [{ x: 1200, y: 500 }], border: { x: 1000, dir: 1 } }, floors, 2000), []);
  assert.match(hushFaults({ lanterns: [{ x: 300, y: 400 }], leaves: [], curtains: [] }, floors, 2000).join(), /lantern at 300 stands on no floor/);
  assert.match(hushFaults({ lanterns: [{ x: 30, y: 500 }], leaves: [], curtains: [] }, floors, 2000).join(), /no floor beside it at -30/);
  assert.match(hushFaults({ lanterns: [], leaves: [{ x0: 600, x1: 620, y: 500 }], curtains: [] }, floors, 2000).join(), /shorter than one step/);
  assert.match(hushFaults({ lanterns: [], leaves: [{ x0: 1900, x1: 2100, y: 500 }], curtains: [] }, floors, 2000).join(), /not on one floor/);
  assert.match(hushFaults({ lanterns: [], leaves: [], curtains: [{ x: 1990, y: 500 }] }, floors, 2000).join(), /curtain at 1990 hangs over no floor/);
  assert.match(hushFaults({ lanterns: [], leaves: [], curtains: [], border: { x: 2500, dir: 1 } }, floors, 2000).join(), /outside the world/);
  assert.match(hushFaults({ lanterns: [{ x: 1100, y: 500 }], leaves: [], curtains: [], border: { x: 1000, dir: 1 } }, floors, 2000).join(), /within its reach of the border/);
  // (and layDirect throws on one)
  const bad: DirectLayout = { ...hushToyLayout('normal'), border: { x: 99999 } };
  assert.throws(() => layDirect(cfg(), bad, 'normal'), /border at 99999 is outside the world/);
});

test('the toy as laid: lanterns are checkpoints and lantern posts, the curtain a cover, the ocelot a tangle kind', () => {
  const st = layDirect(cfg(), hushToyLayout('normal'), 'normal');
  for (const x of HUSH_TOY.lanterns) assert.ok((st.checkpoints ?? []).some((c) => c.x === x && c.y === Y), `lantern ${x} is a checkpoint`);
  const cast = ((st as unknown as { proto: unknown }).proto as { cast?: { lures?: Array<{ x: number; fear: string; reach: number }>; tangle?: string[] } }).cast!;
  assert.deepEqual(cast.lures!.map((l) => [l.x, l.fear, l.reach]), HUSH_TOY.lanterns.map((x) => [x, 'lantern', HUSH.lantern.reach]));
  assert.deepEqual(cast.tangle, ['ocelot']);
  assert.equal(st.hush!.border!.x, HUSH_TOY.border);
  assert.deepEqual(st.hush!.leaves, [{ x0: HUSH_TOY.leaves[0], x1: HUSH_TOY.leaves[1], y: Y }]);
  const bushes = ((st as unknown as { proto: unknown }).proto as { bushes: Array<{ x: number; w: number; y: number; kind: string }> }).bushes;
  const cur = bushes.find((b) => b.kind === 'curtain')!;
  assert.ok(cur && cur.w === HUSH.curtain.w);
  // in it (on the ground) = covered; still and covered = unseen even by a watcher that sees a still sloth in the open
  assert.ok(inCover(bushes, { x: HUSH_TOY.curtain, y: Y, grounded: true, holding: false }));
  assert.ok(!inCover(bushes, { x: HUSH_TOY.curtain + 200, y: Y, grounded: true, holding: false }));
  assert.equal(watcherSees({ seesStill: true }, true, true, true), false);
  assert.equal(watcherSees({ seesStill: true }, true, false, true), true, 'moving in it is seen');
});

for (const setting of ['normal', 'easy'] as Setting[]) {
  test(`the tangle on ${setting}: back at the last lantern, ${setting === 'normal' ? 'a heart' : 'no heart'}, a put-back, the hunter reset`, () => {
    withToy(setting, (sim, e) => {
      // (he reaches the first lantern: it is his checkpoint)
      sim.stand(HUSH_TOY.lanterns[0] - 80, Y);
      for (let i = 0; i < 40; i++) sim.frame({ right: true });
      for (let i = 0; i < 10; i++) sim.frame();
      assert.equal(e.checkpoint.x, HUSH_TOY.lanterns[0], 'the lantern is claimed as a checkpoint');
      const puts: Array<[number, boolean | undefined]> = [];
      const was = e.rungPutBack.bind(e);
      e.rungPutBack = (x: number, later?: boolean) => { puts.push([x, later]); was(x, later); };
      const events: string[] = [];
      const rec = recorder.event;
      recorder.event = function (this: typeof recorder, what: string, d?: string | number) { events.push(`${what} ${d ?? ''}`); return rec.call(this, what, d); } as typeof recorder.event;
      try {
        // (into the ocelot's ground, walking at it until it catches him)
        sim.stand(HUSH_TOY.prowl.min + 60, Y);
        const hp0 = sim.p.hp;
        let i = 0;
        // (walk up to it, then keep moving in front of it, a step each way, until its act lands: Easy's tell is longer)
        const oc0 = sim.e.enemies.find((q: { type: string }) => q.type === 'ocelot')!;
        for (; i < 900 && !e.tangle; i++) sim.frame(oc0.kit!.x - sim.p.x > 70 ? { right: true } : i % 16 < 8 ? { left: true } : { right: true });
        assert.ok(e.tangle, `the tangle kind caught him (${i} frames, x ${sim.p.x.toFixed(0)})`);
        const at = sim.p.x;
        assert.equal(sim.p.hp, hp0, 'no hurt at the catch');
        assert.equal(puts.length, 1, 'one put-back for the help ladder');
        assert.equal(Math.round(puts[0][0]), Math.round(at));
        assert.equal(puts[0][1], true, 'said once he is back, as a fall');
        // the world holds while the thorns curl and the fade closes
        for (let j = 0; j < 10; j++) sim.frame({ right: true });
        assert.ok(Math.abs(sim.p.x - at) < 1, 'held while tangled');
        for (i = 0; i < 120 && e.tangle; i++) sim.frame();
        assert.ok(!e.tangle, 'the tangle ends');
        assert.ok(Math.abs(sim.p.x - (HUSH_TOY.lanterns[0] - HUSH.lantern.stand)) < 2, `back at the last lantern, a step off its stone the way he came (x ${sim.p.x.toFixed(0)})`);
        // (beside the stone, never on it: his body's half width (13) clear of the stone's half width)
        assert.ok(Math.abs(sim.p.x - HUSH_TOY.lanterns[0]) >= HUSH.lantern.w / 2 + 13, 'beside the stone, not behind it');
        assert.equal(sim.p.hp, setting === 'normal' ? hp0 - 1 : hp0, setting === 'normal' ? 'Normal: a heart' : 'Easy: no heart');
        assert.ok(events.some((s) => s.startsWith('tangle')));
        // the hunter is put back at its post, at rest
        const oc = sim.e.enemies.find((q: { type: string }) => q.type === 'ocelot')!;
        assert.equal(oc.kit!.phase, 'rest');
        assert.ok(Math.abs(oc.kit!.x - HUSH_TOY.prowl.x) < 1, `the hunter reset to its post (x ${oc.kit!.x.toFixed(0)})`);
      } finally {
        recorder.event = rec;
      }
    });
  });
}

test('the tangle on the last heart (Normal): a life lost, and still ONE put-back for the help ladder', () => {
  withToy('normal', (sim, e) => {
    sim.stand(HUSH_TOY.prowl.min + 60, Y);
    sim.p.hp = 1;
    // (the engine's own life lost, not the sim's stand-in: it is what counts the put-back on a last heart)
    delete (sim.e as unknown as { loseLife?: unknown }).loseLife;
    const puts: number[] = [];
    const was = e.rungPutBack.bind(e);
    e.rungPutBack = (x: number, later?: boolean) => { puts.push(x); was(x, later); };
    const oc0 = sim.e.enemies.find((q: { type: string }) => q.type === 'ocelot')!;
    let i = 0;
    for (; i < 900 && !e.tangle; i++) sim.frame(oc0.kit!.x - sim.p.x > 70 ? { right: true } : i % 16 < 8 ? { left: true } : { right: true });
    assert.ok(e.tangle, 'caught');
    for (i = 0; i < 300 && (e.tangle || (sim.e as unknown as { down: unknown }).down); i++) sim.frame();
    assert.equal(puts.length, 1, `one put-back (${puts.length})`);
    assert.ok(!e.tangle, 'the tangle is over');
  });
});

test('on the engine: the hush past the border only, the hum unsounded there; leaves make sounds and rings; the curtain covers; Dot at the lantern', () => {
  withToy('normal', (sim, e) => {
    sim.stand(HUSH_TOY.border - 200, Y);
    for (let i = 0; i < 60; i++) sim.frame();
    assert.equal(e.hushK, 0, 'warm before the border');
    sim.stand(HUSH_TOY.border + 150, Y);
    for (let i = 0; i < 60; i++) sim.frame();
    assert.equal(e.hushK, 1, 'hushed past it');
    // (past it, the hum's cues are not sounded: a stand-in hum music, the real humStep)
    const got: number[] = [];
    const tick = sound.humTick;
    sound.humTick = ((_g: number, cues: readonly unknown[]) => { got.push(cues.length); }) as typeof sound.humTick;
    e.humMusic = { step: () => [{ kind: 'note', step: 0, g: 0, dur: 0.2 }] };
    e.humStep();
    e.hushK = 0;
    e.humStep();
    sound.humTick = tick;
    e.humMusic = null;
    assert.deepEqual(got, [0, 1], 'hushed: no cue; warm: the cue');
    sim.stand(HUSH_TOY.border - 200, Y);
    for (let i = 0; i < 60; i++) sim.frame();
    assert.equal(e.hushK, 0, 'warm again back over it');

    // dry leaves: walking on them, sounds into the channel (rings drawn where they are heard); standing, none
    const heard: Array<{ from?: string; r?: number }> = [];
    const take = e.cast!.take.bind(e.cast);
    e.cast!.take = (ev: unknown) => { heard.push(ev as { from?: string }); take(ev); };
    sim.stand(HUSH_TOY.leaves[0] + 20, Y);
    for (let i = 0; i < 40; i++) sim.frame({ right: true });
    const walked = heard.filter((n) => n.from === 'leaves').length;
    assert.ok(walked >= 3, `steps on the leaves are sounds (${walked})`);
    assert.ok(e.rings.length > 0, 'and rings');
    heard.length = 0;
    for (let i = 0; i < 60; i++) sim.frame();
    assert.equal(heard.filter((n) => n.from === 'leaves').length, 0, 'standing on them: silent');
    // (moss: the toy's floor off the leaves is moss stone, not quiet ground; walking there makes no leaf sound)
    sim.stand(HUSH_TOY.leaves[1] + 100, Y);
    for (let i = 0; i < 30; i++) sim.frame({ right: true });
    assert.equal(heard.filter((n) => n.from === 'leaves').length, 0, 'off the leaves: no step sound');

    // the curtain: still in it, covered and calm all the way in
    // (the leaves called the ocelot: it stands down first, as at a put-back, so this is the curtain alone)
    sim.stand(HUSH_TOY.curtain, Y);
    sim.calmCast();
    for (let i = 0; i < 40; i++) sim.frame();
    assert.ok(!e.tangle, 'not caught');
    assert.equal(e.cast!.calmNow(false), 1, `in the curtain and still: hidden (${JSON.stringify((e.cast as unknown as { prey: unknown }).prey)} vx ${sim.p.vx})`);

    // Dot: past the first lantern, her place is the lantern
    sim.stand(HUSH_TOY.lanterns[0] + 300, Y);
    sim.frame();
    const v = { light: undefined as undefined | { on: boolean; x: number } };
    e.guideView(v);
    assert.ok(v.light?.on, 'Dot reads the lanterns');
    assert.equal(v.light!.x, HUSH_TOY.lanterns[0]);
  }, (st) => {
    // (the toy with its ocelot left out: the leaves would call it, and this test is of the ground, not the hunter)
    const L = hushToyLayout(st);
    return { ...L, beats: L.beats.map((b) => ({ ...b, animals: [] })) };
  });
});
