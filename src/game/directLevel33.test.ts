/**
 * 3-3 "In Its Footsteps" (direct/level33.ts): the level as data, and PLAYED in the real engine. One idea: move while the giant moves, be
 * still when it stops; its last stamp breaks the packed mud wall. What each test holds is its name.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { DIRECT_LEVELS, directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { BEAT_33, CLOSE, STRIDE as STRIDE_PX, EASY_33, EXIT_X, LEVEL_33, LINE_33_UNLAID, LINES_33, NORMAL_33, STRETCH, WIDTH } from './direct/level33.ts';
import { EASY as TOY_EASY, NORMAL as TOY_NORMAL } from './direct/gaitHarness.ts';
import { gaitX, tallOf, type GaitDef, type GaitState } from './gait.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { has, rearmost, type GaitPiece } from './pieces/gaitPiece.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_EXPERT, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = (id: string) => ({ ...generateAllLevels().find((l) => l.id === id)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_33.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const whole = (s: Setting) => JSON.stringify(generateStage(cfg('3-3'), s));
const gaits = (s: Setting): GaitDef[] => generateStage(cfg('3-3'), s).gaits ?? [];
const frames = (s: number) => Math.round(s * 30);
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_CHILD_EASY, FT_MIDDLE, FT_MIDDLE_EASY, FT_EXPERT];

test('the registry: 3-3 is its hand-made file on both settings, the same stage on every build; its exit is just the shrine', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg('3-3'), s);
    assert.equal(st.direct, true, `${s}: 3-3 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg('3-3'), L(s)))), `${s}: the loader changed what the file placed`);
    assert.equal(whole(s), whole(s), `${s}: two builds differ`);
    assert.equal(st.config.targetCount, 1, `${s}: the exit waits on a goal of ${st.config.targetCount} (stagePlan.ts's row): it must be just the shrine`);
  }
  assert.equal(directStage({ ...cfg('3-3'), secret: true } as never, 'normal'), undefined);
});

test("Matt's words, verbatim (the lead's ruling 6:56 PM 12-06: all six of the board's lines), each laid once where the file puts it, as its kind; the sixth (after 3 misses) is not laid: no piece says a line on a miss count", () => {
  assert.deepEqual({ ...LINES_33 }, {
    threads: 'Look. When it walks, the threads swing.',
    warm: "I'm not hiding. I'm keeping you warm.",
    bigger: "It's bigger with my eyes open. I checked.",
    wall: "It's packed solid. We'd need something really, really heavy.",
    sloth: "Pokey... it's a sloth. A really, really big sloth.",
    family: 'Standing still runs in the family.',
  });
  assert.deepEqual({ ...LINE_33_UNLAID }, { loud: 'Its feet are loud. Ours can be loud at the same time.' });
  assert.deepEqual([stageSpec(3, 3)?.type, stageSpec(3, 3)?.desc], ['stealth', 'Something huge is walking in the dark. Follow its footprints.'], "3-3's plan row: its blurb, Matt's");
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((x) => x.text).sort(), Object.values(LINES_33).sort(), `${s}: the lines laid`);
    const at = (t: string) => said.find((x) => x.text === t)!;
    // (where: the rule taught on the ledge before it sets off (2250) and before the drop (2300); the wall explained before the closing's stand; the reveal after it)
    assert.ok(at(LINES_33.threads).teach && at(LINES_33.threads).x < STRETCH.follow.from && at(LINES_33.threads).x > 1300, 'the rule, taught on the ledge');
    assert.ok(at(LINES_33.wall).teach && at(LINES_33.wall).x < CLOSE.from, 'the wall, before the closing');
    assert.deepEqual([at(LINES_33.warm).story, at(LINES_33.bigger).story, at(LINES_33.sloth).story, at(LINES_33.family).story], ['Dot', 'Dot', 'Dot', 'Pokey']);
    assert.ok(at(LINES_33.sloth).x > CLOSE.wallX + CLOSE.wallW && at(LINES_33.family).x > at(LINES_33.sloth).x, 'the reveal past the wall (only after the stamp)');
    // (Pokey's reply is on the card 8-12 s after Dot's: 1,600-2,400 px of quiet floor after the first, no line or flag between, ENG-33H 1d)
    const quiet = EXIT_X - at(LINES_33.sloth).x;
    assert.ok(quiet >= 1600 && quiet <= 2400, `${s}: ${quiet} px from the reveal to the shrine`);
    assert.ok(!all(s, 'flags').some((f) => f.x > at(LINES_33.sloth).x) && said.filter((x) => x.x > at(LINES_33.sloth).x).length === 1, `${s}: nothing new after the reveal but Pokey's reply`);
    assert.ok(!said.some((x) => x.text === LINE_33_UNLAID.loud), `${s}: the miss line is laid by x`);
  }
});

test("played: each of 3-3's lines is said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-3', 1, cfg('3-3'));
      for (const line of all(s, 'says').sort((a, b) => a.x - b.x)) { sim.stand(line.x - 20, line.x - 20 < 2300 ? 590 : 770); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const line of all(s, 'says')) {
        const said = sim.said.filter((q) => q.text === line.text);
        assert.equal(said.length, 1, `${s}: "${line.text}" was said ${said.length} times`);
        assert.ok(Math.abs(said[0].x - line.x) < 30, `${s}: "${line.text}" said at x ${Math.round(said[0].x)}, laid at ${line.x}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('the beats in order, end to end with no hole, both settings the same stretches; the exit past the wall', () => {
  const names = ['1 ', '2 ', '3 ', '4 ', '5 ', '6 ', '7 ', '8 ', '9 '];
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name.slice(0, 2)), names);
    for (let i = 1; i < B.length; i++) assert.equal(B[i].x0, B[i - 1].x1, `${s}: a hole before ${B[i].name}`);
    assert.equal(B[0].x0, 0);
    assert.equal(B.at(-1)!.x1, WIDTH);
    assert.deepEqual(B.map((b) => [b.x0, b.x1]), L('normal').beats.map((b) => [b.x0, b.x1]));
    assert.ok(EXIT_X > CLOSE.wallX + CLOSE.wallW + 200, 'the shrine stands past the wall');
  }
});

test('Easy is never harder in any number (the giant: checkGait, which the lay runs; beyond it: every stop no shorter on Normal than its grace allows, hearts on Easy by every flag)', () => {
  for (const k of ['follow', 'rhythm', 'under', 'close'] as const) {
    const n = NORMAL_33[k], e = EASY_33[k];
    for (const f of ['stepS', 'grace', 'tell', 'announce', 'shut', 'shadow', 'spare', 'after'] as const) assert.ok(e[f] >= n[f], `${k}.${f}: Easy ${e[f]} under Normal ${n[f]}`);
    assert.ok((e.hold ?? 0) <= (n.hold ?? 0), `${k}: Easy holds longer`);
    assert.ok(!e.beats.some((b) => b.half), `${k}: Easy has a half-step`);
  }
  assert.deepEqual([NORMAL_33.close.hold, EASY_33.close.hold], [6, 4], "the closing's hold: 6 s Normal, 4 s Easy (the board's)");
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - f.x) < 260), `Easy: a heart by the flag at ${f.x}`);
  assert.ok(all('easy', 'hearts').length >= all('normal', 'hearts').length);
});

test("the giant's numbers are the toy's flown sets (gaitHarness.ts); beats 7 and 8 walk the toy's own scripts, so only beats 2-5's stops are this level's to fly", () => {
  for (const [mine, toy] of [[NORMAL_33, TOY_NORMAL], [EASY_33, TOY_EASY]] as const) {
    for (const k of ['follow', 'rhythm', 'under', 'close'] as const) {
      const { beats: _b, ...set } = mine[k], { beats: _t, ...toySet } = toy;
      assert.deepEqual(set, toySet, `${k}: a number that is not the toy's`);
    }
    assert.deepEqual(mine.rhythm.beats, toy.beats);
    assert.deepEqual(mine.under.beats, toy.beats);
  }
});

test("one creature: four stretches on one beat in three bodies (one per way), each next stretch of body 1 written with no x of its own; body 1 lies down at the breather and at its path's end, never left standing in his way", () => {
  for (const s of SETTINGS) {
    const G = gaits(s);
    assert.equal(G.length, 4);
    assert.ok(G.every((g) => g.beat === BEAT_33));
    assert.deepEqual(G.map((g) => g.after ?? null), [null, G[0].id, null, null], `${s}: body 1 walks the follow and the rhythm; under and the closing are bodies of their own`);
    assert.equal(G[1].x, G[0].x + G[0].far, `${s}: it gets up where it lay`);
    // (it sleeps at the breather, and at the rhythm stretch's end: never left standing in his way, the lead's ruling 7:48 PM until ENG-33J)
    assert.deepEqual(G.map((g) => !!g.sleeps), [true, true, false, false], `${s}: it sleeps at the breather and where body 1's path ends`);
    assert.ok(G[1].from <= G[0].x + G[0].far - 700, `${s}: he comes up behind its sleeping rump (~700 px short of where it lies, ENG-33D 1b) to wake it`);
  }
});

test("its stretch ends behind its hindmost foot (he is never asked to pass under one marking time), and the closing's last footfall lands at the wall (the toy's rule, section 2)", () => {
  const [follow, rhythm, , closer] = gaits('normal');
  for (const g of [follow, rhythm]) assert.ok(g.x + g.far - 9 * g.stride > g.to, `the stretch ending at ${g.to}`);
  const stand = closer.x + closer.far;
  assert.equal(stand + closer.closing!.steps * closer.stride, CLOSE.wallX, 'the last footfall lands at the wall');
  const wall = generateStage(cfg('3-3'), 'normal').platforms.find((p) => p.id === closer.closing!.wall)!;
  assert.deepEqual([wall.x, wall.width, wall.y + wall.height, wall.height >= 420], [CLOSE.wallX, CLOSE.wallW, 770, true], 'the wall: from the floor up 420 px, over any jump');
  assert.equal(STRETCH.follow.from < 2300 && (follow.band ?? [0, 0])[0] > 590, true, 'the ledge is out of its hearing');
});

test("the game's own checks on the stage as built: the level check finds no fault, and every petal and heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg('3-3'), s);
    assert.deepEqual(validateStage(st, { rooms: false }).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

/** one played run: the bot, its counts on every giant, the knocks */
function play(who: FirstTimer, portrait = false) {
  let piece: GaitPiece | undefined;
  const r = firstTimer('3-3', 1, who, { cap: 900, portrait, onFrame(sim: RealPlay) { piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait'); } });
  const runs = piece!.runs;
  const sum = (f: (s: GaitState, trod: number) => number) => runs.reduce((n, x) => n + f(x.s, x.trod), 0);
  return { r, runs, misses: sum((s) => s.misses), spared: sum((s) => s.sparedN), stamps: sum((s) => s.stamps), trod: sum((_s, t) => t), knocks: piece!.knocks.length, broke: runs[3].s.broke === true };
}

test('played: every bot steps when it steps through all four stretches, upright and sideways, Easy and Normal: no miss, no stamp, no foot on him, no rescue, no harm; the closing\'s stamp breaks the wall and he walks out; never under 2 minutes', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const p = play(who, portrait), name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual([p.misses, p.spared, p.stamps, p.trod, p.knocks], [0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him, knocks`);
    assert.ok(p.runs.slice(0, 3).every((x) => x.s.phase !== 'wait' && x.s.phase !== 'walk' && x.s.phase !== 'stop'), `${name}: he reached the end of the three stretches (${p.runs.map((x) => x.s.phase)})`);
    assert.equal(p.broke, true, `${name}: the closing's stamp broke the wall`);
    assert.deepEqual([p.r.end, p.r.rescues, p.r.harms.length, p.r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
    assert.ok(p.r.time >= 120, `${name}: ${p.r.time} s`);
  }
});

test('played: never two of its bodies on one screen: at every frame of every tier, upright and sideways, any two bodies drawn are 2,000 px or more apart, edge to edge (the sideways view is about 1,970 px wide)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    let piece: GaitPiece | undefined, worst = Infinity, both = 0;
    firstTimer('3-3', 1, who, { cap: 900, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      const spans = piece!.runs.filter(has).map((r) => { const t = tallOf(r.def), lead = gaitX(r.def, r.s), rear = rearmost(r), a = lead + r.def.dir * 0.3 * t, b = rear - r.def.dir * 0.3 * t; return [Math.min(a, b), Math.max(a, b)]; });
      if (spans.length > 1) both++;
      if (spans.length > 1 && process.env.GAP_DEBUG) console.log(Math.round(sim.p.x), JSON.stringify(spans.map((q) => q.map(Math.round))), piece!.runs.map((r) => r.s.phase).join(','));
      for (let i = 0; i < spans.length; i++) for (let j = i + 1; j < spans.length; j++) worst = Math.min(worst, Math.max(spans[j][0] - spans[i][1], spans[i][0] - spans[j][1]));
    } });
    assert.ok(worst >= 2000, `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}: two bodies ${Math.round(worst)} px apart (${both} frames with two drawn)`);
  }
});

test("can 3-3 be finished without its idea? NO: with the listening skill taken out (the plant), every tier is stamped back on the follow and under the belly, and no tier reaches the shrine on its own feet: only the harness's rescue carries it on (both settings)", () => {
  for (const who of BOTS) {
    const p = play({ ...who, noGaitWait: true }), name = `${who.name} ${who.setting}`;
    // (stretch 1 the follow, stretch 3 under its belly; the rhythm stretch is stamped too unless a rescue has carried him past it)
    assert.ok(p.runs[0].s.stamps >= 1 && p.runs[2].s.stamps >= 1, `${name}: stamps ${p.runs.map((r) => r.s.stamps)}`);
    assert.ok(p.runs[1].s.stamps >= 1 || p.r.rescues > 0, `${name}: the rhythm stretch neither stamped him nor was he rescued past it`);
    assert.ok(p.r.rescues > 0 || p.r.end !== 'shrine', `${name}: the shrine with no rescue, without the idea (${p.r.end}, ${p.r.time} s)`);
  }
});

/**
 * beats 2-5's own stops, FLOWN through the game's own input (realPlay.ts useRealInput) on both settings: he stands ahead of the giant on
 * its stretch, moves only through the walk before stop `k` and on into it, and is still in every other stop. A thumb lifted up to grace -
 * 3 frames into each stop is never heard (one frame later it is), and one put down again inside each stop's last `shut` s is never heard
 */
function fly(setting: Setting, k: number, thumb: (f: number, stop0: number, end: number) => boolean) {
  setDifficulty(setting);
  try {
    const sim = new RealPlay('3-3', 1, cfg('3-3'));
    sim.useRealInput();
    const run = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs[0];
    // (300 px ahead of its lead as the walk before stop k begins: he walks on ahead of it, no foot reaches him, and after that one walk he is still short of the stretch's end)
    const set0 = setting === 'easy' ? EASY_33.follow : NORMAL_33.follow;
    sim.stand(STRETCH.follow.x + STRIDE_PX * set0.beats.slice(0, k).reduce((n, b) => n + b.steps, 0) + 300, 770);
    let begun = 0, stop0 = -1, end = -1, was = run.s.phase;
    for (let f = 0; f < 3000; f++) {
      const right = (begun === k && run.s.phase === 'walk') || (begun === k + 1 && thumb(f, stop0, end));
      sim.frame({ right });
      if (run.s.phase === 'stop' && was !== 'stop') {
        begun++;
        if (begun === k + 1) { stop0 = f; end = f + frames(run.s.stopLen); }
      }
      was = run.s.phase;
      if (begun === k + 1 && run.s.phase === 'walk') break;
    }
    assert.ok(sim.p.x < STRETCH.follow.to && stop0 >= 0, `stop ${k}: he is still on its stretch (x ${Math.round(sim.p.x)}) and the stop came`);
    return { stop0, misses: run.s.misses, set: run.set };
  } finally {
    setDifficulty('normal');
  }
}

test("flown: beats 2-5's every stop, both settings: lifted up to grace - 3 frames in, never heard, one frame later heard; down again in its last `shut` s, never heard", () => {
  for (const setting of SETTINGS) {
    const set = setting === 'easy' ? EASY_33.follow : NORMAL_33.follow;
    for (let k = 0; k < set.beats.length; k++) {
      const last = frames(set.grace) - 3, shut = frames(set.shut);
      for (let R = 0; R <= last; R += Math.max(1, last >> 2)) assert.equal(fly(setting, k, (f, s0) => f < s0 + R).misses, 0, `${setting} stop ${k}: lifted ${R} frames in`);
      assert.equal(fly(setting, k, (f, s0) => f < s0 + last).misses, 0, `${setting} stop ${k}: lifted ${last} frames in`);
      assert.ok(fly(setting, k, (f, s0) => f < s0 + last + 1).misses >= 1, `${setting} stop ${k}: lifted ${last + 1} frames in, heard`);
      for (let K = 1; K <= shut; K++) assert.equal(fly(setting, k, (f, _s0, end) => f >= end - K).misses, 0, `${setting} stop ${k}: down again ${K} frames before the walk`);
      assert.ok(fly(setting, k, (f, _s0, end) => f >= end - shut - 3).misses >= 1, `${setting} stop ${k}: down ${shut + 3} frames before the walk, heard`);
    }
  }
});

test("flown: the closing's hold, both settings: still for the hold and it sniffs and walks off and its last footfall breaks the wall; a move a second before the hold ends starts the count again (nothing is taken)", () => {
  for (const setting of SETTINGS) {
    setDifficulty(setting);
    try {
      const hold = (setting === 'easy' ? EASY_33 : NORMAL_33).close.hold!;
      for (const twitch of [false, true]) {
        const sim = new RealPlay('3-3', 1, cfg('3-3'));
        sim.useRealInput();
        const run = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs[3];
        sim.stand(CLOSE.from + 200, 770);
        let standAt = -1, sniffAt = -1, brokeAt = -1;
        for (let f = 0; f < 900; f++) {
          if (run.s.phase === 'stand' && standAt < 0) standAt = f;
          const pad: Pad = { right: twitch && standAt >= 0 && f >= standAt + frames(hold - 1) && f < standAt + frames(hold - 1) + 6 };
          sim.frame(pad);
          if (run.s.phase === 'sniff' && sniffAt < 0) sniffAt = f;
          if (run.s.broke && brokeAt < 0) brokeAt = f;
        }
        assert.ok(standAt >= 0 && sniffAt > standAt, `${setting}${twitch ? ' twitch' : ''}: it sniffed`);
        const held = (sniffAt - standAt) / 30;
        if (!twitch) assert.ok(held >= hold - 0.1 && held <= hold + 0.3, `${setting}: it sniffed after ${held.toFixed(2)} s of stillness (hold ${hold})`);
        else assert.ok(held >= 2 * hold - 1 - 0.1, `${setting}: a twitch at ${hold - 1} s started the count again (sniffed after ${held.toFixed(2)} s)`);
        assert.ok(brokeAt > sniffAt, `${setting}: its last footfall broke the wall`);
        assert.equal(run.s.misses + run.s.stamps, 0, `${setting}: the closing never stamps`);
      }
    } finally { setDifficulty('normal'); }
  }
});
