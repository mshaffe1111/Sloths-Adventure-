/** A THUMB ON A BRANCH (branchThumb.ts, touchGestures.ts; ENG-W9FIRE, 12-28; Matt: "it's not reactive enough"): fingers by the millisecond into the real recogniser and the real engine. How long it takes on the page, in real touches: tools/testlink/branchtime.mjs */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { BranchSide, BranchWay } from './branchThumb.ts';
import { CLAW_THICK } from './clawRoot.ts';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import { BRANCH } from './emberBranch.ts';
import { GameEngine } from './engine.ts';
import { FIRE } from './fireLine.ts';
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts';
import { handFor, won, type Who } from '../../tools/difficulty/fireHands.ts';
import { GlassHand, STYLES, type Style } from '../../tools/difficulty/glassHand.ts';
import { TouchGestures } from './touchGestures.ts';

/** the recogniser with him on `side`; what it says: branch words, runs, jumps, ducks, punches. The side turns as he is told, as the input keeps it */
function glass(side: BranchSide | null, hot = false, comes = hot) {
  const said: string[] = [], o = { side }; const other = () => (o.side === 'top' ? 'under' : 'top') as BranchSide;
  const G = new TouchGestures({ move: (d) => { said.push(d); }, duck: (on) => { if (on) said.push('duck'); }, jumpPress: () => { said.push('jump'); }, jumpRelease() {}, punch() { said.push('punch'); }, punchCancel() { said.push('taken back'); }, kick() { said.push('kick'); }, mega() { said.push('mega'); }, climb() {}, feedback() {}, branch: (w: BranchWay) => { said.push(w); if (w !== 'drop') o.side = w === 'over' ? 'top' : w === 'under' ? 'under' : other(); } }, () => 390, { assist: () => true, air: () => false, refined: () => true, kickNear: () => false, branch: () => o.side, calm: () => !hot, comes: () => comes });
  /** a finger's way: [ms, x, y] from its landing to its lift */
  const go = (id: number, t0: number, pts: Array<[number, number, number]>, lift = true) => { let at = -1; pts.forEach(([t, x, y], i) => { const n = said.length; if (!i) G.down(id, x, y, t0 + t); else if (i === pts.length - 1 && lift) G.up(id, x, y, t0 + t); else G.move(id, x, y, t0 + t); if (at < 0 && said.slice(n).some((q) => ['turn', 'over', 'under'].includes(q))) at = t; }); return at; };
  return { G, said, go, branch: () => said.filter((q) => ['turn', 'over', 'under', 'back', 'drop'].includes(q)), side: () => o.side };
}
/** a stroke of `far` px (down is +), `ms` long, a point every 8 ms */
const stroke = (x: number, y: number, dx: number, dy: number, ms: number, from = 0): Array<[number, number, number]> => { const n = Math.ceil(ms / 8); return Array.from({ length: n + 1 }, (_, i) => [from + i * 8, x + (dx * i) / n, y + (dy * i) / n]); };

test('A SWIPE is over or under at once: a dozen px and it is said, once, from either half of the glass, quick or slow; the same stroke is then no duck, no drop, no jump and no tap', () => {
  for (const [from, dy, way] of [['top', 70, 'under'], ['under', -70, 'over']] as const) for (const x of [90, 300]) for (const ms of [60, 120, 240]) for (const dx of [0, 25, -25]) {
    const o = glass(from), at = o.go(1, 1000, stroke(x, 500, dx, dy, ms)); assert.deepEqual(o.branch(), [way], `${from} ${x} ${ms} ${dx}`); assert.ok(at <= (ms * 26) / 70 + 9, `${from}, ${ms} ms long: said after ${at}`); assert.ok(!o.said.some((q) => ['duck', 'jump', 'punch', 'kick'].includes(q)), o.said.join());
  }
  // (and on it over the top he jumps as ever; a swipe across is a run)
  const up = glass('top'); up.go(1, 1000, stroke(90, 500, 0, -70, 80)); assert.deepEqual([up.branch(), up.said.includes('jump')], [[], true]); const run = glass('top'); run.go(1, 1000, stroke(90, 500, 90, 14, 120), false); assert.deepEqual([run.branch(), run.said], [[], ['right']]);
});
test('A THUMB THAT STEERS swipes without lifting, and goes on steering: down, he runs on under it; up, he runs on over it; there and back in one touch; and a thumb that only rolls down as it runs, or turns round, says nothing', () => {
  for (const rest of [false, true]) {
    const o = glass('top'); o.go(1, 0, stroke(90, 500, 60, 0, 60), false); for (let t = 70; t < 400; t += 16) if (!rest) o.G.move(1, 150 + (t % 3), 500, t);
    for (const [t, x, y] of stroke(150, 500, 6, 50, 60, 410)) o.G.move(1, x, y, t); assert.deepEqual(o.branch(), ['under']); assert.equal(o.said.filter((q) => q !== 'under').join(), 'right', 'he runs on');
    for (const [t, x, y] of stroke(156, 550, 0, -45, 60, 480)) o.G.move(1, x, y, t); assert.deepEqual(o.branch(), ['under', 'over']); for (const [t, x, y] of stroke(156, 505, 0, 45, 60, 700)) o.G.move(1, x, y, t); assert.deepEqual(o.branch(), ['under', 'over', 'under']); o.G.up(1, 156, 550, 900); assert.deepEqual(o.said.filter((q) => ['right', 'left', 'none', 'jump', 'duck', 'punch'].includes(q)), ['right', 'none']);
  }
  const roll = glass('top'); roll.go(1, 0, stroke(90, 500, 60, 0, 60), false); for (let t = 70; t < 2070; t += 16) roll.G.move(1, 150, 500 + (t - 70) * 0.05, t); assert.deepEqual(roll.branch(), [], '100 px down in 2 s');
  const turns = glass('top'); turns.go(1, 0, stroke(150, 500, 60, 0, 60), false); for (const [t, x, y] of stroke(210, 500, -110, 40, 120, 300)) turns.G.move(1, x, y, t); assert.deepEqual(turns.branch(), []); assert.equal(turns.said.at(-1), 'left');
});
test('A TAP turns him as it lifts: short, long, or sliding 30 px, on either half; however soon after a steering thumb lifted; every one of a quick row; one that lay a second does not, where nothing comes: a thumb that is only put away; a far one does not', () => {
  for (const from of ['top', 'under'] as const) for (const x of [90, 300]) {
    for (const ms of [40, 70, 120, 200, 350]) { const o = glass(from); assert.equal(o.go(1, 1000, [[0, x, 500], [ms, x + 2, 501]]), ms); assert.deepEqual(o.branch(), ['turn']); assert.ok(!o.said.includes('punch')); }
    for (const [dx, dy] of [[28, 6], [-24, 10], [20, 11], [10, from === 'top' ? -11 : 11]]) { const o = glass(from); o.go(1, 1000, stroke(x, 500, dx, dy, 120)); assert.deepEqual(o.branch(), ['turn'], `${from} slid ${dx}, ${dy}`); }
    for (const gap of [5, 20, 45, 80]) { const o = glass(from); o.go(1, 0, [...stroke(90, 500, 60, 0, 60), [600, 150, 500]]); o.go(2, 600 + gap, [[0, 150, 505], [90, 151, 505]]); assert.deepEqual(o.branch(), ['turn'], `${gap} ms after`); }
    const row = glass(from); for (let i = 0; i < 6; i++) row.go(i, 1000 + i * 110, [[0, x, 500], [60, x, 500]]); assert.equal(row.branch().length, 6);
    const held = glass(from); held.go(1, 1000, [[0, x, 500], [700, x, 500]]); assert.deepEqual(held.branch(), ['turn']); for (const ms of [1000, 1200, 2500]) { const rests = glass(from); rests.go(1, 1000, [[0, x, 500], [ms, x, 500]]); assert.deepEqual(rests.branch(), [], 'a thumb that rested'); const about = glass(from, false, true); about.go(1, 1000, [[0, x, 500], [ms, x, 500]]); assert.deepEqual(about.branch(), ['turn'], 'it was pressed for the one that comes'); }
  }
  // (and off such a branch all is as it ever was)
  const plain = glass(null); plain.go(1, 1000, [[0, 90, 500], [80, 90, 500]]); assert.deepEqual(plain.said, ['punch']);
});
test('PRESSED AND HELD, as one comes at him: 0.2 s on the glass and he turns, once, never waiting for the lift, which is nothing more; where nothing comes it may be about to steer, and it waits; and a thumb that has slid by then steers', () => {
  const lie = (o: ReturnType<typeof glass>, x: number, to: number, from = 1000) => { let at = -1; o.G.down(1, x, 500, from); for (let t = 16; t <= to; t += 16) { const n = o.branch().length; o.G.tick(from + t); if (at < 0 && o.branch().length > n) at = t; } return at; };
  for (const from of ['top', 'under'] as const) for (const x of [90, 300]) {
    const o = glass(from, true), at = lie(o, x, 900); assert.ok(at >= 200 && at <= 220, `${at}`); o.G.up(1, x, 500, 1910); assert.deepEqual(o.branch(), ['turn']); assert.ok(!o.said.some((q) => ['punch', 'mega'].includes(q)), o.said.join());
    const calm = glass(from); assert.equal(lie(calm, x, 700), -1); calm.G.up(1, x, 500, 1710); assert.deepEqual(calm.branch(), ['turn'], 'as it lifts');
    const steers = glass(from, true); steers.go(1, 1000, stroke(x, 500, 60, 2, 120, 0), false); for (let t = 140; t < 900; t += 16) steers.G.tick(1000 + t); assert.deepEqual([steers.branch(), steers.said.includes('right')], [[], true]);
  }
});
test("A THUMB THAT MEANS NOTHING TURNS NOBODY (READ-2, 12-28): it slips as it lands, sinks as it rests, rolls as it runs, is put away; as a browser hands it on, its first 15 px at once; and every swipe worth the name still turns him, a creeping one does not", () => {
  /** what the page hears of a finger's way: nothing till it is 15 px from where it landed */
  const slop = (pts: Array<[number, number, number]>): Array<[number, number, number]> => { let out = false; return pts.filter(([, x, y], i) => i === 0 || i === pts.length - 1 || (out ||= Math.hypot(x - pts[0][1], y - pts[0][2]) > 15)); };
  for (const from of ['top', 'under'] as const) for (const x of [90, 300]) { const d = from === 'top' ? 1 : -1;
    for (const [name, pts] of [['slips 20 px as it lands', [...stroke(x, 500, 2, 20 * d, 64), [1100, x + 2, 500 + 20 * d]]], ['slips 14, lies', [...stroke(x, 500, 0, 14 * d, 48), [1000, x, 500 + 14 * d]]], ['sinks 20 px in 1 s', stroke(x, 500, 0, 20 * d, 1000)], ['lay, then sinks 20 in 1 s', [[0, x, 500], ...stroke(x, 500, 0, 20 * d, 1000, 600)]], ['lies a second', [[0, x, 500], [1000, x, 500]]], ['sets off to run, 40 across and 30 up or down', [...stroke(x, 500, 40, 30 * d, 160), [1200, x + 40, 500 + 30 * d]]]] as Array<[string, Array<[number, number, number]>]>) { const o = glass(from); o.go(1, 1000, slop(pts)); assert.deepEqual(o.branch(), [], `${from}, ${x}: ${name}`); }
    for (const px of [16, 20]) { const o = glass(from); o.go(1, 0, stroke(x, 500, 60, 0, 60), false); for (let t = 70; t < 500; t += 8) o.G.move(1, x + 60, 500, t); for (const [t, a, b] of stroke(x + 60, 500, 8, px * d, 120, 500)) o.G.move(1, a, b, t); assert.deepEqual(o.branch(), [], `rolls ${px} px in 0.12 s as it runs`); }
    for (const [px, ms] of [[24, 60], [30, 80], [40, 100], [40, 200], [60, 300]]) for (const lay of [0, 600]) { const o = glass(from); o.go(1, 1000, slop([...(lay ? [[0, x, 500] as [number, number, number]] : []), ...stroke(x, 500, 0, px * d, ms, lay)])); assert.equal(o.branch().length, 1, `${from}: ${px} px in ${ms} ms, it lay ${lay}: ${o.said}`); }
  }
});
test('A PULL DOWN UNDER A BRANCH lets go, from any thumb, 26 px on: said once; a tap that slips 20 px down is a tap', () => {
  for (const x of [90, 300]) for (const far of [40, 90]) { const o = glass('under'); o.go(1, 1000, stroke(x, 500, 0, far, 120)); assert.deepEqual(o.branch(), ['drop'], `${far}: ${o.said}`); } const o = glass('under'); o.go(1, 1000, stroke(300, 500, 2, 20, 120)); assert.deepEqual(o.branch(), ['turn']);
  const steers = glass('under'); steers.go(1, 0, stroke(90, 500, 60, 0, 60), false); for (const [t, px, y] of stroke(150, 500, 0, 50, 100, 400)) steers.G.move(1, px, y, t); assert.deepEqual(steers.branch(), ['drop']);
});
test('THE FORK, both roads by one plain stroke each: hanging at its end he pulls down, or only goes on, and stands on the lower branch; running on top, right alone has him on the higher; and nowhere over the fire does a pull let him go', () => {
  for (const set of ['normal', 'easy'] as const) for (const how of ['pull', 'on'] as const) {
    const r = chairToy(LEVEL_93, level93Layout, set), B = r.e.pieces.find((q: { kind: string }) => q.kind === 'emberBranch') as unknown as EmberBranchPiece, inp = r.useRealInput(undefined, true); r.safe = false; const f = (n: number) => { for (let i = 0; i < n; i++) { r.frame({}); B.fires.clear(); } };
    r.stand(T.b2[1] - 60, T.y); f(4); inp.triggerBranch('turn'); f(12); assert.ok(r.p.hanging); inp.triggerTouchMove('right'); if (how === 'pull') { f(3); inp.triggerTouchMove('none'); while (r.p.x < T.lo[0] + 12) { inp.triggerTouchMove('right'); f(1); } inp.triggerTouchMove('none'); f(2); inp.triggerBranch('drop'); f(20); } else f(40); assert.ok(r.p.grounded && Math.abs(r.p.y - T.low) < 2, `${set}, ${how}: ${Math.round(r.p.x)}, ${Math.round(r.p.y)}`); assert.equal(r.p.hp, 5);
    inp.triggerTouchMove('none'); r.stand(T.b2[1] - 60, T.y); f(4); inp.triggerTouchMove('right'); f(40); assert.ok(r.p.hanging && r.p.x > T.hi[0], `on top: ${Math.round(r.p.x)}, ${Math.round(r.p.y)}`); inp.triggerTouchMove('none');
    r.stand(5200, T.y); f(4); inp.triggerBranch('turn'); f(12); inp.triggerBranch('drop'); f(20); assert.ok(r.p.hanging, 'over the fire'); inp.triggerTouchDuck(true); f(20); assert.ok(r.p.hanging, 'nor by a long pull'); inp.triggerTouchDuck(false);
  }
});
test('THE STEP BEFORE THE PILLAR: a tap is a hop up it, wherever on it he stands', () => {
  for (const x of [T.stub[0] + 20, T.stub[1] - 10]) { const r = chairToy(LEVEL_93, level93Layout, 'normal'), inp = r.useRealInput(undefined, true); r.safe = false; r.stand(x, T.stub[2]); for (let i = 0; i < 4; i++) r.frame({}); inp.triggerTouchPunch(x > T.stub[0] + 20 ? 100 : 0 /* (a second thumb's, that may yet be a flick) */); for (let i = 0; i < 40; i++) r.frame({}); assert.ok(r.p.grounded && Math.abs(r.p.y - T.y) < 2 && r.p.hp === 5, `${x}: ${Math.round(r.p.x)}, ${Math.round(r.p.y)}`); }
});
test("THE SECOND THUMB turns him as it lands; if it turns out a flick, the flick's way decides: up from the top is a jump after all, down stays under; from under it up stays over, and down leaves him where he was", () => {
  for (const [from, dy, want, jumps] of [['top', 0, 'under', false], ['top', -60, 'top', true], ['top', 60, 'under', false], ['under', 0, 'top', false], ['under', -60, 'top', false], ['under', 60, 'under', false]] as const) {
    const o = glass(from); o.go(1, 0, stroke(90, 500, 60, 0, 60), false); const at = o.go(2, 500, dy ? stroke(300, 500, 0, dy, 90) : [[0, 300, 500], [80, 301, 500]]); assert.equal(at, 0, 'as it lands'); assert.equal(o.side(), want, `${from} ${dy}: ${o.said}`); assert.equal(o.said.includes('jump'), jumps, `${from} ${dy}: ${o.said}`); assert.ok(!o.said.some((q) => ['duck', 'punch', 'none'].includes(q)), `the first steers on: ${o.said}`);
  }
});
const ride = (who: Who, how: Style, set: 'normal' | 'easy', deaf = false, wrong = 0, to = Infinity) => {
  const r = chairToy(LEVEL_93, level93Layout, set), e = r.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void }; r.safe = false; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); Object.assign(e, { viewCssW: 390, viewCssH: 844, introT: 99 }); e.applyZoom();
  const inp = r.useRealInput(undefined, true), G = new GlassHand(inp, how), h = handFor(who); if (deaf) Object.defineProperty(inp, 'branchSide', { get: () => null, set() {} }); let hits = 0, hp = r.p.hp, n = 0, seed = 7, mute = 0; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  while (!won(r.e as never) && n++ < 30 * (wrong ? 300 : 200) && r.p.x < to) { let pad = h(r.e as never); if (pad.punch && rnd() < wrong) mute = n + 22; if (n < mute) pad = { ...pad, punch: false }; G.step(pad, (n * 1000) / 30, !!r.p.hanging); r.frame({}); if (r.p.hp < hp) { hits++; r.p.hp = hp; } r.died = false; }
  return { hits, done: won(r.e as never) || r.p.x >= to, x: r.p.x };
};
test("AS MATT'S THUMB PLAYS IT: he sees one come into the picture, upright, and begins 0.35 s later; tapping 0.12 to 0.2 s long, or swiping with the thumb that runs: the whole level, no heart on Normal; planted: a glass that is deaf to it, as it was on the day he said so, and he loses hearts on the first road", () => {
  for (const how of STYLES) { const q = ride('matt', how, 'normal'); assert.ok(q.done && q.hits === 0, `${how}: x ${Math.round(q.x)}, ${q.hits} hearts`); } for (const how of ['slow', 'swipe'] as const) { const q = ride('matt', how, 'easy'); assert.ok(q.done && q.hits === 0, `easy, ${how}: x ${Math.round(q.x)}`); }
  assert.ok(ride('matt', 'slow', 'normal', true, 0, 4300).hits >= 2);
});
test('AND IT STILL ASKS SOMETHING OF HIM: who misses one tap in three, or taps blindly all the time, pays for it', () => {
  const third = ride('child', 'quick', 'normal', false, 0.33), blind = { hits: 0 };
  for (const k of [10, 12, 15]) { const r = chairToy(LEVEL_93, level93Layout, 'normal'), B = r.e.pieces.find((q: { kind: string }) => q.kind === 'emberBranch') as unknown as EmberBranchPiece; r.safe = false; r.useRealInput(undefined, true); r.stand(T.b4[0] + 15, T.y); for (let n = 0; r.p.x < T.b4[1] - 100 && n < 420; n++) { r.frame({ right: true, punch: n % k === 0 }); r.p.hp = 5; r.died = false; } blind.hits += B.fires.log.filter((q) => q.what === 'touch').length; } assert.ok(third.done && third.hits >= 4, `${third.hits} hearts`); assert.ok(blind.hits >= 6, `${blind.hits} hearts in three goes at the fifth beat`);
});
test('SAFE FROM THE START OF THE SWING, and it is quick at its start: one on the side he leaves goes through where he was from the very step he begins; one on the side he goes to has him only once he is there; half way in a third of the time', () => {
  for (const from of ['top', 'under'] as const) for (const at of ['leaves', 'goes'] as const) {
    const r = chairToy(LEVEL_93, level93Layout, 'normal'), B = r.e.pieces.find((q: { kind: string }) => q.kind === 'emberBranch') as unknown as EmberBranchPiece, inp = r.useRealInput(undefined, true); r.safe = false; const quiet = () => { B.fires.clear(); for (const l of B.bark) for (const k of l) k.black = false; }; r.stand(1000, T.y); for (let i = 0; i < 5; i++) { r.frame({}); quiet(); } if (from === 'under') { inp.triggerBranch('turn'); for (let i = 0; i < 14; i++) { r.frame({}); quiet(); } } assert.equal(!!r.p.hanging, from === 'under');
    const side = (from === 'top') === (at === 'leaves') ? 1 : -1, q = B.fires.send({ kind: 'low', side, y: side > 0 ? T.y : T.y + CLAW_THICK, from: 1000 + 40, to: 700, speed: BRANCH.speed }, { t: 0, easy: false } as never); q.phase = 'fly'; const hp = r.p.hp, y0 = r.p.y, whole = 124; inp.triggerBranch('turn'); let n = 0, half = 0; while ((r.p.clawSafe || !n) && n++ < 20) { r.frame({}); if (!half && Math.abs(r.p.y - y0) > whole / 2) half = n; assert.equal(r.p.hp, hp, `${from}, ${at}: hit in the swing, step ${n}`); }
    assert.ok(n <= 6 && half <= 2, `there after ${n} steps, half way after ${half}`); for (let i = 0; i < 12; i++) r.frame({}); assert.equal(r.p.hp < hp, at === 'goes', `${from}, ${at}`);
  }
});
test('THE PRESS WINS: a finger on the glass as one reaches him, and it is a tap yet: it waits for that thumb, a third of a second at the most, and goes by him; later, or no tap at all, and it has him; planted: no such grace, and it has him', () => {
  const L = FIRE.late as { normal: number; lies: number }, hit = (lifts: number, on = true) => {
    const r = chairToy(LEVEL_93, level93Layout, 'normal'), B = r.e.pieces.find((q: { kind: string }) => q.kind === 'emberBranch') as unknown as EmberBranchPiece, inp = r.useRealInput(undefined, true); r.safe = false; r.stand(1000, T.y); for (let i = 0; i < 5; i++) { r.frame({}); B.fires.clear(); } const hp = r.p.hp, q = B.fires.send({ kind: 'low', side: 1, y: T.y, from: 1000 + 60, to: 700, speed: BRANCH.speed }, { t: 0, easy: false } as never); q.phase = 'fly'; let n = 0, down = on, reached = 0; inp.pressing = () => down;
    while (n++ < 24) { if (q.x - 1000 < 24) reached ||= n; if (reached && (n - reached) / 30 >= lifts - 0.001 && down) { down = false; inp.triggerBranch('turn'); } r.frame({}); } return r.p.hp < hp;
  };
  assert.equal(hit(0), false); assert.equal(hit(0.067), false); assert.equal(hit(0.2), false, 'a slow tap'); assert.equal(hit(0.4), true); assert.equal(hit(9), true); assert.equal(hit(9, false), true); const was = { ...L }; L.normal = L.lies = 0; try { assert.equal(hit(0.067), true); } finally { Object.assign(L, was); }
  // (and what the glass says of it: only a finger that landed so lately, and lies there; never one that rests or steers)
  const o = glass('top'); o.G.down(1, 300, 500, 0); assert.ok(o.G.presses(200)); assert.ok(!o.G.presses(340), 'it rests'); const s = glass('top'); s.go(1, 0, stroke(90, 500, 60, 0, 60), false); assert.ok(!s.G.presses(100), 'it steers');
});
