/**
 * WHEREVER HE HOLDS ON, A SIDEWAYS PUSH COUNTS AS IT DOES WHEN HE WALKS (READ-1 on 7-6's claw wall, 12-24: a thumb pushed 60 px and held was not read at all, ENG-W6MUD's sideways hands hung there for
 * good). The whole touch chain on the real engine, upright and sideways, and the Pad: a vine, two side by side, a liana, a net, a dug wall under its roof, that roof. And the other half of it, Matt's
 * rule: straight up or down always climbs, so a climbing thumb that hooks or leans is no push.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, stroke } from './touchRig.ts';
import { PadInput } from './padControl.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DUG_ROW, DUG_TOY, dugLayout } from './direct/dugHarness.ts';
import { DUG, leftOf, topOf, type DugHold } from './dugHall.ts';
import { HANG_DROP } from './rope.ts';
import { NET_ROW, NET_TOY, netToyLayout } from './direct/netHarness.ts';
import type { Platform, Vine } from './types.ts';

const WAYS = [['touch', 390], ['touch', 844], ['pad', 844]] as const;
type Way = (typeof WAYS)[number][0];
/** a thumb goes through these places (px from where it went down, at ms), and stays on the last for `hold` ms; the frame is looked at as it goes */
function thumb(r: TouchRig, way: Way, pts: Array<[number, number, number]>, hold: number, look?: () => void) {
  const x0 = Math.round(r.width * 0.25), last = pts.at(-1)!;
  if (way === 'touch') { r.push(stroke(1, [[0, x0, 300], ...pts.map(([t, x, y]): [number, number, number] => [t, x0 + x, 300 + y])], false)); r.run(last[0] + hold, look); r.push([{ t: 0, k: 'u', id: 1, x: x0 + last[1], y: 300 + last[2] }]); r.run(60, look); return; }
  r.input.source = 'pad';
  const pad = new PadInput(r.input); let at: [number, number, number] = [0, 0, 0]; pad.pad(0, 0);
  for (const p of pts) { const n = Math.max(1, Math.round((p[0] - at[0]) / 16)); for (let i = 1; i <= n; i++) { r.run((p[0] - at[0]) / n, look); pad.pad(at[1] + ((p[1] - at[1]) * i) / n, at[2] + ((p[2] - at[2]) * i) / n); } at = p; }
  r.run(hold, look); pad.padUp(); r.run(60, look);
}
const floor = { id: 1, x: 0, y: 4000, width: 6000, height: 300, type: 'solid' } as Platform;
const vine = (id: number, x: number, more = {}): Vine => ({ id, x, topY: 900, bottomY: 3990, swaySpeed: 1.1, swayPhase: 0, vineType: 'tree_climb', ...more }) as Vine;
const bare = (vines: Vine[]) => (w: number) => { const r = new TouchRig('1-1', 1, w); r.r.bare([floor], vines); return r; };
/** the dug hall: a hollow with rock over it and to its right, he on that right wall right under the roof, or on the roof */
const HALL = ['........', '.######.', '.######.', '.######.', '.....##.', '.....##.', '.....##.', '........'];
function dug(on: 'wall' | 'roof') {
  return (w: number) => {
    const r = new TouchRig(DUG_TOY, 1, w), h = { x0: DUG_ROW.x0, y: DUG_ROW.y, rows: HALL }, X = leftOf(h, 4) + 320, Y = topOf(h, 4), e = r.r.e as unknown as { dugHold: DugHold | null; dugFrom: unknown };
    const s: DugHold = on === 'wall' ? { on, d: 1, hx: X, hy: Y + 1, fresh: true } : { on, d: 1, hx: X - 160, hy: Y, fresh: true };
    Object.assign(r.p, { vx: 0, vy: 0, grounded: false, climbing: on === 'wall', hanging: on === 'roof', x: on === 'wall' ? X - DUG.body : s.hx, y: s.hy + HANG_DROP });
    e.dugHold = s; e.dugFrom = { x: r.p.x, y: r.p.y };
    return r;
  };
}
/** what he holds, how he comes to hold it, and whether the push has done its work */
const HOLDS: Record<string, { make: (w: number) => TouchRig; ready?: (r: TouchRig) => void; done: (r: TouchRig, x: number, d: 1 | -1) => boolean; ways?: Array<1 | -1> }> = {
  'the ground': { make: bare([]), ready: (r) => r.r.stand(3000, 4000), done: (r, x, d) => (r.p.x - x) * d > 40 },
  'a vine': { make: bare([vine(1, 3000)]), ready: (r) => r.r.climb(r.r.vines[0], 2400), done: (r, _x, d) => !r.p.climbing && r.p.vx * d > 0 },
  'two vines': { make: bare([vine(1, 3000, { field: true }), vine(2, 3056, { field: true }), vine(3, 2944, { field: true })]), ready: (r) => r.r.climb(r.r.vines[0], 2400), done: (r, x, d) => (r.p.x - x) * d > 20 && r.p.climbing },
  'a liana': { make: bare([vine(1, 3000, { vineType: 'swing_liana' })]), ready: (r) => r.r.swing(r.r.vines[0], { angle: 0, omega: 0.2, len: 200 }), done: (r, _x, d) => !!r.p.isVineSwinging && (d > 0 ? r.input.state.right : r.input.state.left) },
  'a net': { make: (w) => new TouchRig(NET_TOY, 1, w), ready: (r) => { r.r.stand(760, NET_ROW.floor); r.clear(); r.run(300); r.input.triggerTouchClimb(-1); r.input.triggerTouchUp(0); r.run(500); r.input.releaseTouchUp(); r.input.triggerTouchClimb(0); }, done: (r, x, d) => r.p.netId !== undefined && (r.p.x - x) * d > 20 },
  'a dug wall, under its roof': { make: dug('wall'), done: (r, x) => !!r.p.hanging && x - r.p.x > 20, ways: [-1] },
  'a dug roof': { make: dug('roof'), done: (r, x, d) => !!r.p.hanging && (r.p.x - x) * d > 20 },
};
function all<T>(fn: () => T): T {
  DIRECT_LEVELS[NET_TOY] = { id: NET_TOY, layouts: [{ normal: netToyLayout('normal'), easy: netToyLayout('easy') }] };
  const lay = dugLayout(HALL); DIRECT_LEVELS[DUG_TOY] = { id: DUG_TOY, layouts: [{ normal: lay, easy: lay }] };
  try { return withFixtureConfig(threadFixtureLevel(NET_TOY), () => withFixtureConfig(threadFixtureLevel(DUG_TOY), fn)); } finally { delete DIRECT_LEVELS[NET_TOY]; delete DIRECT_LEVELS[DUG_TOY]; }
}
function push(what: string, way: Way, w: number, d: 1 | -1, px: number, ms: number): { did: boolean; words: string } {
  const H = HOLDS[what], r = H.make(w); H.ready?.(r); r.clear(); r.run(200);
  const x = r.p.x; let did = false;
  thumb(r, way, [[ms, px * d, 0]], 1500, () => { did ||= H.done(r, x, d); });
  return { did, words: r.words().join(' ') };
}

test('a push of 18 px and more, quick, plain or slow, and held, does on everything he holds what it does on the ground: off a vine, over to the next, round the net, along the roof', () => all(() => {
  const bad: string[] = [];
  for (const what of Object.keys(HOLDS)) for (const [way, w] of WAYS) for (const d of HOLDS[what].ways ?? ([1, -1] as const)) for (const [px, ms] of [[18, 60], [18, 400], [25, 400], [60, 400], [60, 1000], [110, 200]]) {
    const q = push(what, way, w, d, px, ms);
    if (!q.did) bad.push(`${what}, ${way} ${w}: ${px * d} px in ${ms} ms: ${q.words}`);
  }
  assert.deepEqual(bad, []);
}));
test('up or down always climbs: a stroke that begins with a hook to the side, or leans, or creeps to the side while it is held, neither drops him off a vine nor hands him to the next one, and he climbs', () => all(() => {
  const bad: string[] = [], strokes: Record<string, Array<[number, number, number]>> = {
    'a hook, then up': [[60, 18, -4], [260, 24, -90]], 'a hook, then down': [[60, 18, 4], [260, 24, 90]], '20 degrees over': [[300, 33, -90]], '20 degrees over, down': [[300, 33, 90]],
    'held up, creeping': [[200, 0, -70], [1700, 20, -72]], 'held up, creeping, then eased back': [[200, 0, -70], [1200, 14, -72], [1300, 14, -40]],
  };
  for (const what of ['a vine', 'two vines']) for (const [way, w] of WAYS) for (const d of [1, -1]) for (const [name, pts] of Object.entries(strokes)) {
    const H = HOLDS[what], r = H.make(w); H.ready!(r); r.clear(); r.run(200);
    const x = r.p.x, y = r.p.y; let off = false, far = 0;
    thumb(r, way, pts.map(([t, a, b]) => [t, a * d, b]), 900, () => { off ||= !r.p.climbing; far = Math.max(far, Math.abs(r.p.y - y)); });
    if (off || Math.abs(r.p.x - x) > 5 || far < 20) bad.push(`${what}, ${way} ${w}, ${name}${d < 0 ? ' (left)' : ''}: ${off ? 'off' : ''} x ${Math.round(r.p.x - x)}, climbed ${Math.round(far)}: ${r.words().join(' ')}`);
  }
  assert.deepEqual(bad, []);
}));
test('at the claw wall under its roof: up and then to the side in one touch takes him along the roof (READ-1\'s dead end in hall 3)', () => all(() => {
  for (const [way, w] of WAYS) {
    const r = HOLDS['a dug wall, under its roof'].make(w), x = r.p.x; let on = false; r.clear(); r.run(200);
    thumb(r, way, [[200, 0, -30], [500, 0, -30], [900, -60, -30]], 900, () => { on ||= !!r.p.hanging && x - r.p.x > 20; });
    assert.ok(on, `${way} ${w}: ${r.words().join(' ')}`);
  }
}));
