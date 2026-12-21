// A stage's own TEACH line (P13 11-12, the lead's ruling): its data says so (StageHint.teach), and Dot's queue then (a) lets it wait for
// a clear moment and keeps it up its full reading time, never cut by a stock lesson; (b) a stock foe lesson leaves an animal under a set
// drop trap to that line. 1-3's trap tip was cut after 1.5 s by "Tap to punch it when it's close." (a stock lesson fired by the sleeping
// snake under the first hive), or held back until it was old news: most first-timer bots never saw it. No stage id here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GuideQueue, CALM, GUIDE, TIPS_GAP_MS, readMs, type GuideLine, type TickEnv } from './dotGuide.ts';
import { TEACH_WAIT_MS, engineGuideLine } from './dotLines.ts';
import { lessonDotLine, pickLesson, type LessonScene } from './lessons.ts';
import { scares } from './dropTrap.ts';

const TIP = 'Shake the vine by the branch and the hive drops on whoever sleeps under it.';
const env = (): TickEnv => ({ danger: false, moveCount: () => 0 });
/** a calm queue (Worlds 1-4), the tip from the engine at 9 s, the stock foe lesson 2 s after it; what is up, every 100 ms, to 40 s */
function run(teach: boolean): Array<string | null> {
  const q = new GuideQueue(true);
  const tip = engineGuideLine(TIP, '9-9', { dot: true, ms: 3600, teach })!;
  const foe = lessonDotLine('foe', 'screen', false) as GuideLine;
  const out: Array<string | null> = [];
  for (let t = 0; t <= 40000; t += 100) {
    if (t === 9000) q.push(tip, t);
    if (t === 11000) q.push(foe, t);
    out.push(q.tick(t, env())?.line.key ?? null);
  }
  return out;
}
const upFor = (keys: Array<string | null>, key: string) => keys.filter((k) => k === key).length * 100;

test('the data makes it a teach line that may wait a minute for a clear moment; without it, a plain line, old news in 9 s', () => {
  const t = engineGuideLine(TIP, '9-9', { dot: true, ms: 3600, teach: true })!;
  assert.equal(t.kind, 'teach');
  assert.equal(t.waitMs, TEACH_WAIT_MS);
  assert.equal(t.soon, true, 'it skips the calm gap: it belongs to the beat just ahead');
  const i = engineGuideLine(TIP, '9-9', { dot: true, ms: 3600 })!;
  assert.equal(i.kind, 'info');
});

test('a teach line stays its full reading time: the stock lesson that comes 2 s later waits behind it, never cuts it', () => {
  const key = engineGuideLine(TIP, '9-9', { dot: true })!.key;
  const teach = run(true);
  assert.ok(upFor(teach, key) >= readMs(TIP), `up ${upFor(teach, key)} ms, its reading time ${readMs(TIP)}`);
  assert.ok(teach.lastIndexOf(key) < teach.indexOf(lessonDotLine('foe', 'screen', false)!.key), 'the stock lesson after it');
  // (the planted contrast: the same words as a plain line are cut by the lesson once up its 1.5 s minimum)
  assert.ok(upFor(run(false), key) < readMs(TIP), 'a plain line is cut short: the defect');
});

// (ENG-DQ, the lead's ruling 10:22 AM 12-10: the level's own line comes in over a general card, a lesson's too, once that card has had its
//  1.5 s minimum; a first-time lesson so cut comes back once, right after. Before: it waited the lesson's whole reading time)
// (ENG-DOTQ, the lead's GO 12-19 11:50 AM: the level's NEW line comes in AT ONCE, the 1.5 s floor is gone; the lesson still comes back once)
test('a teach line comes in at once over a lesson, not after its 1.5 s minimum nor Tips\' 30 s gap: it belongs to the beat just ahead; the lesson comes back once after it', () => {
  // (the "Tips" setting, the default: only a first-time hazard about to hit, a first move or a new thing's first line skip its gap)
  const q = new GuideQueue(true, TIPS_GAP_MS);
  // (a line it may not cut: a lesson's teach line, up its reading time; Tips holds anything else 30 s after it)
  const first: GuideLine = { key: 'first', text: 'Slide your thumb up to climb.', kind: 'teach', who: 'Dot', source: 'lesson' };
  const tip = engineGuideLine(TIP, '9-9', { dot: true, teach: true })!;
  let at = -1;
  const ups: string[] = [];
  for (let t = CALM.startMs; t <= 60000; t += 100) {
    if (t === CALM.startMs) q.push(first, t);
    if (t === CALM.startMs + 500) q.push(tip, t);
    const k = q.tick(t, env())?.line.key;
    if (k === tip.key && at < 0) at = t;
    if (k && k !== ups[ups.length - 1]) ups.push(k);
  }
  assert.ok(at >= CALM.startMs + 500 && at <= CALM.startMs + 500 + 100, `said at ${at} ms: at once (${CALM.startMs + 500}), not at the lesson's minimum (${CALM.startMs + GUIDE.minShowMs}) nor ${CALM.startMs + TIPS_GAP_MS}`);
  assert.deepEqual(ups, ['first', tip.key, 'first'], 'and the lesson comes back once, right after it');
});

test('a stage teach line comes in over a stock information line (the flag\'s card) once that has had its minimum time', () => {
  for (const teach of [true, false]) {
    const q = new GuideQueue(true, TIPS_GAP_MS);
    const flag: GuideLine = { key: 'lesson:checkpoint', text: 'A flag! Fall, and you start again here.', kind: 'info', who: 'Dot', source: 'lesson' };
    const tip = engineGuideLine(TIP, '9-9', { dot: true, teach })!;
    let at = -1;
    for (let t = CALM.startMs; t <= 30000 && at < 0; t += 100) {
      if (t === CALM.startMs) q.push(flag, t);
      if (t === CALM.startMs + 500) q.push(tip, t);
      if (q.tick(t, env())?.line.key === tip.key) at = t;
    }
    if (teach) assert.ok(at >= 0 && at - CALM.startMs <= 1600, `the teach line at ${at - CALM.startMs} ms after the card: in at its minimum time`);
    else assert.ok(at < 0 || at - CALM.startMs >= readMs(flag.text), 'a plain line waits the card out (or is dropped)');
  }
});

test('a teach line waits through a long line already up, where a plain line would be dropped as old news', () => {
  for (const teach of [true, false]) {
    const q = new GuideQueue(true);
    const tip = engineGuideLine(TIP, '9-9', { dot: true, teach })!;
    // (a long story exchange holds the screen: a scene line up its reading time, then the tip's turn)
    const long: GuideLine = { key: 'long', text: 'One. Two. Three. Four. Five. Six. Seven. Eight. Nine. Ten. Eleven. Twelve. Thirteen. Fourteen. Fifteen. Sixteen. Seventeen. Eighteen. Nineteen. Twenty. Twenty-one.', kind: 'must', who: 'Dot', source: 'engine' };
    let shown = false;
    for (let t = CALM.startMs; t <= 60000; t += 100) {
      if (t === CALM.startMs) q.push(long, t);
      if (t === CALM.startMs + 200) q.push(tip, t);
      if (q.tick(t, env())?.line.key === tip.key) shown = true;
    }
    assert.equal(shown, teach, teach ? 'the teach line is said once the screen is clear' : 'the plain line went unsaid');
  }
});

test('the stock foe lesson leaves an animal under a set drop trap to the stage\'s own teach line, and comes at a bare one', () => {
  const trap = { id: 1, kind: 'vine' as const, load: 'hive' as const, x: 560, y: 500, loadX: 820, loadY: 290, landY: 500 };
  const set = { post: trap, phase: 'set' };
  const ownTeach = (e: { x: number; y: number }) => set.phase === 'set' && scares(trap, e.x, e.y);
  const scene = (snakeX: number, withTeach: boolean): LessonScene => ({
    px: snakeX - 150, py: 500, view: { x0: snakeX - 400, x1: snakeX + 400, y0: 100, y1: 700 },
    enemies: [{ type: 'snake', x: snakeX, y: 486, defeated: false }], collectibles: [], vines: [], platforms: [], checkpoints: [], rivers: [],
    ...(withTeach ? { ownTeach } : {}),
  });
  assert.equal(pickLesson(scene(820, false), new Set()), 'foe', 'without the rule: the stock lesson at the trapped sleeper (the defect)');
  assert.equal(pickLesson(scene(820, true), new Set()), null, 'the snake under the hive is the trap tip\'s');
  assert.equal(pickLesson(scene(1400, true), new Set()), 'foe', 'a bare snake, no trap over it: the stock lesson as before');
  set.phase = 'down';
  assert.equal(pickLesson(scene(820, true), new Set()), 'foe', 'a trap already sprung covers nothing');
});

test('a stage teach line passes Dot\'s setting on Tips (Normal\'s default) and Help; Quiet stays quiet (D12, 11-12)', async () => {
  const { helpAllows } = await import('./dotGuideHelp.ts');
  const tip = engineGuideLine(TIP, '9-9', { dot: true, teach: true })!;
  const plain = engineGuideLine(TIP, '9-9', { dot: true })!;
  assert.equal(helpAllows(tip, 'reminders', new Set()), true, 'Tips: said');
  assert.equal(helpAllows(tip, 'teach', new Set()), true, 'Help: said');
  assert.equal(helpAllows(tip, 'quiet', new Set()), false, 'Quiet: not');
  assert.equal(helpAllows(plain, 'reminders', new Set()), false, 'the same words as a plain stage line stay chatter on Tips');
});

test("no fight lesson is about an animal laid under a want (Enemy.kitWant), calmed or not; the same animal bare still gets its lesson (ENG-CAM39 job 5)", () => {
  // (3-9's cub: a jaguar (lessons.ts TOUGH) under its want, on its bough ahead of him)
  const scene = (kitWant?: string): LessonScene => ({
    px: 14770, py: 860, view: { x0: 14350, x1: 15520, y0: 400, y1: 1100 },
    enemies: [{ type: 'jaguar', x: 14880, y: 836, defeated: false, ...(kitWant ? { kitWant } : {}) }], collectibles: [], vines: [], platforms: [], checkpoints: [], rivers: [],
  });
  assert.equal(pickLesson(scene('cub'), new Set(['foe'])), null, 'the cub under its want: not "Big ones take several hits"');
  assert.equal(pickLesson(scene('cub'), new Set()), null, 'nor the first foe lesson');
  assert.equal(pickLesson(scene(), new Set(['foe'])), 'tough', 'a bare jaguar: its lesson as before');
});

test('job 8: a lesson about a thing with a place carries its x (the flag); queued behind a story line, he walks 1,000 px past the flag: never said; still near it: said', async () => {
  const lessons = (await import('./lessons.ts')) as unknown as { lessonPickedAt?: () => number | undefined; pickLesson: typeof pickLesson; lessonDotLine: typeof lessonDotLine };
  const { thingBehind } = await import('./dotBehind.ts');
  const { GuideQueue: Q } = await import('./dotGuide.ts');
  const flag = 2200;
  const scene: LessonScene = {
    px: flag + 60, py: 1070, view: { x0: flag - 400, x1: flag + 800, y0: 600, y1: 1200 },
    enemies: [], collectibles: [], vines: [], platforms: [], checkpoints: [{ x: flag, y: 1070, reached: true }], rivers: [],
  };
  assert.equal(lessons.pickLesson(scene, new Set()), 'checkpoint');
  assert.equal(typeof lessons.lessonPickedAt, 'function', 'lessons.ts says where the picked lesson\'s thing stands (lessonPickedAt)');
  assert.equal(lessons.lessonPickedAt!(), flag, 'the flag\'s x');
  for (const walked of [1000, 0]) {
    const q = new Q(true);
    q.readDone = true;
    const story: GuideLine = { key: 'engine:More room for us.', text: 'More room for us. And more, and more, and more, and more, and more.', kind: 'story', who: 'Pokey', source: 'story', laid: true, waitMs: 30000 };
    const l = { ...lessons.lessonDotLine('checkpoint')!, pastX: lessons.lessonPickedAt!() };
    q.push(story, 0);
    let t = 0;
    for (; t < 20000 && !q.cur; t += 100) q.tick(t, { danger: false, moveCount: () => 0 });
    q.push(l, t + 100);
    const view = { px: flag + 60, pw: 56, travel: 'right' as const };
    let said = false;
    for (let u = t + 200; u < t + 60000; u += 100) {
      view.px = flag + 60 + Math.min(walked, ((u - t - 200) / 1000) * 280);
      const sh = q.tick(u, { danger: false, moveCount: () => 0, behind: (g: GuideLine) => g.pastX !== undefined && thingBehind(g.pastX, view) });
      if (sh?.line.key === l.key || q.cur?.line.key === l.key) said = true;
    }
    assert.equal(said, walked === 0, walked ? 'walked 1,000 px past the flag: never said' : 'still near the flag: said');
  }
});

test("job 8, 'taught' means SHOWN: the rope lesson picked at a hook while a card is up, dropped unseen as he walks 500 px on, is handed back; the next rope teaches it", async () => {
  const { thingBehind } = await import('./dotBehind.ts');
  const { GameEngine } = await import('./engine.ts');
  const { lessonOfLine } = await import('./lessons.ts');
  const hook = 3760;
  const q = new GuideQueue(true) as GuideQueue & { takeDropped?: () => GuideLine[] };
  q.readDone = true;
  const card: GuideLine = { key: "engine:Look! It's copying you.", text: "Look! It's copying you. And so on, and so on, and so on, and so on.", kind: 'story', who: 'Dot', source: 'story', laid: true, waitMs: 30000 };
  q.push(card, 0);
  let t = 0;
  for (; t < 20000 && !q.cur; t += 100) q.tick(t, { danger: false, moveCount: () => 0 });
  const rope = { ...lessonDotLine('rope')!, pastX: hook };
  q.push(rope, t + 100);
  const view = { px: hook, pw: 56, travel: 'right' as const };
  let said = false;
  const dropped: GuideLine[] = [];
  for (let u = t + 200; u < t + 20000; u += 100) {
    view.px = hook + Math.min(1500, ((u - t - 200) / 1000) * 280);
    const sh = q.tick(u, { danger: false, moveCount: () => 0, behind: (g: GuideLine) => g.pastX !== undefined && thingBehind(g.pastX, view) });
    if (sh?.line.key === rope.key || q.cur?.line.key === rope.key) said = true;
    assert.equal(typeof q.takeDropped, 'function', 'the queue hands over the lines it dropped unseen (takeDropped)');
    dropped.push(...q.takeDropped!());
  }
  assert.equal(said, false, 'past the hook before the card was done: never shown');
  assert.deepEqual(dropped.map((l) => lessonOfLine(l)), ['rope'], 'handed back: the rope lesson, untaught');
  // (the engine: not seen any more, so the next rope teaches it)
  const eng = { lessonSeen: new Set(['rope']), lessonWaiting: null } as unknown as { lessonSeen: Set<string> };
  (GameEngine.prototype as unknown as { lessonUntaught(this: unknown, id: string): void }).lessonUntaught.call(eng, 'rope');
  const scene: LessonScene = {
    px: 5800, py: 1070, view: { x0: 5400, x1: 6600, y0: 600, y1: 1200 }, enemies: [], collectibles: [], vines: [], platforms: [], checkpoints: [], rivers: [],
    ropes: [{ x0: 5900, g0: 1070, x1: 6400, g1: 890 }] as never,
  };
  assert.equal(pickLesson(scene, eng.lessonSeen as never), 'rope', 'at the real rope it is picked again');
});

test("job 8: a lesson SHOWN is never handed back, even if it is cut and then dropped as he walks on: it was taught", () => {
  const q = new GuideQueue(true) as GuideQueue & { takeDropped?: () => GuideLine[] };
  q.readDone = true;
  const rope = { ...lessonDotLine('rope')!, pastX: 3760 };
  q.push(rope, 0);
  let t = 0;
  for (; t < 20000 && !q.cur; t += 100) q.tick(t, { danger: false, moveCount: () => 0 });
  assert.equal(q.cur?.line.key, rope.key, 'shown');
  // (a warning cuts in over it; it waits to be said again; he walks far on: dropped)
  q.push({ key: 'warn', text: 'Watch out!', kind: 'danger', who: 'Dot', source: 'engine' }, t + 2000);
  const dropped: GuideLine[] = [];
  for (let u = t + 2100; u < t + 30000; u += 100) {
    q.tick(u, { danger: false, moveCount: () => 0, behind: () => true });
    assert.equal(typeof q.takeDropped, 'function');
    dropped.push(...q.takeDropped!());
  }
  assert.ok(!dropped.some((l) => l.key === rope.key), 'a lesson already shown is never handed back');
});

test("job 9b, in this order: hanging on the root, the rope lesson is not picked and one waiting is stale (dropped unseen); the rope he hung on is not taught at; the next rope is", async () => {
  const lessons = (await import('./lessons.ts')) as unknown as { ropesToTeach?: <R extends { id: number }>(r: readonly R[], hung: ReadonlySet<number>) => R[]; lessonStale: (id: string, s: unknown) => boolean };
  const root = { id: 7, x0: 18570, g0: 1070, x1: 19110, g1: 1070 };
  const next = { id: 8, x0: 21000, g0: 1070, x1: 21400, g1: 1070 };
  const at = (px: number, hanging: boolean, ropes: unknown[]): LessonScene => ({
    px, py: 1070, hanging, view: { x0: px - 400, x1: px + 800, y0: 600, y1: 1200 }, enemies: [], collectibles: [], vines: [], platforms: [], checkpoints: [], rivers: [], ropes: ropes as never,
  } as LessonScene);
  // (1) he hangs on the root: not picked, and a rope lesson waiting is stale
  assert.notEqual(pickLesson(at(18620, true, [root]), new Set()), 'rope', 'hanging on it: not picked');
  assert.equal(lessons.lessonStale('rope', { enemies: [], collectibles: [], hp: 5, maxHp: 5, hanging: true }), true, 'a waiting rope lesson is stale while he hangs');
  // (2) he let go by the same root: it is one he has used, not taught at
  assert.equal(typeof lessons.ropesToTeach, 'function', 'lessons.ts leaves out the ropes he has hung on (ropesToTeach)');
  const left = lessons.ropesToTeach!([root, next], new Set([7]));
  assert.notEqual(pickLesson(at(18620, false, left), new Set()), 'rope', 'off the root he used: not taught there');
  // (3) the next rope teaches it
  assert.equal(pickLesson(at(20900, false, left), new Set()), 'rope', 'at the next rope: taught');
});

test("job 9b: a rope lesson card that comes up as he grabs the rope ends at once and, up under its minimum time, is handed back unseen", () => {
  const q = new GuideQueue(true) as GuideQueue & { takeDropped?: () => GuideLine[] };
  q.readDone = true;
  const rope = lessonDotLine('rope')!;
  q.push(rope, 0);
  let t = 0;
  for (; t < 20000 && !q.cur; t += 100) q.tick(t, { danger: false, moveCount: () => 0 });
  assert.equal(q.cur?.line.key, rope.key, 'up');
  // (he grabs the root 300 ms later: the lesson is stale)
  q.tick(t + 300, { danger: false, moveCount: () => 0, stale: (l: GuideLine) => l.key === rope.key });
  assert.notEqual(q.cur?.line.key, rope.key, 'it ends at once');
  assert.equal(typeof q.takeDropped, 'function');
  assert.ok(q.takeDropped!().some((l) => l.key === rope.key), 'up under its minimum time: handed back unseen');
});
