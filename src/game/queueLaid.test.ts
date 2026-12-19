/**
 * ENG-DOTQ (the lead's GO, 12-19 11:50 AM): THE LEVEL'S NEW LINE GOES FIRST. A line the level lays at its place (laid, its teach and its
 * warn: dotGuide.ts ownLine), not yet heard this stage, is said AT its place: a kit tip, a lesson, the goal line, an aside, a help tip or a
 * repeat that comes due near it waits behind it (GuideQueue.best, ownCutIn: ownFirst). Still ahead of it: a must or a warning, a first-time
 * hazard lesson inside its minimum time, Pokey in danger, the stage-start goal card.
 *
 * DIRECT-48's two faults on 4-8 (t-direct-48 76da216d5, trace/logs-76da216d5, kid Easy sideways), replayed as queue lines on his own track
 * (x by game time, sampled from the page play's log.json) with the page's queue settings (Easy's default help, Help: dotGuideHelp.ts;
 * readDone, FADE_K, seesScreen; a reader who taps each card once read):
 *   5a (fresh): the collar teach "That collar. That's his." laid at x2850 waited behind the fern clue's card (first on the card x2748) and the
 *       keeper's must line (x3217): shown x3943. The first lookout is at 3260.
 *   5b (lessons off): it waited behind the hurt tip "Ouch!" and the rocks line said again: shown x5228.
 *   5c: the story line "Her spire..." laid at x18200: the goal line took the card at x18140 and held it past the shrine (x18285).
 *   5d: the same on a toy row in the REAL engine (RealPlay, its own lessonTick and camera, the page's path: engineGuideLine, lessonDotLine,
 *       DotSay, GuideQueue): a laid teach line just past a flag (its lesson comes due just before it), a laid story line just before the exit.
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
// (read through the modules, so this file also loads on a base that has neither: there the hold is 0 and 5k is red)
import * as guideMod from './dotGuide.ts';
import * as tipsMod from './dotTips.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { NOTE_TOY } from './direct/noteHarness.ts';
import type { DirectLayout, Say } from './direct/lay.ts';

type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
interface Said { text: string; key: string; x: number; t: number; ms?: number; why?: string }
const trace = (said: Said[]) => said.map((s) => `${s.t}s x${s.x} [${s.ms ?? '-'}ms${s.why ? ' ' + s.why : ''}] ${s.text.slice(0, 34)}`).join(' | ');

// ── the replays: his track and the lines as the page sent them ──

/** his x by game time (s), piecewise straight between samples */
type Track = ReadonlyArray<readonly [number, number]>;
const xAt = (tr: Track, g: number): number => {
  if (g <= tr[0][0]) return tr[0][1];
  for (let i = 1; i < tr.length; i++) if (g <= tr[i][0]) return tr[i - 1][1] + ((tr[i][1] - tr[i - 1][1]) * (g - tr[i - 1][0])) / (tr[i][0] - tr[i - 1][0]);
  return tr[tr.length - 1][1];
};
/** a straight walk at `speed` from x160 */
const walk = (speed: number, until = 200): Track => [[0, 160], [until, 160 + speed * until]];

/** 4-8 kid Easy sideways, fresh save (DIRECT-48 76da216d5, log.json 'log': g, x), 0-30 s */
const KID_FRESH: Track = [[0.5, 160], [1.1, 163], [1.8, 362], [2.4, 527], [3, 684], [3.8, 905], [4.3, 1053], [4.9, 1200], [5.4, 1338], [6, 1504], [6.5, 1642], [7.2, 1835], [7.7, 1983], [8.2, 2130], [8.8, 2287], [9.3, 2434], [9.9, 2600], [10.5, 2748], [11.1, 2922], [11.7, 3079], [12.2, 3227], [12.8, 3232], [13.3, 3232], [13.8, 3208], [14.4, 3120], [14.9, 3127], [15.5, 3237], [16, 3300], [16.5, 3300], [17.1, 3381], [17.6, 3519], [18.1, 3676], [18.7, 3790], [19.2, 3943], [20, 4105], [21.1, 4252], [21.6, 4330], [22.3, 4330], [22.8, 4420], [24, 4743], [25.1, 5063], [26.1, 5398], [27.2, 5666], [28.3, 5970], [29.8, 6403]];
/** the same, lessons off (three rock hits: 7.4 s x1882, 9.4 s x2434, 23.4 s x4243) */
const KID_LOFF: Track = [[0.5, 160], [1.1, 160], [1.8, 343], [2.3, 491], [2.8, 629], [3.5, 813], [4.1, 979], [4.6, 1126], [5.2, 1283], [5.7, 1421], [6.3, 1577], [6.8, 1725], [7.4, 1882], [7.9, 2029], [8.5, 2204], [9, 2342], [9.6, 2499], [10.1, 2637], [10.7, 2794], [11.2, 2932], [11.7, 3079], [12.2, 3218], [12.8, 3233], [16.1, 3230], [16.6, 3148], [17.1, 3132], [17.7, 3196], [18.2, 3300], [18.7, 3300], [19.2, 3326], [19.8, 3492], [20.3, 3630], [20.9, 3785], [21.5, 3906], [22, 4062], [22.6, 4124], [23.2, 4196], [23.7, 4330], [24.2, 4330], [24.8, 4337], [25.3, 4475], [26.3, 4781], [27.4, 5090], [27.9, 5228], [29, 5532], [30, 5827]];
/** the same fresh play's last stretch: the horn's wait at 17788, the climb, the shrine at 160.1 s x18285 */
const KID_END: Track = [[150.4, 17301], [151, 17449], [151.5, 17587], [152, 17725], [152.5, 17788], [157.2, 17788], [157.2, 17824], [157.7, 17971], [158.2, 18140], [158.8, 18140], [159.5, 18166], [160.1, 18285]];

const ROCKS: GuideLine = { key: 'engine:say.toy.rocks', text: 'Rocks again! Wait under the ledge till they fall.', kind: 'teach', who: 'Dot', source: 'engine', stageTeach: true };
const FERN: GuideLine = { key: 'story:F', text: "One of these plants isn't like the others. Hmm.", kind: 'info', who: 'Dot', source: 'story', waitMs: 60000, pastX: 12000 };
const COLLAR: GuideLine = { key: 'engine:say.toy.collar', text: "That collar. That's his.", kind: 'teach', who: 'Dot', source: 'engine', stageTeach: true, pastX: 3260 };
const MUST: GuideLine = { key: 'engine:w4.keeper', text: "It's watching its stair. Knock some fruit down!", kind: 'must', who: 'Dot', source: 'engine' };
const OUCH: GuideLine = { key: 'engine:w4.rockHit', text: 'Ouch! Lift your thumb before the shadow.', kind: 'struggle', who: 'Dot', source: 'engine' };
const SPIRE: GuideLine = { key: 'engine:say.toy.spire', text: "Her spire. That's where we're going, isn't it?", kind: 'story', who: 'Dot', source: 'engine', laid: true };
const LOOKOUT = 3260;
/** the lead's blink floor (12-19 12:19 PM, dotGuide.ts GUIDE.blinkMs): a card that has just landed keeps the screen 0.5 s, so the level's line
 *  may start that much after its place: at `speed` px/s, 40 px (a tick and Dot's step) + half a second's walk */
const BLINK_MS = 500;
const allowance = (speed: number) => 40 + Math.ceil((speed * BLINK_MS) / 1000);

/** a line to send: at game time `g`, or once he reaches `x`; `until`: sent again each frame until it has started once (the wayside fern
 *  hint: wayside.ts dueLine gives it again until it has been shown, so one dropped waiting by the LATE window is queued afresh) */
interface Send { line: GuideLine; g?: number; x?: number; until?: true }
/**
 * Play a track through the page's queue: Help (Easy's default: the kid plays Easy), readDone, FADE_K, seesScreen; Dot lands 0.6 s after a card starts (onScreen); a reader taps a
 * card once it has been on screen max(4 s, 1.5 s + 0.5 s a word), as DIRECT-48's page bot did; `danger` at game time g, his x.
 */
function replay(tr: Track, sends: Send[], o: { from: number; to: number; danger?: (g: number, x: number) => boolean; help?: 'teach' | 'reminders'; rows?: ReadonlyArray<{ x: number; thing: string; text: string }> }): Said[] {
  const q = new GuideQueue(true, TIPS_GAP);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const dot = new DotSay(q, o.help ?? 'teach', new Set(), new Set());
  const said: Said[] = [];
  const sent = new Set<Send>();
  let shownAt = -1, shownN = -1;
  // (the queue's clock is play ms from the track's first sample; the page's "Rocks again!" and the rest are not in their first 6 s, CALM)
  for (let g = o.from; g <= o.to; g += 1 / 30) {
    const now = (g - o.from) * 1000 + 10000;
    const x = xAt(tr, g);
    for (const s of sends) {
      if ((sent.has(s) && !(s.until && !said.some((d) => d.key === s.line.key))) || !((s.g !== undefined && g >= s.g) || (s.x !== undefined && x >= s.x))) continue;
      sent.add(s);
      dot.say(s.line, now);
    }
    // (the page's env: DotGuide.tsx asks dotTips.laidAhead of the stage's own lines in the view: one naming the line's thing stands ahead of
    //  him within 600 px and is not said yet. Written out here, so this file also runs on a base without it)
    q.tick(now, { danger: !!o.danger?.(g, x), moveCount: () => 0, px: x, behind: (gl: GuideLine) => gl.pastX !== undefined && x > gl.pastX + 600, laidAhead: (gl: GuideLine) => !!gl.mech && !!o.rows?.some((r) => r.thing === gl.mech && r.x >= x && r.x - x <= 600 && !said.some((d) => d.text === r.text)) } as never);
    if (q.cur && now - q.cur.startedAt >= 600) q.onScreen(now);
    dot.keep(now);
    if (q.cur && q.cur.onScreen && q.cur.n !== shownN) { shownN = q.cur.n; shownAt = now; }
    if (q.cur?.onScreen && now - shownAt >= Math.max(4000, 1500 + 500 * q.cur.line.text.split(/\s+/).length)) q.tap(now);
    for (const ev of q.drain()) {
      if (ev.type === 'start') said.push({ text: ev.show.line.text, key: ev.show.line.key, x: Math.round(x), t: +g.toFixed(1) });
      else { const s0 = [...said].reverse().find((s) => s.key === ev.show.line.key && s.ms === undefined); if (s0) { s0.ms = Math.round((g - s0.t) * 1000); s0.why = ev.why; } }
    }
  }
  if (process.env.QL_DEBUG) console.log(trace(said));
  return said;
}

/** 4-8's opening, fresh: the rocks teach at its spot; the fern clue sent behind it (`fernAt`: 3.5 s, waiting, so first on the card as the
 *  rocks card is tapped, x2748 on the page; 2.7 s, cut unseen by the rocks card and back as a repeat, QUEUE4's 4c reading); the collar at
 *  2850; the keeper's must at 3217 */
const opening = (fernAt: number): Send[] => [{ line: ROCKS, x: 560 }, { line: FERN, g: fernAt, until: true }, { line: COLLAR, x: 2850 }, { line: MUST, x: 3217 }];
/** where the collar went: its first start, how long it was up, and whether the must cut it; then where it is relative to the lookout */
function collarReport(said: Said[]): { at?: number; up?: number; why?: string; line: string } {
  const c = said.find((s) => s.key === COLLAR.key);
  const again = said.filter((s) => s.key === COLLAR.key).slice(1).map((s) => `again x${s.x}`).join(', ');
  return { at: c?.x, up: c?.ms, why: c?.why, line: c ? `collar at x${c.x} (${c.x - LOOKOUT} px from the lookout ${LOOKOUT}), up ${c.ms} ms, ended '${c.why}'${again ? `; ${again}` : ''}` : 'collar NEVER on the card' };
}

test('5a. 4-8 fresh: the collar teach is said at its place (x2850, the blink floor allowed), before the keeper\'s must line, though the fern clue is on the card', () => {
  // (the page track walks at 290 px/s through x2850: 2748 at 10.5 s, 2922 at 11.1 s)
  const runs: Array<{ name: string; tr: Track; fernAt: number; speed: number }> = [
    { name: 'the page track (76da216d5), fern first shown', tr: KID_FRESH, fernAt: 3.5, speed: 290 },
    { name: 'the page track, fern back as a repeat', tr: KID_FRESH, fernAt: 2.7, speed: 290 },
    ...[200, 240, 290].map((v) => ({ name: `${v} px/s, fern first shown`, tr: walk(v), fernAt: 3.5, speed: v })),
  ];
  const bad: string[] = [];
  for (const r of runs) {
    const said = replay(r.tr, opening(r.fernAt), { from: 0.5, to: 30 });
    const c = collarReport(said);
    const must = said.find((s) => s.key === MUST.key);
    console.log(`# 5a ${r.name}: ${c.line}; the must at x${must?.x}`);
    if (c.at === undefined || c.at > 2850 + allowance(r.speed)) bad.push(`${r.name}: ${c.line} (its place 2850, the blink floor allows +${allowance(r.speed)}): ${trace(said)}`);
    if (!must || (c.at !== undefined && must.x < c.at)) bad.push(`${r.name}: the must at x${must?.x} came before the collar: ${trace(said)}`);
    // (the fern clue, cut before its minimum by the collar, comes back and is seen: up its minimum time, or still up at the end)
    if (!said.some((s) => s.key === FERN.key && (s.ms === undefined || s.ms >= GUIDE.minShowMs))) bad.push(`${r.name}: the fern clue was never seen: ${trace(said)}`);
  }
  assert.deepEqual(bad, []);
});

test('5b. 4-8 lessons off: the collar teach goes before the hurt tip ("Ouch!") at its place, and the rocks line said again never goes ahead of it', () => {
  // (the page's danger: blinking 1.2 s after each rock hit (engine.ts invincibleTimer), and the keeper at hand, 190 px (DANGER.foeDx))
  const hits = [7.4, 9.4, 23.4];
  const danger = (g: number, x: number) => hits.some((h) => g >= h && g < h + 1.2) || Math.abs(x - LOOKOUT) < 190;
  const sends: Send[] = [
    { line: ROCKS, x: 560 },
    ...hits.map((g) => ({ line: OUCH, g })),
    // (the rocks line again after the second hit: on the page it came at 20.3 s x3630, ahead of the collar)
    { line: { ...ROCKS, key: 'engine:say.toy.rocks:again' }, g: 9.4 },
    { line: COLLAR, x: 2850 },
    // (on the page the keeper's line came as he stood at its stair, x3225, 13.9 s)
    { line: MUST, g: 13.3 },
  ];
  const said = replay(KID_LOFF, sends, { from: 0.5, to: 30, danger });
  const c = collarReport(said);
  const again = said.find((s) => s.key === 'engine:say.toy.rocks:again');
  console.log(`# 5b lessons off: ${c.line}; the rocks line again ${again ? `at x${again.x}` : 'not said (the repeat rule drops the same words)'}`);
  assert.ok(c.at !== undefined && c.at <= 2850 + 40, `the collar: ${c.line}: ${trace(said)}`);
  assert.ok(!again || again.x > c.at!, `the rocks line again (x${again?.x}) did not go ahead of the collar: ${trace(said)}`);
});

test('5c. 4-8\'s end: the spire line laid at x18200 is on the card before the shrine, though the goal line came first (x18140)', () => {
  // (the page: the goal line on the card at 158.8 s x18140; the spire laid at 18200; the stage ends at 160.1 s, x18285)
  const late = replay(KID_END, [{ line: lessonDotLine('shrine', 'screen', false)!, g: 158.2 }, { line: SPIRE, x: 18200 }], { from: 150.4, to: 160.1 });
  const s = late.find((x) => x.key === SPIRE.key);
  console.log(`# 5c the goal line at x18140: the spire ${s ? `at x${s.x}, ${s.x - 18200} px from its place` : 'NEVER'}; ${trace(late)}`);
  assert.ok(s && s.x <= 18200 + 40, `the spire line: ${trace(late)}`);
  // (the base's pick: the goal line when the shrine first comes on screen, here as he waits at the horn: the goal line is SEEN (its minimum)
  //  and the spire still goes at its place)
  const early = replay(KID_END, [{ line: lessonDotLine('shrine', 'screen', false)!, g: 153 }, { line: SPIRE, x: 18200 }], { from: 150.4, to: 160.1 });
  const g2 = early.find((x) => x.text.startsWith('Reach the shrine')), s2 = early.find((x) => x.key === SPIRE.key);
  console.log(`# 5c the goal line at x17788: ${trace(early)}`);
  assert.ok(g2 && (g2.ms ?? Infinity) >= GUIDE.minShowMs, `the goal line seen its minimum: ${trace(early)}`);
  assert.ok(s2 && s2.x <= 18200 + 40, `the spire line: ${trace(early)}`);
});

/** the page's queue (Help), a card `first` up from the start, then `then` sent in order (each at its ms after it); every start, with its ms */
function orderRun(first: GuideLine, then: Array<[GuideLine, number]>, tapFirstAt?: number): Array<{ text: string; t: number }> {
  const q = new GuideQueue(true, TIPS_GAP);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const dot = new DotSay(q, 'teach', new Set(), new Set());
  const starts: Array<{ text: string; t: number }> = [];
  const t0 = 10000;
  dot.say(first, t0);
  for (let clock = t0; clock < t0 + 12000; clock += 1000 / 30) {
    for (const [l, ms] of then) if (clock - t0 >= ms && clock - t0 < ms + 1000 / 30) dot.say(l, clock);
    if (tapFirstAt !== undefined && clock - t0 >= tapFirstAt && q.cur?.line.key === first.key) q.tap(clock);
    q.tick(clock, { danger: false, moveCount: () => 0 } as never);
    if (q.cur && clock - q.cur.startedAt >= 600) q.onScreen(clock);
    dot.keep(clock);
    for (const ev of q.drain()) if (ev.type === 'start') starts.push({ text: ev.show.line.text, t: Math.round(clock - t0) });
  }
  return starts;
}
const at = (st: Array<{ text: string; t: number }>, text: string) => st.find((x) => x.text === text)?.t;
const show = (st: Array<{ text: string; t: number }>) => st.map((x) => `${x.t}ms ${x.text.slice(0, 30)}`).join(' | ');

test('5f. the order: the level\'s NEW line goes before the goal line, whatever is up, and the goal line waits out its reading time', () => {
  const goal = lessonDotLine('shrine', 'screen', false)!;
  // (A) a must card up; the goal line and then the spire wait behind it; the must is tapped: the spire goes first
  const a = orderRun(MUST, [[goal, 200], [SPIRE, 400]], 3000);
  assert.ok(at(a, SPIRE.text) !== undefined && (at(a, goal.text) ?? Infinity) > at(a, SPIRE.text)!, `(A) the spire before the goal line: ${show(a)}`);
  // (B) a kit tip up (the fern clue, on screen); the goal line comes, then 300 ms later the spire: the spire goes up at once, the goal after
  const b = orderRun(FERN, [[goal, 1000], [SPIRE, 1300]]);
  assert.ok(at(b, SPIRE.text) !== undefined && at(b, SPIRE.text)! <= 1300 + 100 && (at(b, goal.text) ?? Infinity) > at(b, SPIRE.text)!, `(B) the spire at its place, before the goal line: ${show(b)}`);
  // (C) the spire up; the goal line comes 300 ms later: it waits the spire's whole reading time (a lesson that comes due near the level's
  //  line waits behind it), then goes
  const c = orderRun(SPIRE, [[goal, 300]]);
  const read = readMs(SPIRE.text);
  assert.ok((at(c, goal.text) ?? 0) >= 600 + read - 100, `(C) the goal line after the spire's reading time (${read} ms from its landing): ${show(c)}`);
});

// ── 5d: the toy row in the real engine ──

const ID = NOTE_TOY;
const FLOOR = 900;
const TEACH = "That collar. That's his.";
const STORY = "Her spire. That's where we're going, isn't it?";
const FLAG_LINE = 'A flag! Fall, and you start again here.';
const GOAL_LINE = 'Reach the shrine to finish the stage.';

/** a row: one long floor, a flag at `flag`, the level's teach line `teachAt` px past it, its story line `storyBack` px before the exit */
function toyRow(o: { flag: number; teachAt: number; storyBack: number; width?: number }): DirectLayout {
  const width = o.width ?? 4200, exitX = width - 200;
  const says: Say[] = [{ x: o.flag + o.teachAt, text: TEACH, teach: true }, { x: exitX - o.storyBack, text: STORY, story: 'Dot' }];
  return { width, height: 1300, spawn: { x: 160, floor: FLOOR }, exit: { x: exitX, floor: FLOOR }, beats: [{ name: 'A the row', x0: 0, x1: width, floors: [{ x0: 0, x1: width, y: FLOOR, style: 'moss_stone' }], says, flags: [{ x: o.flag, floor: FLOOR }] }] };
}

/** walk him east at `speed` to the exit; every line that STARTS on the card (queueThree.test.ts's harness: the page's path, untapped) */
function play(l: DirectLayout, speed: number, o: { holdAt?: number; holdS?: number } = {}): Said[] {
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent();
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: l, easy: l }] };
  try {
    return withFixtureConfig(threadFixtureLevel(ID), () => {
      const sim = new RealPlay(ID, 1);
      const e = sim.e as unknown as E;
      for (const m of ['lessonTick', 'updateCamera']) delete e[m];
      (sim as unknown as { safe: boolean }).safe = false;
      const q = new GuideQueue(true, TIPS_GAP);
      q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
      const dot = new DotSay(q, 'reminders', new Set(), new Set());
      let clock = 0, x = 160;
      const said: Said[] = [];
      e.callbacks.onGuide = (text: string, s: number, passed?: boolean, opts: E = {}) => {
        if (passed) { const pl = engineGuideLine(text, ID, { dot: true }); if (pl) q.clear((w) => w.key === pl.key, clock); return; }
        if (!text) return;
        const gl = engineGuideLine(text, ID, { dot: true, ms: s * 1000, ...opts });
        if (gl) dot.say(gl, clock);
      };
      e.callbacks.onLesson = (id: LessonId, thingX?: number) => {
        const l0 = lessonDotLine(id, 'screen', false);
        const ll = l0 && thingX !== undefined && l0.pastX === undefined ? { ...l0, pastX: thingX } : l0;
        if (ll) dot.say(lessonSaidBy(ll, true), clock);
      };
      const toX = l.exit.x + 40;
      // (`holdAt`: he stands there `holdS` seconds on his way)
      let held = 0;
      const frames = Math.round(30 * ((toX - x) / speed + 1 + (o.holdS ?? 0)));
      for (let i = 0; i < frames; i++) {
        if (o.holdAt !== undefined && x >= o.holdAt && held < (o.holdS ?? 0) * 30) held++;
        else if (x < toX) x = Math.min(toX, x + speed / 30);
        sim.stand(x, FLOOR);
        sim.frame({});
        clock += 1000 / 30;
        const view = { px: x, pw: 40, travel: 'right' } as never;
        q.tick(clock, {
          danger: false, moveCount: () => 0, behind: (gl: { pastX?: number }) => gl.pastX !== undefined && thingBehind(gl.pastX, view), px: x,
          stale: (gl: GuideLine) => { const id = lessonOfLine(gl); return !!id && lessonStale(id, { enemies: e.enemies, collectibles: e.collectibles, hp: 3, maxHp: 3, hanging: false }); },
        } as never);
        q.onScreen(clock);
        dot.keep(clock);
        for (const ev of q.drain()) {
          if (ev.type === 'start') said.push({ text: ev.show.line.text, key: ev.show.line.key, x: Math.round(x), t: +(clock / 1000).toFixed(1) });
          else { const s0 = [...said].reverse().find((s) => s.key === ev.show.line.key && s.ms === undefined); if (s0) { s0.ms = Math.round(clock - s0.t * 1000); s0.why = ev.why; } }
        }
        if (x >= l.exit.x) break;
      }
      if (process.env.QL_DEBUG) console.log(trace(said));
      return said;
    });
  } finally {
    delete DIRECT_LEVELS[ID];
  }
}

test('5d. the toy row, the real engine: each laid line starts at its place (the blink floor allowed); the flag lesson and the goal line are still said', () => {
  const bad: string[] = [];
  for (const c of [{ speed: 180, teachAt: 120, storyBack: 120 }, { speed: 260, teachAt: 120, storyBack: 120 }, { speed: 260, teachAt: 220, storyBack: 200 }]) {
    const l = toyRow({ flag: 1400, teachAt: c.teachAt, storyBack: c.storyBack });
    const said = play(l, c.speed);
    const name = `${c.speed} px/s, teach ${c.teachAt} past the flag, story ${c.storyBack} before the exit`;
    console.log(`# 5d ${name}: ${trace(said)}`);
    const teach = said.find((s) => s.text === TEACH), story = said.find((s) => s.text === STORY);
    const tAt = 1400 + c.teachAt, sAt = l.exit.x - c.storyBack;
    if (!teach || teach.x > tAt + allowance(c.speed)) bad.push(`${name}: the teach line at x${teach?.x}, laid ${tAt} (+${allowance(c.speed)} allowed): ${trace(said)}`);
    if (!story || story.x > sAt + allowance(c.speed)) bad.push(`${name}: the story line at x${story?.x}, laid ${sAt} (+${allowance(c.speed)} allowed): ${trace(said)}`);
    if (!said.some((s) => s.text === FLAG_LINE)) bad.push(`${name}: the flag lesson was never said: ${trace(said)}`);
    if (!said.some((s) => s.text === GOAL_LINE)) bad.push(`${name}: the goal line was never said: ${trace(said)}`);
  }
  assert.deepEqual(bad, []);
});

// ── the lead's two rulings on the first page pairs (12-19 12:19 PM) ──

test('5g. F1, the blink floor: a card that has just LANDED keeps the screen 0.5 s before the level\'s new line comes in; one not yet landed is cut at once', () => {
  const runOne = (saidAfterStart: number) => {
    const q = new GuideQueue(true, TIPS_GAP);
    q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
    const dot = new DotSay(q, 'teach', new Set(), new Set());
    const t0 = 20000, rows: Array<{ ev: string; key: string; t: number }> = [];
    dot.say(FERN, t0);
    for (let clock = t0; clock < t0 + 6000; clock += 1000 / 30) {
      if (clock - t0 >= saidAfterStart && clock - t0 < saidAfterStart + 1000 / 30) dot.say(COLLAR, clock);
      q.tick(clock, { danger: false, moveCount: () => 0 } as never);
      // (Dot lands with the card 0.6 s after it starts)
      if (q.cur && clock - q.cur.startedAt >= 600) q.onScreen(clock);
      for (const ev of q.drain()) rows.push({ ev: ev.type === 'start' ? 'start' : `end ${ev.why}`, key: ev.show.line.key, t: Math.round(clock - t0) });
    }
    return rows;
  };
  // (the fern card lands at 0.6 s; the collar is said 0.1 s after: it starts at the landing + 0.5 s, not at once, not after 1.5 s)
  const a = runOne(700);
  const at = a.find((r) => r.ev === 'start' && r.key === COLLAR.key)?.t ?? -1;
  // (she lands on the first tick 600 ms or more after the start, 633 ms at 30 fps; the floor ends 500 ms after: the next tick)
  assert.ok(at >= 600 + BLINK_MS && at <= 633 + BLINK_MS + 40, `landed: the collar at ${at} ms (the fern landed at ~633; blink floor ${BLINK_MS}): ${JSON.stringify(a)}`);
  // (said at 0.3 s, Dot still flying in with the fern card: the collar at once, the fern card after it)
  const b = runOne(300);
  const bt = b.find((r) => r.ev === 'start' && r.key === COLLAR.key)?.t ?? -1;
  assert.ok(bt >= 300 && bt <= 300 + 40, `not landed: the collar at ${bt} ms (said at 300): ${JSON.stringify(b)}`);
});

/**
 * 4-2's case as a toy row in the real engine (the real 4-2 on the page's track stalls the engine's clock where the bot's track leaves the
 * floor, so it is laid as a toy): a gust lane whose chime hangs at C, the level's row naming the chimes 60 px past it (4-2: the chime at
 * 5440, the row at 5500), and he stands 480 px before the row while that chime rings (4-2: x5020, the kit's line started there), then walks
 * on at the adult's 280 px/s. Fresh save, Tips (Normal's default).
 */
const ROW_TEXT = 'Hear the chimes? A gust is coming. Ride it!';
function chimeRow(): DirectLayout {
  const C = 2440, l = toyRow({ flag: 600, teachAt: 120, storyBack: 120, width: 5200 });
  l.beats[0].says = [{ x: C + 60, text: ROW_TEXT, teach: true, thing: 'chimes' }];
  l.beats[0].flags = [];
  l.beats[0].gusts = [{ x0: C + 40, x1: C + 1400, floor: FLOOR, dir: 1, chimes: [C] }];
  return l;
}

test('5h. F2 (4-2\'s case, a toy in the real engine): the kit\'s chime line waits behind the level\'s row that names the chimes 480 px ahead; the row is on the card at its place', () => {
  const C = 2440;
  const said = play(chimeRow(), 280, { holdAt: C + 60 - 480, holdS: 9 });
  console.log(`# 5h ${trace(said)}`);
  const row = said.find((x) => x.text === ROW_TEXT);
  const kit = said.find((x) => x.text === "Chimes! Wind's coming.");
  assert.ok(row && row.x <= C + 60 + allowance(280), `the row on the card at its place (${C + 60}): ${trace(said)}`);
  assert.ok(!kit || kit.t > row!.t, `the kit's chime line did not go ahead of the row: ${trace(said)}`);
});

/** 4-2 adult Normal upright, fresh (the head's page play on 47a4efdd1, before the queue's hold): g, x, 9-22 s */
const ADULT_42: Track = [[9.2, 3065], [9.8, 3231], [10.3, 3378], [10.8, 3516], [11.4, 3682], [12, 3839], [12.6, 4004], [13.1, 4152], [13.4, 4219], [13.5, 4234], [14.2, 4436], [14.4, 4495], [14.6, 4524], [15.2, 4679], [15.9, 4872], [16.4, 5029], [17.1, 5204], [17.5, 5333], [18.3, 5554], [18.9, 5701], [19.4, 5849], [20, 6014], [20.6, 6171], [21.1, 6328], [21.8, 6512]];

test('5i. F2 in the queue, 4-2\'s adult page timing: the kit\'s chime line, sent while the row was still 700 px ahead, waits behind "I\'ve got you." and does not start once the row is within 600 px; the row is on the card at 5500', () => {
  // (the page, 47a4efdd1: "I've got you." (laid 3650) up from x4096 and tapped at x5360; the kit's "Chimes! Wind's coming." started at x5499,
  //  1 px before the row, which was then refused as the same thing again. The kit's line, sent with the row 700 px ahead (x4800): not held
  //  at the engine (laidAhead's 600 px), so it waited in the queue)
  // (each as the engine hands it to the page: engineGuideLine with the engine's words and options)
  const GOT = engineGuideLine("I've got you.", '4-2', { dot: true, who: 'Dot', laid: true })!;
  const KIT = engineGuideLine('Hear the chimes? The wind is coming, and they swing the way it blows', '4-2', { dot: true, ms: 3400, thing: 'chimes' })!;
  const ROW = engineGuideLine('Hear the chimes? A gust is coming. Ride it!', '4-2', { dot: true, teach: true, thing: 'chimes' })!;
  const said = replay(ADULT_42, [{ line: GOT, g: 12.93 }, { line: KIT, x: 4800 }, { line: ROW, x: 5500 }], { from: 9.2, to: 21.8, help: 'reminders', rows: [{ x: 5500, thing: 'chimes', text: ROW.text }] });
  console.log(`# 5i kit ${KIT.key} ${KIT.text} mech ${KIT.mech}; row ${ROW.key} mech ${ROW.mech}; got ${GOT.key} ${GOT.source}`);
  console.log(`# 5i 4-2 adult N: ${trace(said)}`);
  const row = said.find((x) => x.key === ROW.key), kit = said.find((x) => x.key === KIT.key);
  assert.ok(row && row.x <= 5500 + allowance(280), `the row on the card at its place (5500): ${trace(said)}`);
  assert.ok(!kit || kit.t > row!.t, `the kit's chime line did not start ahead of the row: ${trace(said)}`);
});

test('5j. (the lead 12:52 PM) a REPEAT does not start while the level\'s line is due a blink\'s walk ahead: it comes after that line; a repeat up yields at once', () => {
  const q = new GuideQueue(true, TIPS_GAP);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const dot = new DotSay(q, 'teach', new Set(), new Set());
  const starts: Array<{ key: string; t: number }> = [];
  let clock = 20000, soonFrom = Infinity, soonTo = -Infinity;
  const step = (ms: number, at?: (t: number) => void) => {
    for (const end = clock + ms; clock < end; clock += 1000 / 30) {
      at?.(clock);
      q.tick(clock, { danger: false, moveCount: () => 0, laidSoon: () => clock >= soonFrom && clock < soonTo } as never);
      if (q.cur && clock - q.cur.startedAt >= 600) q.onScreen(clock);
      dot.keep(clock);
      for (const ev of q.drain()) if (ev.type === 'start') starts.push({ key: ev.show.line.key, t: Math.round(clock) });
    }
  };
  // (4-8's opening, QUEUE4's reading: the fern clue goes up and the rocks teach cuts it 0.5 s in, Dot still flying; it waits behind the rocks
  //  card to come back: a repeat, Showing.rep)
  dot.say(FERN, clock); step(500);
  dot.say(ROCKS, clock); step(3000);
  // (the rocks card is tapped with the collar 0.9 s ahead of him: due within the walk the env says)
  const T = clock;
  soonFrom = T; soonTo = T + 900;
  q.tap(clock);
  step(3000, (t) => { if (t >= T + 900 && t < T + 900 + 1000 / 30) dot.say(COLLAR, t); });
  const fern2 = starts.filter((s) => s.key === FERN.key)[1], collar = starts.find((s) => s.key === COLLAR.key);
  assert.ok(collar, `the collar said: ${JSON.stringify(starts)}`);
  assert.ok(!fern2 || fern2.t > collar!.t, `the repeat did not start before the collar (fern ${fern2 ? fern2.t - T : '-'} ms, collar ${collar!.t - T} ms after the tap)`);
});

test('5k. (the lead 1:09 PM) the repeat\'s hold reaches Dot\'s flight + the blink floor: a repeat that would start 0.8 s of walk before the collar, and be cut 0.2 s after landing, waits; no card blinks', () => {
  const hold = (guideMod as unknown as { repeatHoldPx?: (v: number) => number }).repeatHoldPx;
  const soon = (tipsMod as unknown as { laidSoon?: (h: ReadonlyArray<{ x: number; text: string; teach: true }>, x: number, d: 1, dist: number) => boolean }).laidSoon;
  const SPEED = 280, X = 3000, BREATH = 600;
  const q = new GuideQueue(true, TIPS_GAP);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const dot = new DotSay(q, 'teach', new Set(), new Set());
  const rows: Array<{ ev: string; key: string; t: number; x: number }> = [];
  // (he walks at 280 px/s. The fern clue goes up and the rocks teach cuts it before Dot lands (QUEUE4's 4-8 reading: it comes back as a
  //  repeat); the rocks card is read in full and gives way (ENG-MUST (B)), so the fern's repeat would START a breath later, 0.8 s of his
  //  walk before the collar's place: it would land 0.2 s before the collar and be cut at once)
  const startAt = 20000 + ((X - 0.8 * SPEED - 1000) / SPEED) * 1000;
  const rocksAt = startAt - BREATH - 600 - readMs(ROCKS.text);
  let collarSaid = false;
  for (let clock = 10000; clock < startAt + 6000; clock += 1000 / 30) {
    const x = 1000 + ((clock - 20000) * SPEED) / 1000;
    if (clock >= rocksAt - 500 && clock < rocksAt - 500 + 1000 / 30) dot.say(FERN, clock);
    if (clock >= rocksAt && clock < rocksAt + 1000 / 30) dot.say(ROCKS, clock);
    if (!collarSaid && x >= X) { collarSaid = true; dot.say(COLLAR, clock); }
    q.tick(clock, { danger: false, moveCount: () => 0, laidSoon: () => !!hold && !!soon && !collarSaid && soon([{ x: X, text: COLLAR.text, teach: true }], x, 1, hold(SPEED)) } as never);
    if (q.cur && clock - q.cur.startedAt >= 600) q.onScreen(clock);
    dot.keep(clock);
    for (const ev of q.drain()) rows.push({ ev: ev.type === 'start' ? 'start' : `end ${ev.why}`, key: ev.show.line.key, t: Math.round(clock), x: Math.round(x) });
  }
  // (a card on screen under the blink floor, then cut: it started more than her flight before it was cut, and was cut within 0.5 s of landing)
  const blinks: string[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].ev !== 'start') continue;
    const end = rows.slice(i + 1).find((r) => r.key === rows[i].key && r.ev.startsWith('end'));
    const onScreen = end ? end.t - rows[i].t - 600 : Infinity;
    if (end?.ev === 'end cut' && onScreen > 0 && onScreen < 500) blinks.push(`${rows[i].key} on screen ${onScreen} ms, cut at x${end.x}`);
  }
  const collar = rows.find((r) => r.key === COLLAR.key && r.ev === 'start');
  assert.deepEqual(blinks, [], `no card blinks: ${JSON.stringify(rows)}`);
  assert.ok(collar && collar.x <= X + allowance(SPEED), `the collar at its place: ${JSON.stringify(rows)}`);
});
