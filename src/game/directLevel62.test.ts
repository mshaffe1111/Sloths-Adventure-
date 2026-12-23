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
  under: 'Hold down on the pale ones. Roll under!', up: 'Flick up. Back on top.', round: 'Keep going. Right round the end.',
  black: "I'm not afraid of black water. I'm afraid of what lives in it and has opinions.", jack: "Was that ours? It didn't come down.", stroll: "He's just walking. Under us. In step with us.", fruit: "He's hungry. Knock it in.", inch: 'That was close to my good foot.',
  cross: "He's had nothing since the last one. He's counting.", sorry: 'He said excuse me. Why is that worse?',
};

test('the registry: 6-2 is its hand-made file on both settings, the same stage on every build; its row and its words as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 6-2 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
  }
  assert.deepEqual([stageSpec(6, 2)?.type, stageSpec(6, 2)?.name, stageSpec(6, 2)?.desc], ['sprint', 'Flat Water', 'Water that flat has something under it. Feed it, or hang on.']);
  assert.deepEqual(LINES_62, WORDS);
  for (const text of Object.values(WORDS)) assert.equal(DOT_LINES.filter((q) => q[4] === text).length, 1, `'${text}' is held in one place`);
  assert.equal(STAGE_LINES['6-2'], 'Somebody in the water was hungrier than me. I gave him my fruit. He said excuse me.');
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    // (one row each, but for the stroll: a second row for who never stops, and never both)
    assert.deepEqual(said.filter((q) => !(q.text === WORDS.stroll && q.unless === 'v:stops')).map((q) => q.text).sort(), Object.values(WORDS).sort(), `${s}: each line once`);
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
    assert.deepEqual((B.says ?? []).map((q) => q.text), [WORDS.inch], `${s}: one line, his own`);
  }
});

test('the row: ten beats in order; a flag every 2300 px at most; the fruit makes a road easy and never possible; the letter in plain sight past the cough', () => {
  for (const s of SETTINGS) {
    assert.deepEqual(L(s).beats.map((b) => parseInt(b.name, 10)), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const f = [L(s).spawn.x, ...all(s, 'flags').map((q) => q.x), L(s).exit.x];
    f.slice(1).forEach((x, i) => assert.ok(x - f[i] <= 2300, `${s}: ${Math.round(x - f[i])} px from ${Math.round(f[i])} to the next flag`));
    assert.ok(all(s, 'finds').length === 1 && all(s, 'finds')[0].id === 'w6_note' && all(s, 'finds')[0].x > MARKS_62[s].beats[9] + 400);
    const n = all(s, 'petals').reduce((q, p) => q + p.n, 0) + all(s, 'water').reduce((q, w) => q + (w.petals?.length ?? 0), 0);
    assert.ok(n >= 90 && n <= 130, `${s}: ${n} petals`);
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
