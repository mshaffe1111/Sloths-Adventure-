/**
 * ENG-DQ: DOT'S QUEUE PUTS THE LEVEL'S OWN LINES ON TIME, on every stage (no stage id, world, x or line text in the engine; the words
 * below are only the real lines the queue is handed, from engineGuideLine and DotGuide.tsx as the game makes them).
 *
 * What a player saw in 0.10.9 (the lead's page traces, reference/qa-reports/LEAD-1209/3-5-trace-50c78ed41-*.txt, 3-4-trace-*.txt):
 *   1. a line the level lays at its spot waited behind a general tip: 3-5's border line, laid at x3950, came on screen at x6089-7208 on
 *      every save, held by World 3's wayside fern card and the engine's fern tip, each up ~12-17 s (a move tip to its 12 s cap, an
 *      unread card its 3x);
 *   2. a tip about a thing he had passed stayed and came: the fern card stayed up from x848 to x4058 while he walked past the fern, and
 *      the fern tip came on screen at x4738, 2,000 px past it;
 *   3. a line queued at the exit was lost (ENG-33N): the shrine scene took the screen with the level's closing line still to come.
 * THE RULES (the brief): a line the level lays at its spot (a laid story line, the stage's own teach line) outranks a wayside line or a
 * general tip and comes in over one once that card has had its fair minimum (its reading time), never waits behind it; a tip about a
 * thing that is behind him is dropped from the queue (one up goes once read; one cut short is not finished); the level's closing lines
 * are said before the exit scene takes the screen. The urgent rules stay (a warning or a must line still comes in at once), and the
 * spacing (STAGE-RULES section 6) stays for everything else.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FADE_K, GUIDE, GuideQueue, readMs, type GuideLine, type TickEnv } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { lessonDotLine } from './lessons.ts';

/** the phone's queue (DotGuide.tsx GuideRun): calm, a card left unread stays FADE_K x its reading time, read means its whole reading time */
const phoneQueue = (gapMs?: number) => {
  const q = new GuideQueue(true, gapMs);
  q.fadeK = FADE_K;
  q.readDone = true;
  return q;
};
const STEP = 100 / 3;
type Row = { t: number; type: 'start' | 'end'; key: string; why?: string };
/** run the queue from `from` to `to` in 30 fps steps; `push` lines at their times; `env` for each step */
function run(q: GuideQueue, from: number, to: number, push: Array<[number, GuideLine]>, env: (t: number) => TickEnv = () => ENV): Row[] {
  const rows: Row[] = [];
  const todo = [...push].sort((a, b) => a[0] - b[0]);
  for (let t = from; t <= to; t += STEP) {
    while (todo.length && todo[0][0] <= t) q.push(todo.shift()![1], t);
    q.tick(t, env(t));
    for (const ev of q.drain()) rows.push({ t: Math.round(t), type: ev.type, key: ev.show.line.key, ...(ev.type === 'end' ? { why: ev.why } : {}) });
  }
  return rows;
}
const ENV: TickEnv = { danger: false, moveCount: () => 0 };
const startsOf = (rows: Row[], key: string) => rows.filter((r) => r.type === 'start' && r.key === key).map((r) => r.t);
const firstStart = (rows: Row[], key: string) => startsOf(rows, key)[0] ?? -1;
const startKeys = (rows: Row[]) => rows.filter((r) => r.type === 'start').map((r) => r.key);

// the lines, as the game makes them
/** the engine's tip at a hidden find's fern (engine.ts, the first time beside it): a general move tip (crouch), Matt's words */
const FERN_TIP = () => engineGuideLine('That fern looks different! Stand beside it and slide your thumb down to crouch and search it', '9-9', { dot: true, ms: 4200 })!;
/** World 3's wayside fern card (DotGuide.tsx: the wayside's F line, kind info, a story source, 60 s wait), Matt's words */
const FERN_CARD = (): GuideLine => ({ key: 'story:F', text: "One of these plants isn't like the others. Hmm.", kind: 'info', who: 'Dot', source: 'story', waitMs: 60000 });
/** a story line the level lays at its spot (a direct level's `says` story entry: engine.ts hands it over `laid`) */
const LAID = (text = 'The words the level lays at this place, said once.') => engineGuideLine(text, '9-9', { dot: true, who: 'Dot', laid: true })!;
/** the level's own teach line at its spot (a `says` teach entry, StageHint.teach) */
const OWN_TEACH = (text = 'Down in the moss! Keep still!') => engineGuideLine(text, '9-9', { dot: true, teach: true })!;
const T0 = 5000;

// ─────────────────────────── 1. the level's own line outranks a wayside line or a general tip ───────────────────────────

test('1. waiting together: the line the level lays goes before a general tip queued ahead of it (3-5: the border line waited behind the fern tip)', () => {
  for (const own of [LAID(), OWN_TEACH()]) {
    const q = phoneQueue();
    // (a short warning is up; the fern tip is said, then the level's line: the level's line is the next card. The stage's teach line
    //  already went first before this job (R-165.147): kept, a guard)
    const up: GuideLine = { key: 'up', text: 'Careful, water ahead!', kind: 'danger', who: 'Dot', source: 'engine' };
    const rows = run(q, T0, T0 + 40000, [[T0, up], [T0 + 500, FERN_TIP()], [T0 + 1500, own]]);
    const ks = startKeys(rows);
    assert.equal(ks[1], own.key, `${own.laid ? 'laid' : 'teach'}: the level's line is the next card after the one up (cards: ${ks.join(', ')})`);
  }
});

/** a plain stock tip of the game's (no new mechanic, not a lesson): a general move tip */
const PLAIN_TIP = (): GuideLine => ({ key: 'engine:plain', text: 'Flick up onto the stump to hop up.', kind: 'teach', who: 'Dot', move: 'jump', source: 'engine' });

// (ENG-DOTQ replaces ENG-DQ's 1.5 s floor here, the lead's GO 12-19 11:50 AM: THE LEVEL'S NEW LINE GOES FIRST. It comes in over a general
//  card AT ONCE; that card, cut before its minimum, was not seen: it comes back once, after it. Was: "once that card has had its minimum
//  time (1.5 s)": 4-8's collar teach, laid at x2850, waited out the fern clue's minimum and the keeper's must line came first)
test('1. up: the level\'s NEW line comes in over a general tip AT ONCE, not after its minimum or its 12 s cap; the tip, cut before its minimum, comes back once after it', () => {
  for (const own of [LAID(), OWN_TEACH()]) {
    const q = phoneQueue();
    const tip = PLAIN_TIP();
    const rows = run(q, T0, T0 + 60000, [[T0, tip], [T0 + 300, own]]);
    const at = firstStart(rows, own.key);
    assert.ok(at >= T0 + 300 && at <= T0 + 300 + STEP + 1, `${own.laid ? 'laid' : 'teach'}: the level's line came at ${at - T0} ms (said at 300)`);
    const tips = startsOf(rows, tip.key);
    assert.ok(tips.length === 2 && tips[0] === T0 && tips[1] > at, `${own.laid ? 'laid' : 'teach'}: the plain tip once before and once after the level's line (${tips.map((t) => t - T0).join(', ')} ms)`);
  }
});

test('1. the wayside fern card up and the fern tip waiting: the line the level lays comes in at once over the card up 3 s, not after its 3x and the tip\'s 12 s', () => {
  const q = phoneQueue();
  const card = FERN_CARD(), tip = FERN_TIP(), own = LAID("Nope. I'll stay right here, where it's warm.");
  const rows = run(q, T0, T0 + 60000, [[T0, card], [T0 + 1000, tip], [T0 + 3000, own]]);
  const at = firstStart(rows, own.key);
  assert.ok(at >= T0 + 3000 && at <= T0 + 3000 + STEP + 1, `the level's line at ${at - T0} ms (said at 3000)`);
  const tipAt = firstStart(rows, tip.key);
  assert.ok(tipAt < 0 || tipAt > at, `the fern tip came after it (${tipAt - T0} ms), never before`);
  assert.deepEqual(startsOf(rows, card.key), [T0], 'the wayside card was on screen once');
});

test('1. no fair minimum for a general card (ENG-DOTQ): the level\'s NEW line cuts it at once, and that card comes back once, in full, after it', () => {
  const q = phoneQueue();
  const card = FERN_CARD(), own = LAID();
  const rows = run(q, T0, T0 + 30000, [[T0, card], [T0 + 200, own]]);
  const end = rows.find((r) => r.type === 'end' && r.key === card.key)!;
  assert.ok(end.t <= T0 + 200 + STEP + 1 && end.why === 'cut', `the card was cut at ${end.t - T0} ms (${end.why}); the level's line was said at 200`);
  assert.equal(firstStart(rows, own.key), end.t, 'and the level\'s line came in then');
  const back = startsOf(rows, card.key);
  assert.ok(back.length === 2 && back[1] > end.t, `the card once more after it (${back.map((t) => t - T0).join(', ')} ms)`);
  const last = rows.filter((r) => r.key === card.key && r.type === 'end')[1];
  assert.ok(!last || last.t - back[1] >= readMs(card.text), `read in full the second time (${last ? last.t - back[1] : '-'} ms)`);
});

test('1. a FIRST-TIME lesson the level\'s line comes in over comes back once, right after it; not if he has done its move meanwhile (the lead, 10:22 AM)', () => {
  for (const jumps of [false, true]) {
    const q = phoneQueue();
    const lesson = lessonDotLine('gap', 'screen')!;
    const own = LAID();
    let n = 0;
    const env = (t: number): TickEnv => ({ ...ENV, moveCount: (m) => (m === 'jump' ? n : 0), ...(jumps && t >= T0 + 4000 && n === 0 ? (n = 1, {}) : {}) });
    const rows = run(q, T0, T0 + 60000, [[T0, lesson], [T0 + 2000, own]], env);
    const ks = startKeys(rows);
    if (jumps) assert.deepEqual(ks, [lesson.key, own.key], `he jumped while the level's line was up: the gap lesson is not said again (cards: ${ks.join(', ')})`);
    else assert.deepEqual(ks, [lesson.key, own.key, lesson.key], `the gap lesson comes once more, right after the level's line (cards: ${ks.join(', ')})`);
  }
  // (and the same for a tip about a new thing, the first line of a mechanic: the hidden find's fern tip)
  const q = phoneQueue();
  const tip = FERN_TIP(), own = LAID();
  const ks = startKeys(run(q, T0, T0 + 60000, [[T0, tip], [T0 + 2000, own]]));
  assert.deepEqual(ks, [tip.key, own.key, tip.key], `the fern tip (a new mechanic) once more, right after (cards: ${ks.join(', ')})`);
});

// (ENG-QUEUE ruling 1, the lead 12-15 8:15 PM: a first-time HAZARD lesson shows before the hazard: it comes in over the level's card once
//  that card has had its minimum time, and the card comes back to be read in full. Was: "never cuts the level's card short before its
//  reading time": the lesson came at the card's reading time, and 4-3's crumble tip showed on the shelf)
test('1. the reverse, for a general line: it never cuts the level\'s card short; a first-time HAZARD lesson comes in at the card\'s minimum time, and the card comes back to be read in full', () => {
  const q = phoneQueue();
  const own = LAID(), lesson = lessonDotLine('gap', 'screen')!;
  const rows = run(q, T0, T0 + 40000, [[T0, own], [T0 + 500, lesson]]);
  const at = firstStart(rows, lesson.key);
  assert.ok(at >= T0 + GUIDE.minShowMs && at <= T0 + GUIDE.minShowMs + 1000, `the hazard lesson came at ${at - T0} ms (the level's card's minimum ${GUIDE.minShowMs})`);
  assert.equal(startsOf(rows, own.key).length, 2, 'and the level\'s card came back to be read in full');
  // (a general line that is no hazard's lesson still never cuts it short: the flag's lesson)
  const q2 = phoneQueue();
  const flag = lessonDotLine('checkpoint', 'screen')!;
  const rows2 = run(q2, T0, T0 + 40000, [[T0, LAID()], [T0 + 500, flag]]);
  const at2 = firstStart(rows2, flag.key);
  assert.ok(at2 >= T0 + readMs(LAID().text), `the flag's lesson came at ${at2 - T0} ms, after the level's card's reading time`);
});

test('1. the urgent rules stay: a warning and a must line still come in at once over the line the level lays', () => {
  for (const kind of ['danger', 'must'] as const) {
    const q = phoneQueue();
    const own = LAID();
    const urgent: GuideLine = { key: `urgent-${kind}`, text: 'Careful, water ahead!', kind, who: 'Dot', source: 'engine' };
    const rows = run(q, T0, T0 + 20000, [[T0, own], [T0 + 500, urgent]]);
    const at = firstStart(rows, urgent.key);
    assert.ok(at >= T0 + 500 && at <= T0 + 500 + STEP + 1, `${kind}: at once (${at - T0 - 500} ms after it was said)`);
  }
});

// (ENG-QUEUE ruling 3, the lead 12-15 8:15 PM: on the phone a card read in full gives way to the line waiting, only the breath between
//  them. Was: "two general lines still keep the calm gap between them (Help 10 s, Tips 30 s)": the first card stayed its untapped 3x
//  while the second waited out the gap)
test('1. on the phone the second of two general lines comes once the first has been read in full (a breath after), not after the calm gap', () => {
  for (const gap of [10000, 30000]) {
    const q = phoneQueue(gap);
    const a: GuideLine = { key: 'a', text: 'A plain line of the game.', kind: 'info', who: 'Dot', source: 'engine', waitMs: 90000 };
    const b: GuideLine = { key: 'b', text: 'Another plain line of the game.', kind: 'info', who: 'Dot', source: 'engine', waitMs: 90000 };
    const rows = run(q, T0, T0 + 60000, [[T0, a], [T0 + 200, b]]);
    const sa = firstStart(rows, 'a'), sb = firstStart(rows, 'b');
    assert.ok(sb - sa >= readMs(a.text) && sb - sa <= readMs(a.text) + GUIDE.breathMs + 500, `gap ${gap}: the second came ${sb - sa} ms after the first (its reading time ${readMs(a.text)})`);
  }
});

// ─────────────────────────── 2. a tip about a thing behind him is dropped ───────────────────────────

/** Pokey's x at time t: he walks right at a kid's pace from x0 */
const walker = (x0: number, pxPerS = 270) => (t: number) => x0 + ((t - T0) / 1000) * pxPerS;
/** the env as DotGuide.tsx gives it: a line's thing is behind him once he is past its x (the stage travels right) */
const behindEnv = (xAt: (t: number) => number) => (t: number): TickEnv => ({ ...ENV, behind: (l: GuideLine) => l.pastX !== undefined && xAt(t) > l.pastX });

test('2. waiting: a tip about a thing he has passed is dropped from the queue (3-5: the fern tip came on screen 2,000 px past the fern)', () => {
  const q = phoneQueue();
  const up: GuideLine = { key: 'up', text: 'Careful, water ahead!', kind: 'danger', who: 'Dot', source: 'engine' };
  const tip = { ...FERN_TIP(), pastX: 2700 };
  // (he is beside the fern at x2550 when its tip is said, behind a short warning; he walks on, and is past it when the warning ends)
  const rows = run(q, T0, T0 + 40000, [[T0, up], [T0 + 200, tip]], behindEnv(walker(2550)));
  assert.deepEqual(startsOf(rows, tip.key), [], 'the tip about the fern behind him was never put on screen');
});

test('2. up: a card about a thing he has passed goes once read (its reading time), not after its 3x or its 12 s cap', () => {
  for (const line of [{ ...FERN_TIP(), pastX: 2700 }, { ...FERN_CARD(), pastX: 2700 }]) {
    const q = phoneQueue();
    const rows = run(q, T0, T0 + 40000, [[T0, line]], behindEnv(walker(2600)));
    const end = rows.find((r) => r.type === 'end' && r.key === line.key)!;
    assert.ok(end, `${line.key}: it went`);
    assert.ok(end.t >= T0 + readMs(line.text), `${line.key}: after its reading time (${end.t - T0} ms of ${readMs(line.text)})`);
    assert.ok(end.t <= T0 + readMs(line.text) + 100, `${line.key}: and no later: it was up ${end.t - T0} ms (its reading time ${readMs(line.text)})`);
  }
});

test('2. a card cut short by a warning about a thing he has since passed is not finished later (seen once in this stage is enough)', () => {
  const q = phoneQueue();
  const card = { ...FERN_CARD(), pastX: 2700 };
  const warn: GuideLine = { key: 'warn', text: 'Careful, water ahead!', kind: 'danger', who: 'Dot', source: 'engine' };
  const rows = run(q, T0, T0 + 60000, [[T0, card], [T0 + 1000, warn]], behindEnv(walker(2400)));
  assert.deepEqual(startsOf(rows, card.key), [T0], 'the fern card was on screen once');
});

test('2. a card about a thing still AHEAD of him is untouched: it waits and stays as before', () => {
  const q = phoneQueue();
  const card = { ...FERN_CARD(), pastX: 99999 };
  const rows = run(q, T0, T0 + 40000, [[T0, card]], behindEnv(walker(500)));
  const end = rows.find((r) => r.type === 'end' && r.key === card.key)!;
  assert.ok(end.t >= T0 + FADE_K * readMs(card.text), `unread, it stayed its ${FADE_K}x (${end.t - T0} ms)`);
});

test('2. the level\'s own lines and the urgent ones are never dropped as behind him', () => {
  for (const line of [{ ...LAID(), pastX: 0 }, { ...OWN_TEACH(), pastX: 0 }, { key: 'w', text: 'Careful, water ahead!', kind: 'danger' as const, who: 'Dot' as const, source: 'engine' as const, pastX: 0 }, { key: 'm', text: 'Finish the goal to open the sanctuary', kind: 'must' as const, who: 'Dot' as const, source: 'engine' as const, pastX: 0 }]) {
    const q = phoneQueue();
    const rows = run(q, T0, T0 + 20000, [[T0, line]], behindEnv(walker(5000)));
    assert.deepEqual(startsOf(rows, line.key).length, 1, `${line.key}: said`);
    const end = rows.find((r) => r.type === 'end' && r.key === line.key);
    assert.ok(!end || end.why !== 'cleared', `${line.key}: not taken down as behind him`);
  }
});

test('2. DotGuide\'s judge of "behind him": past the thing by BEHIND_PX the way the stage travels; never on a climb up or down; the hidden find\'s fern', async () => {
  const { BEHIND_PX, thingBehind, hiddenFindX } = await import('./dotBehind.ts');
  const v = (px: number, travel: 'right' | 'left' | 'up' | 'down') => ({ px, pw: 60, travel });
  // (corrected by the lead's word, 12-22: the rule is his body's BACK EDGE BEHIND_PX past the thing, as it always was. This case was written
  //  when the code took the view's px for his left edge; px is his MIDDLE (heroPoint.ts), so his back edge is half of the view's own pw
  //  behind it, both ways: 499 px past is not behind, 501 px past is. RED on the old read, both ways)
  const edge = (past: number, travel: 'right' | 'left') => {
    const half = v(0, travel).pw / 2, dir = travel === 'right' ? 1 : -1;
    return thingBehind(1000, v(1000 + dir * (past + half), travel));
  };
  for (const t of ['right', 'left'] as const) {
    assert.equal(edge(BEHIND_PX - 1, t), false, `going ${t}: his back edge ${BEHIND_PX - 1} px past it`);
    assert.equal(edge(BEHIND_PX + 1, t), true, `going ${t}: his back edge ${BEHIND_PX + 1} px past it`);
  }
  assert.equal(thingBehind(1000, v(1000 + BEHIND_PX + 1, 'left')), false);
  for (const t of ['up', 'down'] as const) assert.equal(thingBehind(1000, v(9000, t)), false, `${t}: x is not the way on`);
  const c = (type: string, x: number, o: Record<string, unknown> = {}) => ({ type, x, y: 0, collected: false, ...o });
  assert.equal(hiddenFindX([c('petal', 100), c('find', 2680, { hidden: true }), c('find', 50)] as never), 2680);
  assert.equal(hiddenFindX([c('find', 2680, { hidden: true, collected: true })] as never), undefined, 'found: none');
});

// ─────────────────────────── 3. the level's closing lines are said before the exit scene takes the screen ───────────────────────────

/**
 * The end of a level as the level line lays it (the spacing its own tests ask for, directLevel34.test.ts: each line 1,500 px after the
 * one before, the shrine 1,150 px past the last), walked at the bots' pace (245 px/s, the lead's page plays), each line pushed as the
 * engine says it (when he reaches its x). On a fresh save a wayside story aside of the game's own is said at the stretch's start (World
 * 3's 'near' aside, 3-4: "He thanks the glowworm..." held Pokey's line 7 s, and the pair after it fell behind until Dot's last was
 * queued at the shrine and lost, the lead's fresh-save trace on 717888b01).
 */
test('3. the level\'s closing lines behind a wayside aside: each comes up at its spot (within 600 px) and the last before he is at the exit', () => {
  const q = phoneQueue();
  const SPOT = { aside: 20160, top: 20390, hurry: 21900, them: 23400, exit: 24550 };
  const aside: GuideLine = { key: 'story:L', text: 'He thanks the glowworm. It glows brighter and pretends it didn\'t.', kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 };
  const top = { ...LAID('They were humming it the whole time.'), who: 'Pokey' as const };
  const hurry = { ...LAID("I didn't hurry once."), who: 'Pokey' as const };
  const them = LAID('That was YOU? I thought it was them.');
  const x0 = 19900, speed = 245;
  const xAt = (t: number) => x0 + ((t - T0) / 1000) * speed;
  const tAt = (x: number) => T0 + ((x - x0) / speed) * 1000;
  const rows = run(q, T0, tAt(SPOT.exit), [[tAt(SPOT.aside), aside], [tAt(SPOT.top), top], [tAt(SPOT.hurry), hurry], [tAt(SPOT.them), them]]);
  for (const [name, l] of [['top', top], ['hurry', hurry], ['them', them]] as const) {
    const at = firstStart(rows, l.key);
    assert.ok(at >= 0, `${name}: on screen before the exit (x${SPOT.exit})`);
    const lag = Math.round(xAt(at) - SPOT[name]);
    assert.ok(lag <= 600, `${name}: on screen at x${Math.round(xAt(at))}, ${lag} px past its spot x${SPOT[name]}`);
  }
});

test('3. what the clear card waits for at the door (GuideQueue.ownPending, DotGuide.tsx -> engine.linesHold): a level line still to be said or not yet read, nothing else', () => {
  const q = phoneQueue();
  const own = LAID(), tip = PLAIN_TIP();
  assert.equal(q.ownPending(T0), false, 'nothing queued: nothing to wait for');
  q.push(tip, T0);
  q.tick(T0, ENV);
  assert.equal(q.ownPending(T0 + 100), false, 'a general tip up: the clear card does not wait for it');
  q.push(own, T0 + 200);
  assert.equal(q.ownPending(T0 + 200), true, 'the level\'s line waiting: it waits');
  run(q, T0 + 200, T0 + GUIDE.minShowMs + 100, []);
  assert.equal(q.cur?.line.key, own.key, 'it came in over the tip');
  const up = q.cur!.startedAt;
  assert.equal(q.ownPending(up + readMs(own.text) - 50), true, 'up, not yet read: it waits');
  assert.equal(q.ownPending(up + readMs(own.text) + 50), false, 'read: the clear card comes (the line is still up; the shrine does not hold for its 3x)');
  const old = phoneQueue();
  old.push({ key: 'x', text: 'A plain line that holds the screen.', kind: 'must', who: 'Dot', source: 'engine' }, T0);
  old.tick(T0, ENV);
  old.push(own, T0 + 100);
  assert.equal(old.ownPending(T0 + 100 + 60000 + 1), false, 'a level line waiting past its wait (old news) is not waited for');
});

// ─────────────────────────── found on the page (the head's first plays, 3-4 kid Easy sideways, lessons off) ───────────────────────────

test('1. the level\'s card, read and left unread, gives way to the level\'s next line (not its 3x): 3-4\'s "Ooh" card held "Stand still" 15 s', () => {
  const q = phoneQueue();
  const first = OWN_TEACH('Ooh. They hum when you bump them.'), next = OWN_TEACH("Stand still. They'll show you the tune.");
  const rows = run(q, T0, T0 + 40000, [[T0, first], [T0 + 2000, next]]);
  const at = firstStart(rows, next.key);
  assert.ok(at >= T0 + readMs(first.text) && at <= T0 + readMs(first.text) + 1000, `the next level line at ${at - T0} ms (the first reads in ${readMs(first.text)}, its unread 3x is ${FADE_K * readMs(first.text)})`);
});

test('1. on the phone a general card not yet on screen (Dot still flying in) has not been seen: the level\'s line takes its place at once, and it comes right after, unseen', () => {
  const q = phoneQueue();
  q.seesScreen = true;
  const dark: GuideLine = { key: 'dark', text: 'So dark. Follow the fireflies.', kind: 'info', who: 'Dot', source: 'engine' };
  const own = OWN_TEACH('Ooh. They hum when you bump them.');
  const rows: Row[] = [];
  // (as DotGuide.tsx: the card is on screen 600 ms after it starts, when she lands)
  const shownAt = new Map<number, number>();
  for (let t = T0; t <= T0 + 30000; t += STEP) {
    if (Math.abs(t - T0) < 1) q.push(dark, t);
    if (Math.abs(t - (T0 + 300)) < STEP / 2) q.push(own, t);
    q.tick(t, ENV);
    for (const ev of q.drain()) { rows.push({ t: Math.round(t), type: ev.type, key: ev.show.line.key }); if (ev.type === 'start') shownAt.set(ev.show.n, t + 600); }
    const c = q.cur;
    if (c && !c.onScreen && t >= (shownAt.get(c.n) ?? Infinity)) q.onScreen(t);
  }
  const at = firstStart(rows, own.key);
  assert.ok(at >= T0 + 300 && at <= T0 + 300 + STEP + 1, `the level's line started ${at - T0 - 300} ms after it was said (the dark card was not yet on screen)`);
  assert.deepEqual(startKeys(rows), ['dark', own.key, 'dark'], 'the dark card, never seen, comes right after it');
});

test('1. the tap\'s lesson rode on a card the level\'s line came in over: the next card that waits to be read carries it', async () => {
  const { TAP_HINT } = await import('./dotGuide.ts');
  const q = phoneQueue();
  q.tapHint = true;
  const card = FERN_CARD(), own = LAID();
  q.push(card, T0);
  q.tick(T0, ENV);
  assert.equal(q.cur?.hint, TAP_HINT, 'the first card carries the tap\'s lesson');
  q.push(own, T0 + 2000);
  q.tick(T0 + 2000, ENV);
  assert.equal(q.cur?.line.key, own.key, 'the level\'s line came in over it');
  assert.equal(q.cur?.hint, TAP_HINT, 'and carries the tap\'s lesson now');
});

test('1. the level\'s own warning (a must), read and left unread, gives way to the level\'s next line too (3-3 on the page: "I\'m not hiding..." waited 19 s behind the warning card\'s 3x); the game\'s own must cards stay as they were (storySeen.test)', () => {
  const q = phoneQueue();
  const must = engineGuideLine('When it walks, we walk. When it stops, we freeze.', '9-9', { dot: true, warn: true })!;
  const own = LAID("I'm not hiding. I'm keeping you warm.");
  assert.deepEqual([must.kind, must.stageWarn], ['must', true], 'the level\'s warning is a must, and the level\'s own line');
  const rows = run(q, T0, T0 + 40000, [[T0, must], [T0 + 1500, own]]);
  const at = firstStart(rows, own.key);
  assert.ok(at >= T0 + readMs(must.text) && at <= T0 + readMs(must.text) + 1000, `the level's line at ${at - T0} ms (the warning reads in ${readMs(must.text)}; its unread 3x is ${FADE_K * readMs(must.text)})`);
});
