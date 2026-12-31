/**
 * ON A WALL HE DUG A PLAIN PUSH TO THE SIDE COUNTS; ON A TREE A RESTING THUMB THAT ROLLS DOES NOT (READ-1, 12-24: on 7-6's claw wall a thumb pushed 60 px and held was not read at all; and with that cured on
 * every climb, 18 px of a resting thumb dropped him off the trees of 5-2 and 1-5. The lead: only on a dug hold). The whole touch chain on the real engine, upright and sideways, and the Pad (touchGestures.ts
 * sidePush, padControl.ts side; ENG-W6LIGHTS, narrowed by ENG-W7DIG). And Matt's rule: straight up or down always climbs, so a climbing thumb that hooks or leans is no push.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TouchRig, stroke, type TouchEv } from './touchRig.ts';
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
/** the same with one shaft, on the far side of the wall: that roof leads up nowhere */
const CLOSED = HALL.map((q, r) => (r > 0 && r < 4 ? '#######.' : q));
let rows = HALL;
function dug(on: 'wall' | 'roof') {
  return (w: number) => {
    const r = new TouchRig(DUG_TOY, 1, w), h = { x0: DUG_ROW.x0, y: DUG_ROW.y, rows }, X = leftOf(h, 4) + 320, Y = topOf(h, 4), e = r.r.e as unknown as { dugHold: DugHold | null; dugFrom: unknown };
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
  'two vines, a push held goes on': { make: bare([vine(1, 3000, { field: { again: 0.24 } }), vine(2, 3056, { field: { again: 0.24 } }), vine(3, 2944, { field: { again: 0.24 } })]), ready: (r) => r.r.climb(r.r.vines[0], 2400), done: (r, x, d) => (r.p.x - x) * d > 20 && r.p.climbing },
  'a liana': { make: bare([vine(1, 3000, { vineType: 'swing_liana' })]), ready: (r) => r.r.swing(r.r.vines[0], { angle: 0, omega: 0.2, len: 200 }), done: (r, _x, d) => !!r.p.isVineSwinging && (d > 0 ? r.input.state.right : r.input.state.left) },
  'a net': { make: (w) => new TouchRig(NET_TOY, 1, w), ready: (r) => { r.r.stand(760, NET_ROW.floor); r.clear(); r.run(300); r.input.triggerTouchClimb(-1); r.input.triggerTouchUp(0); r.run(500); r.input.releaseTouchUp(); r.input.triggerTouchClimb(0); }, done: (r, x, d) => r.p.netId !== undefined && (r.p.x - x) * d > 20 },
  'a dug wall, under its roof': { make: dug('wall'), done: (r, x) => !!r.p.hanging && x - r.p.x > 20, ways: [-1] },
  'a dug roof': { make: dug('roof'), done: (r, x, d) => !!r.p.hanging && (r.p.x - x) * d > 20 },
};
const DUGS = ['a dug wall, under its roof', 'a dug roof'];
function all<T>(fn: () => T, hall = HALL): T {
  rows = hall;
  DIRECT_LEVELS[NET_TOY] = { id: NET_TOY, layouts: [{ normal: netToyLayout('normal'), easy: netToyLayout('easy') }] };
  const lay = dugLayout(hall); DIRECT_LEVELS[DUG_TOY] = { id: DUG_TOY, layouts: [{ normal: lay, easy: lay }] };
  try { return withFixtureConfig(threadFixtureLevel(NET_TOY), () => withFixtureConfig(threadFixtureLevel(DUG_TOY), fn)); } finally { rows = HALL; delete DIRECT_LEVELS[NET_TOY]; delete DIRECT_LEVELS[DUG_TOY]; }
}
function push(what: string, way: Way, w: number, d: 1 | -1, px: number, ms: number): { did: boolean; words: string } {
  const H = HOLDS[what], r = H.make(w); H.ready?.(r); r.clear(); r.run(200);
  const x = r.p.x; let did = false;
  thumb(r, way, [[ms, px * d, 0]], 1500, () => { did ||= H.done(r, x, d); });
  return { did, words: r.words().join(' ') };
}

/** on the hall's right wall, 60 px under its roof */
function low(w: number): TouchRig {
  const r = HOLDS[DUGS[0]].make(w), e = r.r.e as unknown as { dugHold: { hy: number }; dugFrom: { y: number } };
  e.dugHold.hy += 60; r.p.y += 60; e.dugFrom.y += 60; r.clear(); r.run(200); return r;
}

test('a push of 18 px and more, quick, plain or slow, and held, does its work on the wall he dug and along its roof, as on the ground', () => all(() => {
  const bad: string[] = [];
  for (const what of ['the ground', ...DUGS]) for (const [way, w] of WAYS) for (const d of HOLDS[what].ways ?? ([1, -1] as const)) for (const [px, ms] of [[18, 60], [18, 400], [25, 400], [60, 400], [60, 1000], [110, 200]]) {
    const q = push(what, way, w, d, px, ms);
    if (!q.did) bad.push(`${what}, ${way} ${w}: ${px * d} px in ${ms} ms: ${q.words}`);
  }
  assert.deepEqual(bad, []);
}));
test('on a tree a thumb that rested 0.6 s and rolls 18 to 60 px to the side, and stays there, does not drop him, nor hand him to the next one (READ-1 on 5-2 and 1-5; the Pad to its 40 px)', () => all(() => {
  const bad: string[] = [];
  for (const what of ['a vine', 'two vines']) for (const [way, w] of WAYS) for (const d of [1, -1]) for (const px of [18, 25, 38, ...(way === 'pad' ? [] : [50, 60])]) for (const ms of [250, 400, 1000]) for (const from of ['rest', 'climb'] as const) {
    // (a stroke of 40 px and more at 0.3 px a ms is a steer there, as it always was: trunkSidePx, trunkSideSpeed)
    if (px / ms >= 0.2) continue;
    const H = HOLDS[what], r = H.make(w); H.ready!(r); r.clear(); r.run(200);
    const x = r.p.x; let off = false;
    thumb(r, way, [...(from === 'climb' ? [[200, 0, -50] as [number, number, number], [260, 0, 0] as [number, number, number]] : []), [900, 0, 0], [900 + ms, px * d, 0]], 1500, () => { off ||= !r.p.climbing || Math.abs(r.p.x - x) > 5; });
    if (off) bad.push(`${what}, ${way} ${w}, ${from}: ${px * d} px in ${ms} ms: ${r.words().join(' ')}`);
  }
  assert.deepEqual(bad, []);
}));
test('and off a tree he gets as he always did: a quick stroke of 60 px, held, touch and Pad', () => all(() => {
  for (const [way, w] of WAYS) for (const d of [1, -1] as const) { const q = push('a vine', way, w, d, 60, 120); assert.ok(q.did, `${way} ${w} ${d}: ${q.words}`); }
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
const LEANS: Record<string, Array<[number, number, number]>> = { straight: [[300, 0, -90]], '20 over': [[300, -33, -90]], '25 over': [[300, -42, -90]], 'a hook': [[60, -18, -4], [260, -24, -90]] };
test('up the wall he dug a thumb that leans 20 or 25 degrees, or begins with a hook, climbs and stays on it; up and over still leaps, the Pad too', () => all(() => {
  for (const [way, w] of WAYS) {
    for (const [name, pts] of Object.entries(LEANS)) {
      const r = low(w), x = r.p.x, y = r.p.y, e = r.r.e as unknown as { dugHold: DugHold | null }; let off = false;
      thumb(r, way, pts, 1200, () => { off ||= e.dugHold?.on !== 'wall'; });
      assert.ok(!off && r.p.x === x && r.p.y < y - 40, `${way} ${w}, ${name}: ${off ? 'off the wall' : ''} ${Math.round(r.p.x - x)}, up ${Math.round(y - r.p.y)}`);
    }
    const r = low(w), e = r.r.e as unknown as { dugHold: DugHold | null }; let go = false; thumb(r, way, [[90, -60, -60]], 500, () => { go ||= !e.dugHold; }); assert.ok(go, `${way} ${w}: up and over lets go`);
  }
}, CLOSED));
test('where that roof leads up, up held goes on along it (dugHall.ts, the dead corners), and a thumb that leans or hooks does just what a straight one does, no more', () => all(() => {
  for (const [way, w] of WAYS) {
    const to: Record<string, number> = {};
    for (const [name, pts] of Object.entries(LEANS)) {
      const r = low(w), x = r.p.x, e = r.r.e as unknown as { dugHold: DugHold | null };
      let back = 0; thumb(r, way, pts, 1200, () => { if (e.dugHold?.on === 'roof' && !e.dugHold.turn && r.p.vx < -1 && r.p.facing > 0) back++; });
      assert.equal(back, 0, `${way} ${w}, ${name}: he looks the way he goes`);
      to[name] = r.p.x - x; assert.ok(e.dugHold, `${way} ${w}, ${name}: he holds on`);
    }
    // (the hook's px up come a moment later or sooner: 0.2 s of the roof at the most)
    for (const [name, far] of Object.entries(to)) assert.ok(far < -60 && Math.abs(far - to.straight) < 32, `${way} ${w}, ${name}: ${Math.round(far)}, straight ${Math.round(to.straight)}`);
  }
}));
test('he hangs from his own roof, the thumb has lifted, and it pushes up again: slowly or quickly, held, it does what the one that never lifted does: along the roof, round its end and up (READ-1, 12-24); down lets him go; a roof that leads up nowhere is let go of by a quick one, as before', () => {
  const strokes: Record<string, Array<[number, number, number]>> = { 'slow, 60 px in 0.5 s': [[500, 0, -60]], 'quick, 60 px in 0.15 s': [[150, 0, -60]], 'quick, leaning a little': [[150, 12, -60]] };
  const bad: string[] = [];
  all(() => {
    for (const [way, w] of WAYS) for (const [name, pts] of Object.entries(strokes)) {
      const r = HOLDS[DUGS[1]].make(w), y = r.p.y, e = r.r.e as unknown as { dugHold: DugHold | null }; r.clear(); r.run(600); let off = false, top = y;
      thumb(r, way, pts, 13000, () => { if (top > y - 60) off ||= !e.dugHold; top = Math.min(top, r.p.y); });
      if (off || top > y - 60) bad.push(`${way} ${w}, ${name}: ${off ? 'let go' : 'held on'}, up ${Math.round(y - top)}: ${r.words().join(' ')}`);
    }
    for (const [way, w] of WAYS) { const r = HOLDS[DUGS[1]].make(w), e = r.r.e as unknown as { dugHold: DugHold | null }; let off = false; r.clear(); r.run(600); thumb(r, way, [[200, 0, 70]], 900, () => { off ||= !e.dugHold; }); if (!off) bad.push(`${way} ${w}: down, and he hangs on`); }
    // (and so do a flick that leans, and the Jump button)
    for (const [way, w] of WAYS) for (const d of [1, -1]) { const r = HOLDS[DUGS[1]].make(w), e = r.r.e as unknown as { dugHold: DugHold | null }; let off = false; r.clear(); r.run(600); thumb(r, way, [[90, 60 * d, -60]], 600, () => { off ||= !e.dugHold; }); if (!off) bad.push(`${way} ${w}: a flick up and over (${d}), and he hangs on: ${r.words().join(' ')}`); }
    for (const w of [390, 844]) { const r = HOLDS[DUGS[1]].make(w), e = r.r.e as unknown as { dugHold: DugHold | null }; let off = false; r.clear(); r.run(600); r.input.triggerTouchUp(0); r.run(300, () => { off ||= !e.dugHold; }); r.input.releaseTouchUp(); if (!off) bad.push(`${w}: the Jump button, and he hangs on`); }
  });
  all(() => { for (const [way, w] of [WAYS[0], WAYS[1]]) { const r = HOLDS[DUGS[1]].make(w), e = r.r.e as unknown as { dugHold: DugHold | null }; let off = false; r.clear(); r.run(600); thumb(r, way, [[120, 0, -70]], 600, () => { off ||= !e.dugHold; }); if (!off) bad.push(`${way} ${w}: under a closed roof a quick flick up does not let go`); } }, CLOSED);
  assert.deepEqual(bad, []);
});
test('BETWEEN VINES SIDE BY SIDE WHERE A PUSH HELD GOES ON (9-8) a calm push is a push (ENG-W5D, 12-29: of 45 to 80 px in 0.2 to 0.4 s, held, half did nothing, of shorter ones all; a child hung there till the light had him): a thumb that lands and goes 25 to 80 px to the side takes him to the next vine, slow or quick', () => all(() => {
  const bad: string[] = [], H = HOLDS['two vines, a push held goes on'];
  for (const [way, w] of WAYS) { if (way === 'pad') continue; for (const d of [1, -1] as const) for (const px of [25, 40, 60, 80]) for (const ms of [100, 200, 300, 400]) {
    const r = H.make(w); H.ready!(r); r.clear(); r.run(200); const x = r.p.x; let did = false;
    thumb(r, way, [[ms, px * d, 0]], 500, () => { did ||= H.done(r, x, d); });
    if (!did) bad.push(`${way} ${w}: ${px * d} px in ${ms} ms: ${r.words().join(' ')}`);
  } }
  assert.deepEqual(bad, []);
}));
test('ON 1-4\'S VINES SIDE BY SIDE TOO, but only towards a vine (the lead, 12-29 and 12-30): a calm or a short push takes him to the next one; towards a side where none hangs he stays on his', () => all(() => {
  const three = HOLDS['two vines'], out: string[] = [];
  for (const w of [390, 844]) for (const at of [0, 1, 2]) for (const d of [1, -1] as const) for (const [px, ms] of [[30, 200], [60, 300]] as const) {
    const r = three.make(w); r.r.climb(r.r.vines[at], 2400); r.clear(); r.run(200); const x = r.p.x, next = r.r.vines.some((v) => (v.x - r.r.vines[at].x) * d > 0 && (v.x - r.r.vines[at].x) * d <= 90);
    assert.equal(r.input.onField === 'both' || r.input.onField === (d > 0 ? 'right' : 'left'), next, `vine ${at}, ${d}`);
    thumb(r, 'touch', [[ms, px * d, 0]], 500, () => {}); const went = (r.p.x - x) * d > 20;
    if (!r.p.climbing || went !== next) out.push(`${w}: vine ${at}, ${px * d} px in ${ms} ms: ${r.p.climbing ? (went ? 'went' : 'stayed') : 'fell'}, a vine there: ${next}`);
  }
  assert.deepEqual(out, []);
  const r = HOLDS['a vine'].make(390); HOLDS['a vine'].ready!(r); r.run(200); assert.equal(r.input.onField, null, 'on a vine by itself');
}));
test('BETWEEN VINES SIDE BY SIDE A PUSH THAT LIFTS AT ONCE counts too (the lead\'s own thumb on 1-4, 12-31: 60 px in 0.1 s did nothing most times, 32 px in 0.2 s never): however short its time and however seldom the page hears of it he takes the next vine, once; a tap that slides, a stroke that climbs and a push where no vine hangs do nothing new', () => all(() => {
  const bad: string[] = [];
  for (const w of [390, 844]) for (const every of [11, 25, 45]) for (const [at, d, next] of [[0, 1, true], [0, -1, true], [1, 1, false], [2, -1, false], [1, -1, true]] as const) for (const [px, up, ms, yes] of [[60, 0, 60, true], [60, 0, 100, true], [60, 10, 130, true], [32, 0, 100, true], [32, 0, 200, true], [45, 15, 160, true], [16, 0, 60, false], [18, 4, 90, false], [28, 28, 120, false], [15, 60, 150, false]] as const) for (const x0 of [0.25, 0.7]) {
    const r = HOLDS['two vines'].make(w); r.r.climb(r.r.vines[at], 2400); r.clear(); r.run(700); const x = r.p.x, a = w * x0, e: TouchEv[] = [{ t: 0, k: 'd', id: 1, x: a, y: 500 }]; for (let t = every; t < ms + every; t += every) { const u = Math.min(1, t / ms); e.push({ t: Math.min(t, ms), k: 'm', id: 1, x: a + d * px * u, y: 500 - up * u }); } e.push({ t: ms + 6, k: 'u', id: 1, x: a + d * px, y: 500 - up }); r.push(e); r.run(900);
    const went = Math.abs(r.p.x - x), far = 28, want = yes && next; if (!r.p.climbing || (want ? Math.abs(went - far) > 2 || (r.p.x - x) * d < 0 : went > 2)) bad.push(`${w}: vine ${at}, ${px * d} px (${up} up) in ${ms} ms, every ${every}, from ${x0}: ${r.p.climbing ? `goes ${Math.round(r.p.x - x)}` : 'off'}`);
  }
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length}`);
}));
test('ON A SLOW PHONE TOO a push between vines is heard: the game steps only every 70 to 120 ms, and the touches of that time come all at once (the lead on 1-4 and ENG-W5D on 9-8, 12-31: one calm push in 24 was said and taken back before any step)', () => all(() => {
  const bad: string[] = []; let n = 0;
  for (const what of ['two vines', 'two vines, a push held goes on']) for (const w of [390, 844]) for (const [px, ms] of [[60, 300], [60, 200], [60, 150], [60, 100], [32, 200]] as const) for (const d of [1, -1] as const) for (let k = 0; k < 12; k++) {
    const r = HOLDS[what].make(w); r.r.climb(r.r.vines[0], 2400); r.clear(); r.run(400 + k * 11); let q = k * 7 + 3; r.slow = () => { q = (q * 37 + 11) % 51; return 70 + q; }; r.run(300); const x = r.p.x, a = w * 0.6 - (d * px) / 2, e: TouchEv[] = [{ t: 0, k: 'd', id: 1, x: a, y: 500 }];
    for (let t = 12; t < ms + 12; t += 12) e.push({ t: Math.min(t, ms), k: 'm', id: 1, x: a + d * px * Math.min(1, t / ms), y: 500 }); e.push({ t: ms + 4, k: 'u', id: 1, x: a + d * px, y: 500 }); r.push(e); r.run(1300); r.slow = null; n++;
    if (!r.p.climbing || Math.abs((r.p.x - x) * d - 28) > 2) bad.push(`${what}, ${w}: ${px * d} px in ${ms} ms, ${k}: ${r.p.climbing ? `goes ${Math.round(r.p.x - x)}` : 'off'} (${r.words().filter((z) => z.startsWith('move')).join(' ')})`);
  }
  assert.deepEqual(bad.slice(0, 8), [], `${bad.length} of ${n}`);
}));
test('AT THE TOP OF VINES SIDE BY SIDE, where a side pressed takes him out over it, a push is read as it always was: a short or a calm one, lifted at once or held, never starts him out and drops him (12-31)', () => all(() => {
  const bad: string[] = [];
  for (const w of [390, 844]) for (const at of [0, 1, 2]) for (const d of [1, -1] as const) for (const [px, ms, hold] of [[32, 200, 0], [32, 200, 300], [60, 300, 0], [60, 300, 300]] as const) {
    const r = HOLDS['two vines'].make(w); r.r.climb(r.r.vines[at], 904); r.clear(); r.run(500); const x = r.p.x, y = r.p.y; assert.ok(r.p.climbing); thumb(r, 'touch', [[ms, px * d, 0]], hold); r.run(1200);
    if (!r.p.climbing || Math.abs(r.p.x - x) > 2 || Math.abs(r.p.y - y) > 2) bad.push(`${w}: vine ${at}, ${px * d} px in ${ms} ms, held ${hold}: ${r.p.climbing ? 'climbs' : 'off'} ${Math.round(r.p.x - x)}, ${Math.round(r.p.y - y)}`);
  }
  assert.deepEqual(bad, []);
}));
test('... but WHERE A PUSH HELD GOES ON (9-8) a calm push at the top takes him out over it, as it did there before; only one that lifts at once does not start him out (12-31)', () => all(() => {
  const bad: string[] = [];
  for (const w of [390, 844]) for (const [at, d] of [[0, 1], [0, -1], [1, -1], [2, 1]] as const) for (const [px, ms, hold, out] of [[60, 300, 300, true], [60, 200, 200, true], [32, 100, 0, false], [32, 60, 0, false]] as const) {
    const r = HOLDS['two vines, a push held goes on'].make(w); r.r.climb(r.r.vines[at], 904); r.clear(); r.run(500); assert.ok(r.p.climbing); let off = false; thumb(r, 'touch', [[ms, px * d, 0]], hold, () => { off ||= !r.p.climbing; }); r.run(1200, () => { off ||= !r.p.climbing; });
    if (off !== out) bad.push(`${w}: vine ${at}, ${px * d} px in ${ms} ms, held ${hold}: ${off ? 'off' : 'stays'}`);
  }
  assert.deepEqual(bad, []);
}));
test('AND AT THE EDGE, WITH NO VINE THAT WAY, a full quick push lets go as it always did: once it has been held a third of a second. Let go sooner he stays on his vine; a flick up and over leaves it at once (the lead, 12-31)', () => all(() => {
  const bad: string[] = [];
  for (const w of [390, 844]) for (const [at, d] of [[1, 1], [2, -1]] as const) for (const [name, pts, hold, off] of [['full push, let go after 0.2 s', [[100, 60, 0]], 200, false], ['full push, held 0.5 s', [[100, 60, 0]], 500, true], ['calm push, held 0.9 s', [[300, 60, 0]], 900, false], ['flick up and over', [[100, 45, -45]], 10, true]] as Array<[string, Array<[number, number, number]>, number, boolean]>) {
    const r = HOLDS['two vines'].make(w); r.r.climb(r.r.vines[at], 2400); r.clear(); r.run(700); let left = false;
    thumb(r, 'touch', pts.map(([t, x, y]): [number, number, number] => [t, x * d, y]), hold, () => { left ||= !r.p.climbing; }); r.run(200, () => { left ||= !r.p.climbing; });
    if (left !== off) bad.push(`${w}: vine ${at}, ${name}: ${left ? 'lets go' : 'stays'}`);
  }
  assert.deepEqual(bad, []);
}));
test('the page asks the game all that the rig asks it, so what is tested here is what a thumb meets', () => {
  const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8'), asks = [...read('./touchRig.ts').matchAll(/(\w+): \(\) => !?inp\.\w+/g)].map((m) => m[1]);
  assert.ok(asks.includes('onField') && asks.length >= 8, asks.join());
  for (const q of asks) assert.match(read('../components/TouchController.tsx'), new RegExp(`\\b${q}: \\(\\) => !?inputEngine\\.`), q);
});
