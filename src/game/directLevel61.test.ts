/**
 * 6-1 "The Root Maze" (direct/level61.ts): the level as laid; the lead's words verbatim, each in one place; THE FLOOR BREAKS three times, in the
 * order surprise, choice, danger; nobody gets over the walk and nobody sees the clear water before he falls; the crux as the plan tells it;
 * nothing hangs in the air; Easy never harder; the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { BED, EASE, LEVEL_61, LINE_IDS_61, LINES_61, MARKS_61, SEA, WALK } from './direct/level61.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { PORTRAIT_VIEW_W } from './cameraFollow.ts';
import { DOUBLE_RISE } from './physics.ts';
import { highOf, HIM, RINGS_SEEN, ringsTimes, RISERS, SEE } from './ringsUp.ts';
import { SITTER_SEEN } from './basketRow.ts';
import { GRAY_UNDER, MUD, mudStart, mudStep } from './openWater.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-1')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_61.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };

const WORDS = {
  bell: "That's a lunch bell. Why is that a lunch bell.", gray: "Can't see the bottom? Somebody's in it.", rings: "Rings first. Then otter. Rings first. I'm learning.",
  swim: 'Hold your thumb where you want to swim.', dive: 'Slide down to dive. Let go to float.', good: "Oh. I'm good at this.", leap: 'Flick up to leap right out!',
  sat: "He's embarrassed. Don't look at him.", mud: "I could see the bottom. I can't see the bottom. Out! Out!", feet: "Still nine feet. They're just closer feet now.",
} as const;

test('its row, journal and clue as the lead gave them; the words verbatim, each held in one place, in order; the otter who sat brings his own line with him', () => {
  assert.deepEqual([stageSpec(6, 1)?.type, stageSpec(6, 1)?.name, stageSpec(6, 1)?.desc], ['sprint', 'The Root Maze', "Swim where it's clear. Hop where it's gray."]);
  assert.equal(STAGE_LINES['6-1'], 'A maze of roots over black water. I took every wrong turn there was, and I took them carefully.');
  assert.equal(STAGE_CLUES['6-1'].title, 'Flat Water');
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(DOT_LINES.filter((r) => r[1] === '6-1' && r[5] === WORDS[k]).map((r) => r[0]), [LINE_IDS_61[k]], WORDS[k]);
    assert.equal(LINES_61[k], WORDS[k]);
  }
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story ?? null, q.on ?? q.does ?? null]), [
      [WORDS.bell, 'Dot', null], [WORDS.rings, 'Dot', RINGS_SEEN], [WORDS.gray, null, null], [WORDS.swim, null, 'swim'], [WORDS.dive, null, 'dive'], [WORDS.good, 'Pokey', null], [WORDS.leap, null, 'leap'], [WORDS.sat, 'Dot', SITTER_SEEN], [WORDS.mud, 'Dot', null], [WORDS.feet, 'Dot', null]]);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
  }
});

test('the boards: over nothing he can see, over clear water he can see, over gray (not on Easy), and three in a row at the end over clear water: only the ones over gray cost anything', () => {
  for (const s of SETTINGS) {
    const B = all(s, 'floors').filter((f) => f.crumble), M = MARKS_61[s];
    assert.equal(B.length, s === 'easy' ? 5 : 6);
    const wet = (x: number) => all(s, 'water').find((w) => x > w.x0 && x < w.x1)!.kind;
    assert.deepEqual(B.map((f) => wet((f.x0 + f.x1) / 2)), ['clear', 'clear', ...(s === 'easy' ? [] : ['gray']), 'clear', 'clear', 'clear']);
    assert.deepEqual(B.slice(-3).map((f) => [f.x0, f.x1]), M.last.walks);
    assert.deepEqual([B[0].x0, B[0].x1], M.walk);
    if (s === 'normal') assert.deepEqual([B[2].x0, B[2].x1], [M.crux.roots[4].x0, M.crux.roots[4].x1], 'the fifth stump');
    assert.ok(B.every((f) => f.crumbleAfter === undefined), 'one time for all of them: he learned it at the first');
  }
});

test('THE FLOOR BREAKS: the ledge he drops from is out of any jump back, past the walk there is nothing to stand on, and upright nothing of the clear water shows from the boards', () => {
  assert.ok(WALK.ledge - WALK.up > DOUBLE_RISE + 5, 'no way back up');
  // (the view upright: PORTRAIT_VIEW_W wide on 390 x 844, his feet 55% down it: cameraFollow.ts FRAME.feetAt)
  assert.ok(WALK.up > PORTRAIT_VIEW_W * (844 / 390) * 0.45 + 20, 'the water is under the picture');
  for (const s of SETTINGS) {
    const M = MARKS_61[s], F = all(s, 'floors'), gray = all(s, 'water').filter((w) => w.kind === 'gray' && w.x0 < M.walk[0]);
    assert.ok(gray.length >= 5, `${s}: gray before the boards`);
    // (the clear water of the first seconds has a sunken limb right across it, knee deep: he wades, and it is far behind him: he never swims before the fall, so his surprise is whole)
    for (const w of all(s, 'water').filter((w) => w.kind === 'clear' && w.x0 < M.walk[0])) assert.ok(F.some((f) => f.x0 <= w.x0 && f.x1 >= w.x1 && f.y === SEA + 40) && w.x1 < M.walk[0] - 3500, `${s}: the clear water at ${w.x0}`);
    assert.ok(all(s, 'water').reduce((a, w) => (w.x0 < a.x0 ? w : a)).kind === 'clear', `${s}: clear is the first water he meets`);
    assert.ok(F.some((f) => f.x1 === M.walk[0] && SEA - f.y === WALK.ledge), `${s}: the ledge ends where the boards begin`);
    const pool = all(s, 'water').find((w) => w.x0 === M.walk[0])!;
    assert.ok(!F.some((f) => f.x1 > M.walk[1] && f.x0 < pool.x1 && f.y < SEA), `${s}: whoever flies past the walk comes down in the same water`);
    // (his first two seconds in it are his alone: from under the walk's end at a swim, 300 px a second)
    const first = Math.min(...all(s, 'water').find((w) => w.kind === 'clear' && w.x0 === M.walk[0])!.petals!.map((q) => q[0]));
    assert.ok(first - M.walk[1] > 300, `${s}: the first petal is ${first - M.walk[1]} px past the boards`);
  }
});

test('flown: every thumb ends in the clear water, those that run back from the creak too', () => {
  let seed = 11;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (const s of SETTINGS) played(s, () => {
    const [W0] = MARKS_61[s].walk;
    for (let n = 0; n < 40; n++) {
      const sim = new RealPlay('6-1', 1), back = n % 3 === 0;
      sim.safe = false;
      sim.stand(W0 - 120, SEA - WALK.ledge);
      let hold = 0, next = 4 + Math.floor(rnd() * 40), wet = false, on = false;
      for (let i = 0; i < 260 && !wet; i++) {
        const press = i === next;
        if (press) { hold = 4 + Math.floor(rnd() * 50); next = i + 6 + Math.floor(rnd() * 50); }
        on ||= sim.p.grounded && sim.p.x > W0 && sim.p.y > SEA - WALK.up - 2;
        sim.frame({ right: !(back && on), left: back && on, press, jump: hold-- > 0 });
        wet = !!sim.p.swim || (sim.p.grounded && sim.p.y > SEA + 10);
      }
      assert.ok(wet, `${s}, thumb ${n}: at ${Math.round(sim.p.x)}, ${Math.round(SEA - sim.p.y)} over the water`);
      assert.equal(sim.p.hp, sim.p.maxHp, 'and it costs him nothing');
    }
  });
});

test('the crux: a flag right before it, six stumps, one otter past the second, then THE PAIR past the third and the fourth: both in view upright from the middle of stump 3, turn about, one short moment with both down, and time in it to go', () => {
  for (const s of SETTINGS) {
    const C = MARKS_61[s].crux, crux = all(s, 'rings').filter((r) => ([r.at].flat() as number[]).some((x) => x > C.flag && x < C.end)), row = crux[0], places = [row.at].flat() as number[];
    assert.equal(C.roots.length, 6);
    // (after a wide gap a wide stump: two jumps carry him 270 px or more)
    C.roots.forEach((q, i) => { const gap = q.x0 - (i ? C.roots[i - 1].x1 : q.x0); if (gap >= 100) assert.ok(gap + q.x1 - q.x0 >= 248, `${s}: stump ${i + 1}: ${gap} px of water and ${q.x1 - q.x0} of wood`); });
    assert.deepEqual(crux.map((r) => [r.at].flat()), s === 'easy' ? [[C.gaps[2]]] : [[C.gaps[4], C.gaps[3]], [C.gaps[2]]]);
    assert.ok(all(s, 'flags').some((f) => f.x === C.flag && C.roots[0].x0 - f.x < 285 * 2), 'under two seconds from the flag');
    assert.ok(C.flag / L(s).width > 0.66, 'in the last third');
    if (s === 'normal') {
      const t = ringsTimes(row, false), mid = (C.roots[2].x0 + C.roots[2].x1) / 2, seen = PORTRAIT_VIEW_W * 0.7;
      // (at rest an upright phone shows 0.7 of its width ahead of him: cameraFollow.ts FRAME.back; an otter is 26 px to a side)
      for (const x of places) assert.ok(x + 26 - mid <= seen, `from the middle of stump 3 he sees the whole otter ${x - mid} px off (${Math.round(seen)} shown)`);
      // (each other one from the middle of the stump before it, or from the flag)
      for (const k of [2]) assert.ok(C.gaps[k] + 26 - (C.roots[k - 1].x0 + C.roots[k - 1].x1) / 2 <= seen, `the otter past stump ${k}`);
      assert.ok(!crux.some((r) => ([r.at].flat() as number[]).some((x) => x > C.gaps[4])), 'and none past the boards: he cannot stand there and look');
      // (their turns: never two up at once; both down once a round, short, and long enough to be across the near one)
      const up = (d: number) => [t.rings + d, t.rings + d + t.up], [far, near] = [up(0), up(t.turn)], both = Math.max(near[0] - far[1], far[0] + t.every - near[1]);
      assert.ok(near[0] >= far[1] - 1e-6, 'one at a time');
      assert.ok(both > (C.roots[3].x0 - C.roots[2].x1 + 60) / 285 - 1e-6 && both < 1, `both down for ${both.toFixed(2)} s`);
      for (const r of crux) assert.ok((r.from ?? SEE) > C.gaps[2] - C.flag + 60, 'and they are going round already as he sets off');
    }
  }
});

test('nothing hangs in the air: every high bough stands on stilts that reach the earth or the water under it, the boards on none', () => {
  for (const s of SETTINGS) {
    const F = all(s, 'floors'), posts = all(s, 'water').flatMap((w) => w.dress ?? []).filter((d) => d.n === 'stilt'), arches = all(s, 'water').flatMap((w) => w.dress ?? []).filter((d) => d.n === 'root-arch');
    for (const f of F.filter((q) => q.thin === 24 && q.y < SEA)) {
      const own = posts.filter((d) => d.x > f.x0 && d.x < f.x1 && Math.abs(d.b - f.y - 14) < 1);
      if (f.crumble) { assert.equal(own.length, 0, `the boards at ${f.x0}`); continue; }
      // (or it lies on the crown of a root arch, its middle on the arch's middle, and the arch has no post before it)
      const root = arches.find((d) => Math.abs(d.x - (f.x0 + f.x1) / 2) < 2 && Math.abs(d.b - (d.w * 201) / 320 - f.y) < 16);
      if (root) { assert.equal(own.length, 0, `${s}: posts before the arch at ${root.x}`); continue; }
      assert.ok(own.length >= 2, `${s}: the bough at ${f.x0} has ${own.length} stilts`);
      for (const d of own) assert.ok(d.foot! >= SEA || F.some((q) => !q.thin && d.x > q.x0 - 11 && d.x < q.x1 + 11 && Math.abs(q.y + 6 - d.foot!) < 1), `${s}: the stilt at ${d.x} ends at ${SEA - d.foot!}`);
    }
  }
});

test('the great arches: four at the most, each foot on the sea bed or on a stump table, and no post and no board but its own before one', () => {
  for (const s of SETTINGS) {
    const A = all(s, 'water').flatMap((w) => (w.dress ?? []).filter((d) => d.n === 'root-arch').map((d) => ({ d, w })));
    assert.ok(A.length >= 3 && A.length <= 4, `${s}: ${A.length} arches`);
    for (const { d, w } of A) {
      if (w.kind === 'clear') assert.ok(Math.abs(d.b - w.bed) <= 8 && d.x - d.w / 2 > w.x0 - 20 && d.x + d.w / 2 < w.x1 + 20, `${s}: the arch at ${d.x} stands on the bed`);
      else for (const foot of [d.x - d.w * 0.35, d.x + d.w * 0.35]) assert.ok(w.roots!.some((q) => foot > q.x0 && foot < q.x1 && Math.abs(SEA - q.up - d.b) < 8), `${s}: the arch's foot at ${foot}`);
      const [x0, x1] = [d.x - d.w / 2, d.x + d.w / 2];
      for (const p of all(s, 'water').flatMap((q) => q.dress ?? []).filter((q) => q.n === 'stilt')) assert.ok(p.x < x0 || p.x > x1, `${s}: a post at ${p.x} before the arch at ${d.x}`);
    }
  }
});

test('BOARDS ARE SAFE, ALWAYS: no otter comes up as high as a board it comes up under, wherever on it he stands', () => {
  for (const s of SETTINGS) for (const r of all(s, 'rings')) for (const x of [r.at].flat() as number[]) {
    const reach = RISERS[r.up].half + HIM.half + 4, top = highOf(r) + 5;
    for (const f of all(s, 'floors').filter((q) => q.thin && q.y < SEA - 60 && q.x0 - 14 < x + reach && q.x1 + 14 > x - reach)) assert.ok(SEA - f.y > top, `${s}: the otter at ${Math.round(x)} comes ${top} px up, the floor over it lies at ${SEA - f.y}`);
  }
});

test('THE BLUE TURNS: a pool of its own, roots from its first yard; Dot speaks 2.5 s or more before the gray meets whoever runs, longer for whoever dawdles; the sunken limb ends before they meet, and the gray costs wherever he is in it, on the limb too', () => {
  for (const s of SETTINGS) {
    const w = all(s, 'water').find((q) => q.mud)!, says = all(s, 'says').find((q) => q.text === LINES_61.mud)!, limb = all(s, 'floors').find((f) => f.x0 === w.x0 && f.thin && f.y > SEA)!;
    // (the lead's law, 12-23: no place in the gray is free. The limb lies deeper than the gray lets him stand)
    assert.ok(limb.y - SEA > GRAY_UNDER, `the limb lies ${limb.y - SEA} px under: over ${GRAY_UNDER}`);
    assert.equal(all(s, 'floors').filter((f) => !f.crumble && f.y > SEA && f.y < BED && f.x1 > w.x0 && f.x0 < w.x1).length, 1, 'and nothing else to stand on in it');
    const walk = (v: number) => { let x = w.x0, front = mudStart(w), t = 0, said = NaN; while (x < front - MUD.edge && t < 60) { x += v / 30; front = mudStep(w, front, x, 1 / 30, s === 'easy'); t += 1 / 30; if (Number.isNaN(said) && x >= says.x) said = t; } return { x, t: t - said }; };
    for (const v of [285, 200, 120, 60]) { const m = walk(v); assert.ok(m.t >= 2.5, `${s}, ${v} px/s: ${m.t.toFixed(1)} s from her word to its edge`); }
    assert.ok(walk(285).x > limb.x1, `${s}: a runner meets it at ${Math.round(walk(285).x - w.x0)}, the limb ends at ${limb.x1 - w.x0}`);
    // (out of it anywhere: a root on both sides of every gap, one plain hop wide)
    const R = [w.x0, ...w.roots!.flatMap((q) => [q.x0, q.x1]), w.x1];
    for (let k = 0; k < R.length; k += 2) assert.ok(R[k + 1] - R[k] <= EASE[s].mud, `${s}: the gap at ${R[k]}`);
  }
});

test('ONE LAST TIME: from the flag three walks, each longer than he can stand on, then a claw root in reach of a glide; the water under all of it is clear, with steps to the same door', () => {
  for (const s of SETTINGS) {
    const { last, exit } = MARKS_61[s], lip = last.walks[2][1];
    assert.ok(exit - last.flag <= 2600, `${s}: ${exit - last.flag} px from the last flag to the door`);
    assert.ok(last.claw[0] - lip <= 260, 'the glide');
    // (nothing between the walks stays: whoever hops back off one that creaks comes down in the water, and never stands over a hole)
    assert.ok(!all(s, 'floors').some((f) => !f.crumble && f.y < SEA && f.x1 > last.walks[0][0] + 90 && f.x0 < last.claw[1] - 100), `${s}: every piece of it goes`);
    const w = all(s, 'water').find((q) => q.x0 <= last.walks[0][0] + 90 && q.x1 >= last.claw[0])!;
    assert.equal(w.kind, 'clear');
    // (and from the bank a way down to it that he can see: a step, then a shelf he wades on)
    const down = [last.walks[0][0] + 40, last.walks[0][0] + 130].map((x) => all(s, 'floors').find((f) => !f.crumble && x > f.x0 && x < f.x1 && f.y < SEA + 40)!.y);
    assert.deepEqual(down, [SEA - 118, SEA + 28]);
    // (the steps out of it: each one plain hop over the last)
    const steps = all(s, 'floors').filter((f) => f.x0 >= w.x1).sort((a, b) => a.x0 - b.x0).map((f) => SEA - f.y);
    steps.forEach((u, i) => assert.ok(u - (i ? steps[i - 1] : 0) <= 95, `${s}: step ${i + 1}`));
  }
});

test('Easy is never harder in any number: narrower gaps, wider stumps, no more otters, a heart by every flag; nothing removed that tells the idea', () => {
  const [n, e] = [EASE.normal, EASE.easy];
  assert.ok(e.g < n.g && e.stump > n.stump && e.crux.g.every((g, i) => g < n.crux.g[i]) && e.crux.w.every((w, i) => w >= n.crux.w[i]) && e.mud < n.mud);
  assert.deepEqual(L('easy').beats.map((b) => b.name), L('normal').beats.map((b) => b.name));
  // (an otter wherever Normal has one, and never more of them: the crux has one for Normal's three)
  const otters = (q: Setting) => L(q).beats.map((b) => (b.rings ?? []).flatMap((r) => [r.at].flat()).length);
  otters('normal').forEach((k, i) => { const m = otters('easy')[i]; assert.ok(m <= k && (m > 0) === (k > 0), `${L('easy').beats[i].name}: ${m} on Easy, ${k} on Normal`); });
  assert.ok(all('easy', 'hearts').length >= all('easy', 'flags').length);
});

test('flags: about every 1,500 px, none more than 2,300 apart outside the clear pools (the last run, over clear water to the door, is one of them), on wood or earth', () => {
  for (const s of SETTINGS) {
    const flags = all(s, 'flags').map((f) => f.x), pools = MARKS_61[s].pools, xs = [L(s).spawn.x, ...flags, L(s).exit.x];
    for (let i = 1; i < xs.length; i++) {
      const swum = pools.reduce((a, [p, q]) => a + Math.max(0, Math.min(q, xs[i]) - Math.max(p, xs[i - 1])), 0);
      assert.ok(xs[i] - xs[i - 1] - swum <= 2300, `${s}: ${xs[i - 1]} to ${xs[i]}`);
    }
  }
});

test("the game's own checks on both settings: no error, every petal and heart reached", () => {
  for (const s of SETTINGS) played(s, () => {
    const st = withGoals(generateStage(cfg(), s));
    const r = validateStage(st as never) as { errors?: string[] };
    assert.deepEqual(r.errors ?? [], [], s);
    const miss = pickupCheck(st as never) as unknown;
    assert.deepEqual(Array.isArray(miss) ? miss : (miss as { errors?: unknown[] }).errors ?? [], [], `${s}: petals`);
  });
});
