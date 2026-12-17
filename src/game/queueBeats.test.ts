/**
 * ENG-QUEUE: a line or a tip never lands in another beat (4-3's final trace, DIRECT-43 12-15: the note card up ~26 s; the crumble tip
 * "Shaky branches drop. Don't stop on them!" at x 15,122, past the shelf's start at 14,760; Dot's molting aside 3,052 px past its moment).
 * The lead's rulings (12-15, 8:15 PM):
 *   1. a first-time hazard lesson shows BEFORE the hazard: the platform lessons measure to its NEAR END (lessons.ts pickLesson), and a
 *      first-time hazard lesson comes in over any card but a must or a warning once that card has had GUIDE.minShowMs; the card cut comes
 *      back to be read in full;
 *   2. a laid line or a wayside aside starts within 8 s AND 600 world px of its moment, or is dropped unsaid (dotGuide.ts LATE);
 *   3. a card that has had its reading time gives way to any line waiting: only the breath applies, as after a tap.
 * Played in the REAL engine (RealPlay, its own lessonTick put back) on a toy row laid by lay.ts (data only: floors, a crumbling shelf, the
 * level's says rows), through the page's path: engine lines by dotLines.ts engineGuideLine, lessons by lessons.ts lessonDotLine, both
 * into dotSay.ts DotSay and dotGuide.ts GuideQueue as on the phone (readDone, FADE_K, seesScreen), cards NOT tapped (4-3's trace: one
 * tap in the whole stage), Tips (Normal's default). A fresh save each run.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GUIDE, GuideQueue, readMs } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent } from './tipMemory.ts';
import { lessonDotLine, lessonSaidBy, type LessonId } from './lessons.ts';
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
/** a long card of the level's own, as 4-3's note (about 50 words: its reading time is ~27 s) */
const LONG = 'Little one: the soldiers keep asking me how to make the flower open, and I keep telling them it is a plant, not a door. Grandma said the Heartbloom opens for whoever waits beside it, and I believe her, because she has never once been wrong about a flower. - M.';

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
        q.tick(clock, { danger: false, moveCount: () => 0, behind: (gl: { pastX?: number }) => gl.pastX !== undefined && thingBehind(gl.pastX, view), px: x } as never);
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
const CRUMBLE_TIP = /Shaky branches drop/;

test('1. the crumble tip is on the card BEFORE he reaches a wide crumbling shelf, though the level\'s long card is up (the shelf\'s near end, a hazard comes in)', () => {
  // (the long card laid 1,200 px before the shelf: at 180 px/s he meets the shelf ~7 s into its ~27 s; the shelf 700 wide, its middle 350 in)
  const shelf = { x0: 2000, x1: 2700 };
  const said = play(layout([{ x: 800, text: LONG, story: 'Dot' }], shelf), shelf.x0 + 300, { hold: 8 });
  const note = said.find((s) => s.text === LONG);
  assert.ok(note, `the long card was said: ${trace(said)}`);
  const tip = said.find((s) => CRUMBLE_TIP.test(s.text));
  assert.ok(tip, `the crumble tip was said: ${trace(said)}`);
  assert.ok(tip.x < shelf.x0, `the crumble tip came at x ${tip.x}, the shelf starts at ${shelf.x0}: ${trace(said)}`);
  // (the long card cut by it comes back, to be read in full)
  assert.ok(said.filter((s) => s.text === LONG).length >= 2 || (note.ms ?? 0) >= readMs(LONG), `the long card came back after the tip: ${trace(said)}`);
});

test('2. a laid aside starts within 8 s and 600 px of its moment, or never: here a long teach card is up, so it is dropped, not said in another beat', () => {
  const ASIDE = "Don't look at my tail. It's molting season. That's a real season. I looked it up.";
  const at = 900;
  const said = play(layout([{ x: 700, text: LONG, teach: true }, { x: at, text: ASIDE, story: 'Dot' }]), 6000);
  const a = said.find((s) => s.text === ASIDE);
  if (a) {
    const moment = said.find((s) => s.text === LONG)!;
    assert.ok(a.x - at <= 600, `the aside laid at x ${at} came at x ${a.x}: ${trace(said)}`);
    assert.ok(a.t * 1000 - (moment.t * 1000 + ((at - 700) / 180) * 1000) <= 8000 + 200, `the aside came at ${a.t} s: ${trace(said)}`);
  }
});

test('2b. a laid aside with nothing in its way starts at its moment', () => {
  const ASIDE = "Don't look at my tail. It's molting season. That's a real season. I looked it up.";
  const said = play(layout([{ x: 900, text: ASIDE, story: 'Dot' }]), 2000);
  const a = said.find((s) => s.text === ASIDE);
  assert.ok(a && a.x - 900 <= 600, `the aside was said near its moment: ${trace(said)}`);
});

test('3. a card read in full gives way to the line waiting behind it (Tips\' 30 s gap or not): it is not held ~3x its reading time', () => {
  // (the level's teach card, then a flag 500 px on: the flag's lesson is a harmless lesson, so on Tips it waits out the 30 s gap and the
  //  busy cap; the card, untapped, must still give way to it once read, as after a tap (3-9's bat card held ~10 s))
  const FIRST = 'The soldiers march along the cliff path every morning, and they never once look down at the water below.';
  const l = layout([{ x: 400, text: FIRST, teach: true }]);
  (l.beats[0] as { flags?: Array<{ x: number; floor: number }> }).flags = [{ x: 1300, floor: FLOOR }];
  const said = play(l, 1500, { hold: 45 });
  const first = said.find((s) => s.text === FIRST);
  assert.ok(first, `the first card was said: ${trace(said)}`);
  assert.ok(said.some((s) => /flag/i.test(s.text)), `the flag's lesson was said: ${trace(said)}`);
  const up = first.ms ?? Infinity;
  assert.ok(up <= readMs(FIRST) + GUIDE.breathMs + 500, `the read card stayed ${up} ms (its reading time ${readMs(FIRST)} ms) with a line waiting: ${trace(said)}`);
});

// (the lead's ruling (c), 12-17: a hazard lesson that ruling 1 brings forward does not count toward Tips' busy limit (2 starts in 30 s). On
//  4-2's page trace the gap lesson came in over a card at once, and the headwind teach ~7 s later met the limit, waited out its wait and was
//  lost. The phone's Tips queue, as DotGuide.tsx runs it; the pair as the page said them: a plain card, the gap lesson cut in at its minimum,
//  he jumps, the card goes, then, with nothing up, the headwind teach (FIRST_OF 'headwind', the stage's own row hint.4-2.head))
test('(c) the gap lesson brought forward does not spend a busy slot: the headwind teach after it is said (Tips, the phone)', async () => {
  const { DotSay } = await import('./dotSay.ts');
  const q = new GuideQueue(true);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const dot = new DotSay(q, 'reminders', new Set(), new Set());
  // (the card the gap lesson cuts is about a thing he has passed by the time it could come back, as on the page: it does not come back)
  const first = { ...engineGuideLine("Chimes! Wind's coming, and they swing the way it blows.", '4-2', { dot: true, thing: 'chimes' })!, pastX: 1000 };
  const gap = lessonDotLine('gap', 'screen')!;
  const head = engineGuideLine('The chimes swing back at you: the wind will blow against you. Wait for it to drop', '4-2', { dot: true })!;
  assert.equal(head.mech, 'headwind', 'the headwind row teaches the headwind');
  let jumps = 0, sent = 0;
  const starts: Array<[string, number]> = [];
  for (let t = 3000; t <= 60000; t += 1000 / 30) {
    if (Math.abs(t - 3000) < 1) dot.say(first, t);
    if (Math.abs(t - 5000) < 17) dot.say(gap, t);
    if (t >= 9000) jumps = 1;
    if (!sent && t >= 15000 && !q.cur) { sent = t; dot.say(head, t); }
    q.tick(t, { danger: false, moveCount: (m) => (m === 'jump' ? jumps : 0), behind: (l) => t >= 6000 && l.pastX !== undefined });
    q.onScreen(t);
    dot.keep(t);
    for (const ev of q.drain()) if (ev.type === 'start') starts.push([ev.show.line.key, Math.round(t)]);
  }
  const keys = starts.map(([k]) => k);
  assert.ok(keys.includes(gap.key), `the gap lesson was said (${JSON.stringify(starts)})`);
  assert.ok(sent > 0 && sent < 3000 + 30000, `sent with nothing up, inside the busy window (${sent})`);
  assert.ok(keys.includes(head.key), `the headwind teach was said, not lost to the busy limit (${JSON.stringify(starts)})`);
});
