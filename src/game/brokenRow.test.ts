/**
 * THE BROKEN LINE (ENG-44A P5; 4-4 "Both Hands": "a line ends short; the only way on is a long let-go with the gust behind, read from the
 * chimes"; Easy: "a catch line under each long gap", "the broken line's gap shorter"; direct/lay.ts LineRow.broken and brokenFaults,
 * lineReach.ts; the broken toy direct/linesHarness.ts, 4-73), on both settings:
 *   - lineReach.ts's hop off a line is the real engine's: caught or not, gap by gap, tapped and held, the leaf open (never a formula);
 *   - brokenFaults refuses a gap the calm hop makes, a gap no moment of the gust's cycle carries him over (it LOOKS for a let-go window in
 *     3 of the gust's own cycles, the push flown as it rises and dies), no lane (or one blowing the wrong way) over the end, and on Easy a
 *     gap with no catch line (RED on the base: there was no broken line and no check);
 *   - in the REAL engine at the broken end: a held let-go in the calm falls short (Normal: into the white; Easy: onto the catch line), the
 *     same let-go at the start of a full gust reaches line B.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { brokenFaults, layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HANG_DROP } from './rope.ts';
import { lineHop } from './lineReach.ts';
import { zoneState, type Zone } from './zones.ts';
import type { Rope } from './types.ts';
import { BROKEN_ROW as T, BROKEN_TOY, brokenToyLayout } from './direct/linesHarness.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];

function play<R>(layout: (s: Setting) => DirectLayout, s: Setting, fn: (r: RealPlay) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[BROKEN_TOY] = { id: BROKEN_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(BROKEN_TOY), () => fn(new RealPlay(BROKEN_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[BROKEN_TOY];
    setDifficulty('normal');
  }
}
/** two lines end to end, `gap` px apart (the flight model's check against the engine) */
const twoLines = (gap: number) => (_s: Setting): DirectLayout => ({
  width: 3000, height: 1100, spawn: { x: 150, floor: 700 }, exit: { x: 2800, floor: 700 },
  beats: [{ name: 'A two lines', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 400, y: 700 }, { x0: 2500, x1: 3000, y: 700 }],
    lines: [{ x0: 500, x1: 1000, y: 400 }, { x0: 1000 + gap, x1: 1600 + gap, y: 400 }] }],
});

for (const s of SETTINGS) {
  test(`${s}: the flight model's hop off a line is the real engine's, gap by gap, tapped and held`, () => {
    for (const hold of [0, 0.6]) for (const gap of [100, 140, 180, 220, 260, 300]) {
      play(twoLines(gap), s, (r) => {
        const [A, B] = r.ropes;
        r.hang(A, A.x1, A.y + HANG_DROP);
        r.frame({});
        r.frame({ right: true, press: true, jump: true });
        let caught = false;
        for (let i = 0; i < 90 && !caught; i++) { r.frame({ right: true, jump: i < Math.round(hold * 30) - 1 }); caught = !!r.p.hanging && r.e.ropeId === B.id; }
        const sim = lineHop(A, A.x1, 1, { hold, leaf: r.e.skills.has('glide'), wind: 0 }, { ropes: [A, B], ledges: [] });
        assert.equal(!!sim, caught, `hold ${hold} s, gap ${gap}: the model says ${!!sim}, the engine ${caught}`);
      });
    }
  });
}

test('brokenFaults: the toy lays; a calm-made gap, a gap past the gust, a gust too short to fly on, no lane, a wrong-way lane and Easy with no catch line do not', () => {
  for (const s of SETTINGS) assert.doesNotThrow(() => layDirect(threadFixtureLevel(BROKEN_TOY), brokenToyLayout(s), s), s);
  const st = layDirect(threadFixtureLevel(BROKEN_TOY), brokenToyLayout('normal'), 'normal');
  const A = st.ropes!.find((r) => r.broken === 'right')!, B = st.ropes!.find((r) => r !== A)!;
  const lane = (st.zones ?? []).filter((z) => z.kind === 'wind');
  const ledges = st.platforms;
  const gapOf = (gap: number): { ropes: Rope[]; ledges: typeof ledges } => ({ ropes: [A, { ...B, x0: A.x1 + gap }], ledges });
  assert.deepEqual(brokenFaults(A, gapOf(T.gap.normal), lane, false, true), []);
  assert.match(brokenFaults(A, gapOf(240), lane, false, true).join(), /a hop in the calm reaches beyond the break/);
  assert.match(brokenFaults(A, gapOf(520), lane, false, true).join(), /no let-go window in 3 gusts/);
  // (a gust too short for the flight: no moment of its cycle carries the hop over; the refusal names the leaf the gap is built for)
  const brief = lane.map((z) => ({ ...z, active: 0.3, period: z.period }));
  assert.match(brokenFaults(A, gapOf(T.gap.normal), brief, false, true).join(), /no let-go window in 3 gusts.*built for the leaf/);
  assert.match(brokenFaults(A, gapOf(T.gap.normal), [], false, true).join(), /no gust lane over its end/);
  assert.match(brokenFaults(A, gapOf(T.gap.normal), lane.map((z) => ({ ...z, dir: -1 as const })), false, true).join(), /no gust lane over its end/);
  assert.match(brokenFaults(A, gapOf(T.gap.easy), lane, true, true).join(), /on Easy no catch line under the gap/);
  const bad = brokenToyLayout('normal');
  bad.beats[1].lines = [{ ...bad.beats[1].lines![0], x0: T.a.x1 + 240 }];
  assert.throws(() => layDirect(threadFixtureLevel(BROKEN_TOY), bad, 'normal'), /a hop in the calm reaches beyond the break/);
});

for (const s of SETTINGS) {
  test(`${s}: at the broken end a held let-go in the calm falls short; at a full gust's start it reaches line B`, () => {
    for (const when of ['calm', 'gust'] as const) {
      play(brokenToyLayout, s, (r) => {
        const A = r.ropes.find((q) => q.broken === 'right')!, B = r.ropes.find((q) => q.x1 === T.bEnd)!;
        const C = r.ropes.find((q) => q.y === T.catch.y);
        const z = (r.e.currentStage.zones ?? []).find((q: Zone) => q.kind === 'wind')!;
        r.hang(A, A.x1, A.y + HANG_DROP);
        // (the calm: the quiet spell's start, the whole flight in it; the gust: its first frame at full strength)
        for (let i = 0; i < 30 * z.period * 2; i++) {
          const st = zoneState(z, r.t);
          if (when === 'calm' ? st.phase === 'idle' && zoneState(z, r.t + 2).phase === 'idle' : st.phase === 'active' && st.strength > 0.99) break;
          r.frame({});
        }
        assert.ok(r.p.hanging, 'still at the broken end');
        r.frame({ right: true, press: true, jump: true });
        let on: Rope | null = null, low = 0;
        for (let i = 0; i < 90 && !on; i++) {
          r.frame({ right: true, jump: true });
          low = Math.max(low, r.p.y);
          if (r.p.hanging) on = r.ropes.find((q) => q.id === r.e.ropeId) ?? null;
        }
        if (when === 'gust') assert.equal(on, B, `the gust carries him onto line B (on ${on?.x0 ?? 'none'})`);
        else if (s === 'easy') assert.equal(on, C, `Easy: the catch line catches the miss (on ${on?.x0 ?? 'none'})`);
        else assert.ok(!on && low > T.mistTop, `Normal: he falls into the white (on ${on?.x0 ?? 'none'}, lowest y ${Math.round(low)})`);
      });
    }
  });
}
