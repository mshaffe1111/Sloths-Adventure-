/** HE ROCKS THE CRADLE (cradle.ts, nightTree.ts lull; 8-8's crown, ENG-W6LIGHTS): his ordinary passing shoves it, it dies down by itself, she looks till she sleeps, and nobody in it ever wakes */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Cradle, NEST } from './cradle.ts';
import { NightTree, TREE, type TreeEvent, type TreeHim } from './nightTree.ts';
import { NIGHT_TREE_TOY, nightTreeLayout, TREES } from './direct/nightTreeHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import { oneScreenView } from './oneScreen.ts';
import type { NightTreePiece } from './pieces/nightTreePiece.ts';

const DT = 1 / 30, FAR: TreeHim = { x: -9999, y: 9999, vx: 0, vy: 0, grounded: false, steer: 0 }, R = TREES.nest, Y = R.floor - 2 * TREE.storey;
const tree = (easy = false) => { const t = new NightTree(R, easy), b = t.beasts[0]; Object.assign(b, { mode: 'stroll', up: 2, x: R.x + 390, y: Y, d: 1 }); return { t, b, n: t.nest! }; };
const run = (t: NightTree, s: number, him: TreeHim = FAR) => { const o: TreeEvent[] = []; for (let k = 0; k < Math.round(s * 30); k++) o.push(...t.step(DT, him).out); return o.map((e) => e.what); };
const by = (d: 1 | -1, vx = 285): TreeHim => ({ x: R.x + R.nest!.x - d * 30, y: Y, vx: d * vx, vy: 0, grounded: true, steer: d });

test('one that passes shoves it his way, by his ordinary run; standing by it nothing moves; it is still again within 5 s, and it never goes further than it may', () => {
  for (const d of [1, -1] as const) { const n = new Cradle(0, 0); assert.equal(n.step(DT, { x: n.at.x, y: n.at.y + 60, vx: 0, vy: 0 }), false); assert.ok(n.step(DT, { x: -d * 30, y: NEST.long + 60, vx: d * 285, vy: 0 })); assert.equal(Math.sign(n.om), d); let s = 0; while (n.swing > NEST.rocks && s < 9) { n.step(DT, null); s += DT; } assert.ok(s > 1.5 && s < 5, `${s}`); }
  const n = new Cradle(0, 0); let most = 0; for (let k = 0; k < 3000; k++) { const d = Math.sign(n.om) || 1; n.step(DT, { x: n.at.x, y: n.at.y + 60, vx: d * 400, vy: 0 }); most = Math.max(most, Math.abs(n.th)); } assert.ok(most <= NEST.most + 1e-9, `${most}`);
});
test('she stands and looks, her head goes with it, and she yawns and goes over by herself: on Normal one shove is not enough, two are; on Easy one is; and she lies longer than from a bump', () => {
  for (const [easy, shoves, over] of [[false, 1, false], [false, 2, true], [true, 1, true]] as const) {
    const { t, b } = tree(easy), out: string[] = []; let left = 0, right = 0, yawned = false; const x = b.x;
    for (let k = 0; k < shoves; k++) { { const d = (k % 2 ? -1 : 1) as 1 | -1; out.push(...t.step(DT, { ...by(d), x: t.nest!.at.x - d * 30 }).out.map((e) => e.what)); } for (let f = 0; f < 42; f++) { out.push(...run(t, DT)); left = Math.min(left, b.gaze); right = Math.max(right, b.gaze); yawned ||= b.yawn >= 0; if (b.look > 0) assert.equal(b.x, x, 'she stands'); } }
    for (let f = 0; f < 60 && !out.includes('lulled'); f++) { out.push(...run(t, DT)); yawned ||= b.yawn >= 0; }
    assert.equal(out.includes('lulled'), over, `${easy ? 'Easy' : 'Normal'}, ${shoves}: ${b.look.toFixed(2)}`); assert.ok(right > 0.5);
    if (over) { assert.ok(yawned && b.mode === 'over' && b.dozes && b.t > t.beasts.length && b.up === 2); assert.ok(b.t > (easy ? 10 : 7) + 2); } if (shoves > 1) assert.ok(left < -0.3);
  }
});
test('from the bough below she looks up at it, from the foot she sees nothing of it; of two only one looks; and it wakes nobody who sleeps, however hard he rocks', () => {
  const { t, b } = tree(); Object.assign(b, { up: 1, y: R.floor - TREE.storey }); t.step(DT, by(1)); run(t, 0.5); assert.ok(b.look > 0.3); const low = tree(); Object.assign(low.b, { up: 0, y: R.floor }); low.t.step(DT, by(1)); run(low.t, 0.5); assert.equal(low.b.look, 0);
  const two = new NightTree({ ...R, hollows: TREES.quiet.hollows.slice(0, 3).map((h, i) => ({ ...h, up: [2, 2, 0][i], end: ([1, -1, 1] as const)[i] })), beasts: [{ kind: 'ocelot', hollow: 0 }, { kind: 'tayra', hollow: 0 }] }, false);
  two.beasts.forEach((q, i) => Object.assign(q, { mode: 'stroll', up: 2, x: R.x + 340 + i * 90, y: Y, d: 1 })); two.step(DT, by(1)); run(two, 0.6); assert.equal(two.beasts.filter((q) => q.look > 0).length, 1);
  const q = new NightTree({ ...R, hollows: two.r.hollows, beasts: two.r.beasts }, false); Object.assign(q.beasts[0], { mode: 'bed', hollow: 0, x: q.hollows[0].x, y: q.hollows[0].y, up: -1 }); q.hollows[0].full = 0; const o: string[] = []; for (let k = 0; k < 40; k++) o.push(...run(q, 0.5, by(k % 2 ? 1 : -1))); assert.ok(o.includes('rock') && !o.includes('eye') && !o.includes('woken')); assert.equal(q.hollows[0].full, 0);
});
test('shoved when it swings wide already, one of them says "Again!", and it goes on swinging as before', () => {
  const { t, n } = tree(); let k = 0; for (; k < 8 && !n.says; k++) { const d = Math.sign(n.om) || 1; t.step(DT, { ...by(d as 1 | -1), x: n.at.x - d * 30 }); if (!k) assert.equal(n.says, 0, 'not at the first'); if (!n.says) run(t, NEST.beat / 2); }
  assert.ok(n.says > 0 && k >= 2 && k <= 5, `after ${k} shoves`); run(t, NEST.says + 0.1); assert.equal(n.says, 0);
});
test('on the engine: he leaps across the gap by his ordinary run and hop, and back, and she sleeps', () => {
  const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('nest'), 'normal'), P = (r.e.pieces as unknown as NightTreePiece[]).find((q) => q.kind === 'nightTree')!, T = P.tree; for (let f = 0; f < 120; f++) r.frame({}); assert.equal(T.beasts[0].up, 2);
  r.stand(R.x + 90, Y); let s = 0; const go = (d: 1 | -1) => { for (let f = 0; f < 34; f++, s++) r.frame({ right: d > 0 && f < 20, left: d < 0 && f < 20, press: f === 4, jump: f >= 4 && f < 14 }); }; for (let k = 0; k < 6 && !P.log.some((e) => e.what === 'lulled'); k++) go(k % 2 ? -1 : 1);
  assert.ok(P.log.some((e) => e.what === 'lulled') && s < 10 * 30, `${T.nest!.shoves} shoves, ${(s / 30).toFixed(1)} s, look ${T.beasts[0].look}`);
});

test('THE CROWN: the harpy has wings: a bump sends her up, and down again, and the nest stirs; rocked, she sleeps; sitting tired she is not to be tipped either: only the nest gets her', () => {
  const t = new NightTree(TREES.crown, false), b = t.beasts[2], r = t.r, y = r.floor - TREE.storey, him: TreeHim = { x: -9999, y: 9999, vx: 0, vy: 0, grounded: false, steer: 0 }; assert.ok(b.wings && !t.beasts[0].wings);
  t.beasts.slice(0, 2).forEach((q, i) => { const h = t.hollows[i]; Object.assign(q, { mode: 'bed', hollow: i, x: h.x, y: h.y, up: -1 }); h.full = i; }); Object.assign(b, { mode: 'stroll', up: 1, x: r.x + 220, y, d: 1 });
  let out: TreeEvent[] = []; t.bump(1, b.x, out); assert.deepEqual(out.map((e) => e.what), ['bump', 'flutter']); assert.ok(t.nest!.om !== 0, 'look, there'); run(t, 1.2); assert.equal(b.mode, 'stroll');
  Object.assign(b, { up: 1, y, vy: 0, hop: -1, sits: 2, start: -1 }); out = []; t.bump(1, b.x, out); assert.deepEqual(out.map((e) => e.what), ['bump', 'flutter']); assert.equal(b.mode, 'stroll'); void him;
  Object.assign(b, { mode: 'stroll', t: 0, up: 1, y, vy: 0, hop: -1, sits: 0, start: -1, look: 0 }); const n = t.nest!, all: string[] = []; for (let k = 0; k < 5 && !all.includes('lulled'); k++) { const d = Math.sign(n.om) || 1; all.push(...t.step(DT, { x: n.at.x - d * 30, y: n.at.y + 60, vx: d * 285, vy: 0, grounded: false, steer: 0 }).out.map((e) => e.what), ...run(t, 1)); } assert.ok(all.includes('lulled'), all.join(' '));
});

test('ONLY THE NEST GETS THE HARPY: before anybody has touched anything it swings once by itself, and her head goes with it; tired she sits, yawns and looks at it, each time longer; and nothing else happening it swings on till she is over: so she is always had, and by what she looks at', () => {
  for (const easy of [false, true]) for (const x of [60, 220, 440, 500]) for (const up of [1, 2]) {
    const t = new NightTree(TREES.crown, easy), b = t.beasts[2], r = t.r, row = r.boughs.find((k) => k.up === up && x > k.x0 + 10 && x < k.x1 - 10); if (!row) continue;
    t.beasts.slice(0, 2).forEach((q, i) => { const h = t.hollows[i]; Object.assign(q, { mode: 'bed', hollow: i, x: h.x, y: h.y, up: -1 }); h.full = i; }); Object.assign(b, { mode: 'stroll', up, x: r.x + x, y: r.floor - up * TREE.storey, d: 1 });
    let shown = -1, end = -1, over = 0; const looks: number[] = []; let look = 0, s = 0;
    for (; s < 120 && end < 0; s += DT) { const o = t.step(DT, FAR).out; if (b.look > look) look = b.look; else if (look && b.look <= 0) { looks.push(look); look = 0; } if (shown < 0 && b.look > 0.5) shown = s; if (o.some((e) => e.what === 'lulled')) end = s; else if (o.some((e) => e.what === 'over')) over++; if (s < TREE.alone1 - 0.1) assert.ok(b.mode === 'stroll' || b.mode === 'home', 'the first look alone does not do it'); }
    // (at the latest: she may be on the ground just then, and on her way up again)
    assert.ok(shown >= 0 && shown < 9, `${x} ${up}: first look ${shown}`); assert.ok(end > TREE.alone1 && end < TREE.alone1 + 16, `${x} ${up} ${easy}: asleep after ${end}`); assert.equal(over, 0); assert.equal(t.nest!.shoves, 0);
  }
});

test('THE WHOLE NEST IS IN THE PICTURE, however wide it swings, on every phone, both ways up; and he is 40 px or more', () => {
  const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('crown'), 'normal'), P = (r.e.pieces as unknown as NightTreePiece[]).find((q) => q.kind === 'nightTree')!, n = P.tree.nest!, b = P.oneScreen;
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [782, 288]]) { const v = oneScreenView(b, w, h); assert.ok(89 * v.zoom >= 40, `${w} x ${h}: ${(89 * v.zoom).toFixed(1)}`); for (const th of [-NEST.most, 0, NEST.most]) { const x = n.x + Math.sin(th) * NEST.long, y = n.y + Math.cos(th) * NEST.long; assert.ok(y - NEST.tall - 26 >= v.y && y + NEST.tall <= v.y + h / v.zoom && x - NEST.wide >= v.x && x + NEST.wide <= v.x + w / v.zoom, `${w} x ${h} at ${th}: ${Math.round(y - v.y)}`); } }
});

test('THE NEST ANSWERS A BUMP: she is sent up, it swings wide, and as she is down again she stands and looks up at it; no bump tips her; and who only goes on bumping has her too, by the nest, which swings on by itself in the end', () => {
  for (const easy of [false, true]) for (const [up, x] of [[1, 220], [1, 60], [2, 440], [2, 60]]) {
    const t = new NightTree(TREES.crown, easy), b = t.beasts[2], r = t.r; t.beasts.slice(0, 2).forEach((q, i) => { const h = t.hollows[i]; Object.assign(q, { mode: 'bed', hollow: i, x: h.x, y: h.y, up: -1 }); h.full = i; });
    Object.assign(b, { mode: 'stroll', up, x: r.x + x, y: r.floor - up * TREE.storey, d: 1 }); t.nest!.shown = true; const out: TreeEvent[] = []; t.bump(up, b.x, out); assert.ok(out.some((e) => e.what === 'flutter'));
    let wide = 0, looks = 0, first = -1, held = 0; for (let f = 0; f < 90; f++) { t.step(DT, FAR); wide = Math.max(wide, Math.abs(t.nest!.th)); const peers = b.peer > 0 && b.up > 0 && b.hop < 0; if (peers) { held += DT; assert.equal(b.d, t.nest!.x < b.x ? -1 : 1, 'to the nest'); } if ((b.look > 0 || peers) && b.up > 0) { looks += DT; if (first < 0) first = f * DT; } }
    assert.ok(held > TREE.peers - 0.1, `her head up at it for ${held.toFixed(1)}`); assert.ok(t.nest!.shines && t.nest!.lit === 1);
    assert.ok(wide > 0.25, `it swings ${wide.toFixed(2)}`); assert.ok(first >= 0 && first < 1.5 && looks > 0.6, `${easy} ${up} ${x}: she looks after ${first.toFixed(1)} for ${looks.toFixed(1)}`);
    // (he goes on bumping her, a bump each 1.5 s or 3 s: not by a bump, but by the nest she looks at, longer each time, and soon enough)
    for (const each of [45, 90]) { const q = new NightTree(TREES.crown, easy), c = q.beasts[2]; q.beasts.slice(0, 2).forEach((z, i) => { const h = q.hollows[i]; Object.assign(z, { mode: 'bed', hollow: i, x: h.x, y: h.y, up: -1 }); h.full = i; h.t = 9; }); Object.assign(c, { mode: 'stroll', up, x: r.x + x, y: r.floor - up * TREE.storey, d: 1 });
      let n = 0, end = -1, third = -1; for (let f = 0; f < 40 * 30 && end < 0; f++) { if (f % each === 0 && c.up > 0 && !q.hears(c.up, c.x).length) { const o: TreeEvent[] = []; q.bump(c.up, c.x, o); if (o.some((z) => z.what === 'flutter')) n++; if (n === NEST.enough && third < 0) third = f * DT; } const o = q.step(DT, FAR).out.filter((z) => z.who === 2); if (o.some((z) => z.what === 'over')) { end = f * DT; assert.ok(o.some((z) => z.what === 'lulled'), 'by the nest'); } } assert.ok(third >= 0 && end > third && end - third < 3.5, `${easy} ${up} ${x}, a bump each ${each / 30} s: ${n} bumps, asleep after ${end.toFixed(0)}`); }
  }
});

test('A BUMP NEAR HER COUNTS: beside her, or in the middle of a hop, the nest swings, and lights up from the first; three of them and she is over within 4 s, by the nest; and one on the other bough is nothing to her', () => {
  for (const easy of [false, true]) for (const how of ['beside', 'in a hop'] as const) {
    const t = new NightTree(TREES.crown, easy), b = t.beasts[2], r = t.r; t.beasts.slice(0, 2).forEach((q, i) => { const h = t.hollows[i]; Object.assign(q, { mode: 'bed', hollow: i, x: h.x, y: h.y, up: -1 }); h.full = i; h.t = 9; });
    Object.assign(b, { mode: 'stroll', up: 1, x: r.x + 60, y: r.floor - TREE.storey, d: 1, sat: -9 }); t.nest!.shown = true; assert.ok(!t.nest!.shines); t.bump(1, r.x + 500, []); assert.ok(!t.nest!.shines && b.peer === 0);
    let n = 0, third = -1, end = -1; for (let f = 0; f < 30 * 30 && end < 0; f++) {
      if (n < 3 && b.up > 0 && (how === 'beside' ? b.hop < 0 && b.peer <= 0 : b.hop > 0.2)) { const o: TreeEvent[] = []; t.bump(b.up, b.x + (how === 'beside' ? TREE.on + 25 : 0), o); assert.ok(!o.some((e) => e.what === 'over')); assert.ok(t.nest!.shines); if (++n === 3) third = f * DT; }
      if (t.step(DT, FAR).out.some((e) => e.who === 2 && e.what === 'lulled')) end = f * DT;
    }
    assert.ok(third >= 0 && end > third && end - third < 4, `${easy} ${how}: ${n} bumps, the third at ${third.toFixed(1)}, over at ${end.toFixed(1)}`);
  }
});
