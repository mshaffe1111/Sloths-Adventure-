/**
 * THE GLIDE-IN (ENG-W5B; lay.ts DirectLayout.arrive, ARRIVE, arriveFaults; engine.ts startArrive / stepArrive; toy direct/arriveHarness.ts,
 * 5-84). The lead's design (12-21): 5-1 opens with him arriving from the left, high, already gliding in a gentle gust lane, and landing on
 * a long floor of bare bark with nothing near; nothing can hurt on that screen; no lesson, tip or story line starts until he has landed;
 * it plays when the stage is entered or restarted from its start (a respawn at a flag is a normal respawn); the glide is held for him only
 * until his first touch or the landing. Proved here, both settings:
 *   - untouched, he lands on the bark at the landing, unhurt, in about 2.6 s; Dot's line waits for the landing
 *   - from every start (a touch at every tenth of a second of the glide: left, right, jump), he still lands on the bark, never a fall
 *   - the camera holds where he will land before he gets there, upright and sideways
 *   - a respawn at a flag is a normal respawn; every bot's start is not late (the glide over by 2.7 s) and every bot reaches the shrine
 *   - the maker refuses a glide-in onto a gap, onto soft, or with anything laid on its screen
 * Planted: the glide-in off (the engine's hold dropped at the start): he drops like a stone and Dot speaks while he is in the air (RED).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { ARRIVE, arriveFaults, arriveLand, layDirect } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { GLIDE } from './glide.ts';
import { ARRIVE_ROW as R, ARRIVE_TOY, arriveToyLayout } from './direct/arriveHarness.ts';
import type { Platform } from './types.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');

const DT = 1 / 30;
type Eng = { arriving: unknown; arrivedAt: number; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; canvas: { getBoundingClientRect: () => unknown }; resizeCanvas(): void; respawnAtCheckpoint(r: string): void; updateCamera?: unknown };
const eng = (sim: RealPlay) => sim.e as unknown as Eng;

function register() {
  DIRECT_LEVELS[ARRIVE_TOY] = { id: ARRIVE_TOY, layouts: [{ normal: arriveToyLayout('normal'), easy: arriveToyLayout('easy') }] };
}
function toy(setting: 'easy' | 'normal', view?: { w: number; h: number }): RealPlay {
  setDifficulty(setting);
  register();
  try {
    const sim = withFixtureConfig(threadFixtureLevel(ARRIVE_TOY), () => new RealPlay(ARRIVE_TOY, 1));
    if (view) {
      // (the camera runs: RealPlay stills it on a stage with no play that reads it, realPlay.ts COSMETIC)
      delete (sim.e as unknown as { updateCamera?: unknown }).updateCamera;
      eng(sim).canvas.getBoundingClientRect = () => ({ width: view.w, height: view.h, left: 0, top: 0 });
      eng(sim).resizeCanvas();
    }
    return sim;
  } finally {
    delete DIRECT_LEVELS[ARRIVE_TOY];
  }
}

test('the glide-in lands where the numbers say (from the gust lane force and the leaf speed), and the toy passes the level check', () => {
  assert.equal(arriveLand(), Math.round(ARRIVE.x + (120 * ARRIVE.up) / GLIDE.fallSpeed));
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(ARRIVE_TOY), arriveToyLayout(s), s);
    assert.deepEqual(st.arrive, { x: ARRIVE.x, y: R.low - ARRIVE.up, vx: 120, land: arriveLand(), floor: R.low });
    const v = validateStage(st);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

test('the maker refuses a glide-in onto a gap, onto soft, or with anything laid on its screen', () => {
  const L = arriveToyLayout('normal');
  const lay = (f: (l: typeof L) => void) => {
    const l = structuredClone(L);
    f(l);
    return () => layDirect(threadFixtureLevel(ARRIVE_TOY), l, 'normal');
  };
  assert.throws(lay((l) => { l.beats[0].floors = [{ x0: 0, x1: 200, y: R.low }, { x0: 260, x1: R.bark, y: R.low }]; }), /glide-in: no one floor/);
  assert.throws(lay((l) => { l.beats[0].floors![0].soft = true; }), /not bare bark/);
  assert.throws(lay((l) => { l.beats[0].floors!.push({ x0: 500, x1: 600, y: R.low - 60, thin: 20 }); }), /something stands on its screen/);
  assert.throws(lay((l) => { l.beats[0].stumps = [{ x: 700, floor: R.low }]; }), /stump on its screen/);
  // (and a creature or a hazard zone, read straight)
  const st = layDirect(threadFixtureLevel(ARRIVE_TOY), L, 'normal');
  const start = { x: ARRIVE.x, y: R.low - ARRIVE.up };
  assert.deepEqual(arriveFaults(st, start, arriveLand()), []);
  assert.match(arriveFaults({ ...st, enemies: [{ x: 600 } as never] }, start, arriveLand()).join(), /creature/);
  assert.match(arriveFaults({ ...st, zones: [{ kind: 'spore', x0: 300 } as never] }, start, arriveLand()).join(), /spore zone/);
});

/** untouched from the start: frames until he is down, and what was said before */
function untouched(sim: RealPlay) {
  let t = 0, maxFall = 0, saidInAir = 0;
  while (!sim.p.grounded && t < 6) {
    sim.frame();
    t += DT;
    if (!sim.p.grounded) maxFall = Math.max(maxFall, sim.p.vy);
    if (!sim.p.grounded && sim.said.length) saidInAir++;
  }
  return { t, maxFall, saidInAir };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-84 (${setting}): untouched he glides in and lands on the bark at the landing in about 2.6 s, unhurt; Dot's line waits for the landing`, () => {
    const sim = toy(setting);
    assert.ok(eng(sim).arriving, 'arriving');
    assert.ok(sim.p.x < 60 && sim.p.y <= R.low - ARRIVE.up + 1, 'from the left edge, high');
    const hp = sim.p.hp;
    const r = untouched(sim);
    assert.ok(r.maxFall <= GLIDE.fallSpeed + 0.5, `on the leaf all the way (fastest fall ${r.maxFall.toFixed(0)})`);
    assert.equal(r.saidInAir, 0, 'nothing said while he glided');
    assert.ok(Math.abs(r.t - ARRIVE.up / GLIDE.fallSpeed) < 0.15, `landed after ${r.t.toFixed(2)} s`);
    assert.ok(Math.abs(sim.p.y - R.low) < 1 && Math.abs(sim.p.x - arriveLand()) < 8, `on the bark at ${sim.p.x.toFixed(0)}`);
    assert.equal(sim.p.hp, hp, 'unhurt');
    sim.frame();
    assert.equal(eng(sim).arriving, null, 'the glide-in is over (the frame after he is down)');
    for (let i = 0; i < 10; i++) sim.frame();
    assert.ok(sim.said.some((l) => l.text === R.line), "Dot's line, once he is down");
  });

  test(`5-84 (${setting}): from every start (a touch at every tenth of a second: left, right, jump), he lands on the bark, never a fall`, () => {
    const pads = [{ left: true }, { right: true }, { jump: true, press: true }] as const;
    let runs = 0;
    for (let k = 0; k * 0.1 < ARRIVE.up / GLIDE.fallSpeed - 0.05; k++) {
      for (const pad of pads) {
        const sim = toy(setting);
        for (let i = 0; i < Math.round(k * 0.1 * 30); i++) sim.frame();
        // (the touch: held a second, then let go)
        for (let i = 0; i < 30; i++) sim.frame(i === 0 ? pad : { ...pad, press: false });
        assert.equal(eng(sim).arriving, null, 'his first touch ends the glide-in: he is the player now');
        for (let i = 0; i < 30 * 4 && !sim.p.grounded; i++) sim.frame();
        assert.ok(sim.p.grounded && Math.abs(sim.p.y - R.low) < 1 && !sim.died, `touch ${JSON.stringify(pad)} at ${(k * 0.1).toFixed(1)} s: on the bark (x ${sim.p.x.toFixed(0)}, y ${sim.p.y.toFixed(0)})`);
        runs++;
      }
    }
    assert.ok(runs >= 75, `${runs} starts`);
  });

  for (const view of [{ name: 'upright', w: 390, h: 844 }, { name: 'sideways', w: 844, h: 390 }]) {
    test(`5-84 (${setting}, ${view.name}): the camera holds where he will land before he gets there`, () => {
      assert.ok(landingSeen(setting, view, false) >= 0 && landingSeen(setting, view, false) < 1.6);
    });
  }
}

/** when (s) the landing first comes into view and stays, or -1 if never before he lands; `plant` drops the glide-in's camera frame */
function landingSeen(setting: 'normal' | 'easy', view: { w: number; h: number }, plant: boolean): number {
      const sim = toy(setting, view);
      if (plant) (sim.e as unknown as { frameArrive: () => void }).frameArrive = () => {};
      let seen = -1;
      for (let i = 0; i < 30 * 3 && !sim.p.grounded; i++) {
        sim.frame();
        const c = eng(sim).camera;
        const inView = arriveLand() > c.x + 20 && arriveLand() < c.x + c.viewportWidth - 20 && R.low > c.y && R.low < c.y + c.viewportHeight - 20;
        if (inView && seen < 0) seen = i * DT;
        if (seen >= 0 && !inView) return -1;
      }
      return seen;
}

test('planted: the glide-in camera frame off: sideways the landing is not in view a second before he lands (RED)', () => {
  const s = landingSeen('normal', { w: 844, h: 390 }, true);
  assert.ok(s < 0 || s >= 1.6, `planted: seen at ${s.toFixed(2)}`);
});

for (const setting of ['normal', 'easy'] as const) {

  test(`5-84 (${setting}): a respawn at a flag is a normal respawn (no glide-in)`, () => {
    const sim = toy(setting);
    untouched(sim);
    // (on along the bark, and a full hop up the step to the flag)
    for (let i = 0; i < 30 * 8 && sim.p.x < R.bark + 200; i++) sim.frame({ right: true, ...(sim.p.x > R.bark - 140 && i % 30 < 10 ? { jump: true, press: i % 30 === 0 } : {}) });
    assert.ok(sim.p.x > R.bark + 150, 'at the flag');
    eng(sim).respawnAtCheckpoint('pit');
    for (let i = 0; i < 60; i++) sim.frame();
    assert.equal(eng(sim).arriving, null, 'no glide-in at a flag');
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - R.high) < 1, 'set down at the flag');
  });
}

test('planted: the glide-in off (its hold dropped at the start): he drops like a stone and a line starts in the air (RED)', () => {
  const sim = toy('normal');
  eng(sim).arriving = null;
  const r = untouched(sim);
  assert.ok(r.maxFall > GLIDE.fallSpeed + 50, `planted: he fell at ${r.maxFall.toFixed(0)} px/s`);
  assert.ok(r.saidInAir > 0, 'planted: Dot spoke while he was in the air');
  setDifficulty('normal');
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: the glide-in is over by 2.7 s (his start is not late), and on to the shrine`, () => {
      setDifficulty(s);
      register();
      try {
        withFixtureConfig(threadFixtureLevel(ARRIVE_TOY), () => {
          let at = -1;
          firstTimer(ARRIVE_TOY, 1, CAST_BOTS[bot][s]!, { cap: 600, dotSetting: true, onFrame: (sim: RealPlay) => {
            if (at < 0 && !eng(sim).arriving) at = eng(sim).arrivedAt;
          } });
          assert.ok(at >= 0 && at <= 2.7, `the glide-in ended at ${at.toFixed(2)} s`);
          const r = castRun(bot, s, ARRIVE_TOY, 1);
          assert.ok(r.pass && r.end === 'shrine', `${r.end}, rescues ${r.rescues}`);
        });
      } finally {
        delete DIRECT_LEVELS[ARRIVE_TOY];
        setDifficulty('normal');
      }
    });
  }
}

test('the floor under the toy glide-in is one bare floor (as laid)', () => {
  const st = layDirect(threadFixtureLevel(ARRIVE_TOY), arriveToyLayout('normal'), 'normal');
  const under = st.platforms.filter((q: Platform) => q.x <= arriveLand() && q.x + q.width >= arriveLand());
  assert.equal(under.length, 1);
});
