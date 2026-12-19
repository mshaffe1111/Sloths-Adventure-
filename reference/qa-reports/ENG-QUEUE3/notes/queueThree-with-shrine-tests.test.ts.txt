/**
 * ENG-QUEUE3: the two faults left on 4-6's lessons-ON page trace with the queue in (ENG-QUEUE2's trial, t-eng-queue2 6ba88b0a5):
 *   1. a zone's first line ("Gusts blow on a beat. Watch the leaves.") waited behind the level's laid card and was dropped by time, its
 *      wind still ahead. A first-time line about a thing with a known place (GuideLine.pastX) is never dropped by time while that thing is
 *      ahead; it goes once the thing is behind him (dotGuide.ts THING_AHEAD_MS; engine.ts sends the zone's far end);
 *   2. "Reach the shrine to finish the stage." waited at the shrine behind the level's story card. The lead's ruling (12-17 4:57 PM): it
 *      is LEARNED by touching the shrine, the first stage clear (lessons.ts DONE_LESSONS), kept on the save; a goal card still waiting is
 *      dropped once he is at the shrine, never shown after.
 * Played in the REAL engine (RealPlay, its own lessonTick put back) on a toy row laid by lay.ts, through the page's path (engineGuideLine,
 * lessonDotLine, DotSay, GuideQueue as on the phone: readDone, FADE_K, seesScreen), cards NOT tapped, Tips. A fresh save each run.
 * (The harness is queueBeats.test.ts's.)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GuideQueue, readMs, type GuideLine } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent } from './tipMemory.ts';
import { lessonDotLine, lessonOfLine, lessonSaidBy, lessonStale, lessonsSeen, type LessonId } from './lessons.ts';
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

const SHRINE = 'Reach the shrine to finish the stage.';
test('2. "Reach the shrine" waiting behind the level\'s card at the shrine is never shown after it, and the shrine is learned for the save', () => {
  // (the card laid 400 px before the shrine: its 11.5 s outlasts his walk in; he stands at the shrine 14 s more)
  const l = layout([{ x: 5400, text: CARD, story: 'Pokey' }], undefined, 6000);
  const said = play(l, l.exit.x, { hold: 14 });
  assert.ok(said.some((s) => s.text === CARD), `the level's card was said: ${trace(said)}`);
  const at = said.find((s) => s.text === SHRINE);
  assert.ok(!at || at.x < l.exit.x - 40, `the goal card came at x ${at?.x}, the shrine at ${l.exit.x}: ${trace(said)}`);
  assert.ok(lessonsSeen().has('shrine'), 'the shrine lesson is learned at the first clear, kept on the save');
});

test('2b. with nothing in its way, "Reach the shrine" is shown before the shrine (a new player still sees it)', () => {
  const l = layout([], undefined, 3000);
  const said = play(l, l.exit.x, { hold: 4 });
  const at = said.find((s) => s.text === SHRINE);
  assert.ok(at && at.x < l.exit.x, `the goal card came at x ${at?.x}, the shrine at ${l.exit.x}: ${trace(said)}`);
});
