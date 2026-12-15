/**
 * THE FIRST GUST (ENG-42A P4; direct/lay.ts Beat.gusts, zones.ts windPush, w4Kit.ts chimeLean, w4Play.ts; on the gust toy
 * direct/gustHarness.ts, 4-87): a tailwind lane over flat moss with a chime post before it, on both settings:
 *   - the lane is a wind zone of the stage and its chime listens to that very zone (proto.w4.chimes);
 *   - the chimes swing and ring FIRST (the warn: no push yet), then the gust pushes the way it blows, then a quiet spell;
 *   - in the REAL engine he is carried along it in a gust, and Dot's chime line is said as the chimes ring before the first one;
 *   - the builder's check refuses a lane with no chime, a chime on no floor or behind the lane, or a cycle with no warn.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { GUST, gustFaults, layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { windPush, zoneState, type Zone } from './zones.ts';
import { chimeLean } from './w4Kit.ts';
import { GUST_ROW as T, GUST_TOY, gustToyLayout } from './direct/gustHarness.ts';

type Setting = 'normal' | 'easy';
const lay = (s: Setting) => layDirect(threadFixtureLevel(GUST_TOY), gustToyLayout(s), s);

test('the lane is a wind zone and its chime listens to it', () => {
  const st = lay('normal') as ReturnType<typeof lay> & { proto: { w4?: { chimes?: Array<{ x: number; y: number; zone: number }> } } };
  const lanes = (st.zones ?? []).filter((z) => z.kind === 'wind');
  assert.equal(lanes.length, 1);
  assert.deepEqual([lanes[0].x0, lanes[0].x1, lanes[0].dir, lanes[0].baseY], [T.lane0, T.lane1, 1, T.floor]);
  assert.deepEqual(st.proto.w4?.chimes, [{ x: T.chime, y: T.floor, zone: st.zones!.indexOf(lanes[0]) }]);
  for (const s of ['normal', 'easy'] as const) { setDifficulty(s); assert.deepEqual(validateStage(lay(s)).errors, [], s); }
  setDifficulty('normal');
});

test('the chimes swing first, then the gust blows the way they leaned, then a quiet spell', () => {
  const z = (lay('normal').zones ?? []).find((q) => q.kind === 'wind') as Zone;
  const mid = (T.lane0 + T.lane1) / 2;
  const seen = { idle: false, warn: false, active: false };
  for (let t = 0; t < z.period * 2; t += 1 / 30) {
    const ph = zoneState(z, t).phase;
    const push = windPush([z], mid, T.floor - 40, t, true);
    seen[ph] = true;
    if (ph === 'warn') {
      assert.equal(push, 0, 'no push while the chimes swing');
      assert.ok(chimeLean(z, t).ringing, 'they ring in the warn');
    }
    if (ph === 'idle') assert.equal(push, 0, 'a quiet spell');
    if (ph === 'active' && zoneState(z, t).strength > 0.99) assert.ok(push > 0, 'the gust pushes the way it blows');
  }
  assert.deepEqual(seen, { idle: true, warn: true, active: true });
  assert.ok(z.warn >= 1 && z.period - z.warn - z.active >= 1);
});

test('the builder\'s check: no chime, a chime on no floor or behind the lane, or no warn does not lay', () => {
  const plats = lay('normal').platforms;
  const z = { x0: T.lane0, x1: T.lane1, baseY: T.floor, dir: 1 as const, period: GUST.period, warn: GUST.warn, active: GUST.active, force: GUST.force };
  assert.deepEqual(gustFaults(z, [T.chime], plats), []);
  assert.match(gustFaults(z, [], plats).join(), /no chime/);
  assert.match(gustFaults(z, [T.chime], plats.map((p) => ({ ...p, y: p.y + 50 }))).join(), /on no floor/);
  assert.match(gustFaults(z, [T.lane1 + 200], plats).join(), /not in the lane or just before it/);
  assert.match(gustFaults({ ...z, warn: 0.3 }, [T.chime], plats).join(), /warn/);
  const bad = gustToyLayout('normal');
  bad.beats[0].gusts = [{ ...bad.beats[0].gusts![0], chimes: [] }];
  assert.throws(() => layDirect(threadFixtureLevel(GUST_TOY), bad, 'normal'), /no chime/);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine the chimes ring first, Dot says so, and a gust carries him along`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[GUST_TOY] = { id: GUST_TOY, layouts: [{ normal: gustToyLayout('normal'), easy: gustToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(GUST_TOY), () => {
        const r = new RealPlay(GUST_TOY, 1);
        const z = (r.e.currentStage.zones ?? [] as Zone[]).find((q: Zone) => q.kind === 'wind')!;
        r.stand((T.lane0 + T.lane1) / 2, T.floor);
        const x0 = r.p.x;
        let rang = -1, pushed = -1;
        for (let i = 0; i < 30 * z.period * 2 && pushed < 0; i++) {
          r.frame({});
          const ph = zoneState(z, r.t).phase;
          if (ph === 'warn' && rang < 0) rang = i;
          if (r.p.x > x0 + 40) pushed = i;
        }
        t.diagnostic(`${s}: the chimes rang at frame ${rang}, he was carried 40 px by frame ${pushed}`);
        assert.ok(rang >= 0 && pushed > rang, 'the chimes swing before the gust moves him');
        assert.ok(r.said.some((l) => /chimes/i.test(l.text)), `Dot says the chimes: ${JSON.stringify(r.said.map((l) => l.text))}`);
      });
    } finally {
      delete DIRECT_LEVELS[GUST_TOY];
      setDifficulty('normal');
    }
  });
}
