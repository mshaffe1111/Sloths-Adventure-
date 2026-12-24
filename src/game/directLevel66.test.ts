/**
 * 6-6 "Lights in the Roots" (direct/level66.ts): the level as laid. The lead's words verbatim, each in one place; the nine beats in order; no word before
 * the first pod; one pool in two halves, lit one at a time; whoever stops at a lip is heard; nothing that matters is crossed by the leaf alone; no light is
 * a step; flags; the feather past the light; Easy never harder; the game's own checks.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageLine } from './wayside.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { build66, LEVEL_66, LINES_66, MARKS_66, WATER } from './direct/level66.ts';
import { FIREFLIES_MOMENTS } from './fireflies.ts';
import { lightReach } from './waterLight.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { RealPlay } from './realPlay.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-6' && !l.secret)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_66.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
const lights = (s: Setting) => all(s, 'water').flatMap((w) => w.lights ?? []), lanterns = (s: Setting) => L(s).beats.flatMap((b) => b.fireflies?.lanterns ?? []);
/** a double jump and the leaf carry him this far from a bank, and this far from a high root (px, measured on the engine: w66/PLAN.md) */
const LEAF = { bank: 500, high: 600 };

/** the lead's words for 6-6, verbatim (reference/handoffs/briefs-1223/direct-66.txt and his rulings, 12-23): the one place a test holds them */
const FIRST = "Don't look at me. Look where I'm lighting.", SLOW = "You're slow. I like it.", DOT = "Dot's looking for a way in. Flicker's just passing. He says.";

test("6-6 is its hand-made file on both settings; Flicker's two lines and Pokey's one as the lead gave them, each once, each on its moment; Dot is away", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 6-6 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(L(s).dotAway, true);
    assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story, q.on]), [[DOT, 'Pokey', FIREFLIES_MOMENTS.called], [SLOW, 'Flicker', FIREFLIES_MOMENTS.gap]], `${s}: nothing else is said on the way`);
  }
  assert.deepEqual(LINES_66, { dot: DOT, slow: SLOW });
  const way = stageLine(6, 6)!;
  assert.deepEqual([way.who, way.text, way.at, way.on], ['Flicker', FIRST, 'on', FIREFLIES_MOMENTS.called]);
  for (const text of [FIRST, DOT, SLOW]) assert.equal(DOT_LINES.filter((q) => q[5] === text).length, 1, `'${text}' is held in one place`);
});

test('nine beats in order; no flat road longer than 500 px before the first water; a flag every 2300 px at most', () => {
  for (const s of SETTINGS) {
    const n = L(s).beats.map((b) => parseInt(b.name, 10));
    assert.deepEqual([...new Set(n)], [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    assert.deepEqual(n, [...n].sort((a, b) => a - b));
    const [first] = MARKS_66[s].pools.fly, road = all(s, 'floors').filter((f) => !f.thin && f.x1 <= first).sort((a, b) => a.x0 - b.x0);
    let run = 0; road.forEach((f, i) => { run = i && road[i - 1].y === f.y ? run + f.x1 - f.x0 : f.x1 - f.x0; assert.ok(run <= 500, `${s}: ${run} px of flat road to x ${f.x1}`); });
    const f = [L(s).spawn.x, ...all(s, 'flags').map((q) => q.x), L(s).exit.x].sort((a, b) => a - b);
    f.slice(1).forEach((x, i) => assert.ok(x - f[i] <= 2300, `${s}: ${Math.round(x - f[i])} px from ${Math.round(f[i])} to the next flag`));
  }
});

test('beat 4: one pool in two halves, a pod to each, and neither light touches the other or carries past the root between', () => {
  for (const s of SETTINGS) {
    const [a, b] = ['h1', 'h2'].map((id) => lights(s).find((l) => l.id === id)!), easy = s === 'easy', [r0, r1] = MARKS_66[s].roots.between;
    assert.ok(lightReach(a, easy)[1] < r1 && lightReach(b, easy)[0] > r0, `${s}: each half ends at the root`);
    const [p, q] = ['h1', 'h2'].map((id) => MARKS_66[s].pods[id]);
    assert.ok(p.stand[1] >= MARKS_66[s].pools.halves[0] - 10 && q.stand[0] >= r0 && q.stand[1] <= r1, `${s}: he calls the one from the lip, the other from the root`);
  }
});

test('whoever stops at the lip of a dark pool is heard: the place to stand runs to it', () => {
  for (const s of SETTINGS) for (const [id, pool] of [['one', 'one'], ['h1', 'halves'], ['a', 'a'], ['b', 'b'], ['two', 'two']] as const) {
    const [x0] = MARKS_66[s].pools[pool], { stand } = MARKS_66[s].pods[id];
    assert.ok(stand[0] <= x0 - 100 && stand[1] >= x0 - 12, `${s}: '${id}' is heard from ${stand}, the lip is at ${x0}`);
  }
});

test('nothing that teaches is flown over: a pool or a half with one pod is wider than his leaf carries; the living tree stands in the way of the last drop', () => {
  for (const s of SETTINGS) {
    const M = MARKS_66[s], wide = (k: string) => M.pools[k][1] - M.pools[k][0];
    assert.ok(wide('one') > LEAF.high && wide('a') > LEAF.high);
    for (const [w] of [[M.roots.between[0] - M.pools.halves[0]], [M.pools.halves[1] - M.roots.between[1]]]) assert.ok(w > LEAF.bank, `${s}: a half is ${w} px`);
    assert.ok(M.pools.two[1] - M.roots.high[1] > LEAF.high);
    const tree = all(s, 'clawRoots').find((r) => r.trunk && r.x0 > M.pools.go[0])!;
    assert.ok(tree.trunk!.x0 > M.roots.last[1] && tree.trunk!.x1 < M.pools.go[1], `${s}: the trunk is between the last root and the bank`);
  }
});

test('every low bunch he dives under on his way to a root or a bank (one that rides with its light, where it rests; one that hangs still) leaves room to come up again before it', () => {
  for (const s of SETTINGS) {
    const easy = s === 'easy', low = L(s).beats.flatMap((b) => b.fireflies?.bunches ?? []).filter((b) => !b.dims && b.y > WATER - 52), rides = low.filter((b) => lights(s).find((q) => q.id === b.light)?.to !== undefined);
    // (still: beat 3's second pool, the second of the two halves, the pool with the isle. Riding: the first that moves, the leap's, the last crossing of the edge)
    assert.deepEqual([low.length - rides.length, rides.length], [3, 3], s);
    for (const b of low) {
      const l = lights(s).find((q) => q.id === b.light), w = all(s, 'water').find((q) => b.x > q.x0 && b.x < q.x1)!, end = b.x + (l?.to !== undefined ? Math.max(0, l.to - l.x) : 0), next = Math.min(...[...(w.roots ?? []).map((r) => r.x0), w.x1].filter((x) => x > end));
      assert.ok(next - end - (easy ? 42 : 52) >= 140, `${s}: '${b.light ?? 'no light'}' at x ${b.x} rests ${Math.round(next - end)} px short of the root at ${next}`);
      // (one that holds no light: a dive carries him some 500 px on, and under a root he comes up past it. So it is light from the bunch on: to the bank, or to well past the root)
      if (!b.light) { const root = (w.roots ?? []).find((r) => r.x0 === next), end = root ? root.x1 + 60 : w.x1; assert.ok((w.lights ?? []).some((q) => q.to === undefined && q.x - q.r <= b.x - 100 && q.x + q.r * (easy ? 1.2 : 1) >= end), `${s}: dark somewhere from the still one at x ${b.x} to x ${end}`); }
    }
  }
});

test('the leap costs nobody for WHEN he came: where the root lets him down (its end and a run-off jump past it) it is light at any time', () => {
  for (const s of SETTINGS) {
    const [, end] = MARKS_66[s].roots.leap, l = lights(s).find((q) => q.id === 'by')!, r = l.r * (s === 'easy' ? 1.2 : 1), always = [Math.max(l.x, l.to!) - r, Math.min(l.x, l.to!) + r];
    assert.ok(always[0] <= end + 70 && always[1] >= end + 290, `${s}: always light from ${Math.round(always[0] - end)} to ${Math.round(always[1] - end)} px past its end`);
  }
});

test('no light is a step, and every light on the water has somebody who holds it', () => {
  for (const s of SETTINGS) {
    const held = new Set([...L(s).beats.flatMap((b) => b.fireflies?.bunches ?? []).map((b) => b.light), ...lanterns(s).map((l) => l.light), ...L(s).beats.flatMap((b) => b.fireflies?.guides ?? []).flatMap((g) => g.stops.map((q) => q.light))]);
    for (const l of lights(s)) assert.ok(held.has(l.id), `${s}: '${l.id}'`);
    assert.equal(all(s, 'moons').length, 0);
  }
});

test("Dot's feather lies in plain sight in the dark of beat 5, past the light and near enough to it to come back", () => {
  for (const s of SETTINGS) {
    const f = all(s, 'finds'); assert.deepEqual(f.map((q) => [q.id, (q as { plain?: true }).plain]), [['w6_pocket', true]]);
    const [, edge] = lightReach(lights(s).find((l) => l.id === 'b')!, s === 'easy');
    assert.ok(f[0].x - edge >= 30 && f[0].x - edge <= 90 && f[0].floor > WATER, `${s}: ${Math.round(f[0].x - edge)} px past the light`);
  }
});

test('a swimmer who brought Flicker takes the feather under the isle, and is back in the light with no heart lost if he turns at once', () => {
  for (const s of SETTINGS) played(s, () => {
    const c = MARKS_66[s].pools.b[0], f = all(s, 'finds')[0];
    const g = new RealPlay('6-6', 1), find = () => (g.e as unknown as { collectibles?: Array<{ findId?: string; collected?: boolean }> }).collectibles?.find((q) => q.findId === 'w6_pocket') ?? (g as unknown as { collectibles?: Array<{ findId?: string; collected?: boolean }> }).collectibles?.find((q) => q.findId === 'w6_pocket');
    // (from the last flag before the pool: he walks to its lip, stands till Flicker has lit it, and goes)
    const flag = Math.max(...all(s, 'flags').map((q) => q.x).filter((x) => x < c));
    g.stand(flag, 770);
    // (there is a hump between the two: up and over it)
    for (let i = 0, was = 0; i < 260 && g.p.x < c - 60; i++) { const stuck = Math.abs(g.p.x - was) < 0.5 && g.p.grounded; was = g.p.x; g.frame({ right: true, ...(stuck ? { jump: true, press: true } : !g.p.grounded ? { jump: true } : {}) }); }
    assert.ok(g.p.x >= c - 60 && g.p.grounded, `${s}: he stands at the lip`);
    for (let i = 0; i < 130; i++) g.frame({});
    const hp = g.p.hp; let got = false;
    for (let i = 0; i < 500 && !(got && g.p.x < c + 1180); i++) {
      g.frame(got ? { left: true } : { ...(g.p.x < f.x - 10 ? { right: true } : {}), ...(g.p.x > c + 560 && g.p.y < f.floor ? { down: true } : {}) });
      const q = find(); got ||= !q || !!q.collected;
    }
    assert.ok(got, `${s}: he swims to it and has it`);
    assert.ok(g.p.x < c + 1180, `${s}: and is back under the isle`);
    assert.equal(g.p.hp, hp, `${s}: no heart lost`);
  });
});

test('Easy is never harder: no water wider, as many flags, a heart by every flag, those on the roots too, fewer bunches on the crux', () => {
  const wide = (s: Setting) => all(s, 'water').map((w) => w.x1 - w.x0);
  wide('easy').forEach((w, i) => assert.ok(w <= wide('normal')[i], `water ${i}`));
  assert.equal(all('easy', 'flags').length, all('normal', 'flags').length);
  assert.ok(all('easy', 'hearts').length > all('normal', 'hearts').length + 9);
  // (as easyMode.test.ts asks it of the built stage: within 260 px of the flag, both ways)
  played('easy', () => {
    const st = generateStage(cfg(), 'easy');
    for (const f of st.checkpoints ?? []) assert.ok(st.collectibles.some((q) => q.type === 'heart' && Math.abs(q.x - f.x) < 260 && Math.abs(q.y - f.y) < 260), `no heart by the flag at ${f.x}`);
  });
  const crux = (s: Setting) => L(s).beats.flatMap((b) => b.fireflies?.bunches ?? []).filter((b) => b.dims).length;
  assert.ok(crux('easy') < crux('normal'));
});

test("the game's own checks pass on both settings, and every petal can be picked", () => {
  for (const s of SETTINGS) played(s, () => {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st).errors, [], s);
    assert.deepEqual(pickupCheck(st), [], s);
  });
});

test('planted: a bunch between over and under, and a pod too far back, are refused; a part of the level stands alone', () => {
  const r = build66('normal', 4).layout;
  assert.doesNotThrow(() => layDirect(cfg(), r, 'normal'));
  const bunch = structuredClone(r) as DirectLayout, b = bunch.beats.flatMap((q) => (q.fireflies?.bunches ?? []) as unknown as Array<{ x: number; y: number; light?: string }>).find((q) => q.light === 'w1')!;
  b.y = WATER - 60;
  assert.throws(() => layDirect(cfg(), bunch, 'normal'), /nobody can tell/);
  const back = structuredClone(r) as DirectLayout, l = back.beats.flatMap((q) => (q.fireflies?.lanterns ?? []) as unknown as Array<{ x: number; light?: string }>).find((q) => q.light === 'one')!;
  l.x -= 200;
  assert.throws(() => layDirect(cfg(), back, 'normal'), /back from the lip/);
});
