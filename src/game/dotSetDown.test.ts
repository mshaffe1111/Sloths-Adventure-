/**
 * A TIP THAT BELONGS TO A THING STAYS WITH IT (ENG-W6LIGHTS, 12-26; the lead on the phone, 8-8 upright: "Slide down beside the fern to search it." went with him through the hollow and stood 12 s over the three doors,
 * where there is no fern). dotBehind.ts SetDown and GuideQueue.over, on the real engine's own view, as DotGuide.tsx runs them step by step; `without` is the same guide with the rule left out: it is red
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SetDown, SET_DOWN_PX, thingBehind, thingOff } from './dotBehind.ts';
import { FADE_K, GUIDE, GuideQueue, type GuideLine } from './dotGuide.ts';
import { emptyGuideView, offScreen } from './dotGuideView.ts';
import { engineGuideLine } from './dotLines.ts';
import type { NightTreeLaid, NightTreePiece } from './pieces/nightTreePiece.ts';
import { RealPlay } from './realPlay.ts';
import { forgetSent, tipHeard, unsendLine } from './tipMemory.ts';

type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const FERN = /fern looks different/i;
function guided(id: string, without = false) {
  try { localStorage.clear(); } catch { /* none */ } forgetSent();
  const sim = new RealPlay(id, 1), e = sim.e as unknown as E, q = new GuideQueue(true), sd = new SetDown(), v = emptyGuideView(), said: string[] = []; q.fadeK = FADE_K; q.readDone = true; let clock = 20000;
  // (the test player leaves the camera still, to be quick: here it is what is asked for; a phone upright)
  delete e.updateCamera; if (!e.viewCssW) Object.assign(e, { viewCssW: 390, viewCssH: 844 });
  e.callbacks.onGuide = (text: string, s: number, passed?: boolean, o?: E) => { if (!text || passed) return; said.push(text); const l = engineGuideLine(text, id, { dot: true, ms: s * 1000, pastX: o?.pastX }); if (l && FERN.test(text)) q.push(l, clock); };
  const step = (n = 1, hold?: () => void) => { for (let i = 0; i < n; i++) { hold?.(); sim.frame({}); hold?.(); e.guideView(v); clock += 1000 / 30;
    if (!without) for (const l of q.over(sd.step(v, clock, () => q.lines(), (x) => thingOff(x, v)), clock)) if (l.said) unsendLine(l.said);
    q.tick(clock, { danger: false, moveCount: () => 0, px: v.px, py: v.py, behind: (l) => l.pastX !== undefined && thingBehind(l.pastX, v), offView: (at) => offScreen(v, at) }); q.drain(); } };
  // (`side`: where he stands by it, on the inside of the tree in 8-8)
  return { side: id === '8-8' ? 100 : -100, sim, e, q, v, said, step, up: () => q.lines().some((l) => l.source === 'engine' && l.pastX !== undefined), fern: (e.collectibles as E[]).find((c) => c.type === 'find' && c.hidden)! };
}
/** he stands by the fern till its tip is up */
const byIt = (g: ReturnType<typeof guided>) => { g.step(20, () => g.sim.stand(g.fern.x + g.side, g.fern.y + 26)); assert.ok(g.said.some((t) => FERN.test(t)) && g.up(), 'its tip is up beside it'); };

const toTheDoors = (g: ReturnType<typeof guided>) => { const P = (g.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'nightTree') as unknown as { laid: NightTreeLaid; tree: NightTreePiece['tree']; lettingOut(): boolean; doors: object | null; onward(p: unknown): void }; return P; };
const inBed = (P: { tree: NightTreePiece['tree'] }) => P.tree.beasts.forEach((b, i) => { const h = P.tree.hollows[i % 3]; Object.assign(b, { mode: 'bed', hollow: i % 3, x: h.x, y: h.y, up: -1 }); h.full = i; });
for (const wait of [2, 40]) test(`8-8: the fern's tip ${wait < 10 ? 'just up' : 'up for a second and more'} as he comes out by the three doors is gone at once; without the rule it stands there`, () => {
  for (const without of [false, true]) {
    const g = guided('8-8', without), P = toTheDoors(g); P.onward(g.sim.p); g.step(3); byIt(g); g.step(wait);
    // (everybody in bed, and he in his own hollow: the game itself sets him down at the doors)
    inBed(P); const T = P.tree; T.calm = 5; T.him.bed = 99; T.him.in = 3; T.hollows[3].full = -1; for (let k = 0; k < 300 && !P.doors; k++) g.step(); assert.ok(P.doors, 'he is by the doors'); assert.ok(g.v.px > g.fern.x + 700); g.step(10);
    assert.ok(offScreen(g.v, { x: g.fern.x, y: g.fern.y }), 'the fern is not to be seen there'); assert.equal(g.up(), without, without ? 'PLANTED: it stands there' : 'gone within a third of a second');
    if (!without) { g.step(60); assert.ok(!g.up(), 'and does not come back'); }
  }
});
test('3-5: set back to a flag a screen and more away, the same; and one nobody had time to see is said again when he is by the fern again', () => {
  for (const without of [false, true]) {
    const g = guided('3-5', without); byIt(g); const cp = (g.e.currentStage.checkpoints as Array<{ x: number; y: number }>).filter((c) => Math.abs(c.x - g.fern.x) > 700).sort((a, b) => Math.abs(a.x - g.fern.x) - Math.abs(b.x - g.fern.x))[0]; assert.ok(cp);
    const n = g.said.filter((t) => FERN.test(t)).length; g.step(10, () => g.sim.stand(cp.x, cp.y)); assert.equal(g.up(), without);
    if (without) continue; assert.ok(!tipHeard('3-5', 'fern:near'), 'not seen, not taught'); g.step(20, () => g.sim.stand(g.fern.x - 100, g.fern.y + 26)); assert.equal(g.said.filter((t) => FERN.test(t)).length, n + 1);
  }
});
test('it stays while its thing is to be seen, however he came there; walking is never being set down; the level\'s own lines and a warning stay', () => {
  const g = guided('3-5'); byIt(g); const x = g.fern.x; g.step(10, () => g.sim.stand(x + 160, g.fern.y + 26)); assert.ok(g.up(), 'a leap of 260 px, the fern still in the picture');
  const sd = new SetDown(), line = { key: 'a' } as GuideLine; let px = 0; for (let i = 0; i < 300; i++) assert.deepEqual(sd.step({ px: (px += 100), py: 0 }, i * 33, () => [line], () => true), [], 'the fastest run, three pictures lost each time'); assert.ok(100 < SET_DOWN_PX);
  const q = new GuideQueue(true), own: GuideLine = { key: 'say.x', text: 'Shh.', kind: 'info', who: 'Dot', source: 'engine', laid: true, pastX: 0 }, warn: GuideLine = { key: 'w', text: 'Careful, water ahead!', kind: 'danger', who: 'Dot', source: 'engine', pastX: 0 }, tip: GuideLine = { key: 't', text: 'A tip.', kind: 'info', who: 'Dot', source: 'engine', pastX: 0 };
  for (const l of [own, warn, tip]) q.push(l, 0); assert.deepEqual(q.over(q.lines(), 1).map((l) => l.key), ['t']); assert.deepEqual(q.lines().map((l) => l.key).sort(), ['say.x', 'w']); assert.ok(GUIDE.minShowMs > 0);
});
test('8-8: with everybody in bed and his own hollow lit, the fern says nothing: he is on his way in; before that it does', () => {
  for (const calm of [true, false]) { const g = guided('8-8'), P = toTheDoors(g); P.onward(g.sim.p); g.step(3); assert.equal(P.lettingOut(), false); if (calm) { inBed(P); g.step(); Object.assign(P.tree.sly!, { phase: 'in', step: () => [] }); inBed(P); } // (and she who only pretended has stopped)
    g.step(3); assert.equal(P.lettingOut(), calm); g.step(20, () => g.sim.stand(g.fern.x + g.side, g.fern.y + 26)); assert.equal(g.said.some((t) => FERN.test(t)), !calm); }
});
test('help for who has just failed goes with him to his flag: sent as he falls, a screen and more from it, it is up there within a second; planted: as any tip about a place, it is gone as he is set back (REL-52, 12-26: 0 of 2 seen on the page)', () => {
  for (const failed of [true, false]) {
    const q = new GuideQueue(true), sd = new SetDown(), v = Object.assign(emptyGuideView(), { cssW: 390, cssH: 844, zoom: 0.9, camX: 2300, camY: 0, px: 2500, py: 700 }), line = "Flick up a little before the edge."; q.fadeK = FADE_K; q.readDone = true; let clock = 20000, up = -1;
    const step = () => { clock += 1000 / 30; q.over(sd.step(v, clock, () => q.lines(), (x) => thingOff(x, v)), clock); const c = q.tick(clock, { danger: false, moveCount: () => 0, px: v.px, py: v.py, offView: (at) => offScreen(v, at) }); q.drain(); if (up < 0 && v.px < 1000 && c?.line.text === line) up = clock; };
    for (let i = 0; i < 10; i++) step(); q.push({ key: 'struggle:death:25', text: line, kind: 'struggle', who: 'Dot', source: 'struggle', topic: 'gap', pastX: 2500, ...(failed ? { failed: true as const } : {}) }, clock); step();
    Object.assign(v, { px: 140, camX: 0 }); const back = clock; assert.ok(offScreen(v, { x: 2500, y: 700 })); for (let i = 0; i < 60; i++) step(); assert.equal(up > 0 && up - back < 1000, failed, `${failed ? 'help' : 'PLANTED, any tip'}: up ${up < 0 ? 'never' : `${Math.round(up - back)} ms after he is back`}`);
  }
});
test('a level that goes nowhere (one screen after another): a thing 500 px off on either side is behind him', () => {
  const v = (px: number) => ({ px, pw: 60, travel: 'stay' as const }); assert.deepEqual([400, 499, 501, 2000].map((d) => thingBehind(1000, v(1000 + d))), [false, false, true, true]); assert.deepEqual([400, 499, 501].map((d) => thingBehind(1000, v(1000 - 60 - d))), [false, false, true]);
});
test('the guide on the page runs it, before anything new starts', () => {
  const src = readFileSync(new URL('../components/dot/DotGuide.tsx', import.meta.url), 'utf8'), a = src.indexOf('run.queue.over(run.setDown.step(v, run.clock, run.linesNow, run.thingOff), run.clock)'), b = src.indexOf('run.queue.tick(run.clock, run.lastEnv)'); assert.ok(a > 0 && a < b);
});
