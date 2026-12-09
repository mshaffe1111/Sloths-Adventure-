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
import { aheadOf, atNose, gaitX, noseMark, tallOf, wallLead, type GaitDef, type GaitState } from './gait.ts';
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
/** the longest wait on the mark before it stands over him (s), by screen shape and setting: a body that comes from behind him sets off
 *  outside the view behind him (pieces/gaitPiece.ts tellDark), so a sideways view's width sets the floor */
const WAIT_MAX = { upright: { normal: 10, easy: 10 }, sideways: { normal: 10, easy: 10 } } as const;
/** the phone's two shapes, css px */
const SHAPES = { upright: { w: 390, h: 844 }, sideways: { w: 844, h: 390 } } as const;
/** the game's own camera on a phone's screen (as gaitNose.test.ts runs it): a dark body comes and goes by what that view shows */
function realView(sim: RealPlay, size: { w: number; h: number }): void {
  const e = sim.e as unknown as { updateCamera?: unknown; canvas: { getBoundingClientRect: () => object }; resizeCanvas: () => void };
  delete e.updateCamera;
  e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
  e.resizeCanvas();
}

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

test("Matt's words, verbatim (the lead's ruling 6:56 PM 12-06: all six of the board's lines; the rule in Matt's words, his pick 12:56 PM 12-07, in place of the threads line, ENG-33Q), each laid once where the file puts it, as its kind; the rule is said again on his put-backs by every giant (GaitDef.remind); the miss line is not laid", () => {
  assert.deepEqual({ ...LINES_33 }, {
    rule: 'When it walks, we walk. When it stops, we freeze.',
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
    assert.ok(at(LINES_33.rule).teach && at(LINES_33.rule).warn && at(LINES_33.rule).x < STRETCH.follow.from && at(LINES_33.rule).x > 1300, 'the rule, taught on the ledge, a must on every setting');
    assert.ok(!said.some((x) => /threads swing/.test(x.text)), `${s}: the threads line has left 3-3`);
    assert.deepEqual(gaits(s).map((g) => g.remind), gaits(s).map(() => LINES_33.rule), `${s}: every stretch of the giant says the rule again on his put-backs`);
    assert.ok(at(LINES_33.wall).teach && at(LINES_33.wall).x < CLOSE.from, 'the wall, before the closing');
    assert.deepEqual([at(LINES_33.warm).story, at(LINES_33.bigger).story, at(LINES_33.sloth).story, at(LINES_33.family).story], ['Dot', 'Dot', 'Dot', 'Pokey']);
    assert.ok(at(LINES_33.sloth).x > CLOSE.wallX + CLOSE.wallW && at(LINES_33.family).x > at(LINES_33.sloth).x && EXIT_X - at(LINES_33.family).x >= 700, 'the reveal past the wall (only after the stamp), with room to read before the shrine');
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

test("the giant's numbers are the toy's flown sets (gaitHarness.ts; the closing at the toy's Easy pace on both); beats 7 and 8 walk the toy's own scripts, so only beats 2-5's stops are this level's to fly", () => {
  for (const [mine, toy] of [[NORMAL_33, TOY_NORMAL], [EASY_33, TOY_EASY]] as const) {
    for (const k of ['follow', 'rhythm', 'under', 'close'] as const) {
      const { beats: _b, ...set } = mine[k], { beats: _t, ...toySet } = toy;
      // (the closing walks at the toy's flown EASY pace on both settings, 0.9 s a footfall: DIRECT-33S2, the reveal in view)
      assert.deepEqual(set, k === 'close' ? { ...toySet, stepS: TOY_EASY.stepS } : toySet, `${k}: a number that is not the toy's`);
    }
    assert.deepEqual(mine.rhythm.beats, toy.beats);
    assert.deepEqual(mine.under.beats, toy.beats);
  }
});

test("one creature: four stretches on one beat in three bodies (one per way), each next stretch of body 1 written with no x of its own; body 1 lies down at the breather only, then walks off into the dark; bodies 2 and 3 come out of the dark and go back into it; the closing is nose to nose", () => {
  for (const s of SETTINGS) {
    const G = gaits(s);
    assert.equal(G.length, 4);
    assert.ok(G.every((g) => g.beat === BEAT_33));
    assert.deepEqual(G.map((g) => g.after ?? null), [null, G[0].id, null, null], `${s}: body 1 walks the follow and the rhythm; under and the closing are bodies of their own`);
    assert.equal(G[1].x, G[0].x + G[0].far, `${s}: it gets up where it lay`);
    // (it sleeps at the breather only (Matt's ruling); past its last stretch each body walks off into the dark and is gone (ENG-33J))
    assert.deepEqual(G.map((g) => !!g.sleeps), [true, false, false, false], `${s}: it sleeps at the breather only`);
    assert.deepEqual(G.map((g) => [!!g.fromDark, !!g.intoDark]), [[false, false], [false, true], [true, true], [true, true]], `${s}: out of the dark, into the dark`);
    assert.equal(G[3].closing?.nose, true, `${s}: the closing is nose to nose`);
    // (ENG-33R: it walks no script and has no fixed place: it comes to him anywhere from `from` to the wall, whose stamp lands at the
    //  wall; 12 strides from where its old fixed mark was, so one who waits there has the whole walk over him)
    assert.deepEqual([G[3].normal.beats.length, G[3].easy.beats.length], [0, 0], `${s}: the closing walks no script, it comes to him`);
    assert.equal(wallLead(G[3]), CLOSE.wallX, `${s}: its stamp lands at the wall`);
    assert.ok(CLOSE.from < CLOSE.mark && noseMark(G[3]) === CLOSE.mark && CLOSE.steps >= 12, `${s}: from the old fixed mark (${CLOSE.mark}), 12+ steps over him to the wall`);
    // (PIECES.md 1e rule 1, ENG-33L: body 1 goes about 2 s after its path's end; body 2's stretch starts past that end)
    assert.ok(G[2].from > G[1].x + G[1].far, `${s}: body 2 starts at ${G[2].from}, before body 1's path's end ${G[1].x + G[1].far}`);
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
  // (NOSE TO NOSE, measured: the frames he stands still AT the mark (gait.ts atNose: under its head, which hangs over the mark through
  //  the stand, gaitDraw.ts noseHead; the pose is drawn only, so it is checked on the stills), in its stand, run unbroken up to its
  //  sniff; and how far his middle was from the mark through them)
  const under = { held: 0, run: 0, sniffed: false, off: 0, arrive: -1, stand: -1, revealSeen: '', saidAt: -1, inView: '' };
  // (the lead's bar 8:14 AM 12-07: no checkpoint pop (a flag's CHECKPOINT text, or a heart taken) while Dot's or Pokey's reveal card is
  //  up: he reaches no flag or heart from the frame Dot's line is said to 21 s on, both cards at their slowest (Pokey's up 12.6 s after
  //  it is said, tools/engine/sayspage.mjs, then its reading time with the tap hint, dotGuide.ts readMs))
  const spots = [...all(who.setting === 'easy' ? 'easy' : 'normal', 'flags'), ...all(who.setting === 'easy' ? 'easy' : 'normal', 'hearts')].map((q) => q.x);
  let f = 0;
  const r = firstTimer('3-3', 1, who, { cap: 900, portrait, onFrame(sim: RealPlay) {
    piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
    const c = piece!.runs[3];
    f++;
    // (the wait at the mark: his first frame on it to its stand, its head over him; and the reveal: in the frame Dot's line is said,
    //  the closing's body is drawn and inside the view, walking away ahead of him)
    // (ENG-33R: it comes to him wherever he waits; his wait runs from the frame it sets off for him)
    if (under.arrive < 0 && c.s.phase === 'walk') under.arrive = f;
    if (under.stand < 0 && c.s.phase === 'stand') under.stand = f;
    if (under.saidAt < 0 && sim.said.some((q) => q.text === LINES_33.sloth)) under.saidAt = f;
    if (under.saidAt >= 0 && f - under.saidAt <= frames(21) && !under.inView) {
      const hit = spots.find((x) => sim.p.x >= x && sim.p.x - x < 40);
      if (hit !== undefined) under.inView = `he reached x ${hit} ${((f - under.saidAt) / 30).toFixed(1)} s after Dot's line`;
    }
    if (!under.revealSeen && sim.said.some((q) => q.text === LINES_33.sloth)) {
      const cam = (sim.e as unknown as { camera: { x: number; viewportWidth: number } }).camera, lead = gaitX(c.def, c.s), rear = rearmost(c);
      under.revealSeen = has(c) && lead > cam.x && rear < cam.x + cam.viewportWidth ? 'in view' : `not in view (${c.s.phase}, body ${Math.round(rear)}..${Math.round(lead)}, view ${Math.round(cam.x)}..${Math.round(cam.x + cam.viewportWidth)})`;
    }
    if (under.sniffed) return;
    if (c.s.phase === 'sniff') { under.sniffed = true; under.held = under.run / 30; return; }
    if (c.s.phase === 'stand' && atNose(c.def, c.s, sim.p) && Math.abs(sim.p.vx) < 1) { under.run++; under.off = Math.max(under.off, Math.abs(aheadOf(c.def, c.s, sim.p.x))); } else under.run = 0;
  } });
  const runs = piece!.runs;
  const sum = (f: (s: GaitState, trod: number) => number) => runs.reduce((n, x) => n + f(x.s, x.trod), 0);
  if (process.env.HOLD_SAY) console.log(`  ${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}: Dot's line to the end ${((f - under.saidAt) / 30).toFixed(1)} s`);
  return { r, runs, misses: sum((s) => s.misses), spared: sum((s) => s.sparedN), stamps: sum((s) => s.stamps), trod: sum((_s, t) => t), knocks: piece!.knocks.length, broke: runs[3].s.broke === true, ...under };
}

test('played: every bot steps when it steps through all four stretches, upright and sideways, Easy and Normal: no miss, no stamp, no foot on him, no rescue, no harm; the closing\'s stamp breaks the wall and he walks out; never under 2 minutes', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const p = play(who, portrait), name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual([p.misses, p.spared, p.stamps, p.trod, p.knocks], [0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him, knocks`);
    assert.ok(p.runs.slice(0, 3).every((x) => x.s.phase !== 'wait' && x.s.phase !== 'walk' && x.s.phase !== 'stop'), `${name}: he reached the end of the three stretches (${p.runs.map((x) => x.s.phase)})`);
    assert.equal(p.broke, true, `${name}: the closing's stamp broke the wall`);
    assert.deepEqual([p.r.end, p.r.rescues, p.r.harms.length, p.r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
    assert.ok(p.r.time >= 120, `${name}: ${p.r.time} s`);
    // (the lead's ruling 9:11 PM: he stands under its head the hold, 6 s Normal / 4 s Easy, measured: still at the mark, its head down)
    const hold = (who.setting === 'easy' ? EASY_33 : NORMAL_33).close.hold!;
    assert.ok(p.sniffed && p.held >= hold - 0.05 && p.held <= hold + 0.5, `${name}: under its head, still at the mark, ${p.held.toFixed(2)} s before it sniffed (hold ${hold})`);
    assert.equal(p.inView, '', `${name}: a checkpoint pop while a reveal card is up: ${p.inView}`);
    assert.equal(p.revealSeen, 'in view', `${name}: when Dot said "${LINES_33.sloth}" the giant was ${p.revealSeen}`);
    const wait = (p.stand - p.arrive) / 30;
    assert.ok(p.arrive > 0 && wait <= WAIT_MAX[portrait ? 'upright' : 'sideways'][who.setting === 'easy' ? 'easy' : 'normal'], `${name}: he waited ${wait.toFixed(1)} s from its setting off for him to its standing over him`);
    if (process.env.HOLD_SAY) console.log(`${name}: waited ${wait.toFixed(1)} s for it to come to him; under its head ${p.held.toFixed(2)} s, ${p.off.toFixed(1)} px from its mark; reveal ${p.revealSeen}; ${p.r.time} s`);
  }
});

test('played: one giant at a time: at every frame of every tier, upright and sideways, never two of its bodies drawn at all (ENG-33J: a dark body comes only once the one before is gone)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    let piece: GaitPiece | undefined, worst = Infinity, both = 0;
    firstTimer('3-3', 1, who, { cap: 900, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      const spans = piece!.runs.filter(has).map((r) => { const t = tallOf(r.def), lead = gaitX(r.def, r.s), rear = rearmost(r), a = lead + r.def.dir * 0.3 * t, b = rear - r.def.dir * 0.3 * t; return [Math.min(a, b), Math.max(a, b)]; });
      if (spans.length > 1) both++;
      if (spans.length > 1 && process.env.GAP_DEBUG) console.log(Math.round(sim.p.x), JSON.stringify(spans.map((q) => q.map(Math.round))), piece!.runs.map((r) => r.s.phase).join(','));
      for (let i = 0; i < spans.length; i++) for (let j = i + 1; j < spans.length; j++) worst = Math.min(worst, Math.max(spans[j][0] - spans[i][1], spans[i][0] - spans[j][1]));
    } });
    assert.equal(both, 0, `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}: ${both} frames with two bodies drawn (nearest ${Math.round(worst)} px apart)`);
  }
});

test("can 3-3 be finished without its idea? NO: with the listening skill taken out (the plant), every tier is stamped back on the follow and under the belly, and no tier reaches the shrine on its own feet: only the harness's rescue carries it on (both settings)", () => {
  for (const who of BOTS) {
    const p = play({ ...who, noGaitWait: true }), name = `${who.name} ${who.setting}`;
    // (stretch 1 the follow, stretch 3 under its belly; the rhythm stretch is stamped too unless a rescue has carried him past it)
    // (the rescues carry him on while body 1 is still about, and a dark body does not come while another is about (ENG-33J): body 2's
    //  stretch is then passed before it may come. Under its belly without the idea is proven directly in the next test)
    assert.ok(p.runs[0].s.stamps >= 1, `${name}: stamps ${p.runs.map((r) => r.s.stamps)}`);
    assert.ok(p.runs[1].s.stamps >= 1 || p.r.rescues > 0, `${name}: the rhythm stretch neither stamped him nor was he rescued past it`);
    assert.ok(p.runs[2].s.stamps >= 1 || p.r.rescues > 0, `${name}: under its belly neither stamped him nor was he rescued past it`);
    assert.ok(p.r.rescues > 0 || p.r.end !== 'shrine', `${name}: the shrine with no rescue, without the idea (${p.r.end}, ${p.r.time} s)`);
  }
});

test("without its idea, from body 2 on (the bodies before it gone, as when he has come through them): one who runs on under its belly is stamped back; and one who runs on past where the closing's old mark was, to the wall, and stands there knowing nothing, is NOT at a dead end (ENG-33R; on the base he stood there for good): it comes to him at the wall, stands its head over him, and its stamp breaks the wall with no foot on him; he walks out; both settings, both shapes", () => {
  for (const setting of SETTINGS) for (const [shape, size] of Object.entries(SHAPES)) {
    setDifficulty(setting);
    try {
      const sim = new RealPlay('3-3', 1, cfg('3-3'));
      realView(sim, size);
      const runs = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs;
      for (const r of runs.slice(0, 2)) r.s.phase = 'gone';
      sim.stand(STRETCH.under.from - 100, 770);
      for (let f = 0; f < 900; f++) sim.frame({ right: true });
      if (process.env.HOLD_SAY) console.log(`${setting} ${shape} running under its belly: misses ${runs[2].s.misses} spared ${runs[2].s.sparedN} stamps ${runs[2].s.stamps} feet ${runs[2].trod}`);
      assert.ok(runs[2].s.stamps >= 1, `${setting} ${shape}: under its belly, running on: stamps ${runs[2].s.stamps}`);
      // (a fresh run for the closing: the bodies before it gone, as when he has come through them)
      const sim2 = new RealPlay('3-3', 1, cfg('3-3'));
      realView(sim2, size);
      const runs2 = (sim2.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs;
      for (const r of runs2.slice(0, 3)) r.s.phase = 'gone';
      sim2.stand(CLOSE.from + 50, 770);
      // (he runs on to the wall's face and stands there, his thumb off, until the wall is broken; then on)
      let atWall = -1, standAt = -1, x = 0, off = NaN;
      for (let f = 0; f < 1800 && sim2.p.x < CLOSE.wallX + 400; f++) {
        if (atWall < 0 && sim2.p.x > CLOSE.wallX - 60 && Math.abs(sim2.p.vx) < 1) { atWall = f; x = sim2.p.x; }
        if (standAt < 0 && runs2[3].s.phase === 'stand') { standAt = f; off = aheadOf(runs2[3].def, runs2[3].s, sim2.p.x); }
        sim2.frame({ right: atWall < 0 || runs2[3].s.broke });
      }
      if (process.env.HOLD_SAY) console.log(`${setting} ${shape} at the wall: from x ${Math.round(x)} it stood over him ${((standAt - atWall) / 30).toFixed(1)} s after he got there`);
      assert.ok(atWall >= 0 && standAt > atWall && Math.abs(off) <= 45.5, `${setting} ${shape}: at the wall (x ${Math.round(x)}) it came and stood its head over him (${off.toFixed(1)} px off its mark)`);
      assert.deepEqual([runs2[3].s.broke, runs2[3].trod, runs2[3].s.misses, sim2.p.x > CLOSE.wallX + CLOSE.wallW], [true, 0, 0, true], `${setting} ${shape}: the wall broken, feet on him, misses, he walked out`);
    } finally { setDifficulty('normal'); }
  }
});

test("played: one who FOLLOWS it all the way (he walks only while the giant ahead walks, 200 px behind its hindmost foot, as the level teaches): body 1, walking on into the dark, is gone before he passes body 2's stretch; body 2 comes and walks its stretch; no body walks past the closing's unbroken wall; both settings, both shapes (red before ENG-33L: it stayed in his view and walked on; green on t-eng-33i cb9795b77)", () => {
  const MOVING = ['walk', 'home'], BUSY = ['walk', 'home', 'stop', 'tell', 'stamp', 'settle', 'rise'];
  for (const setting of SETTINGS) for (const [shape, size] of Object.entries(SHAPES)) {
    setDifficulty(setting);
    try {
      const sim = new RealPlay('3-3', 1, cfg('3-3'));
      realView(sim, size);
      const runs = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs;
      let goneAt = NaN, past = 0;
      for (let f = 0; f < frames(400) && sim.p.x < STRETCH.under.from + 200; f++) {
        // (the giant he is with: the nearest of those walking his way that is about)
        const near = runs.filter((r) => r.def.dir === 1 && BUSY.includes(r.s.phase)).sort((a, c) => Math.abs(rearmost(a) - sim.p.x) - Math.abs(rearmost(c) - sim.p.x))[0];
        sim.frame({ right: near ? MOVING.includes(near.s.phase) && sim.p.x < rearmost(near) - 200 : true });
        if (Number.isNaN(goneAt) && runs[1].s.phase === 'gone') goneAt = sim.p.x;
        past = Math.max(past, gaitX(runs[1].def, runs[1].s));
      }
      const tag = `${setting} ${shape}`;
      assert.ok(goneAt < STRETCH.under.from, `${tag}: body 1 was ${Number.isNaN(goneAt) ? 'never gone' : `gone only at his x ${Math.round(goneAt)}`} (body 2's stretch starts at ${STRETCH.under.from}); its lead reached ${Math.round(past)}`);
      assert.ok(past < CLOSE.wallX, `${tag}: body 1 walked to ${Math.round(past)}, past the closing's wall (${CLOSE.wallX})`);
      for (let f = 0; f < frames(30) && runs[2].s.phase === 'wait'; f++) sim.frame({});
      assert.ok(runs[2].s.phase !== 'wait' && runs[2].s.phase !== 'gone', `${tag}: body 2 never walked its stretch (${runs[2].s.phase})`);
    } finally { setDifficulty('normal'); }
  }
});

/**
 * beats 2-5's own stops, FLOWN through the game's own input (realPlay.ts useRealInput) on both settings: he stands ahead of the giant on
 * its stretch, moves only through the walk before stop `k` and on into it, and is still in every other stop. A thumb lifted up to grace -
 * 3 frames into each stop is never heard (one frame later it is), and one put down again inside each stop's last `shut` s is never heard
 */
/** s of the walk before stop k he moves through: a full run as the stop begins, its body still in his view through the grace */
const RUN_UP = 0.4;
function fly(setting: Setting, k: number, thumb: (f: number, stop0: number, end: number) => boolean) {
  setDifficulty(setting);
  try {
    const sim = new RealPlay('3-3', 1, cfg('3-3'));
    sim.useRealInput();
    const piece = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!, run = piece.runs[0];
    // (300 px ahead of where its lead stands at stop k, the walk before it done: he is ahead of it, no foot reaches him, and he is still
    //  short of the stretch's end. Set 300 px ahead of where that walk BEGINS (to 0.10.7), a foot of its walk came down on him on Easy's
    //  stop 2, he was put back behind its hind foot and ran on under it, heard: since ENG-33V he keeps behind it there, still, as a
    //  player who comes up behind it does, and this flight of the listen window no longer flew what it says)
    const set0 = setting === 'easy' ? EASY_33.follow : NORMAL_33.follow;
    sim.stand(STRETCH.follow.x + STRIDE_PX * set0.beats.slice(0, k + 1).reduce((n, b) => n + b.steps, 0) + 300, 770);
    let begun = 0, stop0 = -1, end = -1, was = run.s.phase;
    for (let f = 0; f < 3000; f++) {
      // (he moves through the last RUN_UP s of that walk, at a full run as the stop begins and with it in his view: a giant whose whole
      //  body is out of his view hears nothing, gait.ts, ENG-33Q. Moving through the whole walk he was some 900 px ahead of it)
      const b = run.s.phase === 'walk' ? run.set.beats[run.s.beat % run.set.beats.length] : undefined;
      const right = (begun === k && !!b && (b.steps - run.s.step) * run.set.stepS - run.s.t <= RUN_UP) || (begun === k + 1 && thumb(f, stop0, end));
      sim.frame({ right });
      if (run.s.phase === 'stop' && was !== 'stop') {
        begun++;
        if (begun === k + 1) { stop0 = f; end = f + frames(run.s.stopLen); }
      }
      was = run.s.phase;
      if (begun === k + 1 && run.s.phase === 'walk') break;
    }
    assert.ok(sim.p.x < STRETCH.follow.to && stop0 >= 0, `stop ${k}: he is still on its stretch (x ${Math.round(sim.p.x)}) and the stop came`);
    assert.equal(piece.knocks.length, 0, `stop ${k}: no foot came down on him and no stamp put him back`);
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

test("flown: the closing nose to nose, both settings: he waits at the mark; it comes out of the dark from behind him and stands, its head over him; still for the hold and it sniffs, walks on over him, and its last footfall breaks the wall; a twitch a second before the hold ends is a miss, spared (a rumble, nothing taken), and the whole hold starts again", () => {
  for (const setting of SETTINGS) for (const [shape, size] of Object.entries(SHAPES)) {
    setDifficulty(setting);
    try {
      const hold = (setting === 'easy' ? EASY_33 : NORMAL_33).close.hold!;
      for (const twitch of [false, true]) {
        const sim = new RealPlay('3-3', 1, cfg('3-3'));
        realView(sim, size);
        sim.useRealInput();
        const runs = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs, run = runs[3];
        // (he is set down at the mark: the bodies before it are gone, as when he has come through them; one body about at a time)
        for (const r of runs.slice(0, 3)) r.s.phase = 'gone';
        sim.stand(CLOSE.mark, 770);
        let standAt = -1, sniffAt = -1, brokeAt = -1, behind = false, atMark = true;
        for (let f = 0; f < 1500; f++) {
          // (it came from behind him: its lead foot was behind the mark as it walked in)
          if (run.s.phase === 'walk' && gaitX(run.def, run.s) < CLOSE.mark) behind = true;
          if (run.s.phase === 'stand' && standAt < 0) standAt = f;
          const pad: Pad = { right: twitch && standAt >= 0 && f >= standAt + frames(hold - 1) && f < standAt + frames(hold - 1) + 2 };
          sim.frame(pad);
          // (from its stand to its sniff he is at its mark, under its nose: it came to him, ENG-33R)
          if (sniffAt < 0 && run.s.phase === 'stand' && !atNose(run.def, run.s, sim.p)) atMark = false;
          if (run.s.phase === 'sniff' && sniffAt < 0) sniffAt = f;
          if (run.s.broke && brokeAt < 0) brokeAt = f;
        }
        const tag = `${setting} ${shape}${twitch ? ' twitch' : ''}`;
        assert.ok(behind && standAt >= 0 && sniffAt > standAt, `${tag}: it came from behind him, stood and sniffed`);
        assert.ok(atMark, `${tag}: he was at the mark until it sniffed`);
        const held = (sniffAt - standAt) / 30;
        if (!twitch) {
          assert.ok(held >= hold - 0.1 && held <= hold + 0.3, `${tag}: it sniffed after ${held.toFixed(2)} s of stillness (hold ${hold})`);
          assert.deepEqual([run.s.misses, run.s.sparedN, run.s.stamps], [0, 0, 0], `${tag}: misses, spared, stamps`);
        } else {
          assert.ok(held >= 2 * hold - 1 - 0.1, `${tag}: a twitch at ${hold - 1} s started the count again (sniffed after ${held.toFixed(2)} s)`);
          assert.deepEqual([run.s.misses, run.s.sparedN, run.s.stamps], [1, 1, 0], `${tag}: the twitch was a miss, spared: misses, spared, stamps`);
        }
        assert.ok(brokeAt > sniffAt, `${tag}: its last footfall broke the wall`);
        assert.equal(run.trod, 0, `${tag}: no foot came down on him as it walked on over him`);
      }
    } finally { setDifficulty('normal'); }
  }
});
