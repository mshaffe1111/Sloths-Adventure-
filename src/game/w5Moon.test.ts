/**
 * LIGHT AND SHADE STEPS (ENG-W5H; w5Moon.ts, run by w5Play.ts, laid by lay.ts Beat.moons; toys direct/moonHarness.ts 5-55 to 5-57), on the
 * rules and in the real engine, both settings:
 *   - the breath: shade, light coming, light, light going; both places there through each change; one length a setting
 *   - THE PROOF the lead asked for: no moment in a breath at which a careful child on a step has nothing to stand on. A step with a petal and
 *     a bark holds him for whole breaths standing dead still, sat or not; from a light-only or a shade-only step, seeing it start to go
 *     and hopping, he is on the next place in time. PLANTED: a change of 0.1 s, RED
 *   - the maker refuses a bad row (moonFaults), each fault planted
 *   - the stare, the dark flower and its firefly (once, three steps, for good)
 *   - HE WALKS ON: looking, nothing comes; walking away the steps open ahead of him; stopped, hopping, running or gliding he is never dropped;
 *     what is lit stays lit. PLANTED: the light held back, he falls, RED
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DT, RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { difficulty, setDifficulty } from './difficulty.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { MOON_ROW, MOON_TOY, moonToyLayout, WALKON_ROW, WALKON_TOY, walkOnToyLayout, WAVE_TOY, waveToyLayout } from './direct/moonHarness.ts';
import { flickerGone, MOON_MOMENT, MOON5_SIZE, breathAt, breathOf, DARK5, FOLLOW5, layMoons, MOON5, MOON5_CHILD, moonFaults, moonHolds, MAY_GO, MOON5_STEP, stepThere, W5Moon, type Moon, type MoonRow } from './w5Moon.ts';
import { SOFT, W5_TEACH } from './w5Kit.ts';
import type { W5Play } from './w5Play.ts';
import { barkAt, MOOD_LOOK } from './w5LightLook.ts';
import { barkStops, poolSlot, waned } from './w5MoonLook.ts';
import { GuideQueue, hushAll, type GuideLine } from './dotGuide.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import type { Platform } from './types.ts';

const BOTH = ['normal', 'easy'] as const;
function onToy<X>(id: string, layout: (s: Setting) => DirectLayout, s: Setting, fn: (sim: RealPlay, w5: W5Play) => X): X {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      setDifficulty(s);
      const sim = new RealPlay(id, 1);
      return fn(sim, (sim.e as unknown as { w5: W5Play }).w5);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
const run = (sim: RealPlay, secs: number, pad: (t: number) => Pad = () => ({}), each?: () => void) => {
  for (let t = 0; t < secs; t += DT) { sim.frame(pad(t)); each?.(); }
};

/** from every light-only and shade-only step of 5-55's gap, both ways: he paces on it, sees it start to go, and hops; the ones that did not land */
function hopsOff(sim: RealPlay, w5: W5Play, s: Setting): string[] {
  const m = w5.moon!.moons[1], B = MOON5[s], out: string[] = [];
  m.steps.forEach((q, i) => {
    if (!q.only) return;
    for (const way of [1, -1] as const) {
      // (past the end of the row: the bank)
      const G = MOON_ROW.gap, to = m.steps[i + way] ?? { x: way > 0 ? G.x1 + 45 : G.x0 - 45, y: MOON_ROW.floor, w: 90 };
      const goes = q.only === 'light' ? B.shade + B.over + B.light : B.shade;
      w5.moon!.t = goes - 0.3;
      sim.stand(q.x, q.y - (q.only === 'light' ? 30 : 0));
      // (0.3 s pacing on it, then MOON5_CHILD.see s to see it, then he goes)
      run(sim, 0.3 + MOON5_CHILD.see, (u) => (Math.floor(u / 0.1) % 2 ? { left: true } : { right: true }));
      let up = -1, done = false;
      for (let f = 0; f < 45 && !done; f++) {
        const lip = way > 0 ? q.x + q.w / 2 - 12 : q.x - q.w / 2 + 12;
        const press = up < 0 && (sim.p.x - lip) * way >= 0;
        if (press) up = f;
        const steer: Pad = up >= 0 && Math.abs(sim.p.x - to.x) < 14 ? {} : (to.x - sim.p.x) > 0 ? { right: true } : { left: true };
        sim.frame({ ...steer, ...(up >= 0 && f - up < 9 ? { jump: true, press } : {}) });
        done = up >= 0 && f > up + 2 && sim.p.grounded;
      }
      if (!(done && Math.abs(sim.p.x - to.x) <= to.w / 2 + 12 && sim.p.y <= to.y + 1.5)) out.push(`${q.only}-only at ${q.x}, ${way > 0 ? 'on' : 'back'}: he is at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}, the next at ${to.x}, ${to.y}`);
    }
  });
  return out;
}

test('the breath: shade, coming, light, going; both places are there through each change, one of them always; 8.4 s, Easy 11 s', () => {
  assert.ok(Math.abs(breathOf('normal') - 8.4) < 1e-9 && Math.abs(breathOf('easy') - 11) < 1e-9);
  for (const s of BOTH) {
    const seen: string[] = [];
    for (let t = 0; t < breathOf(s); t += 0.01) {
      const b = breathAt(t, 0, s);
      if (seen[seen.length - 1] !== b.phase) seen.push(b.phase);
      assert.ok(b.petal || b.bark, `${s} ${t}: something is there`);
      if (b.phase === 'coming' || b.phase === 'going') assert.ok(b.petal && b.bark, `${s} ${t}: both through the change`);
    }
    assert.deepEqual(seen, ['shade', 'coming', 'light', 'going']);
    // (half a breath apart they breathe against each other: one's light is full in the other's shade)
    const mid = MOON5[s].shade + MOON5[s].over + MOON5[s].light / 2;
    assert.equal(breathAt(mid, 0, s).phase, 'light');
    assert.equal(breathAt(mid, 0.5, s).phase, 'shade');
  }
});

for (const s of BOTH) {
  test(`${s}: on a step with a petal and a bark he stands dead still for two breaths and is never dropped (he sits; it lowers him onto the bark)`, (t) => {
    onToy(MOON_TOY, moonToyLayout, s, (sim, w5) => {
      const steps = w5.moon!.moons.flatMap((m) => m.steps).filter((q) => q.petal !== undefined && q.bark !== undefined);
      assert.ok(steps.length >= 6);
      let sat = 0, frames = 0;
      for (const q of steps) for (const from of [0, 0.3, 0.55, 0.8]) {
        w5.moon!.t = from * breathOf(s);
        // (each time he comes to it anew: one that rose under him as he waited carries him and never seats him, till he has stood elsewhere)
        (w5.moon as unknown as { lifted: null }).lifted = null;
        sim.stand(q.x, q.y);
        run(sim, 0.1);
        sim.stand(q.x, sim.platforms.filter((p) => !p.broken && (p.id === q.petal || p.id === q.bark)).reduce((a, p) => Math.min(a, p.y), Infinity));
        run(sim, 0.1, () => ({ right: true }));
        let low = -Infinity;
        run(sim, 2 * breathOf(s), () => ({}), () => { frames++; low = Math.max(low, sim.p.y); if (w5.softNow.phase === 'held') sat++; });
        assert.ok(low <= q.y + 1.5 && !sim.died, `the step at ${q.x}, from ${from}: never under its bark (lowest feet ${low}, bark ${q.y})`);
      }
      assert.ok(sat > 0, 'and he did sit on some petals');
      t.diagnostic(`${steps.length} steps x 4 moments, ${frames} frames, ${sat} of them sat; none under a bark`);
    });
  });

  test(`${s}: from a light-only and a shade-only step he sees it start to go, hops, and is on the next place in time, both ways; PLANTED, a change of 0.2 s, he is dropped`, (t) => {
    onToy(MOON_TOY, moonToyLayout, s, (sim, w5) => {
      const missed = hopsOff(sim, w5, s);
      assert.deepEqual(missed, []);
      const was = MOON5[s].over;
      MOON5[s].over = 0.2;
      try { assert.ok(hopsOff(sim, w5, s).length > 0, 'planted: RED'); } finally { MOON5[s].over = was; }
      t.diagnostic('4 hops off steps that were going, all landed; with a 0.2 s change they are not');
    });
  });

  test(`${s}: the proof over every moment (moonHolds) is clean on the toys, and PLANTED, a change of 0.1 s, it is RED`, () => {
    for (const layout of [moonToyLayout, waveToyLayout]) {
      const st = buildThreadFixtureStage(threadFixtureLevel(layout === moonToyLayout ? MOON_TOY : WAVE_TOY), s) as unknown as { proto: { w5: { moons: Moon[] } }; platforms: Platform[] };
      assert.deepEqual(moonHolds(st.proto.w5.moons, st.platforms, s), []);
      const was = MOON5[s].over;
      MOON5[s].over = 0.1;
      try { assert.ok(moonHolds(st.proto.w5.moons, st.platforms, s).length > 0, 'planted: RED'); } finally { MOON5[s].over = was; }
    }
  });
}

test('a wave of light (`onward`, 5-8\'s, the lead 2026-12-22) is judged the way he goes, from the same 15% of a breath, and only with a flag on its far bank; planted: the flag gone, the word gone, the light too slow, RED', () => {
  const P = breathOf('normal'), lay = (later: number, word: boolean, flags: Array<{ x: number; y: number }>) => {
    let id = 1;
    const bank = (x0: number, x1: number, y = 900) => ({ id: id++, x: x0, y, width: x1 - x0, height: 400, type: 'solid', style: 'moss_stone' }) as Platform;
    // (six light steps, 190 px apart, over a drop, a flower for each but the first two; before it the first breath over solid ground)
    const xs = Array.from({ length: 6 }, (_, i) => 1121 + i * 190), platforms = [bank(0, 1000), bank(2190, 3000), ...xs.slice(2, 5).map((x) => bank(x + 60, x + 130, 1050))];
    const rows: MoonRow[] = [{ x: 200, floor: 900, steps: [{ x: 300, y: 842 }] }, ...[[0, 1], [2], [3], [4], [5]].map((of, k): MoonRow => ({
      x: k === 0 ? 955 : k === 4 ? 2240 : xs[of[0]] + 95, floor: k === 0 || k === 4 ? 900 : 1050, phase: (((-later * k) / P) % 1 + 1) % 1, pool: { x0: 900, x1: 2400 },
      steps: of.map((i) => ({ x: xs[i], y: 880, only: 'light' as const })), ...(word ? { onward: true as const } : {}),
    }))];
    return moonFaults(layMoons(rows, platforms, () => id++, 'normal'), platforms, { width: 3000 }, 'normal', undefined, undefined, flags).join('; ');
  };
  const flag = [{ x: 2400, y: 900 }];
  assert.equal(lay(1.35, true, flag), '');
  assert.match(lay(1.35, true, []), /its far bank carries no flag/);
  assert.match(lay(1.35, true, [{ x: 500, y: 900 }]), /its far bank carries no flag/, 'the flag before it does not count');
  assert.match(lay(1.35, false, flag), /he may set off to cross them in 0% of a breath/, 'without the word it is judged both ways, as every run is');
  assert.match(lay(1.7, true, flag), /under 15%/, 'the 15% stays, the way he goes');
});

test("each flower of a wave is heard as it opens, a note higher than the one before it, and only from near; a flower that is no wave's never", () => {
  let id = 1;
  const F = 900, platforms = [{ id: id++, x: 0, y: F, width: 3000, height: 400, type: 'solid', style: 'log' } as Platform], P = breathOf('normal');
  const rows = [0, 1, 2, 3].map((k): MoonRow => ({ x: 500 + 200 * k, floor: F, phase: (((-1.2 * k) / P) % 1 + 1) % 1, steps: [{ x: 600 + 200 * k, y: 842, only: 'light' }], ...(k < 3 ? { onward: true as const } : {}) }));
  const listen = (x: number) => {
    const moon = new W5Moon(layMoons(rows, platforms, () => id++, 'normal'), platforms), out: Array<[number, number]> = [];
    for (let t = 0; t < P; t += 1 / 30) moon.step(1 / 30, { player: { x, y: F, grounded: true } as never, easy: false, steer: 0, sfx: () => {}, note: (k) => out.push([k, Math.round(moon.t * 10) / 10]) });
    return out;
  };
  const near = listen(480), lit = MOON5.normal.shade;
  assert.deepEqual(near.map((q) => q[0]), [0, 1, 2]);
  near.forEach(([, at], k) => assert.ok(Math.abs(at - lit - 1.2 * k) < 0.15, `note ${k} at ${at} s`));
  assert.deepEqual(listen(2900), []);
});

test('the maker refuses a bad row: each fault, planted', () => {
  const F = 900;
  const lay = (rows: MoonRow[], gap?: [number, number], bark: Array<[number, number, string?]> = [], roomOf?: (x: number, y: number) => number, way: 1 | -1 = 1) => {
    let id = 1;
    const block = (x0: number, x1: number) => ({ id: id++, x: x0, y: F, width: x1 - x0, height: 400, type: 'solid', style: 'log' }) as Platform;
    const platforms = gap ? [block(0, gap[0]), block(gap[1], 4000)] : [block(0, 4000)];
    platforms.push(...bark.map(([x0, x1, kind]) => ({ id: id++, x: x0, y: F, width: x1 - x0, height: 24, type: kind === 'crumble' ? 'fragile' : 'solid', style: 'branch', ...(kind === 'soft' ? { soft: true } : {}) }) as Platform));
    return moonFaults(layMoons(rows, platforms, () => id++, 'normal'), platforms, { width: 4000 }, 'normal', roomOf, () => way).join('; ');
  };
  const steps = (kinds: string, x = 600, y = 842, apart = 170) => [...kinds].map((k, i) => ({ x: x + i * apart, y, ...(k === 'l' ? { only: 'light' as const } : k === 's' ? { only: 'shade' as const } : {}) }));
  assert.equal(lay([{ x: 500, floor: F, steps: steps('bbb') }]), '');
  assert.match(lay([{ x: 500, floor: 700, steps: steps('bbb') }]), /no floor at 700 under its foot/);
  assert.match(lay([{ x: 500, floor: F, steps: [] }]), /no steps/);
  assert.match(lay([{ x: 500, floor: F, phase: 1.5, steps: steps('b') }]), /not in 0\.\.1/);
  assert.match(lay([{ x: 500, floor: F, pool: { x0: 500, x1: 700 }, steps: steps('bbb') }]), /outside its light/);
  assert.match(lay([{ x: 500, floor: F, steps: [{ x: 600, y: 842, w: 40 }] }]), /under 70/);
  assert.match(lay([{ x: 500, floor: F, steps: [{ x: 600, y: 890 }] }]), /inside or under another piece/);
  assert.match(lay([{ x: 500, floor: F, steps: [{ x: 600, y: 842 }, { x: 640, y: 842 }] }]), /share a place/);
  assert.match(lay([{ x: 500, floor: F, steps: [...steps('b'), { x: 770, y: 600 }] }]), /a hop from nothing/);
  assert.match(lay([{ x: 700, floor: F, steps: steps('bbb', 890, 895) }], [800, 1350]), /taught over solid ground/);
  // (two light-only steps side by side in one flower's light, over a drop: as they go, the first has nowhere: the rest is two hops off)
  assert.match(lay([{ x: 100, floor: F, steps: steps('b', 200) }, { x: 700, floor: F, steps: steps('bllllb', 890, 895) }], [800, 1840]), /nowhere within a hop that stays/);
  // (light, shade, light: each has a neighbour that stays, but no moment to set off that crosses all three)
  assert.match(lay([{ x: 100, floor: F, steps: steps('b', 200) }, { x: 700, floor: F, steps: steps('blslb', 890, 895) }], [800, 1670]), /he may set off to cross them in 0% of a breath/);
  // (bark long enough to stand on between them ends the run, and so does a room's door; too short, soft or crumbling it does not)
  const lsl = [{ x: 100, floor: F, steps: steps('b', 200) }, { x: 700, floor: F, steps: [{ x: 858, y: 895, only: 'light' as const }, { x: 1066, y: 895, only: 'shade' as const }, { x: 1274, y: 895, only: 'light' as const }] }];
  const uncrossed = /he may set off to cross them in 0% of a breath/;
  assert.equal(lay(lsl, [800, 1332], [[918, 1006], [1126, 1214]]), '');
  assert.match(lay(lsl, [800, 1332]), uncrossed, 'no bark');
  assert.match(lay(lsl, [800, 1332], [[927, 997], [1135, 1205]]), uncrossed, 'a sliver of 70 px');
  assert.match(lay(lsl, [800, 1332], [[918, 1006, 'soft'], [1126, 1214, 'soft']]), uncrossed, 'soft: he would sit');
  assert.match(lay(lsl, [800, 1332], [[918, 1006, 'crumble'], [1126, 1214, 'crumble']]), uncrossed, 'crumbling');
  assert.doesNotMatch(lay(lsl, [800, 1332], [], (x) => (x > 1160 ? 2 : x > 960 ? 1 : 0)), uncrossed, 'a door between each');
  // (he only ever waits on bark: the first shade-only step comes off the bank or an islet, the way he goes)
  const row = (kinds: string) => [{ x: 100, floor: F, steps: steps('b', 200) }, { x: 700, floor: F, steps: steps(kinds, 890, 895) }], waits = /the shade-only step at \d+: he comes to it off/;
  assert.equal(lay(row('sblb'), [800, 1500]), '', 'off the bank');
  assert.equal(lay(row('ssbb'), [800, 1500]), '', 'the second crossed with the first');
  assert.match(lay(row('bsbb'), [800, 1500]), waits, 'off a petal');
  assert.match(lay(row('blsb'), [800, 1500]), waits, 'off a step the light has');
  assert.match(lay(row('sblb'), [800, 1500], [], undefined, -1), waits, 'the same row walked the other way');
  assert.equal(lay(row('bbls'), [800, 1500], [], undefined, -1), '', 'and its mirror');
  const islet = (x0: number, x1: number, kind?: string) => lay([{ x: 100, floor: F, steps: steps('b', 200) }, { x: 700, floor: F, steps: [{ x: 890, y: 895 }, { x: 1090, y: 895, only: 'shade' as const }, { x: 1240, y: 895 }] }], [800, 1330], [[x0, x1, kind]]);
  assert.equal(islet(945, 1035), '', 'off an islet');
  assert.match(islet(955, 1025), waits, 'a sliver of 70 px');
  assert.match(islet(945, 1035, 'soft'), waits, 'a soft one');
  assert.equal(lay([{ x: 500, floor: F, size: MOON5_SIZE.most, steps: steps('bbb') }]), '');
  assert.match(lay([{ x: 500, floor: F, size: 2, steps: steps('bbb') }]), /its size 2 is not/);
  assert.match(lay([{ x: 500, floor: F, dark: true, steps: steps('ss') }]), /2 steps, not 3/);
  assert.match(lay([{ x: 500, floor: F, dark: true, steps: steps('sss') }, { x: 1500, floor: F, dark: true, steps: steps('sss', 1600) }]), /2 dark flowers/);
  const on = (o: Partial<{ x: number; w: number; n: number; up: number }>, gap: [number, number] = [1000, 1500]) => {
    const q = { x: 600, w: 100, n: 5, up: 0, ...o };
    return lay([{ x: q.x, floor: F, follow: true, steps: Array.from({ length: q.n }, (_, i) => ({ x: gap[0] + 50 + i * (500 / q.n), y: F - q.up * i, w: q.w })) }], gap);
  };
  assert.equal(on({}), '');
  assert.match(on({ x: 900 }), /under 240/);
  // (she waited: the worn patch before the flower, the strand a way off, both on its floor)
  const her = (waited: { worn?: number; strand?: number }) => lay([{ x: 600, floor: F, follow: true, waited, steps: Array.from({ length: 5 }, (_, i) => ({ x: 1050 + i * 100, y: F, w: 100 })) }], [1000, 1500]);
  assert.equal(her({ worn: 720, strand: 390 }), '');
  assert.match(her({ worn: 950 }), /worn patch at 950 is not on its floor before it/);
  assert.match(her({ strand: 990 }), /strand at 990 is not on its floor/);
  assert.match(her({ worn: 720, strand: 640 }), /it is to be found/);
  assert.match(lay([{ x: 500, floor: F, waited: { worn: 600 }, steps: steps('bbb') }]), /she waited only at the great flower/);
  assert.match(on({ w: 80 }), /they touch/);
  assert.match(on({ up: 20 }), /never hops/);
  assert.match(on({}, [1000, 1700]), /its last step meets no floor/);
});

test("Dot's words for it are the lead's, said as the first one comes into view; the stare opens the view in the light and lets it go", () => {
  assert.equal(W5_TEACH.moon, "The flower's breathing. Walk with it.");
  onToy(MOON_TOY, moonToyLayout, 'normal', (sim, w5) => {
    sim.stand(200, 900);
    run(sim, 0.2, () => ({ right: true }));
    assert.ok(sim.said.some((q) => q.text === W5_TEACH.moon), 'said');
    const zoom = () => (sim.e as unknown as { zoom: number }).zoom;
    sim.stand(MOON_ROW.first.x + 80, 900);
    w5.moon!.t = 0;
    run(sim, 2);
    const usual = zoom();
    w5.moon!.t = MOON5.normal.shade + MOON5.normal.over;
    run(sim, 2.8);
    assert.ok(w5.stare > 0.9, `the stare ${w5.stare}`);
    assert.ok(zoom() < usual * 0.97, `the view opened (${zoom().toFixed(3)} of ${usual.toFixed(3)})`);
    run(sim, 4);
    assert.ok(w5.stare < 0.1, 'and in the shade it is gone');
  });
});

for (const s of BOTH) {
  test(`${s}: the dark flower: nothing till he comes near; the firefly once; its three steps light one by one and stay`, () => {
    onToy(WALKON_TOY, walkOnToyLayout, s, (sim, w5) => {
      const m = w5.moon!, i = m.moons.findIndex((q) => q.dark), D = m.moons[i];
      const lit = () => D.steps.filter((q) => !sim.platforms.find((p) => p.id === q.bark)!.broken).length;
      const view = { x0: 700, x1: 1500, y0: 300 };
      sim.stand(400, 900);
      run(sim, 4);
      assert.equal(lit(), 0);
      assert.equal(m.flicker(i, view, sim.p), null, 'he has not come');
      sim.stand(D.steps[0].x - 160, 900);
      const at: number[] = [];
      let n = 0, close = Infinity;
      run(sim, DARK5.come + DARK5.face + 3 * DARK5.step + 0.2, () => ({}), () => {
        const f = m.flicker(i, view, sim.p);
        if (f) close = Math.min(close, Math.hypot(f.x - sim.p.x, f.y - (sim.p.y - 70)));
        if (lit() > n) { n = lit(); at.push(+m.dark[i]!.t.toFixed(2)); }
      });
      assert.equal(n, 3);
      assert.ok(at[1] - at[0] > 0.5 && at[2] - at[1] > 0.5, `one by one: ${at}`);
      assert.ok(close < 90, `he came close to his face (${close.toFixed(0)} px)`);
      const moments = (sim.e as unknown as { moments: string[] }).moments;
      let gone = -1, told = -1;
      run(sim, 20, () => ({}), () => {
        if (gone < 0 && !m.flicker(i, view, sim.p)) gone = sim.t;
        if (told < 0 && moments.includes(MOON_MOMENT.gone)) told = sim.t;
      });
      assert.ok(gone > 0 && Math.abs(gone - told) < 0.07, `the moment comes as he goes (gone ${gone.toFixed(2)}, told ${told.toFixed(2)})`);
      assert.equal(lit(), 3, 'they stay');
      assert.equal(m.flicker(i, view, sim.p), null, 'he has gone');
      w5.calm();
      sim.stand(400, 900);
      run(sim, 1);
      sim.stand(D.steps[0].x - 160, 900);
      run(sim, 1);
      assert.equal(m.flicker(i, view, sim.p), null, 'and never comes again');
      assert.equal(lit(), 3);
    });
  });

  test(`${s}: HE WALKS ON: looking, nothing comes; walking away the steps open ahead; however he goes, and wherever he stops, he is never dropped`, (t) => {
    onToy(WALKON_TOY, walkOnToyLayout, s, (sim, w5) => {
      const W = WALKON_ROW, m = w5.moon!, i = m.moons.findIndex((q) => q.follow), G = m.moons[i], f = m.follow[i]!;
      const lit = () => f.opened.filter((o) => o >= 0).length;
      const dark = () => { f.front = G.x; f.opened.fill(-1); for (const q of G.steps) sim.platforms.find((p) => p.id === q.bark)!.broken = true; };
      // (he comes up to it, stands and looks, ten seconds; and walks up to it from its far side)
      sim.stand(G.x - 60, 900);
      run(sim, 5);
      sim.stand(G.x + 120, 900);
      sim.p.facing = -1;
      run(sim, 5);
      assert.equal(lit(), 0, 'nothing comes while he looks');
      sim.stand(W.lip - 60, 900);
      run(sim, 1, (u) => (u < 0.6 ? { left: true } : {}));
      assert.equal(lit(), 0, 'nor as he walks back to it');
      const far = W.lip + W.step.w * W.step.n;
      const ways: Record<string, (u: number, x: number) => Pad> = {
        run: () => ({ right: true }),
        'walk and stop': (u) => (Math.floor(u / 0.5) % 2 ? {} : { right: true }),
        'a step at a time': (u) => (u % 1.1 < 0.12 ? { right: true } : {}),
        'there and back': (u) => (u % 1.5 < 1.0 ? { right: true } : { left: true }),
        hops: (u) => ({ right: true, jump: u % 0.8 < 0.4, press: u % 0.8 < DT }),
        'double hops, the leaf held': (u) => ({ right: true, jump: true, press: u % 1.6 < DT || (u % 1.6 > 0.35 && u % 1.6 < 0.35 + DT) }),
      };
      const ahead: string[] = [];
      for (const [name, pad] of Object.entries(ways)) {
        dark();
        sim.stand(G.x + 40, 900);
        let least = Infinity, was = 0, u = 0;
        for (; u < 90 && sim.p.x < far + 60; u += DT) {
          sim.frame(pad(u, sim.p.x));
          assert.ok(sim.p.y <= 902 && !sim.died, `${name}: dropped at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}`);
          assert.ok(lit() >= was, 'what is lit stays lit');
          was = lit();
          const next = G.steps[was];
          if (next && sim.p.x > W.lip - 200) least = Math.min(least, next.x - next.w / 2 - sim.p.x);
        }
        assert.ok(sim.p.x >= far + 60, `${name}: across (${sim.p.x.toFixed(0)} in ${u.toFixed(1)} s)`);
        ahead.push(`${name} ${u.toFixed(1)} s, the dark never nearer than ${least.toFixed(0)} px`);
      }
      // (stopped at every 20 px of it, three seconds each: held, and awake: bark)
      dark();
      sim.stand(G.x + 40, 900);
      for (let x = W.lip - 40; x < far + 40; x += 20) {
        for (let k = 0; k < 60 && sim.p.x < x; k++) sim.frame({ right: true });
        run(sim, 3);
        assert.ok(sim.p.grounded && !w5.held && w5.softNow.droop === 0 && sim.p.y <= 902, `stopped at ${sim.p.x.toFixed(0)}: he stands, awake`);
      }
      t.diagnostic(ahead.join('; '));
    });
  });
}

test("a line may wait on the small light gone: said then and not before; refused in a level with no dark flower", () => {
  const with_ = (L: DirectLayout) => { L.beats[0].says = [{ x: 300, text: 'Now.', story: 'Pokey', on: MOON_MOMENT.gone }]; return L; };
  onToy(WALKON_TOY, (s) => with_(walkOnToyLayout(s)), 'normal', (sim, w5) => {
    const m = w5.moon!, i = m.moons.findIndex((q) => q.dark), said = () => sim.said.some((q) => q.text === 'Now.');
    sim.stand(m.moons[i].steps[0].x - 160, 900);
    run(sim, flickerGone(3) - 0.5);
    assert.ok(!said(), 'not while he is there');
    run(sim, 12);
    assert.ok(said(), 'and then it is');
  });
  assert.throws(() => onToy(MOON_TOY, (s) => with_(moonToyLayout(s)), 'normal', () => 0), /moon:light-gone/);
});

test('THE QUIET, in Dot\'s own queue: the card he comes with closes at the flower; from his first step off the lip to the last step nothing is up, nothing starts, nothing pops up, walking or standing, and nothing sent there is said after. PLANTED, no quiet, RED', () => {
  const flown = (quiet: boolean) => onToy(WALKON_TOY, walkOnToyLayout, 'normal', (sim, w5) => {
    if (!quiet) { Object.defineProperty(w5, 'quiet', { value: false }); Object.defineProperty(w5, 'hushAll', { value: false }); }
    const e = sim.e as unknown as { guideView(o: object): { storyPanel?: boolean; hushAll?: boolean }; addFloatingText(t: string, x: number, y: number, c: string): void; floatingTexts: Array<{ text: string }> };
    // (the engine's own pop-ups: RealPlay leaves them out)
    const pop = (x: number) => (Object.getPrototypeOf(sim.e) as typeof e).addFloatingText.call(sim.e, '+100', x, 700, '#fff');
    // (DotGuide.tsx's frame: her clock stands while a panel holds, the quiet lets every card go, the queue ticks, held)
    const q = new GuideQueue(), T = WALKON_ROW, end = T.lip + T.step.n * T.step.w;
    let clock = 0, sentA = false, sentB = false, up = 0, pops = 0, walked = 0, still = 0, metUp = '', cameWith = false, after: string[] = [];
    const line = (key: string, text: string): GuideLine => ({ key, text, kind: 'story', who: 'Dot', source: 'story', laid: true }) as unknown as GuideLine;
    const look = () => {
      const v = e.guideView({}), x = sim.p.x, out = x > T.lip + 12 && x < end - 12;
      if (!v.storyPanel) clock += 1000 * DT;
      hushAll(q, v, clock);
      const cur = q.tick(clock, { danger: false, moveCount: () => 0, hold: !!v.storyPanel })?.line.key ?? '';
      if (!sentA && x > T.great - 490) { q.push(line('a', 'A long story card he brings with him to the great flower, word after word after word.'), clock); sentA = true; }
      if (!sentB && x > T.lip + 300) { q.push(line('b', 'A line sent out on the steps.'), clock); sentB = true; }
      if (x > T.great - 340 && x < T.great - FOLLOW5.meet - 12 && cur === 'a') cameWith = true;
      if (x > T.great - FOLLOW5.meet + 12 && x < T.great - 180) metUp = cur;
      if (out) { if (Math.abs(sim.p.vx) > 20) walked++; else still++; if (cur) up++; pop(x); if (e.floatingTexts.some((f) => f.text === '+100')) pops++; }
      if (x > end + 12 && cur) after.push(cur);
    };
    sim.stand(T.dark.far + 30, 900);
    for (let k = 0; k < 900 && sim.p.x < T.lip + 600; k++) { sim.frame({ right: true }); look(); }
    run(sim, 2, () => ({}), look);
    for (let k = 0; k < 900 && sim.p.x < end + 80; k++) { sim.frame({ right: true }); look(); }
    run(sim, 3, () => ({}), look);
    pop(sim.p.x);
    return { cameWith, metUp, walked, still, up, pops, after: [...new Set(after)], popsAfter: e.floatingTexts.some((f) => f.text === '+100') };
  });
  const a = flown(true), b = flown(false);
  assert.deepEqual({ cameWith: a.cameWith, metUp: a.metUp, up: a.up, pops: a.pops, after: a.after, popsAfter: a.popsAfter }, { cameWith: true, metUp: '', up: 0, pops: 0, after: [], popsAfter: true });
  assert.ok(a.walked > 60 && a.still > 30, `walking ${a.walked}, standing ${a.still} frames`);
  assert.ok(b.metUp === 'a' && b.up > 0 && b.pops > 0, `PLANTED, no quiet: ${JSON.stringify(b)}`);
});

test('PLANTED: the walk on with its light held back (no reach ahead, no sure step): he runs into the dark and falls, RED', () => {
  onToy(WALKON_TOY, walkOnToyLayout, 'normal', (sim, w5) => {
    const F = FOLLOW5 as { ahead: number; sure: number; speed: number }, was = { ...F };
    Object.assign(F, { ahead: 0, sure: -200, speed: 100 });
    try {
      const G = w5.moon!.moons.find((q) => q.follow)!;
      sim.stand(G.x + 40, 900);
      let low = 0;
      run(sim, 4, () => ({ right: true }), () => { low = Math.max(low, sim.p.y); });
      assert.ok(low > 1000, 'planted: he fell');
    } finally { Object.assign(F, was); }
  });
});

test('a piece in a room starts again the same: restartRoom puts the breath at its first moment and every step where that has it', () => {
  onToy(MOON_TOY, moonToyLayout, 'normal', (sim, w5) => {
    const m = w5.moon!, snap = () => JSON.stringify([m.moons.map((q) => +m.clock(q).toFixed(4)), sim.platforms.map((p) => [p.id, !!p.broken, +p.y.toFixed(3)])]);
    m.restartRoom({ x0: 0, x1: 4000, y0: 0, y1: 2000 });
    const fresh = snap();
    run(sim, 3.7);
    assert.notEqual(snap(), fresh);
    m.restartRoom({ x0: 0, x1: 4000, y0: 0, y1: 2000 });
    assert.equal(snap(), fresh);
    // (only the flowers in the box: another room's breathes on)
    run(sim, 1);
    const [a, b] = m.moons, x = a.steps.map((q) => q.x);
    m.restartRoom({ x0: Math.min(...x) - 60, x1: Math.max(...x) + 60, y0: 0, y1: 2000 });
    assert.ok(m.clock(a) === 0 && m.clock(b) > 0.9);
    m.restartRoom({ x0: 0, x1: 4000, y0: 0, y1: 2000 });
    assert.ok(m.moons.every((q) => q.steps.every((st) => stepThere(st, q.phase, 0, 'normal') === (st.only !== 'light'))));
  });
});

test("a step's post takes the light of its place, as the carved trunks do (DIRECT-58, 12-22: daylight beige under the moon): in its own colour, but half as deep, body and cut top: it stands forward of the blue trees behind it (the lead, 12-23: with the whole of it the two were one blue); in daylight, and with no light row, as painted", () => {
  const alpha = (c: string) => Number(c.match(/([\d.]+)\)$/)![1]), rgb = (c: string) => c.replace(/,[^,]*$/, '');
  let lit = 0;
  for (const mood of Object.keys(MOOD_LOOK) as Array<keyof typeof MOOD_LOOK>) {
    const bark = barkAt([{ x: 0, mood }], 500), stops = barkStops(bark, 0.5);
    if (!bark) { assert.deepEqual(stops, [], mood); continue; }
    lit++;
    const [top, body] = [stops[0][1], stops[stops.length - 1][1]];
    assert.ok(rgb(top) === rgb(bark) && rgb(body) === rgb(bark), `${mood}: the trunks' own colour`);
    assert.ok(Math.abs(alpha(body) - alpha(bark) / 2) < 2e-3 && Math.abs(alpha(top) - alpha(bark) / 2) < 2e-3, `${mood}: ${top} over ${body}`);
  }
  assert.ok(lit >= 5 && barkAt([{ x: 0, mood: 'gold' }], 500) === null);
  assert.deepEqual(barkStops(barkAt(undefined, 500), 0.5), []);
});

test("set back from a seat on a light-only petal, he is never left on one about to fold: where he lands stays long enough to see it go and be off (ENG-W5T, 12-22: 5-8); PLANTED, the old rule, he is", (t) => {
  // (every light-only step of the two toys at every tenth of a second of a breath that has the petal up: where would a pop set him, and what is under him till he could be off?)
  const sweep = (s: Setting) => {
    let asked = 0, dropped = 0, furthest = 0;
    for (const [id, layout] of [[MOON_TOY, moonToyLayout], [WAVE_TOY, waveToyLayout]] as const) onToy(id, layout, s, (sim, w5) => {
      sim.frame({}); // (the piece learns his setting as it runs)
      const m = w5.moon!, own = new Set(m.moons.flatMap((q) => q.steps.flatMap((st) => [st.petal, st.bark])));
      for (const q of m.moons) for (const st of q.steps) if (st.only === 'light' && !q.dark && !q.follow) for (let u = 0; u < breathOf(s); u += 0.1) {
        m.t = u;
        if (!stepThere(st, q.phase, m.clock(q), s)) continue;
        const pop = SOFT.pop, to = m.landing({ m: q, st }, sim.platforms, pop + 0.4);
        asked++;
        furthest = Math.max(furthest, Math.hypot(to.x - st.x, to.y - st.y));
        if (sim.platforms.some((p) => !own.has(p.id) && !p.broken && p.type === 'solid' && Math.abs(p.y - to.y) < 1 && to.x >= p.x && to.x <= p.x + p.width)) continue;
        const on = m.moons.flatMap((o) => o.steps.map((w) => ({ o, w }))).find(({ w }) => Math.abs(w.x - to.x) < 1 && Math.abs(w.y - to.y) <= 31)!;
        for (let v = 0; v <= pop + 0.4 + MOON5_CHILD.see + MOON5_CHILD.go + MOON5_CHILD.beat - 0.1; v += 0.1) if (!stepThere(on.w, on.o.phase, m.clock(on.o) + v, s)) { dropped++; break; }
      }
    });
    return { asked, dropped, furthest };
  };
  for (const s of BOTH) {
    const now = sweep(s);
    assert.ok(now.asked > 50 && now.dropped === 0, `${s}: ${JSON.stringify(now)}`);
    const C = MOON5_CHILD as { back: number }, was = C.back;
    C.back = 0;
    try { const red = sweep(s); assert.ok(red.dropped > 0, `${s}: planted: RED`); t.diagnostic(`${s}: ${now.asked} set-backs, none left on a folding one, ${now.furthest.toFixed(0)} px at the furthest; planted ${red.dropped}`); } finally { C.back = was; }
  }
});

test("the flowers' pools share a few kept pictures and never fight over one: at 5-8's wave (DIRECT-58, 12-23) four widths in sight, frame after frame, keep each its own", () => {
  const slots: Array<{ w: number; at: number }> = [], frame = () => [522, 265, 265, 265, 357, 799].map((w) => poolSlot(w, slots));
  const first = frame();
  for (let i = 0; i < 5; i++) assert.deepEqual(frame(), first);
  assert.equal(new Set(first).size, 4);
  // (a new width takes the one longest out of sight, and no fifth picture is ever kept)
  frame(); poolSlot(265, slots); poolSlot(357, slots); poolSlot(799, slots);
  assert.equal(poolSlot(1186, slots), first[0]);
  assert.equal(slots.length, 4);
});

test("a flower shows how late in its light it is (the lead, 12-23: 'a timing he cannot see'): it stands open at first, folds without a step back over the rest, and is folded before anything goes", () => {
  for (const s of ['normal', 'easy'] as const) {
    const M = MOON5[s], from = M.shade + M.over, at = (k: number) => waned(breathAt(from + M.light * k, 0, s));
    assert.ok(waned(breathAt(M.shade / 2, 0, s)) === 0 && waned(breathAt(M.shade + M.over / 2, 0, s)) === 0 && at(0.01) === 0 && at(0.25) === 0, s);
    for (let k = 0; k < 0.98; k += 0.02) assert.ok(at(k + 0.02) >= at(k), `${s} ${k}`);
    assert.ok(at(0.65) >= 0.45 && at(0.99) > 0.97 && waned(breathAt(from + M.light + 0.05, 0, s)) === 1, `${s}: ${at(0.65)}`);
  }
});

/** 5-8 as it is played, its W5Play with it (a test's own `standOn` and seconds) */
const on58 = <X>(s: Setting, fn: (sim: RealPlay, w5: W5Play) => X): X => {
  const was = difficulty();
  setDifficulty(s);
  try { const sim = new RealPlay('5-8', 1); return fn(sim, (sim.e as unknown as { w5: W5Play }).w5); } finally { setDifficulty(was); }
};

test("the petal that comes up under him where he WAITS on its bark carries him and does nothing else: 5-8, both settings, every step, two whole breaths; one he goes to and stops on is soft as ever (READ-1, 12-23)", (t) => {
  for (const s of BOTH) {
    let waited = 0, tied = 0, soft = 0, went = 0;
    on58(s, (sim, w5) => {
      const m = w5.moon!, w = w5 as unknown as { moved: boolean; soft: { phase: string; droop: number } };
      for (const q of m.moons) for (const st of q.steps) {
        if (q.dark || q.follow || st.petal === undefined) continue;
        const at = (phase: string) => { for (let u = 0; u < breathOf(s); u += 0.05) { m.t = u; const b = breathAt(m.clock(q), q.phase, s); if (b.phase === phase && b.u > 0.05 && b.u < 0.4) return; } };
        if (st.bark !== undefined) {
          at('shade');
          sim.stand(st.x, st.y);
          run(sim, 2 * breathOf(s), () => ({}), () => { w.moved = true; if (w.soft.phase !== 'free' || w.soft.droop > 0.05) tied++; });
          waited++;
          assert.ok(Math.abs(sim.p.x - st.x) < 20 && sim.p.y <= st.y + 1, `${s} x ${st.x}: he is still on it, ${sim.p.x}, ${sim.p.y}`);
        }
        // (he has stood elsewhere since)
        (m as unknown as { lifted: null }).lifted = null;
        at('light');
        sim.fly(st.x, st.y - MOON5_STEP.rise - 40);
        let sat = false;
        run(sim, 1.6, () => ({}), () => { w.moved = true; sat ||= w.soft.phase !== 'free'; });
        went++;
        if (sat) soft++;
      }
    });
    assert.equal(tied, 0, `${s}: tied or drowsy in ${tied} frames of ${waited} waits`);
    assert.ok(waited >= 8, `${s}: ${waited} steps with bark under a petal`);
    assert.equal(soft, went, `${s}: a petal he drops onto and stops on ties him, ${soft} of ${went}`);
    t.diagnostic(`${s}: ${waited} waits, ${went} landings`);
  }
});

test('no stump of 5-8 or 5-9 hangs: each stands on the floor under its middle, or over a drop with none there (both settings; READ-1, 12-23)', () => {
  for (const s of BOTH) for (const id of ['5-8', '5-9']) {
    const was = difficulty();
    setDifficulty(s);
    try {
      const sim = new RealPlay(id, 1), m = (sim.e as unknown as { w5: W5Play }).w5.moon;
      if (!m) continue;
      const own = new Set(m.moons.flatMap((q) => q.steps.flatMap((st) => [st.petal, st.bark])));
      let stood = 0;
      for (const q of m.moons) for (const st of q.steps) {
        if (st.bark === undefined) continue;
        const under = sim.platforms.filter((p) => !own.has(p.id) && p.type === 'solid' && !p.broken && !p.soft && !p.pad && !p.ride && st.x >= p.x && st.x <= p.x + p.width && p.y > st.y && p.y < st.y + 1080).map((p) => p.y);
        const g = m.ground.get(st);
        if (under.length) { stood++; assert.equal(g, Math.min(...under), `${id} ${s} x ${st.x}: its foot is at ${g}, the floor under it at ${Math.min(...under)}`); }
      }
      assert.ok(id !== '5-8' || stood > 0, `${id} ${s}: ${stood}`);
    } finally { setDifficulty(was); }
  }
});

test('5-8: while he waits by a flower the steps he is to take next stay in a sideways view, through a whole breath, wherever they lie lower than him (READ-1, 12-23)', (t) => {
  for (const s of BOTH) {
    const was = difficulty();
    setDifficulty(s);
    try {
      const sim = new RealPlay('5-8', 1), e = sim.e as unknown as { w5: W5Play; canvas: { getBoundingClientRect(): unknown }; resizeCanvas(): void; camera: { y: number; viewportHeight: number }; updateCamera?: unknown };
      delete e.updateCamera; // (the harness turns the camera off)
      e.canvas.getBoundingClientRect = () => ({ width: 844, height: 390, left: 0, top: 0 });
      e.resizeCanvas();
      const m = e.w5.moon!, own = new Set(m.moons.flatMap((q) => q.steps.flatMap((st) => [st.petal, st.bark])));
      let asked = 0, worst = Infinity;
      for (const q of m.moons) {
        if (q.dark || q.follow) continue;
        // (the end of the bank he waits on, before its first step)
        const f = q.steps[0], bank = sim.platforms.filter((p) => !own.has(p.id) && p.type === 'solid' && !p.broken && !p.soft && p.width > 90 && p.x < f.x && f.x - (p.x + p.width) < 170 && f.y - p.y > 20 && f.y - p.y < 170).sort((a, b) => b.x + b.width - a.x - a.width)[0];
        if (!bank) continue;
        const x = Math.min(bank.x + bank.width, f.x) - 40, next = q.steps.filter((st) => st.x - x < 440 && st.y - bank.y < 200);
        sim.stand(x, bank.y);
        run(sim, 2.5);
        let least = Infinity;
        run(sim, breathOf(s), () => ({}), () => { least = Math.min(least, e.camera.y + e.camera.viewportHeight - Math.max(...next.map((st) => st.y))); });
        if (sim.died || Math.abs(sim.p.x - x) > 60) continue;
        asked++;
        worst = Math.min(worst, least);
        assert.ok(least >= 36, `${s}: waiting at x ${Math.round(x)}, y ${bank.y}, the next steps' tops (${next.map((st) => st.y)}) stand ${Math.round(least)} px over the view's foot`);
      }
      assert.ok(asked >= 2, `${s}: ${asked} places asked`);
      t.diagnostic(`${s}: ${asked} places, the least ${Math.round(worst)} px over the view's foot`);
    } finally { setDifficulty(was); }
  }
});

test('HE MAY GO: one who has stood by a flower through a whole breath is shown a petal hopping on over his next steps as they come; one who walks, or has waited less, never is; it is over the steps and never past them (5-8, both settings; READ-1, 12-23)', (t) => {
  for (const s of BOTH) on58(s, (sim, w5) => {
    const m = w5.moon!, own = new Set(m.moons.flatMap((q) => q.steps.flatMap((st) => [st.petal, st.bark])));
    let shown = 0, first = Infinity;
    for (const q of m.moons) {
      if (q.dark || q.follow) continue;
      const f = q.steps[0], bank = sim.platforms.filter((p) => !own.has(p.id) && p.type === 'solid' && !p.broken && !p.soft && p.width > 90 && p.x < f.x && f.x - (p.x + p.width) < 170 && Math.abs(f.y - p.y) < 130).sort((a, b) => b.x + b.width - a.x - a.width)[0];
      if (!bank) continue;
      const x = Math.min(bank.x + bank.width, f.x) - 40;
      sim.stand(x, bank.y);
      sim.p.facing = 1;
      m.sign = null;
      (m as unknown as { stood: object }).stood = { m: null, t: 0, was: '' };
      let at = -1, secs = 0;
      run(sim, 2.2 * breathOf(s), () => ({}), () => {
        secs += DT;
        if (!m.sign || at >= 0) return;
        at = secs;
        const st = m.sign.way.slice(1);
        assert.ok(st.every((w) => m.moons.some((o) => o.steps.some((z) => z.x === w.x && z.y - w.y === MAY_GO.over))), `${s} x ${Math.round(x)}: over the steps`);
      });
      if (sim.died || Math.abs(sim.p.x - x) > 60 || at < 0) continue;
      shown++;
      first = Math.min(first, at);
    }
    assert.ok(shown >= 6, `${s}: shown at ${shown} banks`);
    assert.ok(first >= breathOf(s) - 0.1, `${s}: never before a whole breath, the soonest after ${first.toFixed(1)} s`);
    // (he walks to and fro by the first flower: never)
    const q = m.moons.find((o) => !o.dark && !o.follow)!;
    sim.stand(q.steps[0].x - 150, q.y);
    m.sign = null;
    run(sim, 2.2 * breathOf(s), (u) => (u % 2 < 1 ? { left: true } : { right: true }), () => assert.equal(m.sign, null));
    t.diagnostic(`${s}: shown at ${shown} banks, the soonest after ${first.toFixed(1)} s`);
  });
});
