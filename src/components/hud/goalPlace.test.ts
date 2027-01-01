/** THE LEVEL'S BOARD NEVER STANDS OVER POKEY AT THE START, in any level, upright or sideways (the lead, 1-1: 3-1 upright opened on a board with black round it, he under it for four seconds).
 *  Every level is opened on the real engine with its own camera, on phones of six sizes, and looked at for as long as the board stands.   npx tsx --test src/components/hud/goalPlace.test.ts */
import '../../game/headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameEngine } from '../../game/engine.ts';
import { RealPlay } from '../../game/realPlay.ts';
import { generateAllLevels } from '../../game/worldsData.ts';
import { focusHero } from '../../game/cameraFollow.ts';
import { goalInfo } from './goalInfo.ts';
import { centreGeo, counterW, hudMode, hudSafeRect } from './hudLayout.ts';
import { GOAL_PLACE, comesUnder, goalPlace, meets, type PageBox } from './goalPlace.ts';

const SIZES = [[390, 844], [844, 390], [360, 640], [640, 360], [412, 915], [915, 412]] as const;
/** the board's usual place and size there (GoalCard.tsx: the painted one, full, and the retry's in words), as the HUD lays it */
function usual(w: number, h: number, kind: 'full' | 'says') {
  const mode = hudMode(w, h), lane = hudSafeRect(w, h, { counter: counterW(centreGeo(mode, h), 'distance') }), short = mode === 'short', tiny = short && h <= 350;
  const pw = Math.min(lane.w, kind === 'says' ? (tiny ? 210 : short ? 224 : 250) : mode === 'port' ? 300 : short ? (tiny ? (h <= 300 ? 210 : 240) : 280) : 330), ph = Math.round((pw * (kind === 'says' ? 210 : 667)) / (kind === 'says' ? 540 : 900));
  return { at: { x: lane.x + (lane.w - pw) / 2, y: lane.y + (short ? 0 : 4), w: pw, h: ph }, top: lane.y };
}
/** the size it may shrink to (GoalCard.tsx) */
const SMALL: Record<'full' | 'says', { w: number; h: number } | undefined> = { full: { w: GOAL_PLACE.small, h: Math.round((GOAL_PLACE.small * 667) / 900) }, says: undefined };
const OFF: PageBox[] = [{ x0: 0, y0: 0, x1: 110, y1: 90 }];
interface Cam { camera: { x: number; y: number }; zoom: number; viewCssW: number; viewCssH: number; introT: number; camCut: boolean; applyZoom(): void; arriving: unknown; travelLook: unknown; pieces: Array<{ showsFirst?(): boolean }> }
/** the stage's title opens this many pictures after the level goes live, at the soonest (films of sixteen starts, 1-1: 0.5 to 0.8 s; here 0.3) */
const OPENS = 9;
/** where he is on the page, picture by picture, from the moment the board is seen (the title open, and he has stood still on the page for a moment: GoalCard.tsx) till it goes (4.5 s and the shrink) */
function start(id: string, w: number, h: number): PageBox[] {
  const r = new RealPlay(id, 1), e = r.e as unknown as Cam, own = GameEngine.prototype as unknown as Record<string, (dt: number) => void>, out: PageBox[] = [], G = GOAL_PLACE;
  Object.assign(e, { viewCssW: w, viewCssH: h }); e.applyZoom(); e.camCut = true;
  let last: PageBox | null = null, still = 0;
  for (let k = 0; out.length < 150; k++) {
    r.frame({}); own.updateCamera.call(e, 1 / 30); const b = focusHero(r.p.x, r.p.y), z = e.zoom, him = { x0: (b.x0 - e.camera.x) * z, y0: (b.y0 - e.camera.y) * z, x1: (b.x1 - e.camera.x) * z, y1: (b.y1 - e.camera.y) * z };
    // (looked at every 50 ms there, every 33 here)
    const busy = !!(e.arriving || e.travelLook || e.pieces.some((q) => q.showsFirst?.()));
    still = !busy && last && Math.abs(him.x0 - last.x0) <= G.still * 0.67 && Math.abs(him.y1 - last.y1) <= G.still * 0.67 ? still + 1 / 30 : 0; last = him;
    if (out.length || (k >= OPENS && (still >= G.stands || k / 30 >= G.longest))) out.push(him);
  }
  return out;
}
const levels = () => generateAllLevels().filter((c) => { const i = goalInfo(c as never); return i.kind === 'count' || i.kind === 'distance' || (i.kind === 'boss' && !!i.line); });

test('in every level, on six phones, full and on a retry: never over him, whole on the page, clear of the counter\'s band; and once it has its place it stays there', () => {
  const ids = (process.env.LEVELS?.split(',') ?? levels().map((c) => c.id)), bad: string[] = [], moved: string[] = [], under: string[] = [], idle: string[] = [], steps: string[] = [];
  for (const id of ids) for (const [w, h] of SIZES) {
    const his = start(id, w, h);
    for (const kind of ['full', 'says'] as const) {
      // (as GoalCard.tsx does it: its place is found as the title opens; where he moves or the view does, it steps aside as he comes near)
      const { at, top } = usual(w, h, kind), place = (him: PageBox, settles: boolean) => goalPlace({ at, small: SMALL[kind], him, w, h, top, off: OFF, settles }), boxOf = (q: ReturnType<typeof place>) => { const s = q.small ? SMALL[kind]! : at; return { x0: q.x, y0: q.y, x1: q.x + s.w, y1: q.y + s.h }; };
      let now = place(his[0], true), b = boxOf(now), turns = 0, over = 0; const was = now.x !== at.x || now.y !== at.y || !!now.small, need = his.some((him) => meets({ x0: at.x, y0: at.y, x1: at.x + at.w, y1: at.y + at.h }, him));
      let last = his[0];
      for (const him of his) { const v = { x: (him.x0 - last.x0) * 30, y: (him.y1 - last.y1) * 30 }; last = him; if (comesUnder(b, him, v)) { const to = place(him, false); if (to.x !== now.x || to.y !== now.y || to.small !== now.small) turns++; now = to; b = boxOf(now); } if (meets(b, him)) over++; }
      if (turns) steps.push(`${id} ${w}x${h} ${kind}: ${turns}`); if (turns > 1) bad.push(`${id} ${w}x${h} ${kind}: it steps aside ${turns} times`);
      if (need) under.push(`${id} ${w}x${h} ${kind}`); if (was && !need) idle.push(`${id} ${w}x${h} ${kind}`);
      if (was) moved.push(`${id} ${w}x${h} ${kind} -> ${Math.round(now.x - at.x)},${Math.round(now.y - at.y)}${now.small ? ' small' : ''}`);
      if (over) bad.push(`${id} ${w}x${h} ${kind}: over him in ${over} of ${his.length} pictures`);
      if (now.x < 0 || now.y < 0 || b.x1 > w || b.y1 > h) bad.push(`${id} ${w}x${h} ${kind}: off the page`);
    }
  }
  if (process.env.SHOW) console.log(`${moved.join('\n')}\nat its usual place over him: ${under.length}; moved though he would not come under it: ${idle.length}: ${idle.join(', ')}\nsteps aside later: ${steps.join(', ')}`);
  assert.deepEqual(bad, []);
  if (!process.env.LEVELS) { assert.ok(ids.length > 80, `${ids.length} levels`); assert.ok(under.includes('3-1 390x844 full') && under.includes('1-1 360x640 full'), 'the gauge still sees what it was made for: at its usual place the board is over him there'); }
});

test('on every way the engine draws a level it says where he is, before the ways part (4-9, the turning spire, is drawn by another, and the board stood over him there)', () => {
  const s = fs.readFileSync(new URL('../../game/engine.ts', import.meta.url), 'utf8'), draw = s.slice(s.indexOf('  public render() {'));
  assert.ok(draw.indexOf('setIntroHero(') > 0 && draw.indexOf('setIntroHero(') < draw.indexOf('if (this.spire) {'));
});

test('its place: its own where he is not; small there before it goes elsewhere; below him, beside him; whole on the page; and where he goes toward it, it knows it before he is there', () => {
  const at = { x: 30, y: 126, w: 300, h: 222 }, small = { w: 200, h: 148 }, him = (x: number, y: number): PageBox => ({ x0: x, y0: y, x1: x + 50, y1: y + 95 }), put = (b: PageBox | null, o = {}) => goalPlace({ at, small, him: b, w: 360, h: 640, top: 126, settles: true, ...o });
  assert.deepEqual(put(null), { x: 30, y: 126 }); assert.deepEqual(put(him(80, 420)), { x: 30, y: 126 });
  assert.deepEqual(put(him(80, 300)), { x: 80, y: 126, small: true });
  const low = put(him(80, 140)); assert.ok(!low.small && low.y > 140 + 95, 'below him, full');
  assert.ok(put(him(20, 200), { w: 900 }).x > 70, 'beside him');
  const b = { x0: 30, y0: 126, x1: 330, y1: 348 }; assert.equal(comesUnder(b, him(80, 400)), false); assert.equal(comesUnder(b, him(80, 400), { x: 0, y: -400 }), true); assert.equal(comesUnder(b, him(80, 400), { x: 0, y: 400 }), false);
  // (3-9, 360 x 640: he stood 11 px under it, the view came 1 px nearer, and it went down the page THROUGH him)
  assert.equal(comesUnder(b, him(80, 359)), false); assert.equal(comesUnder(b, him(80, 358), { x: 0, y: -20 }), false); assert.equal(comesUnder(b, him(80, 350)), true); assert.equal(comesUnder(b, him(80, 358), { x: 200, y: 0 }), true);
});
