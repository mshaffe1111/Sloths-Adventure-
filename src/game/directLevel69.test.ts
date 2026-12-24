/**
 * 6-9 "Everybody Was There" (direct/level69.ts): the level as laid. The lead's words verbatim, each in one place; the beats in the plan's order;
 * NO LEAF IS SKIPPED: every leaf in his way has water behind it he cannot swim round it by; no two leaves in a row show the same kind of thing and one shows
 * nobody; the crux's five moves, flags between; all but one; Easy never harder; the game's own checks; and a first-timer's play from the start to the
 * shrine on both settings (its plant: one who does not know the leaf gets no further than the first water in the crux).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { stageLine } from './wayside.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { readMs } from './dotGuide.ts';
import { LEAP_69, LET_GO_69, LEVEL_69, LINE_IDS_69, LINES_69, MARKS_69, SEA } from './direct/level69.ts';
import { validateAsJudged } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { withGoals } from './goals.ts';
import { firstTimer, FT_KID } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-9' && !l.secret)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_69.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;

/** the lead's words for 6-9, verbatim (his rulings on the plan, 12-23 1:20 PM and 2:20 PM: DIRECT-69/PLAN.md): the one place a test holds them */
const WORDS = {
  name: "Nobody here. I'm very brave with nobody.", first: "I'll go first. Don't watch me do it.",
  shaft: "You can't see me in this. I'm still here.", help: "I'm helping.", fruit: 'There it is.',
} as const;

test('the registry: 6-9 is its hand-made file on both settings, the same stage on every build; its goal and journal as the lead gave them; Dot is away', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 6-9 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(withGoals(st).config.targetCount, 1, s);
    assert.equal(L(s).dotAway, true);
  }
  assert.deepEqual([stageSpec(6, 9)?.type, stageSpec(6, 9)?.name, stageSpec(6, 9)?.desc], ['sprint', 'Everybody Was There', 'Hang on. Let the light in.']);
  assert.equal(STAGE_LINES['6-9'], 'I thought I was alone in there. I was only in the dark. Everybody helped with the last one.');
});

test('the words, verbatim, each held in one place and laid once, twelve words at most; none is Dot\'s; the old aside is gone', () => {
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(DOT_LINES.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_69[k], '6-9', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_69[k], WORDS[k]);
    assert.ok(WORDS[k].split(' ').length <= 12, `'${WORDS[k]}' is ${WORDS[k].split(' ').length} words`);
  }
  assert.deepEqual(DOT_LINES.filter((r) => r[1] === '6-9').map((r) => r[0]).sort(), Object.values(LINE_IDS_69).sort());
  for (const s of SETTINGS) {
    const q = all(s, 'says');
    assert.deepEqual(q.map((r) => r.text).sort(), Object.values(WORDS).sort(), s);
    for (const r of q) assert.ok(r.story === 'Pokey' || r.story === 'Flicker', `'${r.text}' is said by ${r.story}`);
  }
  assert.equal(stageLine(6, 9), undefined, 'an aside still plays on 6-9');
});

test("the thirteen beats, in the plan's order, end to end with no hole", () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name), ['1 under the lid', '2 the first leaf', '3 light to light', '4 the long glide', '5 it shuts behind you', '6 no leaf at all', '6b old friends', '7 the brightest shaft',
      '7b under the tree', '8 the crux', '8b the letting go', '9 everybody', '10 the bell']);
    B.forEach((b, i) => assert.equal(b.x0, i ? B[i - 1].x1 : 0, `${s}: a hole before ${b.name}`));
    assert.equal(B[B.length - 1].x1, L(s).width);
  }
});

/** the leaves he must hang on, in his order */
const ids = (s: Setting) => all(s, 'roofLeaves').map((r) => r.id);
test('sixteen leaves to hang on, then one that never opens: the first over solid ground, the first heavy one from a bank too; one sticks', () => {
  for (const s of SETTINGS) {
    const r = all(s, 'roofLeaves'), dry = (x: number) => all(s, 'floors').some((f) => f.y < SEA && x > f.x0 + 20 && x < f.x1 - 20);
    assert.deepEqual(ids(s), ['first', 'light1', 'nobody', 'light3', 'high', 'far', 'heavy', 'backs', 'bright', 'tree', 'swim', 'run', 'still', 'part', 'fly', 'last', 'great', 'reaver']);
    assert.deepEqual(r.filter((q) => q.kind === 'stuck').map((q) => q.id), ['great']);
    assert.deepEqual(r.filter((q) => q.kind === 'shut').map((q) => q.id), ['reaver']);
    assert.ok(dry(r[0].vine.x) && r[0].kind === 'light');
    const h = r.find((q) => q.kind === 'heavy')!;
    assert.ok(h.id === 'heavy' && dry(h.vine.x));
    assert.ok(r[r.length - 1].vine.x > L(s).exit.x, 'the one that stays shut is past the door');
  }
});

test('NOBODY SWIMS PAST A LEAF: after a heavy leaf he swims under, the next vine is over ground to the bed, never a root he could go beneath', () => {
  for (const s of SETTINGS) for (const [a, b] of [['heavy', 'backs'], ['swim', 'run']] as const) {
    const m = MARKS_69[s].vines, w = all(s, 'water').filter((q) => q.x1 > m[a] && q.x0 < m[b] + 60);
    assert.equal(w.length, 2, `${s}: one water runs from under '${a}' to past '${b}'`);
    assert.ok(w[0].x1 < m[b] && w[1].x0 > m[b], `${s}: the vine '${b}' is not over the bank between them`);
  }
});

test("'There it is.' waits until the jackfruit has come down in front of him, and nothing else is said of it", () => {
  for (const s of SETTINGS) {
    const j = all(s, 'jackfruit'), q = all(s, 'says').find((r) => r.text === WORDS.fruit)!;
    assert.deepEqual(j.map((r) => r.way), ['down']);
    assert.ok(q.on === 'jackfruit:down' && j[0].x > MARKS_69[s].vines.great, s);
  }
});

test('each light shows another: no two in a row the same kind of thing, and one shows nobody, only his own shadow on the water', () => {
  for (const s of SETTINGS) {
    const seen = all(s, 'roofLeaves').filter((r) => r.kind !== 'shut' && r.kind !== 'stuck').map((r) => {
      const a = r.light.x - r.light.r, c = r.light.x + r.light.r, who = [...all(s, 'inDark'), ...all(s, 'neighbours')].filter((q) => q.x > a && q.x < c).map((q) => q.who);
      return { id: r.id, who: [...new Set(who)].join('+') };
    });
    assert.equal(seen.find((q) => q.id === 'nobody')!.who, '');
    for (let i = 1; i < seen.length; i++) if (seen[i].who) assert.notEqual(seen[i].who, seen[i - 1].who, `${s}: '${seen[i - 1].id}' and '${seen[i].id}' both show ${seen[i].who}`);
    assert.ok(new Set(seen.flatMap((q) => q.who.split('+'))).size >= 6, `${s}: ${seen.map((q) => q.who).join(', ')}`);
  }
});

test('the crux: five heavy leaves, swim, run across, hang still, keep beside the little light, fly; four backs, the light on the first only; the V under the tree and nowhere else', () => {
  for (const s of SETTINGS) {
    const C = L(s).beats.find((b) => b.name === '8 the crux')!, r = C.roofLeaves!;
    assert.deepEqual(r.map((q) => [q.id, q.kind]), [['swim', 'heavy'], ['run', 'heavy'], ['still', 'heavy'], ['part', 'heavy'], ['fly', 'heavy'], ['last', 'light']]);
    const backs = C.neighbours!, run = r[1];
    assert.deepEqual(backs.map((q) => q.who), ['turtle', 'turtle', 'manatee', 'calf']);
    assert.deepEqual(backs.map((q) => Math.abs(q.x - run.light.x) < run.light.r), [true, false, false, false], `${s}: whose back is lit`);
    for (const q of backs) assert.ok(q.hold! >= 2.2, 'the lead: never under 2.2 s');
    // (the little light: one pod that floats, over gray too wide to swim in the dark, and no other light on that water)
    const pods = all(s, 'water').filter((w) => w.lights?.some((l) => l.id === 'pod'));
    assert.deepEqual(pods.map((w) => [w.lights!.length, w.x1 - w.x0 >= 700, w.lights![0].to! > w.lights![0].x]), [[1, true, true]]);
    assert.deepEqual(L(s).beats.filter((b) => b.fireflies?.lanterns?.length).map((b) => [b.name, b.fireflies!.lanterns!.map((l) => l.light)]), [['8 the crux', ['pod']]]);
    // (and he comes out of it again on the far bank: left there, he was not by the great leaf, and "I'm helping." was never said)
    assert.ok(C.fireflies!.guides!.some((g) => g.x0 >= pods[0].x1 && g.stops[g.stops.length - 1].x < r[4].vine.x + 60), `${s}: Flicker stays in his pod`);
    assert.equal(all(s, 'theV')[0].known, true);
    assert.deepEqual(L(s).beats.filter((b) => b.theV?.length).map((b) => b.name), ['8 the crux']);
    // (he waits past the light, on Pokey's way; and there is no way over the top of the tree's root but its last bit)
    const tree = C.clawRoots![0], V = all(s, 'theV')[0];
    assert.ok(V.x0 > r[2].light.x && V.x0 < r[2].light.x + r[2].light.r && V.x1 >= tree.x1);
    assert.ok(tree.x1 - tree.trunk!.x1 <= 140 && tree.trunk!.x1 - tree.trunk!.x0 >= 340, 'he could walk over the V');
  }
});

test('something comes up under two flights from vine to vine: past the light, near enough to be read from the vine before, met once before the crux; never in a gap he climbs out of', () => {
  for (const s of SETTINGS) {
    const v = MARKS_69[s].vines, up = all(s, 'rings').filter((q) => q.up === 'piranha');
    assert.equal(up.length, 2);
    for (const [q, a, b] of [[up[0], 'nobody', 'light3'], [up[1], 'fly', 'last']] as const) {
      const x = q.at as number, l = all(s, 'roofLeaves').find((r) => r.id === a)!.light;
      assert.ok(x > v[a] + 200 && x < v[b] && x - (l.x + l.r) >= 50 && q.from! >= x - v[a], `${s}: ${a}`);
    }
    for (const q of all(s, 'rings')) for (const x of Array.isArray(q.at) ? q.at : [q.at as number]) {
      const f = all(s, 'floors').filter((g) => g.y < SEA).map((g) => [g.x0, g.x1, SEA - g.y]).concat(all(s, 'water').flatMap((w) => (w.roots ?? []).map((r) => [r.x0, r.x1, r.up])));
      const from = f.filter((g) => g[1] <= x).sort((a, b) => b[1] - a[1])[0], to = f.filter((g) => g[0] >= x).sort((a, b) => a[0] - b[0])[0];
      if (to[0] - from[1] <= 170) assert.ok(to[2] - from[2] < 40, `${s}: a spear in a gap ${to[2] - from[2]} px up, at x ${x}: the climb is longer than the quiet`);
    }
  }
});

/** every dry top in order: [x0, x1, up]; and every water's edges, so a leap is read as he meets it */
const tops = (s: Setting) => all(s, 'floors').filter((g) => g.y < SEA).map((g) => [g.x0, g.x1, SEA - g.y]).concat(all(s, 'water').flatMap((w) => (w.roots ?? []).map((r) => [r.x0, r.x1, r.up]))).sort((a, b) => a[0] - b[0]);
test('the leap: four of them, in all three thirds, 160 across and 76 up on Normal, the low one on Easy; dark gray under it, nothing in it, and the ground he is put back on is the one he leapt from', () => {
  for (const s of SETTINGS) {
    const t = tops(s), g = LEAP_69.across - (s === 'easy' ? 14 : 0), at = t.slice(1).flatMap((b, i) => (b[0] - t[i][1] === g && b[2] - t[i][2] === LEAP_69.rise[s] && !all(s, 'water').some((q) => q.lights?.length && t[i][1] >= q.x0 && b[0] <= q.x1) ? [[t[i], b]] : [])); // (not Flicker's roots, beat 6: a miss there is a swim in his light)
    assert.equal(at.length, 4, s);
    assert.deepEqual([...new Set(at.map(([a]) => Math.floor((3 * a[1]) / L(s).width)))], [0, 1, 2], s);
    for (const [a, b] of at) {
      const w = all(s, 'water').find((q) => a[1] >= q.x0 && b[0] <= q.x1)!, mid = (a[1] + b[0]) / 2;
      assert.ok(w.kind === 'gray' && !w.lights?.length && !all(s, 'roofLeaves').some((l) => l.light.x - l.light.r < b[0] && l.light.x + l.light.r > a[1]), `${s}: a light on the leap at x ${mid}`);
      assert.ok(!all(s, 'rings').some((q) => (Array.isArray(q.at) ? q.at : [q.at as number]).some((x) => x > a[1] && x < b[0])), `${s}: something comes up in the leap at x ${mid}`);
      assert.ok(a[1] - a[0] >= 130 && b[1] - b[0] >= 100);
    }
  }
  assert.ok(LEAP_69.rise.easy < LEAP_69.rise.normal);
});

test("the letting go, 6-8's: from a blunt end to a lower hold over the gray, in the last third; no way over the top of either; a ledge and a flag before it; Easy's hold is near", () => {
  for (const s of SETTINGS) {
    const B = L(s).beats.find((b) => b.name === '8b the letting go')!, [a, c] = B.clawRoots!, w = B.water![0], top = B.floors!.filter((f) => f.y < SEA);
    assert.ok(a.x0 > (2 / 3) * L(s).width, s);
    assert.deepEqual([c.x0 - a.x1, c.y - a.y], [LET_GO_69.on[s], LET_GO_69.down], s);
    assert.ok(a.round === undefined && a.catch && c.catch && c.round === 'right', 'the first has no curl at its far end, the second has');
    // (a broken tree at the first one's far end, higher than he jumps, and one at the second one's near end: no walking over, no landing)
    assert.ok(a.stumps![0].up >= 200 && a.x1 - a.stumps![0].x1 <= 8 && c.stumps![0].x0 - c.x0 <= 6);
    assert.ok(w.kind === 'gray' && !w.roots?.length && w.x0 <= a.x0 && w.x1 >= c.x1, 'the gray under all of it');
    const ledge = top[top.length - 1];
    assert.ok(SEA - ledge.y === LET_GO_69.high && B.flags!.some((f) => f.x > ledge.x0 && f.x < ledge.x1), 'a miss puts him back on the ledge, a flag on it');
  }
  assert.ok(LET_GO_69.on.easy < LET_GO_69.on.normal);
});

test('no line is taken down before it can be read: from where it is said he may run on, at his 285 a second, for the flight and its reading time', () => {
  for (const s of SETTINGS) for (const q of L(s).beats.flatMap((b) => b.says ?? [])) assert.ok(q.passX! - q.x >= 285 * (0.7 + readMs(q.text) / 1000), `${s} '${q.text}': ${q.passX! - q.x} px`);
});

test('the old manatee lies in the water: his foot 46 under the top of it, as at the great leaf (roofLeafPiece.ts); whoever has legs or a shell sits on wood', () => {
  for (const s of SETTINGS) for (const b of L(s).beats) for (const q of b.inDark ?? []) {
    const w = b.water!.find((k) => q.x > k.x0 && q.x < k.x1)!, root = (w.roots ?? []).some((r) => q.x > r.x0 && q.x < r.x1 && w.y - r.up === q.y);
    if (q.who === 'manatee' || q.who === 'calf') assert.equal(q.y - w.y, 46, `${s} ${q.who} ${q.x}`); else assert.ok(root, `${s} ${q.who} ${q.x} at ${q.y}`);
  }
});

test('no step under 10 px between two grounds: the higher one is drawn as a block with a straight edge (READ-2, Easy, 6 px)', () => {
  for (const s of SETTINGS) {
    const f = L(s).beats.flatMap((b) => b.floors ?? []).filter((q) => q.y < SEA).sort((a, b) => a.x0 - b.x0);
    for (let i = 1; i < f.length; i++) { const up = Math.abs(f[i].y - f[i - 1].y); assert.ok(f[i].x0 - f[i - 1].x1 > 1 || up === 0 || up >= 10, `${s} x ${f[i].x0}: ${up} px`); }
  }
});

test('nobody in the dark has his head on somebody else (READ-1: two turtles, one head)', () => {
  for (const s of SETTINGS) {
    const heads = L(s).beats.flatMap((b) => b.inDark ?? []).map((q) => q.x + (q.left ? -40 : 40)).sort((a, b) => a - b);
    for (let i = 1; i < heads.length; i++) assert.ok(heads[i] - heads[i - 1] >= 60, `${s} x ${heads[i]}`);
  }
});

test('flags under 2300 px apart on both settings, one just before the crux and three inside it; 90 to 130 petals', () => {
  for (const s of SETTINGS) {
    const f = [L(s).spawn.x, ...all(s, 'flags').map((q) => q.x), L(s).exit.x], c = MARKS_69[s].crux;
    f.slice(1).forEach((x, i) => assert.ok(x - f[i] < 2300, `${s}: ${x - f[i]} px from ${f[i]} to ${x}`));
    assert.ok(c.x0 - c.flag <= 100);
    assert.equal(f.filter((x) => x > c.x0 && x < c.x1).length, 3);
    const n = all(s, 'petals').reduce((k, q) => k + ((q as { n?: number }).n ?? 1), 0) + all(s, 'water').reduce((k, w) => k + (w.petals?.length ?? 0), 0);
    assert.ok(n >= 90 && n <= 130, `${s}: ${n} petals`);
  }
});

test('Easy is never harder: the same rows in the same order, every water narrower, no hold or shutting time shorter, a heart by every flag', () => {
  const N = L('normal'), E = L('easy'), wide = (s: Setting) => all(s, 'water').map((w) => w.x1 - w.x0);
  assert.ok(E.width < N.width);
  assert.deepEqual(ids('easy'), ids('normal'));
  // (a root is wider on Easy, so a water with many may be as wide: its gaps are what he crosses)
  const gaps = (s: Setting) => all(s, 'water').flatMap((w) => { const e = [w.x0, ...(w.roots ?? []).flatMap((r) => [r.x0, r.x1]), w.x1]; return e.filter((_, i) => i % 2 === 0).map((a, i) => e[i * 2 + 1] - a); });
  assert.equal(wide('easy').length, wide('normal').length);
  gaps('easy').forEach((g, i) => assert.ok(g <= gaps('normal')[i], `gap ${i}: Easy ${g}, Normal ${gaps('normal')[i]}`));
  all('easy', 'neighbours').forEach((q, i) => assert.deepEqual([q.who, q.hold], [all('normal', 'neighbours')[i].who, all('normal', 'neighbours')[i].hold]));
  all('easy', 'roofLeaves').forEach((q, i) => assert.equal(q.shuts, all('normal', 'roofLeaves')[i].shuts));
  assert.equal(all('easy', 'hearts').length, all('easy', 'flags').length);
});

test("the game's own check passes on both settings, all of it reached; its petals keep every petal rule", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateAsJudged(st).errors, [], s);
    assert.deepEqual(pickupCheck(st), [], s);
  }
});

test('a first-timer plays it from the start to the shrine, both settings, never lifted on, never under 2:00', () => {
  for (const s of SETTINGS) {
    const r = firstTimer('6-9', 1, { ...FT_KID, setting: s }, { cap: 400, dotSetting: true, realInput: true, taps: true });
    assert.deepEqual([r.end, r.rescues], ['shrine', 0], `${s}: ${r.end} at ${Math.round(r.time)} s`);
    assert.ok(r.time >= 120, `${s}: ${Math.round(r.time)} s`);
  }
});
