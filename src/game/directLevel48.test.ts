/**
 * 4-8 "Her Cliff, Floor by Floor" (direct/level48.ts): the level as laid; the lead's words verbatim (Dot's two lines, one dotLinesData row
 * each; the panel 'cliff.rest'; the stage row; the journal; the clue; nothing else said, so none of the old 4-8's hints shows); five floors
 * climbing left to right, each ending in its stair with its notch I-V; one gatekeeper idea a floor in the design's order; Easy never harder;
 * every floor's question in one upright screen; the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { DOT_HINTS, findForStage } from './finds.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { BUD, END, FIVE, LEVEL_48, LINE_IDS_48, LINES_48, ONE, OUTCROP, PANEL_48, RISE, STAIR, TOP, Y } from './direct/level48.ts';
import { validateStage } from './levelCheck.ts';
import { goalCounts, withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { CAP } from './capuchin.ts';
import { KEEP } from './direct/cliffKeep.ts';
import { PORTRAIT_VIEW_W } from './cameraFollow.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-8')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_48.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;

/** the lead's words for 4-8, verbatim (the brief and the lead's rulings, 12-17): the one place a test holds them */
const WORDS = {
  rocks: 'Rocks again! Wait under the ledge till they fall.',
  collar: "That collar. That's his.",
  spire: "Her spire. That's where we're going, isn't it?",
  panel: [['Pokey', "Five floors of his lookouts. And we're only on three."], ['Dot', "Then we're over halfway. I'm counting that as winning."]],
  row: ['sprint', 'Her Cliff, Floor by Floor', 'Her cliff, five floors. A lookout on every one.'],
  journal: 'Five floors of lookouts. The last one dropped its horn into the mist.',
  clue: { title: 'Fruit Skins', text: "A heap of fruit skins where the lookout sat. He wasn't mean. He was hungry." },
  findHint: 'Her cliff hides more than lookouts. Peek in the ferns.',
} as const;

test('the registry: 4-8 is its hand-made file on both settings, the same stage on every build; its row as the lead gave it', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-8 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 8)?.type, stageSpec(4, 8)?.name, stageSpec(4, 8)?.desc], [...WORDS.row]);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

/** what is wrong with 4-8's goal on a built stage (groundwork.test.ts "goals: ... Matt's band" judges only a stage with a count: a sprint
 *  has none, so its goal is judged here): a sprint whose exit waits on the shrine alone (a goal of 1, the shrine), nobody to free and no
 *  animal to see off, Easy asking no more than Normal */
const goalFaults = (st: ReturnType<typeof generateStage>): string[] => {
  const out: string[] = [];
  const n = goalCounts(st as never);
  if (st.config.objectiveType !== 'sprint') out.push(`the goal is ${st.config.objectiveType}, not a sprint`);
  if (st.config.targetCount !== 1) out.push(`the exit waits on a goal of ${st.config.targetCount}: it must be just the shrine`);
  if (n.rescuable || n.animals) out.push(`something to count: ${n.rescuable} to free, ${n.animals} animals`);
  if ((st.easyGoal ?? 0) > st.config.targetCount) out.push(`Easy asks ${st.easyGoal}, more than Normal`);
  return out;
};

test("the goal (Matt's band has nothing to count on a sprint, groundwork.test.ts): the shrine alone on both settings; plants: a count, the old rescue row and Easy asking more are each caught", () => {
  for (const s of SETTINGS) {
    let st = withGoals(generateStage(cfg(), s));
    if (s === 'easy') st = easyStage(st);
    assert.deepEqual(goalFaults(st), [], s);
  }
  const st = withGoals(generateStage(cfg(), 'normal'));
  // (plants: each would pass a stage that is not the new 4-8's sprint)
  assert.ok(goalFaults({ ...st, config: { ...st.config, targetCount: 3 } }).length, 'a count planted');
  assert.ok(goalFaults({ ...st, config: { ...st.config, objectiveType: 'rescue' } }).length, 'the old row planted');
  assert.ok(goalFaults({ ...st, easyGoal: 2 } as never).length, 'Easy asking more planted');
});

test("the words, verbatim: the rocks' and the collar's teaches and the ending, the one panel, the journal, the clue; nothing else is said (the horn lookout's and the gatekeepers' lessons are the kit's own)", () => {
  for (const k of ['rocks', 'collar', 'spire'] as const) {
    const rows = DOT_LINES.filter((r) => r[0] === LINE_IDS_48[k]);
    assert.equal(rows.length, 1, `the ${k} line is one row`);
    assert.deepEqual([rows[0][1], rows[0][5]], ['4-8', WORDS[k]]);
    assert.equal(LINES_48[k], WORDS[k]);
  }
  assert.equal(PANEL_48, 'cliff.rest');
  assert.deepEqual(STAGE_PANELS[PANEL_48].map((p) => [p.speaker, p.text]), WORDS.panel);
  assert.equal(STAGE_LINES['4-8'], WORDS.journal);
  assert.deepEqual(STAGE_CLUES['4-8'], WORDS.clue);
  // (the stage's find, Grandma's photo album, and Dot's hint for it)
  assert.equal(findForStage(4, 8)?.id, 'w4_book');
  assert.equal(DOT_HINTS.w4_book, WORDS.findHint);
  // (World 4 has no wayside line for stage 8: none is laid)
  assert.ok(!DOT_LINES.some((r) => r[0] === 'way.4-8'));
  for (const s of SETTINGS) {
    const says = all(s, 'says');
    assert.deepEqual(says.map((q) => [q.text, q.teach, q.story]), [[WORDS.rocks, true, undefined], [WORDS.collar, true, undefined], [WORDS.spire, undefined, 'Dot']], `${s}: the three lines`);
    // (the rocks' teach before the first rock, a read ahead of it (at a walk, KEEP.walk, at least 2 s))
    const firstRock = Math.min(...all(s, 'rocks').map((r) => r.x));
    assert.ok(says[0].x < firstRock && (firstRock - says[0].x) / KEEP.walk >= 2, `${s}: the rocks line at ${says[0].x}, the first rock at ${firstRock}`);
    // (the collar's teach where the SECOND collared lookout first shows on an upright screen, before that one's watch and past the first
    //  one's stair, after its must (the lead's rulings 12-19, REL-48: before the first watch the must cut it as it landed; inside it, it
    //  landed 724-903 px past its spot); within one upright screen of it)
    const [first, second] = all(s, 'monkeys').filter((m) => m.job === 'lookout');
    assert.ok(second && says[1].x > first.stair! && says[1].x < second.x0 && second.x - says[1].x <= PORTRAIT_VIEW_W,
      `${s}: the collar line at ${says[1].x}, past the first lookout's stair ${first.stair}, the second lookout's watch ${second?.x0}..${second?.x}`);
    // (the ending at the top, past where the horn lookout fumbles its horn)
    const horn = all(s, 'monkeys').find((m) => m.job === 'horn')!;
    assert.ok(horn.job === 'horn' && says[2].x > horn.fumble && says[2].x < L(s).exit.x, `${s}: the ending line after the fumble, before the exit`);
    // (the game says only these: none of the old 4-8's hints)
    const st = generateStage(cfg(), s) as unknown as { proto?: { hints?: Array<{ text: string }> } };
    assert.deepEqual((st.proto?.hints ?? []).map((h) => h.text), [WORDS.rocks, WORDS.collar, WORDS.spire], `${s}: the stage's hints`);
    assert.deepEqual(all(s, 'panels').map((p) => p.id), [PANEL_48], `${s}: the one panel`);
  }
});

test('five floors climbing left to right, each a run ending in a stair RISE high, its notch I..V carved beside it; each outcrop a climb up and back down to its own floor; the top past stair V', () => {
  const ys = [Y.I, Y.II, Y.III, Y.IV, Y.V, Y.top];
  const stairs = [STAIR.I, STAIR.II, STAIR.III, STAIR.IV, STAIR.V];
  for (const s of SETTINGS) {
    const climbs = all(s, 'climbs').sort((a, b) => a.x - b.x);
    assert.deepEqual(climbs.filter((c) => stairs.includes(c.x)).map((c) => [c.x, c.bottom, c.top]), stairs.map((x, i) => [x, ys[i], ys[i + 1]]), `${s}: the five stairs`);
    // (the outcrops: RISE up, OUTCROP.w across, and the floor past it back at the floor it rose from; the way up a climb on I and IV, a
    //  bud on II and III (4-3's patience piece: a wait nobody walks through, the lead's ruling 5:01 PM) lifting him the RISE)
    const climbUps = climbs.filter((c) => !stairs.includes(c.x));
    assert.equal(climbUps.length, 2, `${s}: the outcrops climbed on I and IV`);
    const buds = all(s, 'patience');
    assert.deepEqual(buds.map((b) => [b.kind, b.rise, b.x1 - b.x0, b.fill]), [0, 1].map(() => ['bud', RISE, BUD.pad, s === 'easy' ? BUD.easyFill : BUD.fill]), `${s}: the buds on II and III`);
    const faces = [...climbUps.map((c) => ({ x: c.x + STAIR.in, floor: c.bottom })), ...buds.map((b) => ({ x: b.x1, floor: b.floor }))];
    assert.equal(faces.length, 4);
    for (const f of faces) {
      const top = all(s, 'floors').find((q) => !q.thin && q.x0 === f.x);
      const past = all(s, 'floors').find((q) => !q.thin && q.x0 === f.x + OUTCROP.w);
      assert.ok(top && top.y === f.floor - RISE && past && past.y === f.floor, `${s}: the outcrop at ${f.x}: up RISE, and down again to its floor`);
    }
    for (let i = 0; i + 1 < ys.length; i++) assert.equal(ys[i] - ys[i + 1], RISE);
    assert.deepEqual(all(s, 'notches').sort((a, b) => a.n - b.n).map((q) => [q.n, q.floor]), [1, 2, 3, 4, 5].map((n, i) => [n, ys[i]]), `${s}: notches I-V`);
    // (nothing over another floor: every floor's top is the only ground over its x, so no shelf hangs over a watched stretch)
    const ground = all(s, 'floors').filter((f) => !f.thin).sort((a, b) => a.x0 - b.x0);
    for (let i = 1; i < ground.length; i++) assert.ok(ground[i].x0 >= ground[i - 1].x1, `${s}: floors overlap at ${ground[i].x0}`);
    assert.ok(L(s).exit.floor === Y.top && L(s).exit.x > STAIR.V && L(s).exit.x < TOP.lip, `${s}: the exit on the top`);
  }
});

test("the design's order: I the collared lookout (after the rocks), II the guard (its lane met first), III the gate (after the headwind), the rest, IV two on one ledge (Normal), V the horn lookout and its three veils", () => {
  for (const s of SETTINGS) {
    const b = L(s).beats;
    assert.deepEqual(b.map((q) => q.name), ['I the collared lookout', 'II the guard', 'III the winch-gate', 'REST between III and IV', 'IV two on one ledge', 'V the horn lookout', 'TOP her spire across the gap']);
    const jobs = (q: Beat) => (q.monkeys ?? []).map((m) => m.job);
    // (each floor meets its gatekeeper twice, taught then turned (the lead's ruling 12-17 4:55 PM))
    assert.deepEqual(jobs(b[0]), ['lookout', 'lookout']);
    const firstKeeper = Math.min(...b[0].monkeys!.map((m) => m.x0));
    assert.ok(b[0].rocks!.filter((r) => r.x < firstKeeper).length === 4, `${s}: the rocks on two rhythms before the first lookout`);
    assert.ok(b[0].rocks!.some((r) => r.x > STAIR.I - 160 && r.x < STAIR.I), `${s}: the turned lookout's rock between its tree and its stair`);
    assert.deepEqual(jobs(b[1]), ['guard', 'guard']);
    assert.ok(b[1].gusts![0].x0 < Math.min(...b[1].monkeys!.map((m) => m.x0)) - 600 && b[1].rocks!.filter((r) => r.x > b[1].gusts![0].x0 && r.x < b[1].gusts![0].x1).length === 2, `${s}: the wind with him over two rocks before the guards`);
    assert.deepEqual(jobs(b[2]), []);
    assert.equal(b[2].winchGates!.length, 3, `${s}: the taught gate, then two in a row`);
    assert.ok(b[2].gusts![0].dir === -1 && b[2].gusts![0].x1 < b[2].winchGates![0].x, `${s}: the headwind before the gates`);
    assert.ok((b[2].winchGates![2].offset ?? 0) > (b[2].winchGates![1].offset ?? 0), `${s}: the second of the pair behind the first`);
    assert.ok(b[3].flags!.length === 1 && b[3].hearts!.length === 1 && b[3].panels!.length === 1, `${s}: the rest`);
    assert.deepEqual(jobs(b[4]), s === 'easy' ? ['lookout', 'lookout'] : ['guard', 'lookout', 'guard', 'lookout'], `${s}: two on one ledge, twice (Easy: the lookouts)`);
    assert.equal(b[5].veils!.length, FIVE.veils.length);
    assert.deepEqual(jobs(b[6]), ['horn']);
    assert.ok(b[6].mist && b[6].mist.x0 === TOP.lip, `${s}: the mist in the gap past the lip`);
  }
});

test("every lookout's watch and each veil he stands in, and the stair he goes up, in one upright screen; the horn lookout's fumble framed with him", () => {
  for (const s of SETTINGS) {
    for (const m of all(s, 'monkeys')) {
      if (m.job === 'lookout') assert.ok(Math.max(m.x1, m.stair) - Math.min(m.x0, m.stair - KEEP.view) <= PORTRAIT_VIEW_W, `${s}: lookout at ${m.x}`);
      if (m.job === 'guard') assert.ok(m.x1 - m.x0 <= PORTRAIT_VIEW_W, `${s}: guard at ${m.x}`);
      if (m.job === 'horn') {
        assert.ok(Math.abs(m.fumble - m.x) <= KEEP.upright, `${s}: the fumble framed`);
        assert.equal(m.fumble, STAIR.V + FIVE.fumble, `${s}: it fumbles as he climbs stair V`);
      }
    }
    for (const v of all(s, 'veils')) assert.ok(v.width <= PORTRAIT_VIEW_W);
    assert.ok(RISE < 440, 'a stair fits an upright screen');
  }
  assert.ok(END.say > FIVE.fumble && ONE.say < STAIR.I);
  assert.ok(CAP.lure > 0);
});

test('Easy is never harder: the same floors, flags and stairs; floor IV one gatekeeper; the rocks slower and longer warned; a heart at every flag', () => {
  const n = L('normal'), e = L('easy');
  assert.equal(e.width, n.width);
  assert.deepEqual(all('easy', 'floors'), all('normal', 'floors'));
  assert.deepEqual(all('easy', 'climbs'), all('normal', 'climbs'));
  assert.deepEqual(all('easy', 'flags'), all('normal', 'flags'));
  assert.ok(all('easy', 'monkeys').length < all('normal', 'monkeys').length);
  const rn = all('normal', 'rocks'), re = all('easy', 'rocks');
  rn.forEach((r, i) => assert.ok(re[i].every >= r.every && re[i].warn >= r.warn));
  const gn = all('normal', 'winchGates')[0], ge = all('easy', 'winchGates')[0];
  assert.ok(ge.period >= gn.period && ge.warn >= gn.warn && ge.open >= gn.open);
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => h.floor === f.floor && Math.abs(h.x - f.x) <= 200), `a heart by the flag at ${f.x}`);
  // (a flag every 2,300 px at most, levels.test.ts)
  const fx = all('normal', 'flags').map((f) => f.x).sort((a, b) => a - b);
  for (let i = 1; i < fx.length; i++) assert.ok(fx[i] - fx[i - 1] <= 2300, `flags ${fx[i - 1]} -> ${fx[i]}`);
});

test("the game's own checks pass on both settings (levelCheck), and every piece's lay check (cliffKeep's, rocks, gusts) holds, or the build throws", () => {
  for (const s of SETTINGS) {
    const v = validateStage(generateStage(cfg(), s));
    assert.deepEqual(v.errors, [], `${s}: ${v.errors.join('; ')}`);
  }
});
