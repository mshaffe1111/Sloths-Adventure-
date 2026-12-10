/**
 * 3-4 "The Humming Glowworms" (direct/level34.ts): the level as laid, Matt's words verbatim, the lines said where they are laid, the
 * phrases and their notes, the flags (the lead's ruling 2: a plain flag only at a cap or liana stretch), height following the tune, Easy
 * never harder, the bots to the shrine on both settings, and the lip-drip proof (the lead's ruling 3:38 PM 12-09: a player keeping the
 * phrase's beat is never under a drip when it lands).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_34, LINES_34, X, Y, TEMPO_34, creepNotes, creep2Notes, togetherNotes } from './direct/level34.ts';
import { phraseFaults, type PlannedNote } from './phraseCheck.ts';
import { tempoBeat } from './tempo.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, HUM_SKILL, BAR_SKILL, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '3-4')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_34.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const whole = (s: Setting) => JSON.stringify(generateStage(cfg(), s));
/** the floor he stands on at x: the highest floor (not a roof shelf) whose span holds it */
const floorAt = (s: Setting, x: number) => Math.min(...all(s, 'floors').filter((f) => !f.thin && x >= f.x0 && x <= f.x1).map((f) => f.y));
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];
/** the plain flags the lead's ruling 2 allows (each at a cap or liana stretch): every other flag stands on a listening ledge */
const PLAIN_FLAGS = [X.quietFlag, X.capsFlag, X.chainFlag, X.chainFlag2, X.floorFlag, X.endFlag];

test('the registry: 3-4 is its hand-made file on both settings, the same stage on every build; its exit is just the shrine', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 3-4 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(whole(s), whole(s), `${s}: two builds differ`);
    assert.equal(st.config.targetCount, 1, `${s}: the exit waits on a goal of ${st.config.targetCount}: it must be just the shrine`);
  }
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("Matt's words, verbatim (his answer \"A\", 3:33 PM 12-09): the stage's name and goal, the lines, the find, the journal; each line laid once where the file puts it, as its kind; the old sinkhole texts gone", () => {
  assert.deepEqual({ ...LINES_34 }, {
    bump: 'Ooh. They hum when you bump them.',
    listen: "Stand still. They'll show you the tune.",
    caps: "Lit ones hold. Dim ones don't.",
    drips: 'Drips! Wait for the plop, then go.',
    top: 'They were humming it the whole time.',
    hurry: "I didn't hurry once.",
    them: 'That was YOU? I thought it was them.',
  });
  assert.deepEqual([stageSpec(3, 4)?.name, stageSpec(3, 4)?.desc], ['The Humming Glowworms', 'Stand still and listen. Then creep along to the hum.']);
  assert.deepEqual({ ...STAGE_CLUES['3-4'] }, { title: 'The Last Note', text: 'The glowworms hum the tune once more as you leave. Slower this time. Like you.' });
  assert.equal(STAGE_LINES['3-4'], 'The glowworms hummed and I crept along. Turns out slow is exactly the right speed for a song.');
  const way = DOT_LINES.find((r) => r[0] === 'way.3-4');
  // (kept as it is: the row unchanged, its long text and its short card text)
  assert.deepEqual([way?.[4], way?.[5]], ['A glowworm lights his next handhold. He thanks it. It glows a little brighter and pretends not to.', "He thanks the glowworm. It glows brighter and pretends it didn't."], 'way.3-4 kept as it is');
  assert.ok(!DOT_LINES.some((r) => r[0] === 'hint.3-4.climb'), 'hint.3-4.climb is gone: there is no root climb');
  assert.ok(!DOT_LINES.some((r) => r[1] === '3-4' && /sinkhole|moonlight/i.test(`${r[4]} ${r[5]}`)), 'no sinkhole line left on 3-4');
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((x) => x.text).sort(), Object.values(LINES_34).sort(), `${s}: the lines laid, each once`);
    const at = (t: string) => said.find((x) => x.text === t)!;
    // (Dot's four teach lines before their things, Pokey's on the top ledge, the exit pair on the floor before the shrine)
    for (const t of [LINES_34.bump, LINES_34.listen, LINES_34.caps, LINES_34.drips]) assert.ok(at(t).teach && !at(t).story, `${s}: "${t}" is a teach line`);
    assert.ok(at(LINES_34.bump).x < X.lone[0], 'the bump line before the first thread');
    assert.ok(at(LINES_34.listen).x >= X.creep[0] && at(LINES_34.listen).x <= X.creep[1], 'the listen line on the first ledge');
    assert.ok(at(LINES_34.caps).x < X.dip + 70, 'the caps line before the first cap');
    assert.ok(at(LINES_34.drips).x < X.drip1 - 150, 'the drips line before the first drip');
    assert.deepEqual([at(LINES_34.top).story, at(LINES_34.hurry).story, at(LINES_34.them).story], ['Pokey', 'Pokey', 'Dot']);
    assert.ok(at(LINES_34.top).x >= X.home[0] && at(LINES_34.top).x <= X.home[1], 'Pokey on the top ledge, before the fall home');
    assert.ok(at(LINES_34.hurry).x > X.drop && at(LINES_34.them).x > at(LINES_34.hurry).x && X.exit - at(LINES_34.hurry).x >= 1600, 'the exit pair after the fall, with 1,600 px of quiet floor to read it before the shrine (PIECES.md 1d)');
    // (the lead, 8:41 PM 12-10, found on the page: Dot's guide shows a card about 1,370 px of the fall home after the last, so the ending's
    //  three lines stand 1,500 px or more apart and the shrine 1,150 px or more past the last: none is still queued at the shrine)
    assert.ok(at(LINES_34.hurry).x - at(LINES_34.top).x >= 1500 && at(LINES_34.them).x - at(LINES_34.hurry).x >= 1500 && X.exit - at(LINES_34.them).x >= 1150, `${s}: the ending's lines are laid too close for the guide's cards`);
  }
});

test("played: each of 3-4's lines is said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-4', 1, cfg());
      for (const line of all(s, 'says').sort((a, b) => a.x - b.x)) { sim.stand(line.x - 20, floorAt(s, line.x - 20)); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const line of all(s, 'says')) {
        const said = sim.said.filter((q) => q.text === line.text);
        assert.equal(said.length, 1, `${s}: "${line.text}" was said ${said.length} times`);
        assert.ok(Math.abs(said[0].x - line.x) < 30, `${s}: "${line.text}" said at x ${Math.round(said[0].x)}, laid at ${line.x}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('the ten beats in order, end to end with no hole, both settings the same stretches', () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name.split(' ')[0]), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    for (let i = 1; i < B.length; i++) assert.equal(B[i].x0, B[i - 1].x1, `${s}: a hole before ${B[i].name}`);
    assert.equal(B[0].x0, 0);
    assert.equal(B.at(-1)!.x1, X.width);
    assert.deepEqual(B.map((b) => [b.x0, b.x1, b.name]), L('normal').beats.map((b) => [b.x0, b.x1, b.name]));
  }
});

test('the phrases: six listening ledges, each a checkpoint, in the order the tune is played; every note on its beat at full pace (phraseCheck, both settings); every first appearance after its teach line', () => {
  const want = { creep: 4, answer: 4, climb: 4, swing: 2, together: 4, home: 1 };
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual((st.ledges ?? []).map((l) => l.id), Object.keys(want), `${s}: the ledges in order`);
    const plan: PlannedNote[] = [];
    const ledges = all(s, 'ledges');
    assert.deepEqual(phraseFaults({ platforms: st.platforms, vines: st.vines, ropes: st.ropes ?? [], threads: st.threads ?? [], safeWater: st.safeWater, width: X.width }, ledges, TEMPO_34, s === 'easy', plan), [], `${s}: the phrase check`);
    for (const [id, n] of Object.entries(want)) assert.equal(plan.filter((p) => p.ledge === id).length, n, `${s}: the notes of '${id}'`);
    console.log(`phrase check ${s}: ${plan.length} notes on their beats from ${ledges.length} ledges; latest slack ${Math.min(...plan.map((p) => p.due - p.earliest)).toFixed(2)} s`);
    // (every listening ledge carries a flag: every checkpoint but the lead's plain ones is a phrase start)
    for (const l of ledges) assert.ok((st.checkpoints ?? []).some((c) => c.x >= l.x0 && c.x <= l.x1), `${s}: no flag on the ledge '${l.id}'`);
    for (const c of st.checkpoints ?? []) assert.ok(ledges.some((l) => c.x >= l.x0 && c.x <= l.x1) || PLAIN_FLAGS.includes(c.x as never), `${s}: the flag at ${c.x} is neither on a ledge nor a ruled plain flag`);
    // (the creep spacing is a beat of his creep: 81 px Normal, 93.5 Easy)
    const B = tempoBeat(TEMPO_34, s === 'easy');
    for (const xs of [creepNotes(s), creep2Notes(s), togetherNotes(s)]) for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 85 * B - 0.5, `${s}: creep notes too close`);
  }
});

test('one liana chain over water in the stage, the other over a moss floor; every water stretch on the grotto floor (the lead\'s ruling B: no pool on a higher floor, where the one water line reads as a black pit); height follows the tune: three climbs up, one fall home', () => {
  for (const s of SETTINGS) {
    const soft = all(s, 'softWater');
    const lianas = all(s, 'lianas');
    const overWater = lianas.filter((v) => soft.some((w) => v.x >= w.x0 && v.x <= w.x1));
    assert.equal(overWater.length, 2, `${s}: the chain over water`);
    assert.ok(Math.abs(overWater[1].x - overWater[0].x) < 1000, `${s}: one chain`);
    assert.equal(lianas.length - overWater.length, 1, `${s}: one liana over floor`);
    const floors = all(s, 'floors').filter((f) => !f.thin);
    // (both banks of every water stretch are grotto floor)
    for (const w of soft) {
      assert.ok(floors.some((f) => f.y === Y.L0 && Math.abs(f.x1 - w.x0) < 1), `${s}: the water at ${w.x0}: its near bank is not the grotto floor`);
      assert.ok(floors.some((f) => f.y === Y.L0 && Math.abs(f.x0 - w.x1) < 1), `${s}: the water at ${w.x0}: its far bank is not the grotto floor`);
      assert.equal(w.back.floor, Y.L0);
    }
    // (three climbs, each up a wall from a floor to the next height; the top ledge on the top line; the fall home to the grotto floor)
    const climbs = all(s, 'threads').filter((t) => t.climb).map((t) => [t.bottom, t.top]);
    assert.deepEqual(climbs, [[Y.L0, Y.L1], [Y.L0, Y.L1], [Y.L1, Y.L2]], `${s}: the three ups`);
    assert.deepEqual(all(s, 'ledges').map((l) => l.floor), [Y.L0, Y.L0, Y.L0, Y.L0, Y.L0, Y.L2], `${s}: every phrase starts on the water floor but the last, on the top line`);
    const st = generateStage(cfg(), s);
    assert.equal(st.exitTotemY, Y.L0, `${s}: the fall home ends on the grotto floor`);
    assert.ok(Y.L0 - Y.L2 >= 500, 'the fall home is the one big way down');
    assert.deepEqual((st.backdrops ?? []).map((b) => [b.kind, b.floor]), [['grotto', Y.L0]]);
  }
});

test('Easy is never harder in any number: the bar no quicker, the creep roots no higher, no drip costs a heart, no more drips, as many caps and lianas, a heart by every flag', () => {
  const N = L('normal'), E = L('easy');
  assert.ok(tempoBeat(TEMPO_34, true) >= tempoBeat(TEMPO_34, false));
  const roots = (d: DirectLayout) => d.beats.flatMap((b) => b.roots ?? []);
  roots(E).forEach((r, i) => assert.ok(r.up <= roots(N)[i].up, 'a root higher on Easy'));
  const drips = (d: DirectLayout) => d.beats.flatMap((b) => b.drips ?? []);
  assert.ok(drips(E).length <= drips(N).length);
  assert.ok(drips(E).every((d) => d.cost === 'knock'), 'an Easy drip costs a heart');
  assert.equal(all('easy', 'caps').length, all('normal', 'caps').length);
  assert.equal(all('easy', 'lianas').length, all('normal', 'lianas').length);
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - f.x) < 260), `Easy: no heart by the flag at ${f.x}`);
  assert.ok(all('easy', 'hearts').length >= all('normal', 'hearts').length);
});

test('played: every bot reaches the shrine on its own feet, both settings, never under 2:10, no hit', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    for (const who of BOTS) for (const s of SETTINGS) for (const seed of [1, 2]) {
      setDifficulty(s);
      const r = firstTimer('3-4', seed, { ...who, setting: s }, { cap: 600 });
      n++;
      least = Math.min(least, r.time);
      if (r.end !== 'shrine' || r.rescues || r.time < 130 || r.harms.some((h) => h.kind === 'hit')) bad.push(`${who.name} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, harms ${r.harms.map((h) => h.kind).join(',')}`);
    }
    console.log(`bots to the shrine: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});

/** a bot's run and every drip that found him (his knock starting while his middle is within reach of a drip's column) */
function dripRun(who: FirstTimer, s: Setting, seed: number) {
  setDifficulty(s);
  const cols = all(s, 'drips').map((d) => d.x);
  const found: number[] = [];
  let was = 0;
  const r = firstTimer('3-4', seed, { ...who, setting: s }, {
    cap: 600,
    onFrame: (sim) => {
      const k = ((sim.e as unknown as { knocked?: number }).knocked) ?? 0;
      if (k > 0 && was <= 0) { const c = cols.find((x) => Math.abs(sim.p.x - x) < 60); if (c !== undefined) found.push(c); }
      was = k;
    },
  });
  return { r, found };
}

test('the lip-drip proof (the lead, 3:38 PM 12-09): a player keeping the phrase\'s beat (KEEP THE BEAT, with his drip read) is never under a drip when it lands, every bot, seeds 1-8, both settings; the PLANT: with the drip read off, drips find him', () => {
  try {
    assert.ok(HUM_SKILL.keepBeat && BAR_SKILL.dripWait);
    const bad: string[] = [];
    let runs = 0;
    for (const who of BOTS) for (const s of SETTINGS) for (let seed = 1; seed <= 8; seed++) {
      const { r, found } = dripRun(who, s, seed);
      runs++;
      if (found.length || r.end !== 'shrine') bad.push(`${who.name} ${s} ${seed}: ${r.end}, found by the drips at ${found.join(', ') || 'none'}`);
    }
    console.log(`KEEP THE BEAT and the drips: ${runs - bad.length}/${runs} runs reach the shrine with no drip landing on him`);
    assert.deepEqual(bad, []);
    BAR_SKILL.dripWait = false;
    let hit = 0, plant = 0;
    for (const who of BOTS) for (const s of SETTINGS) for (let seed = 1; seed <= 2; seed++, plant++) if (dripRun(who, s, seed).found.length) hit++;
    console.log(`PLANT (drip read off): ${hit}/${plant} runs found by a drip`);
    assert.ok(hit > 0, 'the plant: with the drip read off no drip ever finds him, so the proof proves nothing');
  } finally { BAR_SKILL.dripWait = true; setDifficulty('normal'); }
});
