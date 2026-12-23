/**
 * 8-4 Lantern Run: the jar (lantern.ts) and the stage (w8Lantern.ts), pure. The rules: the jar drains in its time and a flower fills it;
 * empty, the dark closes in only after its grace, and the setback is soft (back to the last flower); a moth steals light, a punch
 * scatters it; every fall is soft (back to the last flower, the jar refilled); a careful player (half again as slow as the quick one) always
 * reaches the next flower before the dark closes in; the stage is at least 2 minutes and sideways, not up high.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANTERN, lanternRadius, newLantern, stepLantern, type LanternPlan } from './lantern.ts';
import { buildLanternRun, LANTERN_G, LANTERN_H } from './w8Lantern.ts';
import type { LevelConfig } from './types.ts';

const CFG = { id: '8-4', worldIndex: 8, miniIndex: 4 } as LevelConfig;
const plan = (over: Partial<LanternPlan> = {}): LanternPlan => ({
  flowers: [{ id: 1, x: 0, y: 700, r: 190 }],
  moths: [],
  gaps: [],
  swarmX: 1e9,
  swarmTree: { x: 0, y: 0 },
  ...over,
});
const run = (s: ReturnType<typeof newLantern>, p: LanternPlan, set = LANTERN.normal, secs: number, x = 5000, feet = 700) => {
  const evs: string[] = [];
  for (let t = 0; t < secs; t += 1 / 30) {
    const ev = stepLantern(s, p, set, 1 / 30, x, feet);
    if (ev) evs.push(ev);
  }
  return evs;
};

test('the jar drains in its time, warns once when low, and its ring shrinks to an ember (never nothing)', () => {
  for (const d of ['normal', 'easy'] as const) {
    const set = LANTERN[d];
    const p = plan();
    const s = newLantern(p);
    const evs = run(s, p, set, set.drain - 0.2);
    assert.ok(s.level > 0 && s.level < 0.05, `${d}: ${s.level}`);
    assert.equal(evs.filter((e) => e === 'low').length, 1);
    assert.ok(lanternRadius(set, 0) >= 60, 'Pokey never vanishes');
    assert.ok(lanternRadius(set, 1) > lanternRadius(set, 0.3) * 1.8);
  }
});

test('empty, the dark closes in only after its grace, and the setback fills the jar (nothing lost)', () => {
  const set = LANTERN.normal;
  const p = plan();
  const s = newLantern(p);
  run(s, p, set, set.drain + 0.1);
  assert.equal(s.level, 0);
  const evs = run(s, p, set, set.grace - 0.3);
  assert.ok(!evs.includes('setback'));
  const evs2 = run(s, p, set, 0.6);
  assert.ok(evs2.includes('setback'));
  assert.ok(s.level > 0.95, 'the jar full again');
});

test('a flower fills the jar in about its fill time, as often as he passes', () => {
  const set = LANTERN.normal;
  const p = plan();
  const s = newLantern(p);
  s.level = 0.1;
  const evs = run(s, p, set, set.fill + 0.1, 30, 700);
  assert.ok(evs.includes('filled'));
  assert.ok(s.level > 0.97, `${s.level}`);
});

test('a moth steals light on a touch and flutters off; a punch scatters it first', () => {
  const set = LANTERN.normal;
  const p = plan({ moths: [{ id: 1, x: 5150, y: 640 }] });
  const s = newLantern(p);
  const evs = run(s, p, set, 4);
  assert.ok(evs.includes('stolen'));
  assert.ok(s.level < 1 - set.steal + 0.01);
  const s2 = newLantern(p);
  let stolen = false;
  for (let t = 0; t < 4; t += 1 / 30) {
    const m = s2.moths[0];
    const near = Math.hypot(m.x - 5000, m.y - 662) < 85;
    if (stepLantern(s2, p, set, 1 / 30, 5000, 700, near) === 'stolen') stolen = true;
  }
  assert.ok(!stolen, 'a punch as it comes in scatters it');
});

test('8-4: sideways, at least 2 minutes, flowers close enough for a careful player, void under every gap', () => {
  for (const seed of [1, 2, 3, 7, 11]) {
    const st = buildLanternRun(CFG, seed);
    const l = st.lantern84;
    // (the swarm and the walk to the shrine add about 5 s to the model's run)
    assert.ok(l.expert + 5 >= 140, `${seed}: ${l.expert}`);
    // a careful player (half again as slow) reaches every next flower before the dark closes in, on both settings
    const ts = [...l.flowerT, l.expert];
    for (let i = 1; i < ts.length; i++) {
      const gap = (ts[i] - ts[i - 1]) * 1.5;
      assert.ok(gap < LANTERN.normal.drain + LANTERN.normal.grace - 3, `${seed}: flower ${i} is ${gap.toFixed(1)} s after the last`);
    }
    // sideways: no bough far above or below the resting height
    for (const p of st.platforms) assert.ok(p.y > LANTERN_G - 480 && p.y < LANTERN_G + 120, `${seed}: bough ${p.id} at ${p.y}`);
    assert.ok(st.config.levelWidth > 30000);
    // nothing under a gap: a fall is the long drop (the bough's own face aside)
    for (const g of l.plan.gaps) {
      const under = st.platforms.filter((p) => p.x < g.x1 - 4 && p.x + p.width > g.x0 + 4);
      assert.equal(under.length, 0, `${seed}: something under the gap at ${g.x0}`);
      assert.ok(LANTERN_H > g.y0);
    }
    // the first flower is on screen at the start (sideways and upright: within 400 px of the spawn)
    assert.ok(l.plan.flowers[0].x - st.spawnX < 400);
  }
});

test('8-4: no line warns of a deadly drop (every fall is soft); each trunk stands clear of its wall', () => {
  for (const seed of [1, 2, 3]) {
    const st = buildLanternRun(CFG, seed);
    assert.ok(!st.proto.hints.some((h) => h.text === "Careful! It's a long way down."), `${seed}: no drop line`);
    for (const v of st.vines.filter((q) => q.vineType === 'tree_climb')) {
      const up = st.platforms.find((p) => Math.abs(p.y - (v.topY + 2)) < 4 && p.x > v.x)!;
      const low = st.platforms.filter((p) => Math.abs(p.y - (v.bottomY + 6)) < 4 && p.x < v.x).sort((a, b) => b.x - a.x)[0];
      assert.equal(up.x - v.x, 26, `${seed}: the trunk at ${v.x} stands 26 px in front of the bough it leads up to`);
      assert.ok(low.x + low.width >= v.x + 20, `${seed}: the bough under the trunk at ${v.x} reaches it`);
    }
  }
});

test("8-4: Meeca's petal is the only scattered pickup, in trails that mark the way, never more than 6 on a screen, all reachable", () => {
  for (const seed of [1, 2, 3]) {
    const st = buildLanternRun(CFG, seed);
    const kinds = new Set(st.collectibles.map((c) => c.type));
    for (const k of kinds) assert.ok(['flower', 'heart', 'exit_totem'].includes(k), `${seed}: a ${k} pickup`);
    const xs = st.collectibles.filter((c) => c.type === 'flower').map((c) => c.x).sort((a, b) => a - b);
    // (the widest view, sideways zoomed out at the firefly tree, is about 1700 px of world)
    for (let i = 0; i < xs.length; i++) assert.ok(xs.filter((x) => x >= xs[i] && x < xs[i] + 1700).length <= 6, `${seed}: crowded at ${xs[i]}`);
    assert.equal(st.proto.movedPickups, 0, `${seed}: every petal where he can get it`);
  }
});

test('8-4: every fall is soft (Matt, 2026-10-30): back at the last flower he filled at, the jar full again, on Normal and Easy', async () => {
  const { LanternRun } = await import('./w8LanternRun.ts');
  const p = plan({ flowers: [{ id: 1, x: 300, y: 700, r: 190 }, { id: 2, x: 2000, y: 680, r: 190 }] });
  for (const easy of [false, true]) {
    const lr = new LanternRun(p, easy);
    lr.st.last = 2;
    lr.st.level = 0.1;
    lr.st.target = 0.1;
    const at = lr.fallBack();
    assert.deepEqual(at, { x: 1950, y: 680 }, 'by the last flower');
    assert.equal(lr.st.level, 1, 'the jar full again');
  }
});

test('a moth never takes the jar below the warning level (audit WIP-17)', () => {
  for (const set of [LANTERN.normal, LANTERN.easy]) {
    for (const start of [1, 0.5, 0.4, 0.2]) {
      const p = plan({ flowers: [], moths: [{ id: 1, x: 5000, y: 662 }] });
      const s = newLantern(p);
      s.level = start;
      s.target = start;
      let stolen = false;
      let before = s.level;
      for (let t = 0; t < 2 && !stolen; t += 1 / 30) {
        before = s.level;
        stolen = stepLantern(s, p, set, 1 / 30, 5000, 700) === 'stolen';
      }
      assert.ok(stolen, `${start}: the moth reached the jar`);
      assert.ok(s.level >= Math.min(before, set.low) - 1 / 30 / set.drain - 1e-9, `${start}: ${before} -> ${s.level}`);
    }
  }
});

test('8-4 in the real engine: dropped into every gap, on Normal and Easy, he is back on wood by a flower, no heart and no life lost', async () => {
  await import('./headlessDom.ts');
  const { RealPlay } = await import('./realPlay.ts'), { setDifficulty } = await import('./difficulty.ts');
  try {
    for (const s of ['normal', 'easy'] as const) {
      setDifficulty(s);
      const sim = new RealPlay('8-4', 1);
      sim.safe = false;
      const plan = (sim.stage as unknown as { proto: { lantern: { gaps: Array<{ x0: number; x1: number }>; flowers: Array<{ x: number; y: number }> } } }).proto.lantern;
      assert.ok(plan.gaps.length >= 10, `${plan.gaps.length} gaps`);
      const bad: string[] = [];
      // (what is left open of each gap: Easy stands a log in the wide ones, and the 28 px either side of it are too narrow to fall into)
      const holes = plan.gaps.flatMap((g) => {
        const logs = sim.platforms.filter((q) => q.type === 'solid' && !q.broken && q.x > g.x0 + 4 && q.x + q.width < g.x1 - 4).sort((a, b) => a.x - b.x);
        return [...logs.map((q, i) => ({ x0: i ? logs[i - 1].x + logs[i - 1].width : g.x0, x1: q.x })), { x0: logs.length ? logs[logs.length - 1].x + logs[logs.length - 1].width : g.x0, x1: g.x1 }];
      }).filter((h) => h.x1 - h.x0 >= 40);
      assert.ok(holes.length >= 10, `${s}: ${holes.length} holes to fall into`);
      for (const g of holes) {
        const from = sim.platforms.filter((q) => q.type === 'solid' && !q.broken && Math.abs(q.x + q.width - g.x0) < 4).sort((a, b) => a.y - b.y)[0];
        if (!from) { bad.push(`no lip at ${Math.round(g.x0)}`); continue; }
        const hp = sim.p.hp, lives = sim.e.lives as number;
        sim.p.invincibleTimer = 0;
        sim.fly((g.x0 + g.x1) / 2, from.y + 10, 0, 100, 0);
        let k = 0;
        for (; k < 30 * 12 && !(k > 5 && sim.p.grounded); k++) sim.frame();
        const by = plan.flowers.some((f) => Math.abs(f.x - sim.p.x) < 160);
        if (!sim.p.grounded || !by || sim.p.hp !== hp || sim.e.lives !== lives) bad.push(`${s}, the gap at ${Math.round(g.x0)}: after ${(k / 30).toFixed(1)} s at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}, by a flower ${by}, hearts ${hp} to ${sim.p.hp}, lives ${lives} to ${sim.e.lives}`);
      }
      assert.deepEqual(bad, []);
    }
  } finally { setDifficulty('normal'); }
});
