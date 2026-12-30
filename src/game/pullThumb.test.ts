/** A THUMB PULLED DOWN (pullThumb.ts, touchGestures.ts; ENG-W9FIRE, 12-28; READ-2 on 9-4: "the hop is quick. The duck is not"): fingers by the millisecond into the real recogniser and the real engine. How long it takes on the page, in real touches: tools/testlink/ducktime.mjs */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_94, level94Layout } from './direct/level94.ts';
import { FIRE, type FireKind } from './fireLine.ts';
import type { LampRoadPiece } from './pieces/lampRoadPiece.ts';
import { newPullDuck, PULL, stepPull } from './pullThumb.ts';
import { handFor, won, type Who } from '../../tools/difficulty/fireHands.ts';
import { GlassHand, STYLES, type Style } from '../../tools/difficulty/glassHand.ts';
import { TouchGestures } from './touchGestures.ts';

type Pt = [number, number, number];
/** a stroke of `far` px (down is +), `ms` long, a point every 8 ms */
const stroke = (x: number, y: number, dx: number, dy: number, ms: number, from = 0): Pt[] => { const n = Math.ceil(ms / 8); return Array.from({ length: n + 1 }, (_, i) => [from + (i * ms) / n, x + (dx * i) / n, y + (dy * i) / n]); };
function glass(pulls: boolean) {
  const said: string[] = [], at: number[] = []; let now = 0; const say = (w: string) => { said.push(w); at.push(now); };
  const G = new TouchGestures({ move: say, duck: (on) => say(on ? 'duck' : 'up'), pull: (home) => say(home ? 'home' : 'pull'), jumpPress: () => say('jump'), jumpRelease() {}, punch: () => say('punch'), punchCancel: () => say('taken back'), kick: () => say('kick'), mega: () => say('mega'), climb() {}, feedback() {} }, () => 390, { assist: () => true, air: () => false, refined: () => true, kickNear: () => false, pulls: () => pulls } as never);
  const go = (id: number, t0: number, pts: Pt[], lift = true) => { const n = said.length; pts.forEach(([t, x, y], i) => { now = t0 + t; if (!i) G.down(id, x, y, now); else { G.move(id, x, y, now); if (i === pts.length - 1 && lift) G.up(id, x, y, now); } }); const k = said.indexOf('pull', n); return k < 0 ? -1 : at[k] - t0; };
  return { G, said, go };
}

test('A PULL IS A PULL as soon as it is clearly one: 26 to 90 px, quick or slow, lifted at once or held, on either half, a little aslant; said once, and it is no tap and no kick; planted: where down is not asked so, 40 px on the right half say nothing', () => {
  for (const x of [90, 300]) for (const far of [26, 30, 40, 60, 90]) for (const ms of [50, 120, 200]) for (const dx of [0, far * 0.4, -far * 0.4]) {
    const o = glass(true), at = o.go(1, 1000, stroke(x, 400, dx, far, ms)); assert.ok(at >= 0 && at <= (ms * PULL.far) / far + 9, `x ${x}, ${far} px in ${ms} ms: ${at}`); assert.equal(o.said.filter((q) => q === 'pull').length, 1); assert.ok(!o.said.some((q) => ['jump', 'punch', 'kick', 'mega'].includes(q)), o.said.join());
  }
  const slow = glass(true); assert.ok(slow.go(1, 0, stroke(300, 400, 0, 60, 500)) > 0); const plain = glass(false); plain.go(1, 0, stroke(300, 400, 0, 40, 120)); assert.deepEqual(plain.said, []);
});
test('FROM REST: the glass reports nothing while a thumb lies still; however long it lay, the next pull counts from where it lay: 44 px in 0.03 s, come as one move, or in 0.35 s; on either half', () => {
  for (const x of [90, 300]) for (const lay of [200, 700, 3000]) { const quick = glass(true); quick.G.down(1, x, 400, 0); for (let t = 16; t < lay; t += 16) quick.G.tick(t); quick.G.move(1, x, 444, lay + 30); quick.G.up(1, x, 444, lay + 34); assert.ok(quick.said.includes('pull'), `${x}, ${lay}: ${quick.said}`);
    const slow = glass(true); slow.G.down(1, x, 400, 0); for (const [t, px, y] of stroke(x, 400, 0, 44, 350, lay)) slow.G.move(1, px, y, t); assert.ok(slow.said.includes('pull'), `slow ${x}, ${lay}: ${slow.said}`); }
});
test('A CREEP IS NO PULL, though the glass hands over its first 15 px in one jump: a resting thumb that sinks 16 to 30 px in 0.6 to 1 s, or slipped 14 px as it landed and lifts later; and after all that a real pull is one', () => {
  /** as a browser gives it: nothing till it has gone 15 px, then every 16 ms */
  const held = (o: ReturnType<typeof glass>, pts: Pt[], t0: number) => { const [, , y0] = pts[0]; let open = false; for (const [t, x, y] of pts) if ((open ||= Math.abs(y - y0) > 15)) o.G.move(1, x, y, t0 + t); };
  for (const x of [90, 300]) for (const far of [16, 20, 30]) for (const ms of [600, 1000]) { const o = glass(true); o.G.down(1, x, 400, 0); const n = Math.ceil(ms / 16); held(o, Array.from({ length: n + 1 }, (_, i): Pt => [i * 16, x, 400 + (far * i) / n]), 700); assert.ok(!o.said.includes('pull'), `${x}: ${far} px in ${ms} ms: ${o.said}`); assert.ok(!o.G.pullHeld());
    const y = 400 + far; for (const [t, px, py] of stroke(x, y, 0, 40, 120, 700 + ms + 500)) o.G.move(1, px, py, t); assert.ok(o.said.includes('pull'), 'then a real one'); }
  for (const x of [90, 300]) { const o = glass(true); o.G.down(1, x, 400, 0); o.G.tick(800); o.G.up(1, x, 414, 800); assert.ok(!o.said.includes('pull'), `slipped, ${x}: ${o.said}`); }
  for (const x of [90, 300]) { const o = glass(true); o.G.down(1, x, 400, 0); held(o, Array.from({ length: 9 }, (_, i): Pt => [i * 14, x, 400 + 26 * (i / 8)]), 700); assert.ok(o.said.includes('pull'), `26 px in 0.12 s from rest: ${o.said}`); }
});
test('A SHORT QUICK FLICK UP hops, where a pull is quick: 24 px in 0.12 s, any thumb; elsewhere it never did', () => {
  for (const x of [90, 300]) { const o = glass(true); o.go(1, 0, stroke(x, 400, 0, -24, 120)); assert.ok(o.said.includes('jump'), `${x}: ${o.said}`); const p = glass(false); p.go(1, 0, stroke(x, 400, 0, -24, 120)); assert.ok(!p.said.includes('jump')); }
  const o = glass(true); o.go(1, 0, stroke(90, 500, 60, 0, 60), false); o.go(2, 400, stroke(300, 400, 0, -24, 120)); assert.ok(o.said.includes('jump')); const tap = glass(true); tap.go(1, 0, stroke(300, 400, 3, -9, 90)); assert.ok(!tap.said.includes('jump') && tap.said.includes('punch'));
});
test('AGAIN by a thumb that never left the glass: it lay still a moment, or came up a little, and pulls once more', () => {
  for (const back of [0, 15, 40]) { const o = glass(true); o.go(1, 0, stroke(300, 300, 0, 40, 100), false); for (const [t, x, y] of stroke(300, 340, 0, -back, 40, 300)) o.G.move(1, x, y, t); for (const [t, x, y] of stroke(300, 340 - back, 0, 30, 100, 600)) o.G.move(1, x, y, t); assert.equal(o.said.filter((q) => q === 'pull').length, 2, `${back}: ${o.said}`); }
});
test('FROM ANY FINGER: a second thumb while the first steers, 26 px on; the steering thumb itself, which goes on steering; and what is no pull says none: a run, a turn round, a thumb that sinks as it runs, a tap that slips, a flick up', () => {
  for (const far of [26, 40, 60]) { const o = glass(true); o.go(1, 0, stroke(90, 500, 60, 0, 60), false); assert.ok(o.go(2, 500, stroke(300, 450, 0, far, 120)) >= 0, `${far}`); assert.ok(!o.said.includes('none'), 'the first still steers'); }
  const self = glass(true); self.go(1, 0, stroke(90, 500, 60, 0, 60), false); for (const [t, x, y] of stroke(150, 500, 0, 40, 120, 500)) self.G.move(1, x, y, t); assert.deepEqual(self.said, ['right', 'pull']);
  // (it had sunk as it ran, and lies low after the pull, still pushing: he is not held down, on a long pull neither; and one that held him down and is pushed aside runs him)
  for (const far of [34, 90]) { const o = glass(true); o.go(1, 0, stroke(90, 500, 60, 0, 60), false); for (let t = 70; t < 1000; t += 16) o.G.move(1, 150, 500 + (t - 70) * 0.05, t); for (const [t, x, y] of stroke(150, 547, 0, far, 100, 1010)) o.G.move(1, x, y, t); for (let t = 1130; t < 1500; t += 16) o.G.move(1, 150 + (t % 2), 547 + far, t); assert.deepEqual(o.said, ['right', 'pull'], `${far}: ${o.said}`); }
  const lies = glass(true); lies.go(1, 0, stroke(90, 400, 0, 70, 100), false); assert.ok(lies.G.pullHeld()); for (const [t, x, y] of stroke(90, 470, 60, 0, 90, 600)) lies.G.move(1, x, y, t); assert.ok(!lies.G.pullHeld()); assert.deepEqual(lies.said, ['pull', 'duck', 'right', 'up']);
  const none = (what: string, f: (o: ReturnType<typeof glass>) => void) => { const o = glass(true); f(o); assert.ok(!o.said.includes('pull'), `${what}: ${o.said}`); return o.said; };
  none('a run', (o) => o.go(1, 0, stroke(90, 500, 120, 30, 160))); none('it turns round', (o) => { o.go(1, 0, stroke(150, 500, 60, 0, 60), false); for (const [t, x, y] of stroke(210, 500, -110, 40, 120, 300)) o.G.move(1, x, y, t); });
  none('it sinks', (o) => { o.go(1, 0, stroke(90, 500, 60, 0, 60), false); for (let t = 70; t < 2070; t += 16) o.G.move(1, 150, 500 + (t - 70) * 0.05, t); }); assert.ok(none('a tap', (o) => o.go(1, 0, stroke(300, 500, 4, 9, 90))).includes('punch')); assert.ok(none('a flick', (o) => o.go(1, 0, stroke(300, 500, 0, -40, 90))).includes('jump'));
});
test('GOING HOME AFTER ITS OWN FLICK is no pull of itself: a thumb that has flicked him up and slides back to where it lay says so; in the level he lands standing, unless a high one is on its way to him, and then he lands ducked; a pull further down than it lay is a pull', () => {
  const up = (to: number) => { const o = glass(true); o.go(1, 0, stroke(90, 500, 60, 0, 60), false); for (const [t, x, y] of stroke(150, 500, 0, -58, 60, 500)) o.G.move(1, x, y, t); for (const [t, x, y] of stroke(150, 442, 0, to, 60, 640)) o.G.move(1, x, y, t); return o.said.filter((q) => ['pull', 'home', 'jump'].includes(q)); };
  assert.deepEqual(up(58), ['jump', 'home']); const late = glass(true); late.go(1, 0, stroke(150, 500, 0, -58, 60), false); for (const [t, x, y] of stroke(150, 442, 0, 58, 60, 2000)) late.G.move(1, x, y, t); assert.ok(late.said.includes('pull'), 'long after it is a pull');
  for (const high of [false, true]) { const { r, R, inp } = road('normal'); r.stand(60, 1000); for (let i = 0; i < 12; i++) { r.frame({}); R.fires.clear(); } inp.triggerTouchUp(0); for (let i = 0; i < 12; i++) { r.frame({}); if (i === 4) inp.releaseTouchUp(); if (!high) R.fires.clear(); if (i === 6 && high) R.fires.send({ kind: 'high', side: 1, y: 1000, from: 60 + 230, to: -300, speed: 280, teach: true }, { t: 0, easy: false } as never).phase = 'fly'; } let ducks = false; while (!r.p.grounded) { r.frame({}); if (!r.p.grounded && r.p.vy > 200) inp.triggerPull(true); } for (let i = 0; i < 6; i++) { r.frame({}); ducks ||= !!r.p.ducking; } assert.equal(ducks, high, `${high}`); }
});
test('UP FROM IT by the same thumb, never lifted: a hop at once, on either half, from a short pull and a long one, and from a second thumb', () => {
  for (const x of [90, 300]) for (const far of [30, 60, 90]) { const o = glass(true); o.go(1, 0, stroke(x, 400, 0, far, 100), false); for (const [t, px, y] of stroke(x, 400 + far, 0, -40, 90, 260)) o.G.move(1, px, y, t); assert.ok(o.said.includes('jump'), `${x}, ${far}: ${o.said}`); }
  const o = glass(true); o.go(1, 0, stroke(90, 500, 60, 0, 60), false); o.go(2, 300, stroke(300, 400, 0, 40, 100), false); for (const [t, px, y] of stroke(300, 440, 0, -40, 90, 560)) o.G.move(2, px, y, t); assert.ok(o.said.includes('jump'), `${o.said}`);
});
test('HE GOES DOWN AND GETS UP BY HIMSELF: down for the least time; while the finger lies there, or one is on its way over him, till that is over; asked in the air he goes down as he lands; a hop always gets him up', () => {
  const dt = 1 / 30, go = (n: number, f: (i: number) => Partial<Parameters<typeof stepPull>[2]>) => { const s = newPullDuck(), out: boolean[] = []; for (let i = 0; i < n; i++) out.push(stepPull(s, dt, { pull: i === 0, hop: false, grounded: true, held: false, comes: false, ...f(i) })); return out.filter(Boolean).length * dt; };
  assert.ok(Math.abs(go(60, () => ({})) - PULL.least) < 0.04); assert.ok(Math.abs(go(60, (i) => ({ held: i < 30 })) - 1) < 0.07); assert.ok(Math.abs(go(60, (i) => ({ comes: i < 45 })) - 1.5) < 0.07); assert.equal(go(60, (i) => ({ hop: i === 3, held: true })), 3 * dt); assert.ok(go(60, (i) => ({ grounded: i > 5 })) > 0.3); assert.equal(go(60, (i) => ({ grounded: i > 20 })), 0);
});

type Rig = ReturnType<typeof chairToy>;
const road = (set: 'normal' | 'easy') => { const r = chairToy(LEVEL_94, level94Layout, set); r.safe = false; return { r, R: r.e.pieces.find((q: { kind: string }) => q.kind === 'lampRoad') as unknown as LampRoadPiece, inp: r.useRealInput(undefined, true) }; };
/** one comes at him so that it would touch him `lead` s after the pull; what became of it, and how long he was down */
const one = (o: ReturnType<typeof road>, lead: number, kind: FireKind = 'high', steers = false, pulls = true) => {
  const { r, R, inp } = o; r.stand(60, 1000); inp.triggerTouchMove('none'); for (let i = 0; i < 12; i++) { r.frame({}); R.fires.clear(); } if (steers) { inp.triggerTouchMove('right'); for (let i = 0; i < 6; i++) { r.frame({}); R.fires.clear(); } } const p = (r as Rig).p, q = R.fires.send({ kind, side: 1, y: 1000, from: p.x + 29 + lead * (280 + (steers ? Math.abs(p.vx) : 0)), to: -200, speed: 280, teach: true }, { t: 0, easy: false } as never); q.phase = 'fly';
  if (pulls) inp.triggerPull(); let down = 0, first = -1; for (let i = 0; i < 90 && !q.past && !q.hit; i++) { r.frame({}); if (p.ducking) { down++; if (first < 0) first = i; } } let up = 0; while (p.ducking && up < 40) { r.frame({}); up++; } for (let i = 0; i < 6; i++) r.frame({}); return { over: q.past && !q.hit, first, down, up, runs: Math.abs(p.vx) > 60 };
};
test('IN THE LEVEL: a pull, the thumb already gone, a twentieth of a second to nearly a second and a half before it is at him: it goes over him, both settings, also while the other thumb runs him, who then runs on; he is up within a tenth of a second after it; planted: no pull, and it has him', () => {
  for (const set of ['normal', 'easy'] as const) { const o = road(set); for (const steers of [false, true]) for (const lead of steers ? [0.05, 0.1, 0.3, 0.5] : [0.05, 0.1, 0.3, 0.7, 1.4]) { const q = one(o, lead, 'high', steers); assert.ok(q.over && q.first === 0 && q.up <= Math.max(3, Math.ceil((PULL.least - lead) * 30) + 1), `${set}, ${lead} s before${steers ? ', running' : ''}: ${JSON.stringify(q)}`); assert.equal(q.runs, steers); } assert.equal(one(o, 0.3, 'high', false, false).over, false); }
});
test('THE PULL WINS: a finger on its way down as one reaches his head, and the duck within a tenth of a second (0.15 s on Easy): it goes over him; later, or no pull at all, and it has him; planted: no such grace, and it has him', () => {
  const L = FIRE.late as { normal: number }, hit = (after: number, begins = true) => { const { r, R, inp } = road('normal'); r.stand(60, 1000); for (let i = 0; i < 12; i++) { r.frame({}); R.fires.clear(); } const q = R.fires.send({ kind: 'high', side: 1, y: 1000, from: 60 + 60, to: -300, speed: 280, teach: true }, { t: 0, easy: false } as never); q.phase = 'fly'; let on = begins, n = 0, at = -1; inp.pullBegins = () => on; while (n++ < 30 && !q.past && !q.hit) { if (at < 0 && q.late !== undefined) at = n; if (on && at > 0 && (n - at) / 30 >= after) { on = false; inp.triggerPull(); } r.frame({}); } return q.hit; };
  assert.equal(hit(0), false); assert.equal(hit(0.06), false); assert.equal(hit(0.3), true); assert.equal(hit(9), true); assert.equal(hit(9, false), true); const was = L.normal; L.normal = 0; try { assert.equal(hit(0.06), true); } finally { L.normal = was; }
  const { G } = glass(true); G.down(1, 300, 400, 0); assert.ok(G.pullBegins(5)); assert.ok(!G.pullBegins(200), 'it only lies there'); G.move(1, 300, 405, 12); assert.ok(G.pullBegins(14)); G.move(1, 300, 430, 40); assert.ok(!G.pullBegins(42), 'it is one now');
});
test('a pull before a LOW one does not hold him down for the high one behind it: he is up to hop', () => {
  const { r, R, inp } = road('normal'); r.stand(260, 1000); for (let i = 0; i < 12; i++) { r.frame({}); R.fires.clear(); } for (const [kind, x] of [['low', 460], ['high', 640]] as const) R.fires.send({ kind, side: 1, y: 1000, from: 260 + x, to: -200, speed: 280 }, { t: 0, easy: false } as never).phase = 'fly'; inp.triggerPull(); let n = 0; do r.frame({}); while (r.p.ducking && n++ < 60); assert.ok(n * (1 / 30) < PULL.least + 0.07, `${n}`); assert.ok(FIRE.pulled > 640 / 280);
});
const play = (who: Who, how: Style, set: 'normal' | 'easy', deaf = false, wrong = 0) => {
  const { r, R, inp } = road(set), G = new GlassHand(inp, how), h = handFor(who); let hits = 0, hp = r.p.hp, n = 0, seed = 7, mute = 0, asked = false; const at: number[] = [], rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647; if (deaf) inp.takePull = () => false; while (!won(r.e as never) && n++ < 30 * 260) { let pad = h(r.e as never); const asks = !!(pad.down || pad.press); if (asks && !asked && R.fires.list.length && rnd() < wrong) mute = n + 18; asked = asks; if (n < mute) pad = {}; G.step(pad, (n * 1000) / 30, false); r.frame({}); if (r.p.hp < hp) { hits++; at.push(Math.round(r.p.x)); } r.p.hp = hp; r.died = false; } return { done: won(r.e as never), hits, at, s: n / 30 };
};
test('THE WHOLE LEVEL by a child and by who is late, who only ever pull and let go, 28 px quick, 40 px slow, or with the thumb that runs: at the door, both settings; planted: the pull is not taken, as it was: he never gets there. And it still asks something: who misses one answer in three pays for it', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of ['child', 'late'] as const) for (const how of STYLES) { const q = play(who, how, set); assert.ok(q.done && q.hits <= (set === 'easy' ? 0 : 3), `${set}, ${who}, ${how}: ${JSON.stringify(q)}`); }
  const was = play('child', 'quick', 'normal', true), third = play('child', 'quick', 'normal', false, 0.33); console.log('# deaf', JSON.stringify(was), 'one in three', JSON.stringify(third)); assert.ok(!was.done && was.hits >= 3, JSON.stringify(was)); assert.ok(third.hits >= 4, JSON.stringify(third));
});
