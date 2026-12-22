/**
 * ENG-W4MID (the lead 12-20): the engine reads Pokey's middle as his x, never x + width / 2 (heroPoint.ts: heroSprite.ts draws him round
 * his x, and his feet are his y). Readers that took x + width / 2 read a point 22 px ahead of him:
 *   the breath watch (2-2's breathing rows were aimed and their arrivals noted from there: breathAim.ts; KEPT there on purpose,
 *   ENG-BREATH, through heroPoint.ts breathFrom: the live game's read that BREATH_AIM was proven on),
 *   the HUD's pickup flight (heroScreenPoint), and the drum's doubling, the water sign's rattle, the water drawn over him in a zone, the
 *   camera's chase lead, the off-screen thing marks, the slide overlay and Meeca's thought-box keep-out (drawn or heard, not played).
 * And the page's findTarget (dotGuidePerch.ts): its cx ranks which target Dot points at (drawn); its decision callers (the tip queue's
 * `gone`, the struggle help) read only whether a target is found, which does not depend on the read: pinned by the last test here.
 * The real engine on 2-2, and a source check
 * that no engine.ts reader adds his half-width to his x or his height to his feet, but for the three the lead put in the next engine job
 * (kick reach, heart-fall gap, tip band: they decide play on about 40 stages and move 1-1's tier calibration; ENG-W4MID REPORT).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { PHYS } from './physics.ts';
import { breathFrom, heroMid } from './heroPoint.ts';

type Eng = {
  player: { x: number; y: number; width: number };
  platforms: Array<{ x: number; y: number; pad?: { by?: string; on?: string; bar?: unknown } }>;
  camera: { x: number; y: number };
  zoom: number;
  viewCssW: number;
  dotRun: unknown;
  checkpoint: { x: number; y: number };
  breathWatch: Array<{ mark: number; soonest: number }>;
  heroScreenPoint(): { x: number; y: number } | null;
  respawnAtCheckpoint(reason: string, take?: boolean, note?: boolean): void;
};

test("the HUD's pickup flight starts at his middle (his x), not 22 px ahead of it", () => {
  const e = new RealPlay('2-2', 1).e as unknown as Eng;
  e.viewCssW = 412;
  e.camera.x = 0;
  e.camera.y = 0;
  e.zoom = 1;
  e.dotRun = null;
  const at = e.heroScreenPoint();
  assert.ok(at);
  assert.equal(at.x, e.player.x);
});

// ENG-BREATH (the lead's ruling for readers that decide play, 12-21): the breath watch is the ONE engine reader kept on the live game's
// point, half his width AHEAD of his middle (heroPoint.ts breathFrom), on purpose: BREATH_AIM was proven on it, and moved onto his middle
// (ENG-W4MID) the breath toy (tools/inspect/padRide.test.ts, FIX-284) went 26/27. PLANTED: either reader back on heroMid is red here.
test("2-2's breathing rows are aimed from the live game's point (x + width / 2: heroPoint.ts breathFrom), not his middle", () => {
  const e = new RealPlay('2-2', 1).e as unknown as Eng;
  const rows = e.platforms.filter((q) => q.pad?.by === 'beat' && q.pad.on !== 'bites' && !q.pad.bar).sort((a, b) => a.x - b.x);
  assert.ok(rows.length, '2-2 has breathing rows');
  e.checkpoint = { x: rows[0].x - 300, y: rows[0].y };
  e.respawnAtCheckpoint('pit', false, false);
  assert.ok(e.breathWatch.length, 'rows ahead are watched');
  const from = e.player.x + e.player.width / 2;
  assert.equal(breathFrom(e.player), from, 'breathFrom is x + width / 2');
  assert.ok(from - heroMid(e.player) > 20, 'breathFrom is ahead of his middle (22 px)');
  for (const w of e.breathWatch) assert.ok(Math.abs(w.soonest - Math.max(0, w.mark - from) / PHYS.maxRun) < 1e-9, `row at mark ${w.mark}: soonest ${w.soonest} from x + width / 2 = ${from}`);
});

test("2-2's breathing row notes his arrival when x + width / 2 reaches its mark (his middle still 22 px short of it)", () => {
  const r = new RealPlay('2-2', 1);
  const e = r.e as unknown as Eng;
  const rows = e.platforms.filter((q) => q.pad?.by === 'beat' && q.pad.on !== 'bites' && !q.pad.bar).sort((a, b) => a.x - b.x);
  e.checkpoint = { x: rows[0].x - 300, y: rows[0].y };
  e.respawnAtCheckpoint('pit', false, false);
  const w = [...e.breathWatch].sort((a, b) => a.mark - b.mark)[0];
  assert.ok(w, 'the nearest row is watched');
  // (his middle 12 px short of the mark: x + width / 2 is 10 px past it)
  e.player.x = w.mark - 12;
  r.frame();
  assert.ok(heroMid(e.player) < w.mark, `his middle ${heroMid(e.player)} is still short of the mark ${w.mark}`);
  assert.ok(!e.breathWatch.some((q) => q.mark === w.mark), `the row at mark ${w.mark} noted him arrived (breathFrom ${breathFrom(e.player)})`);
});

test('the breath watch is the one engine reader on breathFrom, and both of its readers use it (listed by name)', () => {
  const src = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  const uses = src.split('\n').filter((l) => l.includes('breathFrom(')).map((l) => l.trim());
  assert.deepEqual(uses, [
    'if (this.breathWatch.length) this.breathWatch = noteArrivals(this.breathWatch, breathFrom(this.player), this.clock.time(), this.breathLags);',
    'this.breathWatch = aimBreaths(this.platforms, breathFrom(p), this.clock.time(), PHYS.maxRun, this.clock, this.breathLags);',
  ], 'breathFrom (heroPoint.ts) is read by the breath watch\'s two readers and nothing else: a new reader of him uses heroMid');
});

test('no engine.ts reader adds half his width to his x or his height to his feet (ENG-MIDPLAY moved the last four: the kick reach, the heart-fall gap, the tip band and the chase lead)', () => {
  const lines = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8').split('\n');
  const known = new Map<string, number>([
  ]);
  const read = /\b(this\.player|p)\.x \+ (this\.player|p)\.width\b(?!\s*\*)|\b(this\.player|p)\.y \+ (this\.player|p)\.height\b(?!\s*\*)/;
  const found: string[] = [];
  lines.forEach((l, i) => {
    const m = l.match(read);
    if (!m) return;
    if (!l.includes('this.player.')) {
      // (a `p` is him only where the method set p = this.player)
      let j = i;
      while (j > 0 && !/^\s*(const|let) p = /.test(lines[j]) && !/^  (private |public |protected )?[a-zA-Z]+\(/.test(lines[j])) j--;
      if (!/(const|let) p = this\.player\b/.test(lines[j])) return;
    }
    const t = l.trim();
    const left = known.get(t);
    if (left) known.set(t, left - 1);
    else found.push(`engine.ts:${i + 1} ${t.slice(0, 120)}`);
  });
  assert.deepEqual(found, [], 'his middle is his x (heroPoint.ts heroMid), his feet his y (heroFeet)');
});

// ENG-BREATH audit (the lead 12-21): ENG-W4MID moved dotGuidePerch.ts findTarget's cx onto his middle and called it "draw only". It has
// DECISION callers too: the tip queue's `gone` (DotGuide.tsx and tools/inspect/firsttimer.ts: trunk, vine, rope, log, foe) and the struggle
// help's way on (DotGuide.tsx: trunk, vine, ledge). Those read only WHETHER a target is found, and for those topics that never depends on
// where he is read from (cx ranks the candidates, which is drawing). Pinned here on the real engine's view: a filter on cx added to one of
// those topics turns this red (PLANTED), and then the decision has moved off the live game's read (px + pw / 2) and needs the lead.
test("findTarget's found-or-not, which the tip queue and the struggle help decide on, is the same from his middle and from px + pw / 2", async () => {
  const { findTarget } = await import('./dotGuidePerch.ts');
  const { emptyGuideView } = await import('./dotGuideView.ts');
  const DECIDE = ['trunk', 'vine', 'rope', 'log', 'foe', 'ledge'] as const;
  const seen = new Map<string, number>();
  const bad: string[] = [];
  // (stages picked by a probe of every live stage, layout 1, a view every 157 px: 1-7, 3-4, 5-4 and 8-5 between them find trunk, vine,
  //  rope, foe and ledge; no stage finds a log there, so log rides on the code's own reading: its filter has no cx either)
  for (const id of ['1-7', '3-4', '5-4', '8-5']) {
    const r = new RealPlay(id, 1);
    const e = r.e as unknown as Eng & { guideView(o: object): Parameters<typeof findTarget>[1]; viewCssH: number; currentStage: { config: { levelWidth: number } } };
    e.viewCssW = 412;
    e.viewCssH = 915;
    e.zoom = 1;
    const W = e.currentStage.config.levelWidth;
    // (every 157 px, and 11 px either side of every thing a decision topic can find: a read 22 px off differs only in that band)
    e.camera.x = 0;
    e.viewCssW = W + 1000;
    const all = e.guideView(emptyGuideView()) as unknown as { vines: Array<{ x: number }>; enemies: Array<{ x: number }>; ropes: Array<{ x0: number; x1: number }> };
    const things = [...all.vines.map((q) => q.x), ...all.enemies.map((q) => q.x), ...all.ropes.flatMap((q) => [q.x0 + 20, q.x1 - 20])];
    e.viewCssW = 412;
    const xs: number[] = [];
    for (let x = 200; x < W; x += 157) xs.push(x);
    for (const t of things) xs.push(t - 11, t + 11);
    for (const x of xs) {
      for (const face of [1, -1] as const) {
        e.player.x = x;
        e.camera.x = x - 206;
        const v = e.guideView(emptyGuideView());
        (v as { facing: number }).facing = face;
        const ahead = { ...v, px: v.px + v.pw / 2 };
        for (const t of DECIDE) {
          const a = !!findTarget(t, v), b = !!findTarget(t, ahead);
          if (a) seen.set(t, (seen.get(t) ?? 0) + 1);
          if (a !== b) bad.push(`${id} x ${x} facing ${face} ${t}: from his middle ${a}, from px + pw / 2 ${b}`);
        }
      }
    }
  }
  assert.deepEqual(bad, [], 'a decision topic found from one read and not the other');
  // (the check has teeth only where targets are found: every decision topic but log is found somewhere on these four stages)
  for (const t of ['trunk', 'vine', 'rope', 'foe', 'ledge']) assert.ok((seen.get(t) ?? 0) > 0, `${t} is found somewhere (${[...seen].join(', ')})`);
});

// (the lead 12-21, with the test above) findTarget's gap and water cases DO read cx (`(edge - cx) * f < 20`: only an edge ahead of him).
// Every caller that asks for gap or water only DRAWS: DotGuide.tsx planFor (where Dot flies, perches and points for a line) and its
// re-target while a line shows. The callers that DECIDE ask only for fixed topics: the tip queue's `gone` (DotGuide.tsx, and the bots'
// copy in tools/inspect/firsttimer.ts) for GONE_TOPICS, and the struggle help (DotGuide.tsx) for trunk, vine, ledge. Every call is listed
// here by its line; a new call, or gap or water in a decision's topics, is red: then that decision reads cx and needs the lead.
test("every findTarget caller is listed: the ones that decide never ask for gap or water (whose filter reads where he is)", () => {
  const root = new URL('../../', import.meta.url);
  const known = new Map<string, string>([
    ['src/components/dot/DotGuide.tsx gone = (l: GuideLine): boolean => !!l.topic && GONE_TOPICS.has(l.topic) && !findTarget(l.topic, this.view);', 'decides: GONE_TOPICS'],
    ['src/components/dot/DotGuide.tsx const target = l.at ? { x: l.at.x, y: l.at.y, r: 30 } : findTarget(l.topic, v);', 'draws: planFor'],
    ['src/components/dot/DotGuide.tsx const t2 = findTarget(p.topic, v);', 'draws: the re-target'],
    ["src/components/dot/DotGuide.tsx const tp: TopicId | undefined = findTarget('trunk', v) ? 'trunk' : findTarget('vine', v) ? 'vine' : findTarget('ledge', v) ? 'ledge' : undefined;", 'decides: trunk, vine, ledge'],
    ['tools/inspect/firsttimer.ts this.queue.tick(this.clock, { danger, hold: t < 1, moveCount: (m) => this.moves.count(m), swinging: v.swinging, gone: (l) => !!l.topic && GONE_TOPICS.has(l.topic) && !findTarget(l.topic, v), px: v.px });', 'decides: GONE_TOPICS'],
  ]);
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const d of fs.readdirSync(new URL(dir, root), { withFileTypes: true })) {
      const rel = `${dir}${d.name}`;
      if (d.isDirectory()) { if (d.name !== 'node_modules') walk(`${rel}/`); }
      else if (/\.tsx?$/.test(d.name) && !/\.test\.tsx?$/.test(d.name)) files.push(rel);
    }
  };
  walk('src/');
  walk('tools/');
  const found: string[] = [];
  const left = new Set(known.keys());
  for (const f of files) {
    fs.readFileSync(new URL(f, root), 'utf8').split('\n').forEach((l, i) => {
      const t = l.trim();
      if (!t.includes('findTarget(') || t.startsWith('export function findTarget') || t.startsWith('//') || t.startsWith('*')) return;
      const key = `${f} ${t}`;
      if (known.has(key)) left.delete(key);
      else found.push(`${f}:${i + 1} ${t.slice(0, 140)}`);
    });
  }
  assert.deepEqual(found, [], 'a findTarget caller not listed here: list it with what it does (decides or draws); a decision may not ask for gap or water');
  assert.deepEqual([...left], [], 'a listed caller is gone: change this list with it');
  // (the decisions' own topic sets: GONE_TOPICS on the page and in the bots, and the struggle help's literal three)
  for (const f of ['src/components/dot/DotGuide.tsx', 'tools/inspect/firsttimer.ts']) {
    const m = fs.readFileSync(new URL(f, root), 'utf8').match(/const GONE_TOPICS = new Set<TopicId>\(\[([^\]]*)\]\)/);
    assert.ok(m, `${f} defines GONE_TOPICS`);
    assert.ok(!/'(gap|water)'/.test(m[1]), `${f} GONE_TOPICS asks for gap or water: ${m[1]}`);
  }
});

test("the page's readers of him (GuideView px, pw) read his middle as px: no reader adds half his width to it", () => {
  // heroPoint.ts viewMid / viewLeft / viewRight are his points from the page's view; a reader that adds half his width to px reads a
  // point 22 px right of his middle. (The one listed exception, ruling B's danger watch, went with ENG-WATCH3: it leans the way he
  // faces now, watchReach.ts.)
  const dir = new URL('./', import.meta.url);
  const read = /\b([a-z]\w*)\.px \+ \1\.pw\b/;
  const found: string[] = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts') && n !== 'heroPoint.ts').sort()) {
    fs.readFileSync(new URL(f, dir), 'utf8').split('\n').forEach((l, i) => {
      const t = l.trim();
      if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || !read.test(t)) return;
      found.push(`${f}:${i + 1} ${t.slice(0, 120)}`);
    });
  }
  assert.deepEqual(found, [], 'read his middle through heroPoint.ts viewMid (or his edges through viewLeft / viewRight)');
});

test("no reader takes an ANIMAL's x + width / 2 for its middle: its middle is its x (watchReach.ts foeMid)", () => {
  // (by the names the code gives an animal; the typed scan of the whole source, reference/qa-reports/ENG-WATCH3/tools/foeMidScan.mts, found
  //  three such reads on 12-22, the kick reach and two floors under a leaving one, and nothing under any other name but a guardian's own
  //  two edges, x - width / 2 and x + width / 2)
  const read = /\b(e|en|enemy|foe|m\.e)\.x \+ \(?\1\.width( \?\? \d+\))? \/ 2/;
  const root = new URL('../../', import.meta.url);
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const d of fs.readdirSync(new URL(dir, root), { withFileTypes: true })) {
      if (d.isDirectory()) walk(`${dir}${d.name}/`);
      else if (/\.tsx?$/.test(d.name) && !/\.test\.tsx?$/.test(d.name)) files.push(`${dir}${d.name}`);
    }
  };
  walk('src/');
  walk('tools/inspect/');
  const found: string[] = [];
  for (const f of files) {
    fs.readFileSync(new URL(f, root), 'utf8').split('\n').forEach((l, i) => {
      const t = l.trim();
      if (!t.startsWith('//') && !t.startsWith('*') && read.test(t)) found.push(`${f}:${i + 1} ${t.slice(0, 120)}`);
    });
  }
  assert.deepEqual(found, [], "an animal's middle is foeMid(e), its x");
});
