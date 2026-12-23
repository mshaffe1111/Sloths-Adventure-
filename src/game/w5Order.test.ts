/**
 * World 5's teaching order (QA, a blind first-timer at 320x782, 2026-10-26). Played in the real engine (realPlay.ts) by a player who
 * holds right from the very first frame, hopping only what is in the way: every first-time line about a thing comes before that thing
 * is within his reach, in the old look (the banner shows an engine line the moment it is sent) and in the new one (the line goes
 * through Dot's queue, dotGuide.ts, as components/dot/DotGuide.tsx queues it: the goal card first, the stage's story aside, no line
 * starting with an animal at hand). And the steps: nothing before the second jump is taught needs more than one plain jump (1-1's
 * stepping-stone numbers), and the stuck-helper still speaks at a step in World 5, over the silk's warning.
 */
import { stepToy, w5OpenCakes, w5Orchids } from './w5FindHarness.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { G, buildProtoStage, HAND_STAGES } from './protoStage.ts';
import { levelConfig } from './realPlay.ts';
import { GuideQueue, type MoveId } from './dotGuide.ts';
import { engineGuideLine, swapLine } from './dotLines.ts';
import { START_AFTER_MS, stageLine } from './wayside.ts';
import { fernLine } from './wayside.ts';
import { DANGER } from './dotGuideWatch.ts';
import { CAKE, SPIDER5, W5_TEACH, type W5Extras } from './w5Kit.ts';
import { W5_FRAMES } from './w5PropsData.ts';
import { CARD_READ_ZOOM, cardScale } from './w5Play.ts';
import { W5_STEP_HELP, W5_STEP_HELP_KEYS, W5_STEP_HELP_PAD } from './w5Lines.ts';
import { stuckLine } from './stuckHelper.ts';
import { inSweetSpot, reachJump } from './physics.ts';
import { validateStage } from './levelCheck.ts';
import { LESSON_DOT, lessonDotLine, type LessonId } from './lessons.ts';
import { countedText } from './dotGuide.ts';
import { findTarget } from './dotGuidePerch.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { goalLine } from './stagePlan.ts';
import { generateAllLevels } from './worldsData.ts';

const STEP_LINES = [W5_STEP_HELP, W5_STEP_HELP_PAD, W5_STEP_HELP_KEYS];
const WALL_LINES = [stuckLine('screen'), stuckLine('pad'), stuckLine('keys')];

// (a phone: the lines in their touch words, lessons.ts lessonInputMode)
try {
  const w = globalThis as unknown as { window?: { matchMedia?: unknown } };
  if (w.window) w.window.matchMedia = () => ({ matches: true });
} catch {
  /* no window */
}

test('the new look says a tip about a new thing even when its move was done earlier in the stage', () => {
  const q = new GuideQueue();
  const cake = engineGuideLine(W5_TEACH.cake, '5-3', { dot: true })!;
  assert.equal(cake.thing, true);
  // (it names the cake and what it does, never the move: the lead's line bar, 2026-10-29)
  assert.equal(cake.text, 'Cakes make you slow!');
  assert.equal(cake.move, undefined);
  let jumps = 40;
  const env = { danger: false, moveCount: (m: MoveId) => (m === 'jump' ? jumps : 0) };
  q.push(cake, 0);
  q.tick(1000, env);
  assert.equal(q.cur?.line.key, cake.key, 'up, though he has jumped forty times');
  jumps++;
  q.tick(1400, env);
  assert.equal(q.cur?.line.key, cake.key, 'up for its minimum time');
  q.tick(30000, env);
  assert.equal(q.cur, null, 'read, then gone');
  // a plain move tip is still dropped when the move was done (QA v189)
  const q2 = new GuideQueue();
  const plain = engineGuideLine('Flick up again in the air to jump twice', '1-1', { dot: true })!;
  assert.ok(!plain.thing);
  q2.push(plain, 0);
  q2.tick(1000, { danger: false, moveCount: () => 3 });
  assert.equal(q2.cur, null);
  // the Butler: said whatever moves he knows
  const butler = engineGuideLine(W5_TEACH.butler, '5-3', { dot: true })!;
  assert.ok(butler.thing && /butler/i.test(butler.text) && !/tap|punch/i.test(butler.text), butler.text);
});

test("Matt's line rules: World 5's new tips are 8 words or fewer, and the cake and the Butler say what they do", () => {
  const words = (s: string) => s.trim().split(/\s+/).length;
  for (const text of [W5_TEACH.cake, W5_TEACH.ate, W5_TEACH.butler, W5_STEP_HELP]) {
    const l = engineGuideLine(text, '5-3', { dot: true })!;
    assert.ok(words(l.text) <= 8, `"${l.text}" is ${words(l.text)} words`);
  }
  assert.match(engineGuideLine(W5_TEACH.cake, '5-3')!.text, /slow/i);
  assert.match(engineGuideLine(W5_TEACH.ate, '5-3')!.text, /slow/i);
  assert.match(W5_TEACH.cake, /slow/);
  // (the Butler named, never how to beat him: the lead's line bar)
  assert.match(engineGuideLine(W5_TEACH.butler, '5-3')!.text, /butler/i);
  assert.doesNotMatch(engineGuideLine(W5_TEACH.butler, '5-3')!.text, /tap|punch/i);
});

test('World 5: jumping again and again at a step, the stuck-helper speaks, and standing on bark to read it costs nothing', () => {
  // (a step one jump climbs; and one only the second jump climbs: the step toy, w5FindHarness.ts)
  {
    const id = 'the step toy';
    for (const [h, line] of [[64, W5_STEP_HELP], [125, stuckLine('keys')]] as Array<[number, string]>) {
      const { sim, steps } = stepToy([h]), q = steps[0];
      sim.safe = false;
      // (the harness turns the stuck-helper off as cosmetic, realPlay.ts: here it is what is tested)
      delete (sim.e as Record<string, unknown>).watchForStuck;
      // he walks up to it, and hops straight up beside it (the thumb lifted), pausing between hops as a puzzled player does
      sim.stand(q.x - 120, G);
      for (let i = 0; i < 40 && q.x - sim.p.x > 30; i++) sim.frame({ right: true });
      const hp = sim.p.hp;
      let saidAt = -1;
      for (let hop = 0; hop < 6 && saidAt < 0; hop++) {
        sim.frame({ press: true, jump: true });
        for (let i = 0; i < 4; i++) sim.frame({ jump: true });
        for (let i = 0; i < 40; i++) sim.frame();
        // (a long, puzzled pause)
        sim.wait(2.6);
        const s = sim.said.find((x) => (line === W5_STEP_HELP ? STEP_LINES : WALL_LINES).includes(x.text));
        if (s) saidAt = s.t;
      }
      assert.ok(saidAt > 0, `${id}: the help at the ${q.h} px step is said`);
      // after it, he can stand and read it: bark holds nothing (ENG-W5A: the stillness rule retired)
      sim.wait(5);
      assert.equal(sim.e.w5.held, false, `${id}: nothing holds him on bark`);
      assert.equal(sim.p.hp, hp, `${id}: no heart lost while she says it`);
      assert.equal(sim.e.w5.silk, 0, `${id}: no silk on him while she says it`);
    }
  }
});

// ───────────────────────────── QA 2 (Sally, 5-1 and 5-2 on v196, 320x782 upright) ─────────────────────────────

test('World 5 cakes: the touch box is inside the painted cake, and in the real engine a hop or a double jump over each one, taken in time, never eats it', () => {
  // the painted cake (w5Look.ts drawCake, drawn 34 at the pickup: 1.2 times as tall, each take's own width)
  const ph = 34 * 1.2;
  for (const f of [W5_FRAMES.cakeIcon, W5_FRAMES.cakeIcon2]) {
    const pw = (ph * f.w) / f.h;
    assert.ok(2 * CAKE.half < pw - 4 && 2 * CAKE.half < ph - 4, `the box ${2 * CAKE.half} px, the painting ${pw.toFixed(0)} by ${ph.toFixed(0)}`);
  }
  assert.ok(CAKE.reach < 13, 'his reach for a cake is inside his body');
  for (const at of w5OpenCakes(2, 290, 190, 16)) for (const dbl of [false, true]) for (const lead of [60, 80, 100, 120]) {
    const sim = new RealPlay(at.id, at.seed);
    (sim.input as unknown as { source: string }).source = 'gesture';
    const e = sim.e as unknown as { proto: { w5: W5Extras }; w5: { eaten: boolean[] } }, k = e.proto.w5.cakes!.findIndex((c) => c.x === at.x);
    sim.stand(at.x - 280, at.floor);
    let f = -1;
    for (let i = 0; i < 30 * 6 && sim.p.x < at.x + 180; i++) {
      const press = f < 0 && at.x - sim.p.x <= lead;
      if (press) f = 0;
      sim.frame({ right: true, press: press || (dbl && f === 6), jump: (f >= 0 && f < 7) || (dbl && f >= 6 && f < 13) });
      if (f >= 0) f++;
    }
    assert.ok(sim.p.x >= at.x + 180, `${at.id} ${at.seed}: he got past it`);
    assert.equal(e.w5.eaten[k], false, `${at.id} layout ${at.seed}, the cake at ${at.x}: ${dbl ? 'double jump' : 'hop'} from ${lead} px`);
  }
});

test('5-1: the table card is as large on the screen sideways and short as upright at 320x782, where it reads', () => {
  const sim = new RealPlay('5-1', 1);
  const e = sim.e as unknown as { viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; camera: { viewportWidth: number } };
  e.introT = 99;
  for (const [w, h] of [[320, 782], [844, 390], [640, 320], [782, 288]]) {
    e.viewCssW = w;
    e.viewCssH = h;
    e.applyZoom();
    const s = cardScale(e.zoom);
    assert.ok(15 * e.zoom * s >= 15 * CARD_READ_ZOOM - 0.01, `${w}x${h}: the words ${(15 * e.zoom * s).toFixed(1)} px`);
    assert.ok(184 * s < e.camera.viewportWidth * 0.8, `${w}x${h}: the card fits across`);
  }
});

// ───────────────────────────── QA 4 (the expert at 320x782 upright, 5-3 and 5-5 on v198) ─────────────────────────────

/** the engine's view for Dot's guide, at a phone's size, with him standing at x */
function guideViewAt(sim: RealPlay, x: number, y: number, w: number, h: number): GuideView {
  const e = sim.e as Record<string, any>;
  delete e.updateCamera;
  e.viewCssW = w;
  e.viewCssH = h;
  e.introT = 99;
  e.applyZoom();
  sim.stand(x, y);
  sim.p.facing = 1;
  for (let i = 0; i < 40; i++) sim.frame();
  return e.guideView(emptyGuideView()) as GuideView;
}

test("Dot's ring for the closing orchid's tip is on the orchid, not on Pokey, upright and sideways (the garden toy holds them)", () => {
  for (const q of w5Orchids(3)) {
    const l = engineGuideLine(W5_TEACH.orchid, q.id, { dot: true })!;
    assert.equal(l.text, 'Orchids! They close, then open again.');
    assert.equal(l.topic, 'orchid', 'the tip is about the orchid');
    assert.equal(l.move, undefined, 'it names the orchid, never the move');
    for (const [w, h] of [[320, 782], [390, 844], [844, 390], [640, 320]] as const) {
      // (where the tip comes: walking up to it, the orchid ahead of him on the screen)
      const v = guideViewAt(new RealPlay(q.id, q.seed), q.o.x - q.o.w / 2 - 150, q.ground, w, h);
      const t = findTarget(l.topic, v);
      assert.ok(t, `${q.id} layout ${q.seed} ${w}x${h}: nothing rung`);
      // (on the bloom: its ledge is its top petals, its middle a little under them)
      assert.ok(Math.abs(t.x - q.o.x) < 4 && t.y > q.o.y - 30 && t.y < q.o.y + 110, `${q.id} layout ${q.seed} ${w}x${h}: the ring at (${Math.round(t.x)}, ${Math.round(t.y)}), the orchid at (${q.o.x}, ${q.o.y})`);
    }
  }
});

test("the goal's \"Still {n}\" line says the count as it is when it is read, not as it was when it was sent (every goal)", () => {
  // (QA, 5-3 on v198: the HUD said 51/116 while Dot said "Still 68 flowers to collect!". The line waits its turn in her queue, and he
  // picks more up meanwhile)
  const cfg = generateAllLevels().find((c) => c.objectiveType === 'harvest')!; // (a stage that gathers petals, whichever it is)
  const sent = goalLine('late', cfg.worldIndex, 'harvest', 68);
  const l = engineGuideLine(sent, cfg.id, { dot: true })!;
  assert.equal(l.text, 'Still 68 petals to collect!');
  assert.equal(l.counted, true);
  assert.equal(countedText(l.text, 116 - 51), 'Still 65 petals to collect!');
  // every stage with a count says it the same way, so the fix holds game-wide (DotGuide.tsx puts the count in as it shows the line)
  const seen = new Set<string>();
  for (const c of generateAllLevels()) {
    const t = goalLine('late', c.worldIndex, c.objectiveType ?? '', 9);
    if (!t || seen.has(t)) continue;
    seen.add(t);
    const g = engineGuideLine(t, c.id, { dot: true });
    if (!g) continue;
    assert.ok(g.counted, `${c.id}: "${g.text}" is not counted`);
    assert.match(countedText(g.text, 3), /\b3\b/, c.id);
  }
  assert.ok(seen.size >= 3);
  // and a "Still {n}" line is the only one counted
  assert.ok(!engineGuideLine(W5_TEACH.cocoon, '5-5', { dot: true })!.counted);
});
