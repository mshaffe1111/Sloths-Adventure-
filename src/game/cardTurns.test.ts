/**
 * ENG-WATCH3 job 2 (0.10.17's known fault, REL-49): DOT'S CARDS TAKE TURNS.
 *   1. A wayside story card does not start with a first-time lesson due ahead inside its reading time: it waits, then shows once, whole.
 *      4-7 on the page: way.4-7 up at x 29,509, cut 4.1 s into its 7.5 s by the first climb's lesson at 31,576, back whole at 34,526.
 *   2. Card timers run on the game's clock, never the wall's (DotGuide.tsx, GoalCard.tsx): on a phone at a third of the speed the same
 *      play says the same lines in the same places. (The play itself, on the page: tools/inspect/linesPage.mjs.)
 *   3. Several stage lines due in one frame are each said, in order; only the ones whose place is behind him are not.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { GUIDE, GuideQueue, readMs, type GuideLine, type TickEnv } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import * as L from './lessons.ts';
import { LESSONS, lessonDotLine, type LessonId } from './lessons.ts';
import type { StageHint } from './protoStage.ts';

const WAY: GuideLine = { key: 'story:half', text: "Dot turns her bare patch away so it won't show. It shows.", kind: 'story', who: 'Petal', source: 'story', waitMs: 60000 };
type Eng = {
  player: { x: number; y: number; vx: number; vy: number; grounded: boolean };
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  proto: { hints: StageHint[] };
  platforms: Array<{ x: number; y: number; width: number }>;
  lessonSeen: Set<LessonId> | null;
  lessonSoon?(px: number): boolean;
  callbacks: { onGuide: (text: string, s: number, passed?: boolean) => void };
};

/** the page's queue, the wayside card due at x `wayX`, a lesson fired at `lessonX`, he runs on at `speed`; what was up, and for how long */
function play(o: { wayX: number; lessonX: number; speed: number; frame: number }) {
  const q = new GuideQueue(true, 30000);
  q.readDone = true;
  q.fadeK = 3;
  q.seesScreen = true;
  const climb = lessonDotLine('climb', 'screen')!;
  const shows: Array<{ key: string; x: number; up?: number }> = [];
  let sent = false, way = false;
  for (let t = 0; t <= 120000; t += o.frame) {
    // (due 5 s in: past the stage's calm first seconds, CALM.startMs)
    const x = o.wayX - 5 * o.speed + (o.speed * t) / 1000;
    if (!way && x >= o.wayX) { way = true; q.push(WAY, t); }
    if (!sent && x >= o.lessonX) { sent = true; q.push(climb, t); }
    const env: TickEnv = { danger: false, moveCount: () => (x > o.lessonX + 1500 ? 1 : 0), px: x, lessonSoon: (l) => !sent && o.lessonX - x <= (o.speed * (600 + readMs(l.text))) / 1000 };
    q.tick(t, env);
    for (const e of q.drain()) {
      if (e.type === 'start') shows.push({ key: e.show.line.key, x: Math.round(x) });
      else { const s = [...shows].reverse().find((r) => r.key === e.show.line.key)!; s.up = Math.round(t - e.show.startedAt); }
    }
    if (q.cur && !q.cur.onScreen) q.onScreen(t);
  }
  return shows;
}

test("1. 4-7's shape: the wayside card waits for the climb lesson due 4 s ahead, then shows once, whole", () => {
  const shows = play({ wayX: 29509, lessonX: 31576, speed: 504, frame: 1000 / 30 });
  const way = shows.filter((s) => s.key === WAY.key);
  assert.equal(way.length, 1, `once: ${JSON.stringify(shows)}`);
  assert.ok(shows.findIndex((s) => s.key === WAY.key) > shows.findIndex((s) => s.key.startsWith('lesson:climb')), 'after the lesson');
  assert.ok(way[0].up === undefined || way[0].up >= readMs(WAY.text), `whole: up ${way[0].up} ms of ${readMs(WAY.text)}`);
});

test('1. pin: with no lesson due inside its reading time it starts at once, as before', () => {
  const shows = play({ wayX: 29509, lessonX: 29509 + 6000, speed: 504, frame: 1000 / 30 });
  assert.equal(shows[0].key, WAY.key);
  assert.ok(shows[0].x - 29509 < 60, `at x ${shows[0].x}`);
});

test("1. the engine sees 4-7's climb lesson coming from where way.4-7 is due, and not once he has had it", () => {
  const e = new RealPlay('4-7', 1).e as unknown as Eng;
  const p = e.player;
  const ask = (from: number, had: LessonId[]) => {
    // (the page's x was in a leap: the last ground he left before it)
    const under = e.platforms.filter((q) => q.x <= from && q.width >= 60).sort((a, b) => b.x + b.width - (a.x + a.width)).find((q) => q.x + q.width <= from + 400)!;
    const x = Math.min(from, under.x + under.width - 20);
    Object.assign(p, { x, y: under.y, vx: 0, vy: 0, grounded: true });
    e.camera.x = x - e.camera.viewportWidth / 2;
    e.camera.y = under.y - e.camera.viewportHeight / 2;
    e.lessonSeen = new Set(had);
    return e.lessonSoon?.((504 * (600 + readMs(WAY.text))) / 1000);
  };
  assert.equal(ask(29509, ['checkpoint', 'fruit']), true, 'the first climb is ahead');
  const all = (Object.keys(LESSONS) as LessonId[]);
  assert.equal(ask(29509, all), false, 'every lesson had: nothing holds the card');
});

test("2. a card's life is on the game's clock: DotGuide.tsx and GoalCard.tsx keep no card timer on the wall's", () => {
  // (what may read the wall clock: how often the page is MEASURED (safeNow, the HUD's pieces), the finger's trail over a card, the one-time
  //  Skip tips button's guard against a stray thumb and its note, and the browser's own frame call. None of them decides what is said, when)
  const may = /skipAt\.current|setSkipArmed|setToast|const t = performance\.now\(\);|publishRoom\(|raf = requestAnimationFrame\(tick\)/;
  const wall = /performance\.now|Date\.now|setTimeout|setInterval/;
  const found: string[] = [];
  for (const f of ['../components/dot/DotGuide.tsx', '../components/hud/GoalCard.tsx']) {
    fs.readFileSync(new URL(f, import.meta.url), 'utf8').split('\n').forEach((l, i) => {
      const t = l.trim();
      if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || !wall.test(t) || may.test(t)) return;
      found.push(`${f.split('/').pop()}:${i + 1} ${t.slice(0, 110)}`);
    });
  }
  assert.deepEqual(found, [], "a card's timer on the wall clock: use run.play (the stage's time) or playTimers.ts");
  // (and her flight is not read against the frame's own time)
  const src = fs.readFileSync(new URL('../components/dot/DotGuide.tsx', import.meta.url), 'utf8');
  assert.ok(!/\(now - run\.flyT0\)/.test(src), "her flight runs on the stage's time");
});

test('2. the play timers: they count the stage played, whatever the frames, in order, and a cleared one never fires', async () => {
  const { clearPlayTimer, setPlayTimer, tickPlay } = await import('./playTimers.ts');
  for (const steps of [1, 3]) {
    const fired: string[] = [];
    let n = 0;
    setPlayTimer(() => fired.push(`b@${n}`), 1000);
    setPlayTimer(() => { fired.push(`a@${n}`); setPlayTimer(() => fired.push(`c@${n}`), 500); }, 100);
    const gone = setPlayTimer(() => fired.push('gone'), 200);
    clearPlayTimer(gone);
    // (one or three steps a page frame: the engine tells the time a step at a time)
    for (let f = 0; f < 60 / steps; f++) for (let k = 0; k < steps; k++) { n++; tickPlay(1000 / 30); }
    assert.deepEqual(fired, ['a@3', 'c@18', 'b@30'], `${steps} step(s) a frame`);
  }
});

test('3. two stage lines due in one frame are both said, in order; one laid far behind him is not', () => {
  const r = new RealPlay('1-1', 1);
  for (let i = 0; i < 30; i++) r.frame();
  const e = r.e as unknown as Eng;
  const said: string[] = [];
  const was = e.callbacks.onGuide;
  e.callbacks.onGuide = (text, s, passed) => { if (!passed) said.push(text); was(text, s, passed); };
  const x = e.player.x;
  const h = (text: string, at: number): StageHint => ({ x: at, text, pad: text, keys: text });
  e.proto.hints.push(h('WATCH3 far behind', x - 5000), h('WATCH3 one', x - 40), h('WATCH3 two', x - 20));
  for (let i = 0; i < 5; i++) r.frame();
  assert.deepEqual(said.filter((t) => t.startsWith('WATCH3')), ['WATCH3 one', 'WATCH3 two']);
  // (a run from a later flag: every line laid before it comes due at once; only the last is said, as ever)
  said.length = 0;
  e.proto.hints.push(h('WATCH3 far one', x - 9000), h('WATCH3 far two', x - 7000));
  for (let i = 0; i < 5; i++) r.frame();
  assert.deepEqual(said.filter((t) => t.startsWith('WATCH3')), ['WATCH3 far two']);
});

/** the page's queue run frame by frame (a line's next step follows it, as DotGuide.tsx has it): what to send when, the env, and every showing with how long it was on screen */
function run(ms: number, send: (t: number, q: GuideQueue) => void, env: (t: number) => Partial<TickEnv>, tips = true) {
  const q = new GuideQueue(true, tips ? 30000 : 10000);
  q.readDone = true;
  q.fadeK = 3;
  q.seesScreen = true;
  if (tips) q.repeatMax = 1;
  const shows: Array<{ key: string; from: number; landed?: number; up?: number; why?: string }> = [];
  for (let k = 0; k * (1000 / 30) <= ms; k++) {
    const t = k * (1000 / 30);
    send(t, q);
    q.tick(t, { danger: false, moveCount: () => 0, px: 0, ...env(t) });
    for (const e of q.drain()) {
      if (e.type === 'start') shows.push({ key: e.show.line.key, from: t });
      else { const s = [...shows].reverse().find((r) => r.key === e.show.line.key)!; if (e.show.line.next && (e.why === 'done' || e.why === 'read')) q.push(e.show.line.next, t); s.why = e.why; if (s.landed !== undefined) s.up = Math.round(t - s.landed); }
    }
    const s = shows[shows.length - 1];
    if (q.cur && !q.cur.onScreen && t - s.from >= GUIDE.flyMs) { q.onScreen(t); s.landed = t; }
  }
  return shows;
}
const once = (at: number, f: () => void) => { let sent = false; return (t: number) => { if (!sent && t >= at) { sent = true; f(); } }; };
const laid = (key: string, text: string): GuideLine => ({ key, text, kind: 'story', who: 'Pokey', source: 'story', laid: true });

test('3. two level lines of one moment (laid 300 px apart) are both said, the first read whole; he runs on meanwhile', () => {
  // (3-7's last two, 300 px apart, the first 7.5 s to read: the second was dropped 0.4 s before its turn)
  const A = laid('engine:a', 'Okay, I take back some of what I said about the dark.'), B = laid('engine:b', "We just weren't listening yet.");
  let q0!: GuideQueue;
  const a = once(4000, () => q0.push(A, 4000)), b = once(5050, () => q0.push(B, 5050));
  const shows = run(40000, (t, q) => { q0 = q; a(t); b(t); }, (t) => ({ px: (285 * t) / 1000 }));
  assert.deepEqual(shows.map((s) => s.key), ['engine:a', 'engine:b']);
  assert.ok(shows[0].up! >= readMs(A.text) - 34, `the first whole: ${shows[0].up}`);
});

test('3. pin: a level line laid over 600 px on from the one up is of another moment: past its window it is dropped, as ruled (ENG-QUEUE 2)', () => {
  const A = laid('engine:a', 'Okay, I take back some of what I said about the dark.'), B = laid('engine:b', "We just weren't listening yet.");
  let q0!: GuideQueue;
  const a = once(4000, () => q0.push(A, 4000)), b = once(6200, () => q0.push(B, 6200));
  assert.deepEqual(run(40000, (t, q) => { q0 = q; a(t); b(t); }, (t) => ({ px: (285 * t) / 1000 })).map((s) => s.key), ['engine:a']);
});

test("3. a plain tip waiting out Tips' long gap does not keep this moment's story line off an empty card (3-9)", () => {
  const FIRST = laid('engine:first', 'They came back. For us!');
  const PLAIN: GuideLine = { key: 'engine:plain', text: 'So dark. Follow the fireflies.', kind: 'info', who: 'Dot', source: 'engine' };
  let q0!: GuideQueue;
  const a = once(3000, () => q0.push(FIRST, 3000)), b = once(17000, () => { q0.push(PLAIN, 17000); q0.push(WAY, 17000); });
  const shows = run(40000, (t, q) => { q0 = q; a(t); b(t); }, () => ({}));
  assert.deepEqual(shows.map((s) => s.key).slice(0, 2), ['engine:first', WAY.key]);
});

test('4. a card a reveal takes down half-read comes back after it, whole, on Tips too (3-3)', () => {
  let q0!: GuideQueue;
  const a = once(4000, () => q0.push(WAY, 4000)), r = once(9000, () => (q0 as unknown as { stepAside(t: number): void }).stepAside(9000));
  const shows = run(60000, (t, q) => { q0 = q; a(t); r(t); }, (t) => ({ hush: t >= 9000 && t < 12000 ? (l) => l.kind !== 'must' : undefined }));
  assert.equal(shows.length, 2, JSON.stringify(shows));
  assert.ok(shows[1].from >= 12000 && (shows[1].up ?? Infinity) >= readMs(WAY.text) - 34, JSON.stringify(shows));
});

test("5. a lesson's card leaves when what it asks is done, but one that has landed stays a second first; its next step follows (3-7's rope)", () => {
  const stale = (L as unknown as { lessonLineStale?: (l: GuideLine, s: { enemies: []; collectibles: []; hanging: boolean }) => boolean }).lessonLineStale;
  assert.ok(stale, 'lessonLineStale');
  const grabs = 5800, off = 16000;
  let q0!: GuideQueue;
  const a = once(5000, () => q0.push(lessonDotLine('rope', 'screen')!, 5000));
  const shows = run(30000, (t, q) => { q0 = q; a(t); }, (t) => ({ stale: (l) => stale!(l, { enemies: [], collectibles: [], hanging: t >= grabs && t < off }) }));
  assert.equal(shows[0].key, 'lesson:rope:0');
  assert.ok(shows[0].up! >= GUIDE.doneGraceMs - 34 && shows[0].up! < GUIDE.doneGraceMs + 200, `up ${shows[0].up} ms from landing`);
  assert.equal(shows[1]?.key, 'lesson:rope:1', 'then what to do now he hangs');
  assert.ok(shows[1].up! >= readMs('Slide your thumb to creep along.') - 34, `read: ${JSON.stringify(shows)}`);
});

test("1. a level story line cut half-read, coming back, lets a lesson already waiting go first: it is not cut a second time and lost (3-2's note)", () => {
  const NOTE = laid('engine:note', 'Her note! Too dark for me. You read it.');
  const PROWL: GuideLine = { key: 'engine:prowl', text: 'Prowlers on the floor! Hold still, they lose you!', kind: 'teach', who: 'Dot', source: 'engine', stageTeach: true, soon: true };
  let q0!: GuideQueue;
  const a = once(3000, () => q0.push(NOTE, 3000)), b = once(5600, () => q0.push(PROWL, 5600)), c = once(7000, () => q0.push(lessonDotLine('foe', 'screen')!, 7000));
  const shows = run(60000, (t, q) => { q0 = q; a(t); b(t); c(t); }, (t) => ({ moveCount: () => (t > 22000 ? 1 : 0) }), false);
  const keys = shows.map((s) => s.key);
  assert.deepEqual(keys, ['engine:note', 'engine:prowl', 'lesson:foe:0', 'engine:note'], JSON.stringify(shows));
  assert.ok((shows[3].up ?? Infinity) >= readMs(NOTE.text) - 34, `whole the second time: ${shows[3].up}`);
});

test('5. a stage line about one spot is taken down on the ground past it, on any stage (StageHint.passX), and not a step before', () => {
  const r = new RealPlay('1-1', 1);
  for (let i = 0; i < 30; i++) r.frame();
  const e = r.e as unknown as Eng;
  const x = e.player.x;
  const passed: Array<{ text: string; x: number }> = [];
  const was = e.callbacks.onGuide;
  e.callbacks.onGuide = (text, s, gone) => { if (gone) passed.push({ text, x: e.player.x }); was(text, s, gone); };
  e.proto.hints.push({ x: x - 10, text: 'WATCH3 a door', pad: 'WATCH3 a door', keys: 'WATCH3 a door', teach: true, passX: x + 60 });
  for (let i = 0; i < 40; i++) r.frame({ right: true });
  assert.deepEqual(passed.map((q) => q.text), ['WATCH3 a door']);
  assert.ok(passed[0].x >= x + 60 && passed[0].x < x + 90, `at x ${Math.round(passed[0].x)}, its place ends at ${Math.round(x + 60)}`);
});

test("1. a new thing's first line ahead holds the card too: 4-5's and 4-6's first chimes, on a climb he crosses sideways", () => {
  for (const [id, x] of [['4-5', 10555], ['4-6', 10207]] as const) {
    const e = new RealPlay(id, 1).e as unknown as Eng & { player: { facing: number } };
    e.lessonSeen = new Set(Object.keys(LESSONS) as LessonId[]);
    Object.assign(e.player, { x, facing: 1 });
    assert.equal(e.lessonSoon?.(2300), true, `${id}: the chimes are ahead`);
    e.player.facing = -1;
    assert.equal(e.lessonSoon?.(600), false, `${id}: not when he goes the other way`);
  }
});

test("1. a card held for a new thing's first line keeps its moment while that line is up, as under a lesson (4-6's way.4-6 behind the first chimes)", () => {
  const q = new GuideQueue(true, 30000);
  q.readDone = true;
  q.fadeK = 3;
  q.seesScreen = true;
  const chime = engineGuideLine('Hear the chimes? The wind is coming, and they swing the way it blows', '4-6', { dot: true, thing: 'chimes' })!;
  assert.equal(chime.mech, 'chimes');
  const speed = 300, shows: Array<{ key: string; x: number; up?: number }> = [];
  let way = false, sent = false;
  for (let t = 0; t <= 60000; t += 1000 / 30) {
    const x = (speed * t) / 1000;
    if (!way && x >= 1500) { way = true; q.push(WAY, t); }
    if (!sent && x >= 3000) { sent = true; q.push(chime, t); }
    q.tick(t, { danger: false, moveCount: () => 0, px: x, lessonSoon: () => !sent && 3000 - x <= 2500 });
    for (const e of q.drain()) {
      if (e.type === 'start') shows.push({ key: e.show.line.key, x: Math.round(x) });
      else [...shows].reverse().find((r) => r.key === e.show.line.key)!.up = Math.round(t - e.show.startedAt);
    }
    if (q.cur && !q.cur.onScreen) q.onScreen(t);
  }
  assert.deepEqual(shows.map((s) => s.key), [chime.key, WAY.key], JSON.stringify(shows));
  assert.ok(shows[1].up! >= readMs(WAY.text), 'whole');
});
