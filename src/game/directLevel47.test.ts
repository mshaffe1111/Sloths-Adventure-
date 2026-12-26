/**
 * 4-7 "Off the Edge" (direct/level47.ts): the level as laid; the lead's words verbatim (Dot's three teach lines, one dotLinesData row each;
 * the panel 'slide.rest'; the stage row; the journal row; the wayside row kept and its halfway on calm ground; the clue kept; nothing else
 * laid, so none of the old 4-7's hints shows); the design's order (the top over the gorge, the first slide onto a flat, the lips, the
 * two roads, the rest pool, the rocks, the spray, the long one and the pipe, the last lip); every moss run's ground end met on a level
 * stretch; the first of everything safe; Easy never harder; the game's own checks; the lines said where the file put them.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_47, LINE_IDS_47, LINES_47, MARKS_47, PANEL_47 } from './direct/level47.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { stageLine } from './wayside.ts';
import { validateStage } from './levelCheck.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { MOSS } from './mossSlide.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-7')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_47.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
type Built = ReturnType<typeof generateStage> & { proto?: { hints?: Array<{ text: string; teach?: boolean }> } };
const built = (s: Setting) => generateStage(cfg(), s) as Built;

/** the lead's words for 4-7, verbatim (DIRECT-47's brief, 12-19): the one place a test holds them */
const WORDS = {
  moss: 'On wet moss you slide. You can still jump!',
  roads: 'Jump at the edge for the high road!',
  rock: 'A shadow means a rock. Jump it!',
  warm: 'Warm air off the falls! Open your leaf and ride it up.',
  panel: [['Dot', "Pokey, you're going FAST."], ['Pokey', "I'm not. The mountain is."]],
  row: ['sprint', 'Off the Edge', 'Wet moss all the way down. The mountain does the running.'],
  journal: "Slid down the whole mountain on wet moss. The quickest I've ever been anywhere was down.",
  way: ['Petal', 'half', "Dot flies with her bare patch to the wind, so it won't show. It shows."],
} as const;

test('the registry: 4-7 is its hand-made file on both settings, the same stage on every build; its row as the lead gave it (no way down)', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-7 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 7)?.type, stageSpec(4, 7)?.name, stageSpec(4, 7)?.desc], [...WORDS.row]);
  assert.equal(cfg().travel, undefined, "the row reads right: the old 4-7's travel 'down' is gone (the lead, 12-19 (f))");
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the words, verbatim: Dot's three teach lines (one row each), the panel, the journal, the wayside; nothing else is laid", () => {
  for (const k of ['moss', 'roads', 'rock', 'warm'] as const) {
    const rows = DOT_LINES.filter((r) => r[0] === LINE_IDS_47[k]);
    assert.equal(rows.length, 1, `the ${k} line is one row`);
    assert.deepEqual([rows[0][1], rows[0][5]], ['4-7', WORDS[k]]);
    assert.equal(DOT_LINES.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).length, 1, `'${WORDS[k]}' is held in one place`);
    assert.equal(LINES_47[k], WORDS[k]);
  }
  assert.equal(PANEL_47, 'slide.rest');
  assert.deepEqual(STAGE_PANELS[PANEL_47].map((p) => [p.speaker, p.text]), WORDS.panel);
  assert.ok(STAGE_PANELS[PANEL_47].every((p) => (p as { plate?: string }).plate === 'w4-day' || JSON.stringify(p).includes('w4-day')), "the panel on the World 4 day plate");
  assert.equal(STAGE_LINES['4-7'], WORDS.journal);
  const way = stageLine(4, 7);
  assert.deepEqual([way?.who, way?.at, way?.text], [...WORDS.way], 'the wayside line, kept, at halfway');
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').map((q) => [q.text, q.teach, q.story]), [[WORDS.moss, true, undefined], [WORDS.roads, true, undefined], [WORDS.rock, true, undefined], [WORDS.warm, true, undefined]], `${s}: the lines`);
    // (the game lays only these: none of the old 4-7's hints, the leaf-down-the-cliff stage's)
    assert.deepEqual((built(s).proto?.hints ?? []).map((h) => [h.text, h.teach]), [[WORDS.moss, true], [WORDS.roads, true], [WORDS.rock, true], [WORDS.warm, true]], `${s}: the stage's hints`);
    assert.deepEqual(all(s, 'panels').map((p) => p.id), [PANEL_47], `${s}: the one panel`);
  }
});

test("the design's order: the top over the gorge, the first slide onto a flat, the lips, the roads, the rest pool, the rocks, the spray, the long one and the pipe, the last lip", () => {
  for (const s of SETTINGS) {
    const M = MARKS_47[s], b = L(s).beats;
    const by = (name: string) => b.find((q) => q.name === name)!;
    assert.deepEqual(b.map((q) => q.name), ['1 the top', '2 the first slide', '3 long slopes', '4 the lips', '4b the leaf gap', '5 two roads', '6 the rest pool', '6b the high road by leaf', '7 rocks and spray', '7b rocks into a lip, and the climb', '7c the leaf chain', '7d back up the mountain', '8 the long one', '8b three rocks, and the last climb', '9 the last lip']);
    // (1: no words; 4-1's gorge under the top: its face, its white under the spur)
    assert.ok(!b[0].says?.length && b[0].face && b[0].mist && b[0].mist.top > M.spawn.y && b[0].mist.top - M.spawn.y <= 300, `${s}: the top over the gorge`);
    // (2: the first slide ends on a level stretch, then a floor; Dot's line on the level moss, never on the slope)
    const first = b[1].moss![0], P = first.pts;
    assert.ok(P[P.length - 1].y === P[P.length - 2].y && M.mossSay.x > P[P.length - 2].x && M.mossSay.x < P[P.length - 1].x, `${s}: the moss line on the level stretch`);
    // (4: lip A throws onto a ledge under it; lip B's gap has a catch ledge and a vine up its far wall to the landing)
    assert.ok(M.ledgeA[0] - M.lipA.x <= 60 && M.ledgeA[2] > M.lipA.y, `${s}: lip A's ledge under its throw`);
    assert.ok(M.catchB[0] === M.lipB.x && M.catchB[1] === M.land[0] && (b[3].climbs ?? []).some((c) => c.x === M.land[0] - 24 && c.top === M.land[2] && c.bottom === M.catchB[2]), `${s}: lip B's catch and vine`);
    // (5: the fork's lip and the high shelf over the slope past it; Dot's line on the flat before the fork)
    assert.ok(M.roadsSay.x < M.fork.x - 400 && M.high[0] > M.fork.x && M.high[2] < M.fork.y, `${s}: the two roads`);
    // (6: the rest pool: a flag, a heart (both settings), the fall behind, the panel, no words)
    assert.ok(by('6 the rest pool').flags?.length === 1 && by('6 the rest pool').hearts?.length === 1 && by('6 the rest pool').cascades?.length === 1 && by('6 the rest pool').panels?.length === 1 && !by('6 the rest pool').says?.length, `${s}: the rest pool`);
    assert.ok(M.panel.x > M.pool[0] && M.panel.x < M.pool[1], `${s}: the panel on the pool`);
    // (6b: the fork again, its high shelf too far for a jump alone; it runs out onto the calm flat at the head of the rocks run, the rock line there)
    assert.ok(M.high2[0] - M.fork2.x > M.high[0] - M.fork.x && M.rockSay.x > M.high2[1] && M.rockSay.x < M.rocks[0], `${s}: the leaf fork, then the rock line`);
    // (7: rocks across the slope ahead of the first rock line; then the spray under the high ledge)
    assert.ok(M.rocks.length === 2 && M.rocks[0] - M.rockSay.x >= 1000, `${s}: the first rock well past its line`);
    // (Dot's warm-air line before the first spray, on the flat between the rocks: not the wayside's flat (the lead, 12-19))
    assert.ok(M.warmSay.x > M.half.x + 700 && M.warmSay.x < M.sprayLip.x - 1000, `${s}: the warm-air line's place: after the halfway by 700+ (the wayside's moment first), well before the spray`);
    assert.ok((by('7 rocks and spray').sprays ?? []).length === 1 && M.highLedge[2] < M.sprayLip.y, `${s}: the spray lifts him above the lip`);
    // (8: the pipe: a U whose far wall ends in a lip, the flat past it; 9: the last lip: no words, the edge, the white under it)
    assert.ok(M.pipeFlat[0] > M.pipeLip.x && M.pipeFlat[2] > M.pipeLip.y, `${s}: the pipe's flat past its lip`);
    assert.ok(!by('9 the last lip').says?.length && by('9 the last lip').edgeExit?.x === M.edge && by('9 the last lip').mist && M.exit.x < M.edge, `${s}: the last lip`);
  }
});

test('every moss run: no stretch over the steepest; every ground end met on a level stretch (12-19: a ground end met on a slope strands him)', () => {
  for (const s of SETTINGS) for (const { name, run } of MARKS_47[s].runs) {
    const P = run.pts;
    for (let i = 1; i < P.length; i++) {
      const deg = (Math.atan2(Math.abs(P[i].y - P[i - 1].y), P[i].x - P[i - 1].x) * 180) / Math.PI;
      assert.ok(deg <= MOSS.steepest, `${s} ${name}: ${deg.toFixed(1)}° at joint ${i}`);
    }
    if (run.ends[0] === 'ground') assert.ok(Math.abs(P[1].y - P[0].y) <= (P[1].x - P[0].x) * Math.tan((MOSS.steepest * Math.PI) / 180), `${s} ${name}: its top`);
    if (run.ends[1] === 'ground') assert.equal(P[P.length - 1].y, P[P.length - 2].y, `${s} ${name}: its ground end on a slope`);
  }
});

test('no slot under a lip: every ledge, catch and basin under a lip starts at the lip itself (12-19: the bot fell into 50 px slots four times)', () => {
  for (const s of SETTINGS) {
    const M = MARKS_47[s];
    for (const [name, lip, x0] of [['lip A', M.lipA, M.ledgeA[0]], ['lip B', M.lipB, M.catchB[0]], ['lip D', M.lipD, M.ledgeD[0]], ['the spray', M.sprayLip, M.basin[0]], ['the chain', M.chainLip, M.chainBasin[0]], ['the long one', M.longLip, M.pipeStep[0]], ['lip E', M.lipE, M.catchE[0]], ['lip F', M.lipF, M.catchF[0]]] as const) {
      assert.equal(x0, lip.x, `${s}: ${name}'s floor under it starts ${x0 - lip.x} px past the lip`);
    }
  }
});

test("the climbs (the lead's plan, 12-19): lips D and E each throw him onto a catch 600 under, a vine 1,800 up to the next top (a player holding Up climbs it to the floor in 8.3 s, both settings: the bots' stall there is the bot's, the engine line's); back up the mountain is two vines of 1,300 with a ledge between", () => {
  for (const s of SETTINGS) {
    const M = MARKS_47[s], climbs = all(s, 'climbs');
    for (const [name, lip, low, top] of [['lip D', M.lipD, M.ledgeD, M.climbTop], ['lip E', M.lipE, M.catchE, M.climbTop2]] as const) {
      assert.equal(low[2] - lip.y, 600, `${s}: ${name}'s catch`);
      assert.ok(climbs.some((c) => c.x === top[0] - 24 && c.top === top[2] && c.bottom === low[2] && c.bottom - c.top === 1800), `${s}: ${name}'s vine`);
    }
    assert.ok(climbs.some((c) => c.top === M.upLedge[2] && c.bottom - c.top === 1300) && climbs.some((c) => c.top === M.upTop[2] && c.bottom === M.upLedge[2] && c.bottom - c.top === 1300), `${s}: back up the mountain`);
    // (the +15 s plan (a), the lead 12-19 5:50 PM: the closing slide's lip F over a catch 600 under, a vine of 1,300 to the last floor)
    assert.equal(M.catchF[0], M.lipF.x, `${s}: lip F's catch starts at the lip`);
    assert.equal(M.catchF[2] - M.lipF.y, 600, `${s}: lip F's catch`);
    assert.ok(climbs.some((c) => c.x === M.last[0] - 24 && c.top === M.last[2] && c.bottom === M.catchF[2] && c.bottom - c.top === 1300), `${s}: lip F's vine to the last floor`);
  }
});

test('flags every 2,300 px at most (levels.test), the last within 2,000 of the shrine; a flag on the moss never in the 1,300 px a rock needs ahead of him, nor within 250 of a lip or joint (the lead, 12-19: ruling A)', () => {
  for (const s of SETTINGS) {
    const M = MARKS_47[s];
    let prev = 0;
    for (const q of M.flags) { assert.ok(q.x - prev < 2300, `${s}: flag gap ${prev} -> ${q.x}`); prev = q.x; }
    assert.ok(M.exit.x - prev < 2000, `${s}: the last flag ${prev}`);
    const rocks = all(s, 'slideRocks').map((r) => r.x);
    const onFloor = (q: { x: number; y: number }) => all(s, 'floors').some((f) => q.x >= f.x0 && q.x <= f.x1 && f.y === q.y);
    for (const q of M.flags.filter((z) => !onFloor(z))) {
      assert.ok(!rocks.some((rx) => q.x > rx - 1300 && q.x < rx + 150), `${s}: a flag at ${q.x} in a rock's way`);
      assert.ok(!M.runs.some(({ run }) => run.pts.some((p) => Math.abs(p.x - q.x) < 250)), `${s}: a flag at ${q.x} by a joint or lip`);
    }
  }
});

test("the wayside's halfway (the bar's half, from the spawn to the shrine) falls on the calm flat after the first rocks, far from the panel", () => {
  for (const s of SETTINGS) {
    const M = MARKS_47[s], st = built(s);
    assert.equal((st.spawnX + st.exitTotemX) / 2, M.half.x, `${s}: the half as the engine reads it`);
    const flat = st.platforms.find((p) => p.x <= M.half.x - 150 && p.x + p.width >= M.half.x + 150 && Math.abs(p.y - M.half.y) < 1);
    assert.ok(flat, `${s}: halfway at x ${M.half.x} is on no calm flat (150 px either side)`);
    assert.ok(M.half.x > Math.max(...M.rocks) + 400 && M.half.x - M.panel.x > 285 * 5, `${s}: halfway beside a rock or within 5 s of the panel`);
  }
});

test('Easy is never harder: the landings nearer, the high shelf nearer, a heart by every flag; nothing removed', () => {
  const n = MARKS_47.normal, e = MARKS_47.easy;
  assert.ok(e.land[0] < n.land[0] && e.landC[0] < n.landC[0], 'the leaf gaps nearer on Easy');
  assert.ok(e.high[0] < n.high[0] && e.high2[0] < n.high2[0], 'the high shelves nearer on Easy');
  for (const k of ['moss', 'slideRocks', 'sprays', 'flags', 'climbs', 'panels', 'says'] as const) assert.equal(all('easy', k).length, all('normal', k).length, `the ${k}`);
  assert.ok(all('easy', 'hearts').length >= all('easy', 'flags').length, 'a heart by every flag on Easy');
  assert.ok(all('easy', 'petals').reduce((t, p) => t + p.n, 0) >= all('normal', 'petals').reduce((t, p) => t + p.n, 0), 'the petals');
});

test("the game's own checks pass on both settings: the level check reaches every floor, petal and heart", () => {
  for (const s of SETTINGS) {
    const v = validateStage(built(s) as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 3).join('; ')}`);
  }
});

test('played: the moss line is said on the level moss after the first slide, the roads line on its flat, the rock line on the pool; once each', () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const M = MARKS_47[s];
      const r = new RealPlay('4-7', 1, cfg());
      const e = r.e as unknown as { mossRide: { v: number } | null };
      // (from the start: Right on floors, nothing on the moss, Right again where he has come to rest on its level stretch)
      for (let i = 0; i < 30 * 14; i++) r.frame(e.mossRide && Math.abs(e.mossRide.v) > 30 ? {} : { right: true });
      const moss = r.said.filter((q) => q.text === WORDS.moss);
      assert.equal(moss.length, 1, `${s}: the moss line said ${moss.length} times`);
      assert.ok(moss[0].x >= M.mossSay.x && Math.abs(moss[0].y - M.mossSay.y) < 2, `${s}: the moss line at (${Math.round(moss[0].x)}, ${Math.round(moss[0].y)})`);
      for (const [w, at] of [[WORDS.roads, M.roadsSay], [WORDS.rock, M.rockSay], [WORDS.warm, M.warmSay]] as const) {
        const q = new RealPlay('4-7', 1, cfg());
        q.stand(at.x - 120, at.y);
        for (let i = 0; i < 30 * 2; i++) q.frame({ right: true });
        const said = q.said.filter((z) => z.text === w);
        assert.equal(said.length, 1, `${s}: '${w}' said ${said.length} times`);
        assert.ok(said[0].x >= at.x && Math.abs(said[0].y - at.y) < 2, `${s}: '${w}' at (${Math.round(said[0].x)}, ${Math.round(said[0].y)})`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('played: the second and third forks need the leaf: a tap at the lip never lands on the high shelf; Jump held from just before it does (both settings)', () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const M = MARKS_47[s];
      for (const [name, fork, high] of [['high road by leaf', M.fork2, M.high2], ['the long one', M.fork3, M.high3]] as const) {
      const run = M.runs.find((q) => q.name === name)!.run;
      const fly = (hold: number) => {
        const r = new RealPlay('4-7', 1, cfg());
        const e = r.e as unknown as { mossRide: { v: number } | null };
        r.useRealInput();
        r.stand(run.pts[0].x - 80, run.pts[0].y);
        let pressed = -1;
        for (let i = 0; i < 30 * 12; i++) {
          let pad: Record<string, boolean> = {};
          if (!e.mossRide && r.p.grounded && pressed < 0) pad.right = true;
          if (pressed < 0 && e.mossRide && r.p.x >= fork.x - 40) { pad = { press: true, jump: true }; pressed = r.t; }
          else if (pressed >= 0 && r.t - pressed < hold) pad.jump = true;
          r.frame(pad);
          if (pressed >= 0 && r.t - pressed > 0.2 && (r.p.grounded || e.mossRide)) return !e.mossRide && Math.abs(r.p.y - high[2]) < 4;
        }
        return false;
      };
      assert.equal(fly(0.1), false, `${s}: ${name}: a tap reached the high shelf`);
      assert.equal(fly(3), true, `${s}: ${name}: Jump held did not reach the high shelf`);
      }
    }
  } finally { setDifficulty('normal'); }
});
