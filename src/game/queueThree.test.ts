/**
 * ENG-QUEUE3: the first of the two faults left on 4-6's lessons-ON page trace with the queue in (ENG-QUEUE2's trial, t-eng-queue2 6ba88b0a5):
 *   1. a zone's first line ("Gusts blow on a beat. Watch the leaves.") waited behind the level's laid card and was dropped by time, its
 *      wind still ahead. A first-time line about a thing with a known place (GuideLine.pastX) is never dropped by time while that thing is
 *      ahead; it goes once the thing is behind him (dotGuide.ts THING_AHEAD_MS; engine.ts sends the zone's far end).
 *   (2: "Reach the shrine" learned at the first clear is HELD by the lead's ruling, 12-17 5:46 PM, until 1-1 shows the goal line to a
 *   new player; its code and tests are a note under reference/qa-reports/ENG-QUEUE3/notes/, not here)
 * Played in the REAL engine (RealPlay, its own lessonTick put back) on a toy row laid by lay.ts, through the page's path (engineGuideLine,
 * lessonDotLine, DotSay, GuideQueue as on the phone: readDone, FADE_K, seesScreen), cards NOT tapped, Tips. A fresh save each run.
 * (The harness is queueBeats.test.ts's.)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GUIDE, GuideQueue, readMs, TIPS_GAP_MS as TIPS_GAP, type GuideLine } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent } from './tipMemory.ts';
import { lessonDotLine, lessonOfLine, lessonSaidBy, lessonStale, type LessonId } from './lessons.ts';
import { thingBehind } from './dotBehind.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { NOTE_TOY } from './direct/noteHarness.ts';
import type { DirectLayout, Say } from './direct/lay.ts';
import type { DotHelp } from './dotGuideHelp.ts';

type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
/** a toy id whose config is World 4's (4-1's look); its layout is this file's, put in the registry for the run */
const ID = NOTE_TOY;
const FLOOR = 900;
/** a long card of the level's own (about 50 words: its reading time is ~27 s) */
const LONG_UNUSED = 'Little one: the soldiers keep asking me how to make the flower open, and I keep telling them it is a plant, not a door. Grandma said the Heartbloom opens for whoever waits beside it, and I believe her, because she has never once been wrong about a flower. - M.';

interface Said { text: string; key: string; x: number; t: number; ms?: number }

/** a row: one long floor, `crumble` a crumbling shelf [x0, x1) on it, and the level's says rows */
function layout(says: Say[], crumble?: { x0: number; x1: number }, width = 6000): DirectLayout {
  const floors = crumble
    ? [{ x0: 0, x1: crumble.x0, y: FLOOR, style: 'moss_stone' as const }, { x0: crumble.x0, x1: crumble.x1, y: FLOOR, style: 'branch' as const, thin: 30, crumble: true as const }, { x0: crumble.x1, x1: width, y: FLOOR, style: 'moss_stone' as const }]
    : [{ x0: 0, x1: width, y: FLOOR, style: 'moss_stone' as const }];
  return { width, height: 1300, spawn: { x: 160, floor: FLOOR }, exit: { x: width - 200, floor: FLOOR }, beats: [{ name: 'A the row', x0: 0, x1: width, floors, says }] };
}

/**
 * Walk him east from x 160 to `toX` on the floor (`speed` px a second), then stand `hold` s more; every line that STARTS on the card,
 * with his x and the clock, and when each card ended (ms up).
 */
function play(l: DirectLayout, toX: number, o: { help?: DotHelp; speed?: number; hold?: number; tap?: boolean } = {}): Said[] {
  const help = o.help ?? 'reminders', speed = o.speed ?? 180;
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent();
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: l, easy: l }] };
  try {
    return withFixtureConfig(threadFixtureLevel(ID), () => {
      const sim = new RealPlay(ID, 1);
      const e = sim.e as unknown as E;
      // (the engine's own lessons and camera, as the game runs them (realPlay stubs both; the lesson asks that its thing is on screen):
      //  put back as the first-timer bot does)
      for (const m of ['lessonTick', 'updateCamera']) delete e[m];
      // (not the harness's invincible walker: a lesson waits until stopping is safe, and "hurt" is never safe)
      (sim as unknown as { safe: boolean }).safe = false;
      const q = new GuideQueue(true);
      q.fadeK = FADE_K;
      q.readDone = true;
      q.seesScreen = true;
      const dot = new DotSay(q, help, new Set(), new Set());
      let clock = 0, x = 160;
      const said: Said[] = [];
      e.callbacks.onGuide = (text: string, s: number, passed?: boolean, opts: E = {}) => {
        if (passed) {
          const pl = engineGuideLine(text, ID, { dot: true });
          if (pl) q.clear((w) => w.key === pl.key, clock);
          return;
        }
        if (!text) return;
        const gl = engineGuideLine(text, ID, { dot: true, ms: s * 1000, ...opts });
        if (gl) dot.say(gl, clock);
      };
      // (DotGuide.tsx's lesson effect, as the page queues a lesson)
      e.callbacks.onLesson = (id: LessonId, thingX?: number) => {
        if (process.env.QB_DEBUG) console.log(`LESSON ${id} x${Math.round(x)} thing ${thingX} t ${(clock / 1000).toFixed(1)}`);
        const l0 = lessonDotLine(id, 'screen', false);
        const ll = l0 && thingX !== undefined && l0.pastX === undefined ? { ...l0, pastX: thingX } : l0;
        if (ll) dot.say(lessonSaidBy(ll, true), clock);
      };
      const frames = Math.round(30 * ((toX - x) / speed + (o.hold ?? 0)));
      for (let i = 0; i < frames; i++) {
        if (x < toX) x = Math.min(toX, x + speed / 30);
        sim.stand(x, FLOOR);
        sim.frame({});
        clock += 1000 / 30;
        const view = { px: x, pw: 40, travel: 'right' } as never;
        q.tick(clock, {
          danger: false, moveCount: () => 0, behind: (gl: { pastX?: number }) => gl.pastX !== undefined && thingBehind(gl.pastX, view), px: x,
          // (DotGuide.tsx stale: a lesson's line whose thing he has done, judged on the engine's own things)
          stale: (gl: GuideLine) => { const id = lessonOfLine(gl); return !!id && lessonStale(id, { enemies: e.enemies, collectibles: e.collectibles, hp: 3, maxHp: 3, hanging: false }); },
        } as never);
        q.onScreen(clock);
        dot.keep(clock);
        if (o.tap && q.cur && clock - q.cur.startedAt >= readMs(q.cur.line.text)) q.tap(clock);
        for (const ev of q.drain()) {
          if (ev.type === 'start') said.push({ text: ev.show.line.text, key: ev.show.line.key, x: Math.round(x), t: +(clock / 1000).toFixed(1) });
          else { const s0 = [...said].reverse().find((s) => s.key === ev.show.line.key && s.ms === undefined); if (s0) s0.ms = Math.round(clock - s0.t * 1000); }
        }
      }
      if (process.env.QB_DEBUG) console.log(said.map((s) => `${s.t}s x${s.x} [${s.ms ?? '-'}ms] ${s.text.slice(0, 50)}`).join('\n'));
      return said;
    });
  } finally {
    delete DIRECT_LEVELS[ID];
  }
}
const trace = (said: Said[]) => said.map((s) => `${s.t}s x${s.x} ${s.text.slice(0, 40)}`).join(' | ');

/** the level's own long card: 20 words, its reading time 11.5 s, longer than an information line's 9 s wait (GUIDE.waitMs.info) */
const CARD = 'Dot is flying low again tonight. I pretend I have not noticed, and she pretends I have not noticed her either, okay.';
const LANE = { x0: 1700, x1: 5000 };

function gustRow(): DirectLayout {
  const l = layout([{ x: 1150, text: CARD, story: 'Pokey' }], undefined, 6000);
  l.beats[0].gusts = [{ x0: LANE.x0, x1: LANE.x1, floor: FLOOR, dir: 1, chimes: [LANE.x0 - 40] }];
  return l;
}
const GUST = 'Gusts blow on a beat. Watch the leaves.';

test('1. the wind\'s first line, waiting behind the level\'s long card, is said while the wind is still ahead: not dropped by time', () => {
  const said = play(gustRow(), 5200, { hold: 2 });
  assert.ok(said.some((s) => s.text === CARD), `the level's card was said: ${trace(said)}`);
  const g = said.filter((s) => s.text === GUST);
  assert.equal(g.length, 1, `the wind's first line said once: ${trace(said)}`);
  assert.ok(g[0].x < LANE.x1, `said at x ${g[0].x}, the wind ends at ${LANE.x1}: ${trace(said)}`);
});

test('1b. ... and once the wind is behind him it is old news: dropped, never said a screen later', () => {
  // (he runs fast: the card is still up when the lane is behind him)
  const said = play(gustRow(), 6000, { speed: 420 });
  const g = said.find((s) => s.text === GUST);
  assert.ok(!g || g.x <= LANE.x1 + 600, `the wind's line came at x ${g?.x}, its lane ends at ${LANE.x1}: ${trace(said)}`);
});

// ── ENG-QUEUE4 (the lead's rulings, 12-17 evening): the goal line is SEEN on a fresh first stage, and a repeat never pushes a teach line
//    past its thing ──

const SHRINE = 'Reach the shrine to finish the stage.';
/** a row like a first stage's last stretch: a flag `flagBack` px before the shrine, nothing else */
function shrineRow(flagBack: number, width = 6000): DirectLayout {
  const l = layout([], undefined, width);
  l.beats[0].flags = [{ x: l.exit.x - flagBack, floor: FLOOR }];
  return l;
}

test('4a. the goal line: a flag before the shrine does not keep "Reach the shrine" from being SEEN (up its minimum time) before the shrine (fresh save)', () => {
  // (1-1's end on the page: the flag lesson at the last flag starts the lessons' 6 s breather, and he is at the shrine inside it; with the
  //  flag further back nothing is up as the shrine comes on screen, and Tips' gap since the flag's line held it)
  for (const c of [{ back: 1500, speed: 180 }, { back: 1500, speed: 300 }, { back: 2500, speed: 180 }]) {
    const l = shrineRow(c.back);
    const said = play(l, l.exit.x, { speed: c.speed, hold: 3 });
    const at = said.find((s) => s.text === SHRINE);
    const seenBy = l.exit.x - (GUIDE.minShowMs / 1000) * c.speed;
    assert.ok(at && at.x <= seenBy, `flag ${c.back} back, speed ${c.speed}: the goal line came at x ${at?.x}; up its minimum time before the shrine (${l.exit.x}) needs x <= ${Math.round(seenBy)}: ${trace(said)}`);
  }
});

/**
 * 4-8's opening on the page (DIRECT-48, kid Easy sideways, fresh save), as queue lines: the stage's fern clue goes up as he starts and is
 * cut 0.5 s in, Dot still flying, by the level's first teach line; it comes back once that card is tapped (the same words again), and the
 * level's NEXT teach line, laid 410 px before the thing it teaches, arrives while it is up. The thing's own must line comes at it.
 */
function repeatRun(o: { speed: number }): { said: Said[]; teachAt?: number; teachUp?: number; thing: number } {
  const q = new GuideQueue(true, TIPS_GAP);
  q.fadeK = FADE_K;
  q.readDone = true;
  q.seesScreen = true;
  const FERN: GuideLine = { key: 'story:F', text: "One of these plants isn't like the others. Hmm.", kind: 'info', who: 'Dot', source: 'story', waitMs: 60000, pastX: 12000 };
  const ROCKS: GuideLine = { key: 'engine:say.toy.rocks', text: 'Rocks again! Wait under the ledge till they fall.', kind: 'teach', who: 'Dot', source: 'engine', stageTeach: true };
  const TEACH: GuideLine = { key: 'engine:say.toy.collar', text: "That collar. That's his.", kind: 'teach', who: 'Dot', source: 'engine', stageTeach: true, pastX: 3260 };
  const MUST: GuideLine = { key: 'engine:w4.keeper', text: "It's watching its stair. Knock some fruit down!", kind: 'must', who: 'Dot', source: 'engine' };
  const said: Said[] = [];
  let x = 160, clock = 0, pushedFern = false, pushedRocks = false, pushedTeach = false, pushedMust = false;
  for (let i = 0; i < 30 * 40 && x < 4000; i++) {
    clock += 1000 / 30;
    x += o.speed / 30;
    if (!pushedFern && clock >= 2700) { pushedFern = true; q.push(FERN, clock); }
    if (!pushedRocks && clock >= 3200) { pushedRocks = true; q.push(ROCKS, clock); }
    if (!pushedTeach && x >= 2850) { pushedTeach = true; q.push(TEACH, clock); }
    if (!pushedMust && x >= 3217) { pushedMust = true; q.push(MUST, clock); }
    q.tick(clock, { danger: false, moveCount: () => 0, px: x, behind: (gl: GuideLine) => gl.pastX !== undefined && x > gl.pastX + 600 } as never);
    // (Dot lands with each card 0.6 s after it starts; the first card, the fern clue, is cut before she lands)
    if (q.cur && clock - q.cur.startedAt >= 600) q.onScreen(clock);
    // (the rocks card is tapped at 10.4 s, as the page's kid did)
    if (q.cur?.line.key === ROCKS.key && clock >= 10400) q.tap(clock);
    for (const ev of q.drain()) {
      if (ev.type === 'start') said.push({ text: ev.show.line.text, key: ev.show.line.key, x: Math.round(x), t: +(clock / 1000).toFixed(1) });
      else { const s0 = [...said].reverse().find((s) => s.key === ev.show.line.key && s.ms === undefined); if (s0) s0.ms = Math.round(clock - s0.t * 1000); }
    }
  }
  const t = said.find((s) => s.key === TEACH.key);
  return { said, teachAt: t?.x, teachUp: t?.ms, thing: 3260 };
}

test('4b. a teach line for a thing still ahead is SEEN before he reaches it (its minimum time up before the thing\'s must line), and the must line still goes first', () => {
  for (const speed of [200, 240]) {
    const r = repeatRun({ speed });
    if (process.env.QB_DEBUG) console.log(`speed ${speed}: ${r.said.map((s) => `${s.t}s x${s.x} [${s.ms ?? '-'}ms] ${s.text.slice(0, 30)}`).join(' | ')}`);
    assert.ok(r.teachAt !== undefined && r.teachAt < r.thing, `speed ${speed}: the teach line started at x ${r.teachAt}, its thing at ${r.thing}: ${trace(r.said)}`);
    assert.ok((r.teachUp ?? 0) >= 1500, `speed ${speed}: the teach line was up ${r.teachUp} ms before the must line came: ${trace(r.said)}`);
    const must = r.said.find((s) => s.key === 'engine:w4.keeper');
    assert.ok(must && must.x <= 3217 + 20, `speed ${speed}: the must line came at x ${must?.x}, sent at 3217: ${trace(r.said)}`);
  }
});

test('4c. a repeat yields: the fern clue said again gives way at once to the level\'s NEW teach line (started where it is laid)', () => {
  for (const speed of [200, 240]) {
    const r = repeatRun({ speed });
    const fern = r.said.filter((s) => s.key === 'story:F');
    assert.ok(fern.length >= 2, `speed ${speed}: the setting: the fern clue is said again (${trace(r.said)})`);
    assert.ok(r.teachAt !== undefined && r.teachAt <= 2850 + 40, `speed ${speed}: the teach line started at x ${r.teachAt}, laid at 2850: ${trace(r.said)}`);
  }
});

/** item 3 (the lead's ruling 12-17 6:16 PM): the level's laid line for a thing whose kit line is only WAITING takes its place */
function chimeRun(kitShownFirst: boolean): { said: string[]; rowTaken: boolean } {
  const q = new GuideQueue(true, TIPS_GAP);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const dot = new DotSay(q, 'reminders', new Set(), new Set());
  // (a must card up in front: nothing comes in over it before its time, so the kit line queued behind it is still WAITING)
  const WIND: GuideLine = { key: 'engine:toy.must', text: 'Wait here a moment, please.', kind: 'must', who: 'Dot', source: 'engine' };
  const KIT: GuideLine = { key: 'engine:toy.kitchime', text: "Chimes! Wind's coming.", kind: 'teach', who: 'Dot', source: 'engine', mech: 'chimes', named: true };
  const ROW: GuideLine = { key: 'engine:toy.gustrow', text: 'Hear the chimes? A gust is coming. Ride it!', kind: 'teach', who: 'Dot', source: 'engine', stageTeach: true, named: true, mech: 'chimes' };
  const said: string[] = [];
  let clock = 0, rowTaken = false;
  for (let i = 0; i < 30 * 80; i++) {
    clock += 1000 / 30;
    if (i === 90) { dot.say(kitShownFirst ? KIT : WIND, clock); if (!kitShownFirst) dot.say(KIT, clock); }
    // (the row comes 3 s later: behind the wind's card the kit line is still waiting; or the kit line is already on the card)
    if (i === 180) rowTaken = dot.say(ROW, clock);
    q.tick(clock, { danger: false, moveCount: () => 0 } as never);
    q.onScreen(clock);
    dot.keep(clock);
    // (each card tapped once read, as a reader does)
    if (q.cur && clock - q.cur.startedAt >= readMs(q.cur.line.text)) q.tap(clock);
    for (const ev of q.drain()) if (ev.type === 'start') said.push(ev.show.line.text);
  }
  return { said, rowTaken };
}

test('4d. item 3: the level\'s laid line for a thing whose kit line is still WAITING takes its place; once the kit line is shown, the laid line is a repeat', () => {
  const a = chimeRun(false);
  assert.ok(a.rowTaken && a.said.includes('Hear the chimes? A gust is coming. Ride it!'), `the laid row is said: ${a.said.join(' | ')}`);
  assert.ok(!a.said.includes("Chimes! Wind's coming."), `the waiting kit line is dropped: ${a.said.join(' | ')}`);
  const b = chimeRun(true);
  assert.ok(b.said.includes("Chimes! Wind's coming.") && !b.said.includes('Hear the chimes? A gust is coming. Ride it!'), `kit line shown first: the laid row is a repeat: ${b.said.join(' | ')}`);
});

test('4e. the goal line goes NEXT once the shrine is on screen: a hazard\'s first tip up keeps only its minimum time, and a tip that comes meanwhile does not go ahead', () => {
  const q = new GuideQueue(true, TIPS_GAP);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const dot = new DotSay(q, 'reminders', new Set(), new Set());
  const gap = lessonDotLine('gap', 'screen', false)!, goal = lessonDotLine('shrine', 'screen', false)!, crumble = lessonDotLine('crumble', 'screen', false)!;
  const starts: { text: string; t: number }[] = [];
  let clock = 0;
  for (let i = 0; i < 30 * 12; i++) {
    clock += 1000 / 30;
    if (i === 90) dot.say(gap, clock);
    if (i === 105) dot.say(goal, clock);
    if (i === 110) dot.say(crumble, clock);
    q.tick(clock, { danger: false, moveCount: () => 0 } as never);
    q.onScreen(clock);
    dot.keep(clock);
    for (const ev of q.drain()) if (ev.type === 'start') starts.push({ text: ev.show.line.text, t: Math.round(clock) });
  }
  const g = starts.find((s) => s.text === goal.text), tip = starts.find((s) => s.text === gap.text);
  assert.ok(tip && g, `both said: ${JSON.stringify(starts)}`);
  assert.ok(g!.t - tip!.t <= GUIDE.minShowMs + 100, `the goal line came ${g!.t - tip!.t} ms after the hazard tip started (its minimum ${GUIDE.minShowMs}): ${JSON.stringify(starts)}`);
  const c = starts.find((s) => s.text === crumble.text);
  assert.ok(!c || c.t > g!.t, `the crumble tip did not go ahead of the goal line: ${JSON.stringify(starts)}`);
});
