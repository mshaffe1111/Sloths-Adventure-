/**
 * 6-2 "Flat Water" (direct/level62.ts): the level as laid. The lead's words verbatim, each in one place; the ten beats in order; the first meeting that
 * cannot cost and the second that asks for stillness; nothing else near him there; no crossing needs the fruit; flags; the letter; Easy never harder; the
 * game's own checks; a first-timer's play to the shrine on both settings, with the lines he hears.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { build62, CLEAR, LEVEL_62, LINE_IDS_62, LINES_62, MARKS_62, REACH, SHORT, WATER } from './direct/level62.ts';
import { hangOf } from './theV.ts';
import { CLAW_THICK } from './clawRoot.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { RealPlay } from './realPlay.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-2' && !l.secret)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_62.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
const at = (s: Setting, name: string) => { const [x0, x1] = MARKS_62[s].roots[name], r = all(s, 'clawRoots').find((q) => q.x0 === x0)!; return { x0, x1, up: WATER - r.y, r }; };
/** the root he hangs from, as the V reads it: its underside (theV.ts) */
const under = (up: number) => up - CLAW_THICK;

/** the lead's words for 6-2, verbatim (reference/handoffs/briefs-1223/direct-62.txt and his GO, 12-23): the one place a test holds them */
const WORDS: Record<keyof typeof LINE_IDS_62, string> = {
  under: 'Hold down on a pale root. Roll under!', up: 'Flick up. Back on top.', round: 'Keep going. All the way around the end.',
  black: "The gray doesn't scare me.", jack: "Was that ours? It didn't come down.", stroll: "He's just walking. Under us. In step with us.", fruit: "He's hungry. Knock it in.", still: 'Hang still. Tuck your feet up.', inch: 'That was close to my good foot.',
  cross: 'He ate the last one. He wants another.', catch: 'Hop. Grab it from underneath.', sorry: 'He said excuse me. Why is that worse?',
};

test('the registry: 6-2 is its hand-made file on both settings, the same stage on every build; its row and its words as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 6-2 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
  }
  assert.deepEqual([stageSpec(6, 2)?.type, stageSpec(6, 2)?.name, stageSpec(6, 2)?.desc], ['sprint', 'Flat Water', 'Feed him, or hang on.']);
  assert.deepEqual(LINES_62, WORDS);
  for (const text of Object.values(WORDS)) assert.equal(DOT_LINES.filter((q) => q[4] === text).length, 1, `'${text}' is held in one place`);
  assert.equal(STAGE_LINES['6-2'], 'Somebody in the water was hungrier than me. I gave him my fruit. He said excuse me.');
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((q) => q.text).sort(), Object.values(WORDS).sort(), `${s}: each line once`);
  }
});

test('beat 6: the first root cannot cost, the second is an inch short; nothing else is there; the petals keep off', () => {
  for (const s of SETTINGS) {
    const a = at(s, 'first'), b = at(s, 'inch');
    assert.deepEqual([a.up, b.up], [CLEAR, SHORT]);
    // (the V's own rule, on the underside: a marked root has no sag)
    assert.equal(hangOf(REACH, under(a.up), 0), 'clear', `${s}: the first is clear of him even creeping`);
    assert.equal(hangOf(REACH, under(b.up), 0), 'still', `${s}: the second asks him to be still`);
    const B = L(s).beats.find((q) => q.name.startsWith('6 '))!, quiet = (x: number) => x > a.x0 - 20 && x < b.x1 + 20;
    assert.equal((B.theV ?? []).some((q) => q.fruit || q.cross || q.mud), false, `${s}: he is only himself there`);
    assert.deepEqual((B.petals ?? []).filter((q) => quiet(q.x) && WATER - q.floor < b.up - 60), [], `${s}: no petal beneath`);
    assert.deepEqual((B.says ?? []).map((q) => q.text), [WORDS.still], `${s}: the rule, once, where it cannot cost`);
    // (to everybody: no moment holds it back; and his own line waits from the first pale road over him on, so it is said at the poke)
    const rule = B.says![0], own = all(s, 'says').find((q) => q.text === WORDS.inch)!;
    assert.ok(rule.warn && rule.unless === undefined && rule.does === undefined && rule.x < a.x0, `${s}: everybody hears it, before the root`);
    assert.ok(own.x <= at(s, 'high').x0 && own.passX! > b.x1, `${s}: his own line from the first pale road on`);
  }
});

test('the row: ten beats in order; a flag every 2300 px at most; the fruit makes a road easy and never possible; the letter is 6-7\'s', () => {
  for (const s of SETTINGS) {
    assert.deepEqual(L(s).beats.map((b) => parseInt(b.name, 10)), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const f = [L(s).spawn.x, ...all(s, 'flags').map((q) => q.x), L(s).exit.x];
    f.slice(1).forEach((x, i) => assert.ok(x - f[i] < 2300 && f[1] < 2300, `${s}: ${Math.round(x - f[i])} px from ${Math.round(f[i])} to the next flag`));
    // (Meeca's letter is 6-7's: the lead, 12-23)
    assert.equal(all(s, 'finds').length, 0);
    const n = all(s, 'petals').reduce((q, p) => q + p.n, 0) + all(s, 'water').reduce((q, w) => q + (w.petals?.length ?? 0), 0);
    assert.ok(n >= 90 && n <= 130, `${s}: ${n} petals`);
  }
});

test('beat 8, which side is dry: three times he drops on to wet bark that is dry in one place, ahead of him, under him, in the middle, and the lantern flower stands on it', () => {
  for (const s of SETTINGS) {
    const c = at(s, 'cross'), c2 = at(s, 'cross2'), a = MARKS_62[s].roots.ahead, h = MARKS_62[s].roots.here, B = L(s).beats.find((q) => q.name.startsWith('8 '))!, v = B.theV![0];
    const mud = (r: readonly [number, number]) => v.mud!.find((m) => m.x0 >= r[0] && m.x1 <= r[1])!, drop = (r: { x1: number }) => r.x1 - 22, flowers = B.water!.at(-1)!.dress!.filter((q) => q.n === 'lantern-flower');
    assert.ok(drop(c) > a[0] && drop(c) < mud(a).x0 - 40, `${s}: the first has its mud ahead of where he comes down`);
    assert.ok(drop(c2) > mud(h).x0 + 20 && drop(c2) < mud(h).x1 - 20, `${s}: the second has it right there`);
    const c3 = at(s, 'cross3'), d = MARKS_62[s].roots.middle, dm = mud(d);
    assert.ok(drop(c3) > d[0] + 20 && drop(c3) < dm.x0 - 20 && dm.x0 - drop(c3) < 90 && d[1] - dm.x1 >= 60, `${s}: the third one step on, and wet again past it`);
    for (const m of v.mud!) assert.ok(flowers.some((q) => q.x > m.x0 && q.x < m.x1), `${s}: a flower on the mud at x ${m.x0}`);
  }
  // (and the words: begun on the way out of the inch, before the next root he hangs under; they go by themselves once read, and no passX of a story line comes before its reading time: SCOUT-W6,
  //  linesSaid.ts: whole in 8 of 8 plays, 'just walking' in 6)
  for (const s of SETTINGS) {
    const says = all(s, 'says'), black = says.find((q) => q.text === WORDS.black)!; assert.ok(black.x < at(s, 'over').x0);
    for (const q of says.filter((z) => z.story && z.passX !== undefined && z.text !== WORDS.cross)) assert.ok(q.passX! - q.x >= 1800, `${s}: '${q.text}' is taken down ${q.passX! - q.x} px on`);
  }
});

test('beat 9, both lessons at once: wet bark under the end he drops from, the next root out of reach from over it, and somebody still under him there', () => {
  for (const s of SETTINGS) {
    const two = at(s, 'crux2'), wet = MARKS_62[s].roots.wet, both = at(s, 'both'), out = MARKS_62[s].roots.out, v = all(s, 'theV').at(-1)!;
    assert.ok(wet[0] <= two.x1 - 60 && out[0] <= both.x1 - 60, `${s}: he drops on to bark, not into the water`);
    assert.ok(both.r.trunk!.x0 === both.x0 && both.x0 - wet[1] <= 24, `${s}: no way on over the top, and a missed hold is a step back`);
    // (he would leave for the bank 900 px before it, and none of this would have a spear in it: Easy keeps that)
    if (s === 'normal') assert.ok(v.gives!.x - v.gives!.ahead! > both.x0 + 300, 'he goes to wait only when Pokey is through');
  }
  const v = all('normal', 'theV').at(-1)!;
  assert.ok(v.cross![0] < MARKS_62.normal.roots.wet[0] && v.cross![1] >= MARKS_62.normal.roots.out[1]);
});

test('nobody stands in the gray: every floor and root of a gray water is over it, and the hollows of beat 2 are on dry land', () => {
  for (const s of SETTINGS) for (const w of all(s, 'water').filter((q) => q.kind === 'gray')) {
    for (const q of w.roots!) assert.ok(q.up >= 20, `${s}: the root at x ${q.x0} is ${q.up} px over the gray`);
    for (const f of all(s, 'floors').filter((q) => q.x0 < w.x1 && q.x1 > w.x0)) assert.ok(f.y <= WATER - 20, `${s}: the floor at x ${f.x0} lies in the gray`);
  }
});

test('beat 1: he can come up past the first root\'s tree and hop on, so he meets the second root\'s end; its card is never said to somebody swimming', () => {
  for (const s of SETTINGS) {
    const r = at(s, 'one').r, say = all(s, 'says').find((q) => q.text === WORDS.round)!;
    assert.ok(r.x1 - r.trunk!.x1 >= 150, `${s}: ${r.x1 - r.trunk!.x1} px of bare top past the tree`);
    assert.ok(say.band![1] < WATER, `${s}: only over the water`);
  }
});

test('Easy is never harder: no gap wider, no root shorter, never cross, a fruit more and a heart by every flag', () => {
  const gaps = (s: Setting) => all(s, 'water').filter((w) => w.kind === 'gray').map((w) => { const r = [...w.roots!].filter((q) => q.up < 60 || q.up >= 60).sort((p, q) => p.x0 - q.x0); return r.map((q, i) => q.x0 - (i ? r[i - 1].x1 : w.x0)); });
  const N = gaps('normal'), E = gaps('easy');
  N.forEach((g, i) => assert.ok(Math.max(...E[i].filter((_, k) => g[k] < 200)) <= Math.max(...g.filter((v) => v < 200)), `gray ${i}`));
  assert.equal(all('easy', 'flags').length, all('normal', 'flags').length);
  assert.ok(all('easy', 'hearts').length >= all('normal', 'hearts').length + all('easy', 'flags').length);
  assert.ok(all('easy', 'theV').flatMap((v) => v.fruit ?? []).length > all('normal', 'theV').flatMap((v) => v.fruit ?? []).length);
  all('normal', 'clawRoots').forEach((r, i) => { const e = all('easy', 'clawRoots')[i]; assert.ok(e.y <= r.y && e.x1 - e.x0 === r.x1 - r.x0, `root ${i} no lower on Easy`); });
});

test("the game's own checks pass on both settings, and every petal can be picked", () => {
  for (const s of SETTINGS) played(s, () => {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st).errors, [], s);
    assert.deepEqual(pickupCheck(st), [], s);
  });
});

test('planted: a root laid at a height that says neither, and a beat taken alone', () => {
  const r = build62('normal', 6, 6).layout, bad = structuredClone(r);
  bad.beats.flatMap((b) => b.clawRoots ?? [])[1].y += 24;
  assert.doesNotThrow(() => layDirect(cfg(), r, 'normal'));
  assert.throws(() => layDirect(cfg(), bad, 'normal'), /V at x/);
});

test("the lead's law: had by the spear, or fallen in, and then nobody touches the phone: standing where he is put back costs nothing, however long", () => {
  for (const s of SETTINGS) played(s, () => {
    let had = 0;
    for (const w of all(s, 'water').filter((q) => q.kind === 'gray')) for (const q of (w.roots ?? []).filter((k) => k.up < REACH)) {
      const r = new RealPlay('6-2', 1), e = r.e as unknown as { lives: number }, life = () => r.p.hp + 100 * e.lives, name = `${s}: the root at x ${q.x0}`;
      const put = (x: number, y: number) => Object.assign(r.p, { x, y, vx: 0, vy: 0, grounded: false, invincibleTimer: 0 }), run = (n: number) => { for (let i = 0; i < n; i++) r.frame({}); };
      r.safe = false;
      // (he comes from the bank before this water; then he stands on the root, a little in from its left end: not over the mud, that lies at the right ends)
      put(w.x0 - 50, WATER - 140); run(25);
      assert.ok(r.p.grounded, `${name}: he stands on the bank first`);
      put(q.x0 + 50, WATER - q.up - 4);
      const was = life();
      let hit = -1;
      for (let i = 0; i < 500 && hit < 0; i++) { r.frame({}); if (r.p.invincibleTimer > 1) hit = i; }
      if (hit >= 0) had++;
      run(20);
      const now = life(), x = r.p.x;
      assert.ok(was - now <= 1, `${name}: one heart at most (${was - now})`);
      // (forty seconds, and nobody at the glass)
      run(1200);
      assert.equal(life(), now, `${name}: hurt again where he was put back, x ${Math.round(x)}`);
      // and a fall into the gray off this root's end
      put(q.x0 - 30, WATER - 6); run(60);
      const back = life();
      run(1200);
      assert.equal(life(), back, `${name}: hurt again after a fall, at x ${Math.round(r.p.x)}`);
    }
    assert.ok(had >= 6, `${s}: the spear had him on ${had} roots: the test proves nothing with fewer`);
  });
});

test("a save that has never had the hop's lesson has it on the bank before the jackfruit, not over its line; and that line comes only if the fruit flew", () => {
  for (const s of ['normal', 'easy'] as const) {
    const { layout } = build62(s), fruit = layout.beats.flatMap((b) => b.jackfruit ?? [])[0], says = layout.beats.flatMap((b) => b.says ?? []), jack = says.find((q) => q.text === LINES_62.jack)!;
    const ground = layout.beats.flatMap((b) => b.floors ?? []).filter((f) => !f.thin && f.x1 > fruit.x - 420 && f.x0 < fruit.x && f.y < WATER).sort((a, b) => a.x0 - b.x0);
    assert.ok(ground.some((f, i) => i > 0 && ground[i - 1].x1 === f.x0 && ground[i - 1].y - f.y >= 50), `${s}: a hop up within 420 px before it`);
    assert.ok(jack.on === 'jackfruit:up' && jack.x > fruit.x + 150, `${s}: some steps on, or its moment is over with the lesson still up`);
  }
});
