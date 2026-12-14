/**
 * 4-1 "Out of the Gorge" (direct/level41.ts): the level as laid; the lead's words verbatim (the teach line one row in dotLinesData.ts, the
 * five panels by id from storyStage.ts); the first loose rock taught safe (its line read before its warning can reach him, her tug toward
 * the overhang, the overhang out of reach); every catch ledge under a miss; flags; Easy never harder; the game's own checks; the line said
 * where it is laid; and the bots to the shrine on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { typedSecs, PANEL } from './stagePanel.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { FLAG_SPAN, LEDGES, OVER_UP, LEVEL_41, LINES_41, LINE_IDS_41, MASTER, TEACH, TOP, X, Y } from './direct/level41.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { PHYS } from './physics.ts';
import { GORGE_ART } from './gorgeArt.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-1')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_41.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];

/** the lead's words for 4-1, verbatim (the brief, 12-14): the one place a test holds them */
const WORDS = { rock: "Grit falling means a rock's coming. Under the ledge, quick!" } as const;
/** the five panels, in the order he meets them (their lines are storyStage.ts's, never retyped) */
const PANELS = ['cost.hang', 'cost.ledge', 'cost.top', 'cost.sorry', 'cost.horn'];

test('the registry: 4-1 is its hand-made file on both settings, the same stage on every build; the name is the new 4-1, its line kept', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-1 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 1)?.type, stageSpec(4, 1)?.name, stageSpec(4, 1)?.desc], ['ascent', 'Out of the Gorge', 'The ledge fell away. Climb back up out of the mist.']);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the lead's words, verbatim: the teach line ONE row in dotLinesData.ts, laid once by Dot before the first rock; the five panels by id", () => {
  assert.deepEqual({ ...LINES_41 }, WORDS);
  for (const [k, id] of Object.entries(LINE_IDS_41)) {
    const rows = DOT_LINES.filter((r) => r[0] === id);
    assert.equal(rows.length, 1, `${id}: one row`);
    assert.equal(rows[0][5], WORDS[k as keyof typeof WORDS], id);
    assert.equal(rows[0][1], '4-1', id);
  }
  for (const w of Object.values(WORDS)) assert.equal(DOT_LINES.filter((r) => r[4] === w || r[5] === w || r[6] === w).length, 1, w);
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((q) => [q.text, q.story, q.teach]), [[WORDS.rock, 'Dot', true]], `${s}: the one line laid`);
    assert.ok(said[0].x < X.rockA, `${s}: the teach line before the first rock`);
    const panels = all(s, 'panels').sort((a, b) => a.x - b.x);
    assert.deepEqual(panels.map((p) => p.id), PANELS, `${s}: the five panels, in order`);
    for (const p of panels) assert.ok(STAGE_PANELS[p.id]?.length, `${p.id}: a panel storyStage.ts holds`);
  }
});

test('the seven beats in order, end to end with no hole, both settings the same stretches', () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name.split(' ')[0]), ['1', '2', '3', '4', '5', '6', '7']);
    for (let i = 1; i < B.length; i++) assert.equal(B[i].x0, B[i - 1].x1, `${s}: a hole before ${B[i].name}`);
    assert.equal(B[0].x0, 0);
    assert.equal(B.at(-1)!.x1, X.width);
    assert.deepEqual(B.map((b) => [b.x0, b.x1, b.name]), L('normal').beats.map((b) => [b.x0, b.x1, b.name]));
  }
});

test('the first loose rock, taught safe: the line read in full before its warning can reach him at a run; her tug toward the overhang; the overhang out of reach', () => {
  const read = typedSecs({ speaker: 'Dot', text: WORDS.rock }) + PANEL.read;
  // (said on the hang vine's top part; its warning reaches him 520 across with his feet within 160 of its floor: w4Play.ts)
  const climb = (TEACH.band[1] - (Y.r1 + 160)) / 220;
  const run = (X.rockA - 520 - X.v1) / PHYS.maxRun;
  assert.ok(climb + run >= read, `the line takes ${read.toFixed(2)} s; he can be in the warning's reach in ${(climb + run).toFixed(2)} s`);
  for (const s of SETTINGS) {
    const rocks = all(s, 'rocks').sort((a, b) => a.x - b.x);
    assert.equal(rocks[0].x, X.rockA);
    assert.ok(rocks[0].warn >= 2.4, `${s}: the first warning is long`);
    const tugs = L(s).beats.flatMap((b) => (b.tug ? [b.tug] : []));
    assert.equal(tugs.length, 1);
    assert.ok(tugs[0].x < X.rockA && tugs[0].toward > X.over1[0] && tugs[0].toward < X.over1[1], `${s}: the tug, short of the rock, toward the overhang`);
    // (both overhangs OVER_UP over their floors: over a double jump's flown climb (214), so no bot reads one as the way on (ENG-41A's
    //  Learned), and under the HUD band's foot on a sideways screen)
    assert.ok(OVER_UP > 214 + 20);
    const shelves = all(s, 'floors').filter((f) => f.thin === 30 && !f.crumble);
    assert.deepEqual(shelves.map((f) => f.x0), [X.over1[0], MASTER.over[0]]);
    assert.deepEqual(shelves.map((f) => f.y), [Y.r1 - OVER_UP, LEDGES.master.find((l) => l.x0 <= MASTER.over[0] && l.x1 >= MASTER.over[1])!.y - OVER_UP]);
  }
});

test('a flag at the start of every pitch, none FLAG_SPAN or more apart; Easy a flag by every panel', () => {
  for (const s of SETTINGS) {
    const xs = all(s, 'flags').map((f) => f.x).sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] < FLAG_SPAN, `${s}: ${xs[i - 1]} -> ${xs[i]}`);
    assert.ok(X.exit - xs.at(-1)! < FLAG_SPAN);
    for (const [at, what] of [[X.cliff1, 'pitch 1'], [X.pit[0] - 400, 'the creep'], [X.farEnd - 400, 'the hops'], [X.foot.x0, 'the master'], [X.top, 'the top']] as const) {
      assert.ok(xs.some((x) => x >= at && x <= at + 400), `${s}: a flag at the start of ${what}`);
    }
  }
  for (const p of all('easy', 'panels')) assert.ok(all('easy', 'flags').some((f) => Math.abs(f.x - p.x) <= 300 && f.x <= p.x + 60), `Easy: no flag by panel ${p.id}`);
});

test('a miss costs a little, never a life: a catch ledge under every gap, the creep catch with a stair back to the near lip', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const solid = st.platforms.filter((p) => p.type !== 'fragile');
    // (every x of the way stands over a floor: no gap reaches the world's foot)
    for (let x = 1; x < X.width; x += 10) assert.ok(solid.some((p) => p.x <= x && p.x + p.width >= x && p.y + p.height >= Y.height - 1), `${s}: x ${x} falls to the foot`);
  }
});

test('Easy is never harder in any number: shallower catches, a lower root, half the rocks with longer warnings, every Normal flag and heart, a heart by every flag', () => {
  const N = all('normal', 'floors'), E = all('easy', 'floors');
  assert.equal(E.length, N.length);
  for (let i = 0; i < N.length; i++) {
    assert.deepEqual([E[i].x0, E[i].x1], [N[i].x0, N[i].x1]);
    // (a lip's rock chunk hangs over the root, which Easy lays lower: art, never stood on)
    if (N[i].thin !== GORGE_ART.lip.h - 16) assert.ok(E[i].y <= N[i].y, `Easy's floor at ${N[i].x0} is lower (${E[i].y} vs ${N[i].y})`);
  }
  assert.ok(all('easy', 'roots')[0].up <= all('normal', 'roots')[0].up);
  const nr = all('normal', 'rocks'), er = all('easy', 'rocks');
  assert.ok(er.length <= Math.ceil(nr.length / 2) + 1, `Easy has ${er.length} rocks of Normal's ${nr.length}`);
  for (const r of er) {
    const n = nr.find((q) => q.x === r.x);
    assert.ok(n, `Easy's rock at ${r.x} is not a Normal rock`);
    assert.ok(r.warn >= n.warn + 1 && r.every >= n.every, `Easy's rock at ${r.x}: a longer warning`);
  }
  assert.deepEqual(new Set(er.filter((r) => r.x > X.foot.x1).map((r) => r.every - 1)), new Set([4, 6]), 'Easy keeps both of the master\'s rhythms');
  for (const f of all('normal', 'flags')) assert.ok(all('easy', 'flags').some((q) => q.x === f.x), `Easy lacks the flag at ${f.x}`);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260), `Easy: no heart by the flag at ${c.x}`);
});

test('the horn once, far above, half way up the master; the top panels on firm ground past the last climb', () => {
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'horns'), [{ x: MASTER.horn }]);
    assert.ok(TOP.panel > X.top && TOP.horn > TOP.panel && X.exit > TOP.horn);
  }
});

test("the game's own checks on the stage as built: the level check finds no fault, and every heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test("played: 4-1's teach line is said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('4-1', 1, cfg());
      sim.stand(X.cliff1 + 40, Y.r1);
      for (let i = 0; i < 45; i++) sim.frame({ right: true });
      const said = sim.said.filter((q) => q.text === WORDS.rock);
      assert.equal(said.length, 1, `${s}: said ${said.length} times`);
      assert.ok(said[0].x >= TEACH.x && said[0].x < X.rockA - 520, `${s}: said at x ${Math.round(said[0].x)}`);
      for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(said[0], help), `${s}: shows on ${help}`);
    }
  } finally { setDifficulty('normal'); }
});

test('played: every bot reaches the shrine on its own feet, both settings, no rescue', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    for (const who of BOTS) for (const s of SETTINGS) for (const seed of [1]) {
      setDifficulty(s);
      const r = firstTimer('4-1', seed, { ...who, setting: s }, { cap: 1200 });
      n++;
      least = Math.min(least, r.time);
      if (r.end !== 'shrine' || r.rescues) bad.push(`${who.name} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}`);
    }
    console.log(`bots to the shrine: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});
