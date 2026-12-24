/** THE TWO HEADS (headRoll.ts Pair, pieces/headPiece.ts; ENG-W7HEAD), on the real engine at 30 frames and their toys (7-41, 7-42). The lead's rules of 12-23, one by one; and any hand at all has both down. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { HEADS_HARD, HEADS_TOY, headsHardLayout, headsHouseLayout, headsToyLayout } from './direct/headHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { Ball, HEAD, TWO, place, type HeadRow } from './headRoll.ts';
import { eyeStep, HEAD_ROUND_PARTS } from './headRoundArt.ts';
import { anyHand, bringsDown, fetching, onHeads, rider, rides, type Toy } from '../../tools/inspect/headsPlay.ts';

const BOTH = ['normal', 'easy'] as const, FREE = { vx: 0, vy: 0, air: false, asleep: false, bed: false, glide: null, hole: null, stun: 0, bumped: false, kept: null, edge: false, ended: false };
/** both on their floors, `d` px along each one's open way (on a landing: from where they come down), rolling `way` (1: the open way); he on the first of them */
function laid(toy: Toy, one: [number, number, (1 | -1)?], two: [number, number, (1 | -1)?], sleeps: { one?: true; two?: true } = {}) {
  const q = rider(toy); q.on(); const set = (b: Ball, [k, d, way = 1]: [number, number, (1 | -1)?], asleep?: true) => { const f = q.k.row.path[k]; Object.assign(b, FREE, { k, x: f.x + f.way * d, y: f.y - HEAD.r, dir: f.way * way, look: asleep ? 0 : f.way * way, asleep: !!asleep, vx: asleep ? 0 : f.way * way * b.roll }); };
  const [a, b] = q.balls(); set(a, one, sleeps.one); set(b, two, sleeps.two); q.k.who = 0; q.k.on = 'on'; Object.assign(q.r.p, { x: a.x, y: a.top, vx: 0, vy: 0, grounded: true });
  const wait = (f: () => boolean, most = 12, pad = {}) => { let n = 0; while (!f() && n++ < most * 30) q.frame(pad); return f(); }; return { ...q, a, b, wait, go: (s: number, pad = {}) => { for (let i = 0; i < Math.round(s * 30); i++) q.frame(pad); }, get t() { return q.t; } };
}

test('THE ONE HE LEAVES rolls on the way he last leaned it, floor after floor, his lean kept for the next; at a wall it stops, shuts its eyes and sleeps till he comes', () => {
  onHeads('ride', 'normal', () => {
    // (he hops over; the first keeps the word he gave it for the next floor)
    const q = laid('ride', [2, 60], [2, 200]); q.frame({ right: true }); assert.equal(q.a.kept?.way, 1); q.go(0.2); q.frame({ left: true, jump: true, press: true }); for (let i = 0; i < 12; i++) q.frame({ left: true, jump: true }); assert.ok(q.wait(() => q.k.who === 1 && q.k.on === 'on', 2)); assert.equal(q.b.kept, null, 'a hop over is no word'); assert.equal(q.a.kept?.way, 1);
    assert.ok(q.wait(() => q.a.k === 3 && !q.a.air, 9)); q.wait(() => q.a.asleep, 6); const f = q.k.row.path[3]; assert.ok(q.a.asleep && Math.abs((q.a.x - f.x) * f.way + HEAD.shut) < 1, 'on floor 4 the way he said, to the wall, and asleep'); 
    // (with no word it keeps its way: floors 3, 4 and 5 all go left, 6 has its wall there)
    const w = laid('ride', [2, -100], [2, 120]); w.k.on = 'done'; Object.assign(w.r.p, { x: w.k.row.path[2].x, y: w.k.row.path[2].y }); assert.ok(w.wait(() => w.b.asleep, 20)); assert.equal(w.b.k, 5); assert.deepEqual(w.k.log.filter((e) => e.n && e.what === 'land').map((e) => e.k), [3, 4, 5]);
  });
});

test('A BUMP: both wait a breath, nobody falls off by it, and both go to the open end, whoever slept first; the sleeper by the wall comes round in front', () => {
  for (const s of BOTH) onHeads('ride', s, () => {
    for (const [one, two, dir] of [[[2, 0], [2, 150], 'before it'], [[2, 0, -1], [2, -HEAD.shut], 'at the wall']] as Array<[[number, number, (1 | -1)?], [number, number], string]>) {
      const q = laid('ride', one, two, { two: true }), breath = HEAD.breath[s]; let still = 0; assert.ok(q.wait(() => q.did('meet') === 1, 3)); while (q.did('drop') === 0 && still < 9) { q.frame(); still += 1 / 30; assert.equal(q.k.on, 'on', `${s}, ${dir}: he stays on`); assert.ok(Math.abs(q.r.p.y - q.a.top) < 3); }
      const goes = q.k.log.filter((e) => e.what === 'goes').map((e) => e.t), meet = q.k.log.find((e) => e.what === 'meet')!.t; assert.ok(goes.length === 2 && goes.every((t) => Math.abs(t - meet - breath) < 0.15), `${s}, ${dir}: ${goes.map((t) => (t - meet).toFixed(2))} s after it`); assert.equal(q.k.log.find((e) => e.what === 'drop')!.n, 1, `${dir}: the sleeper goes first`);
      q.wait(() => q.a.k === 3 && !q.a.air, 9); assert.ok(q.r.p.hp === 5 && q.k.on === 'on');
    }
    // (one behind the other the same way is no bump)
    const z = laid('ride', [2, 0], [2, 135]); z.b.vx = 0; let near = 999; for (let i = 0; i < 40; i++) { z.frame(); near = Math.min(near, Math.abs(z.a.x - z.b.x)); } assert.ok(near >= TWO.gap - 1 && near < TWO.gap + 2, `close behind it: ${near.toFixed(0)}`); assert.equal(z.did('meet'), 0);
  });
});

test('IT NEVER COMES DOWN ON ITS FELLOW: it waits at the edge till there is room; on Easy the empty one waits there till he is on its floor or under it', () => {
  onHeads('ride', 'normal', () => { const q = laid('ride', [2, 280], [3, 20]); q.b.vx = 0; q.b.stun = 3; assert.ok(q.wait(() => q.a.edge, 2)); q.go(2); assert.ok(q.a.k === 2 && !q.a.air); assert.ok(q.wait(() => q.a.k === 3 && !q.a.air, 4) && Math.abs(q.a.x - q.b.x) >= TWO.gap - 1); });
  for (const s of BOTH) onHeads('ride', s, () => {
    // (he is two floors over it)
    const q = laid('ride', [1, 0], [3, 200], { one: true }); q.go(5); assert.equal(q.b.k > 3, s === 'normal', `${s}: it is on floor ${q.b.k + 1}`); if (s === 'easy') { assert.ok(q.b.edge && !q.b.asleep); const f = q.k.row.path[3]; q.k.on = 'waits'; Object.assign(q.r.p, { x: f.x - f.way * 100, y: f.y - 12, grounded: false, vx: 0, vy: 0 }); assert.ok(q.wait(() => q.b.k === 4, 3), 'he is down, and it goes'); }
  });
});

test('WHERE ITS FRIEND SLEEPS the one he rides stops, and looks at him for a breath: his lean now is for THIS floor; with none it lies there and asks. Whoever comes down half on a sleeper comes down beside him, and that is a bump', () => {
  for (const s of BOTH) onHeads('ride', s, () => {
    const down = () => { const q = laid('ride', [2, 200], [3, -HEAD.shut], { two: true }); assert.ok(q.wait(() => q.a.k === 3 && !q.a.air, 4)); assert.equal(q.a.friend, q.b.x); return q; }, breath = HEAD.breath[s], toward = (q: ReturnType<typeof down>) => (q.b.x > q.a.x ? { right: true } : { left: true });
    // (nothing said: a breath, and then it waits for a word, however long; away from him, and it goes on its way)
    const no = down(); let t = 0; while (!no.a.asks && t < 5) { no.frame(); t += 1 / 30; } assert.ok(Math.abs(t - breath) < 0.2, `${s}: ${t.toFixed(2)} s`); no.go(20); assert.ok(no.a.k === 3 && no.a.asks && no.did('meet') === 0); no.go(breath + 1, no.a.way > 0 ? { right: true } : { left: true }); assert.ok((no.a.x - no.k.row.path[3].x) * no.a.way > 20 && no.did('meet') === 0);
    // (a lean toward him, at once or late: over to him, and he wakes)
    for (const after of [0.2, breath - 0.4]) { const q = down(); q.go(after); q.frame(toward(q)); assert.equal(q.a.friend, null); assert.ok(q.wait(() => q.did('meet') === 1, 3) && !q.b.asleep, `${s}, after ${after} s`); }
    // (a thumb held on since the floor before is no answer)
    const held = laid('ride', [2, 200], [3, -HEAD.shut], { two: true }), pad = held.k.row.path[3].way > 0 ? { right: true } : { left: true }; held.wait(() => held.a.k === 3 && !held.a.air, 4, pad); held.go(0.5, pad); assert.ok(held.a.friend !== null && held.a.vx === 0);
    // (asleep 100 px from where it comes down)
    const near = laid('ride', [2, 200], [3, -100], { two: true }); assert.ok(near.wait(() => near.a.k === 3 && !near.a.air, 4)); assert.ok(near.did('meet') === 1 && Math.abs(near.a.x - near.b.x) >= TWO.gap - 1 && !near.b.asleep && near.k.on === 'on');
  });
});

test('THEY KNOW EACH OTHER after the first bump: every other one costs a second, not a breath; a lean toward the sleeper is enough, he wakes and comes round in front; away from him it looks its whole breath. Without its friend it goes heavily: who leaves one behind is not the quicker', () => {
  for (const s of BOTH) {
    onHeads('ride', s, () => {
      const down = (knows: boolean) => { const q = laid('ride', [2, 200], [3, -HEAD.shut], { two: true }), P = q.k.pair as unknown as { met: boolean; bumped: boolean }; P.met = true; P.bumped = knows; assert.ok(q.wait(() => q.a.k === 3 && !q.a.air, 4)); q.go(0.3); return q; }, to = (q: ReturnType<typeof down>, toward: boolean) => (q.b.x > q.a.x) === toward ? { right: true } : { left: true };
      const goes = (q: ReturnType<typeof down>, n: 0 | 1) => { let t = 0; const b = n ? q.b : q.a; while ((b.stun > 0 || b.glide || Math.abs(b.vx) < 1) && t < 6) { q.frame(); t += 1 / 30; } return t; };
      const c = down(true); c.frame(to(c, true)); assert.ok(c.did('meet') === 1 && !c.b.asleep, `${s}: called, and he wakes where he lies`); const t = goes(c, 1); assert.ok(t > 0.8 && t < 1.25, `${s}: ${t.toFixed(2)} s`); assert.ok((c.b.x - c.a.x) * c.a.way > TWO.gap - 2, 'he is in front'); assert.ok(Math.abs(c.r.p.x - c.a.x) < 14 && c.k.on === 'on');
      const f = down(false); f.frame(to(f, true)); assert.ok(f.did('meet') === 0 && f.b.asleep, 'they do not know each other yet: it rolls over to him');
      const w = down(true); w.frame(to(w, false)); const u = goes(w, 0); assert.ok(u > HEAD.breath[s] - 0.5, `${s}: away from him, after ${u.toFixed(2)} s`); w.go(0.8); assert.ok(w.b.asleep && Math.abs(Math.abs(w.a.vx) - w.a.roll) < 1, 'on the same floor yet'); w.wait(() => w.a.k === 4 && !w.a.air, 5); w.go(1.2); assert.ok(Math.abs(Math.abs(w.a.vx) - w.a.roll * TWO.misses) < 2 && w.k.looks[0].sorry >= 0.5, `${s}: heavily, ${w.a.vx.toFixed(0)}`);
    });
    // (the sure hand, and the same one who always leans away: from the meeting to the open landing. An ordinary hand's plays differ by ten seconds and more: five hundred of each, `npx tsx tools/inspect/headsPlay.ts --fetch 500`)
    const T = fetching(['sure', 'sureleaves'], s, 1); console.log(`    ${s}: brings him ${T[0].middle.toFixed(1)} s, leaves him ${T[1].middle.toFixed(1)}`); assert.ok(T[0].middle < T[1].middle);
  }
});

test('DOWN THROUGH THE HOLE, and no word from him: the one he is not on goes for the open end of the floor under it, from whichever side it rolled in, the one he rides asks there; his word counts all the same; down over an edge the empty one keeps its way', () => {
  for (const way of [1, -1] as const) for (const from of [-200, 200]) for (const word of [0, 1, -1] as const) for (const easy of [true, false]) {
    const row: HeadRow = { path: [{ x: 1000, y: 500, way: 1, land: { beds: [800, 1200], rest: 1000 } }, { x: 1000, y: 845, way }, { x: 1000 + way * 350, y: 1190, way: 1 }], end: { x: 2000, y: 1535 } }, b = new Ball(row, easy);
    Object.assign(b, { asleep: false, x: 1000 + from }); b.leaves(0); for (let i = 0; i < 400 && !(b.k === 1 && !b.air); i++) b.step(1 / 30, i === 3 ? word : 0, false, { alone: !word });
    assert.equal(b.k, 1); assert.equal(b.dir, word || way, `${from} ${word}`); if (word) continue; let n = 0; while (!(b.y > 1100 && !b.air) && n++ < 400) b.step(1 / 30, 0, false, { alone: true }); assert.ok(n < 400); assert.equal(b.dir, way);
  }
});

test('PAINTED ROUND THEM: every part is in the picture, whole and at two to one; the great eye opens by steps; the three-cornered one comes to rest with a corner down in its bed, on its flat side on a floor, and stays where it is', () => {
  const need = ['wallFace', 'wallPupil', 'wallBrow', ...[0, 1, 2, 3].map((i) => `wallEye${i}`), ...[0, 1, 2].map((i) => `wallMouth${i}`), ...['bedBack', 'bedGlow', 'bedFront', 'trap'].flatMap((n) => [`${n}0`, `${n}1`]), 'lampGlow', 'lampDark', 'lampLit', 'barRod', 'barBlock', 'post', ...[0, 1, 2, 3].map((i) => `plug${i}`)];
  for (const n of need) { const p = HEAD_ROUND_PARTS[n]; assert.ok(p && p[2] === 2 * p[6] && p[3] === 2 * p[7], n); } assert.deepEqual(Object.keys(HEAD_ROUND_PARTS).sort(), need.sort());
  assert.deepEqual([0, 0.2, 0.6, 1].map(eyeStep), [0, 1, 2, 3]); const third = (2 * Math.PI) / 3, off = (a: number, to: number) => Math.abs((((a - to) % third) + 1.5 * third) % third - third / 2);
  onHeads('ride', 'normal', () => {
    const q = laid('ride', [2, 0], [3, 100], { two: true }); q.b.turn = 1.3; q.a.turn = 1.3; q.k.on = 'done'; const x = q.b.x; q.go(1); assert.ok(off(q.b.turn, 0) < 0.02 && q.b.x === x, `${q.b.turn}`);
    const L = q.k.row.path[8].land!; Object.assign(q.b, { k: 8, x: L.beds[1], y: q.k.row.path[8].y - HEAD.r, bed: true, asleep: false, vx: 0, stun: 0 }); q.go(1); assert.ok(off(q.b.turn, Math.PI / 3) < 0.02, `${q.b.turn}`);
  });
});

test('NOBODY IS LEFT FOR GOOD: one behind him goes after him, to the open ends; one he leaves asleep wakes, comes down to the floor over his and waits there at the edge, awake, and calls; he hops off, climbs up, on to it, and both are there: under 8 seconds', () => {
  for (const s of BOTH) onHeads('house', s, () => {
    // (he rides the front one; the other is a floor behind: no wall gets it)
    const q = laid('house', [7, 0], [5, 250]); q.k.pair.met = true; for (let i = 0; i < 300 && q.a.k < 12; i++) { const n = q.k.row.path[Math.min(q.a.k + 1, 11)].way; q.frame({ right: n > 0, left: n < 0 }); } assert.ok(!q.k.log.some((e) => e.n === 1 && e.what === 'sleeps') && q.b.k > 6, `${s}: it lies on floor ${q.b.k + 1}`);
    // (left asleep on the eleventh: he goes down on the landing)
    const L = laid('house', [11, 200], [10, -HEAD.shut], { two: true }); L.k.pair.met = true; assert.ok(L.wait(() => L.a.k === 12 && !L.a.air, 5)); const t0 = L.t; assert.ok(L.did('after') === 1); let i = 0;
    // (off, to the side the vine is on, and up)
    const F = L.k.row.path[11], vine = F.x + F.way * (HEAD.open + 16); while (!(L.b.k === 12 && !L.b.air) && i++ < 30 * 20) {
      const p = L.r.p, d = vine - p.x; if (L.k.on === 'on' && L.k.who === 0) L.frame({ right: d > 0, left: d <= 0, jump: true, press: i % 12 === 1 }); else if (L.k.on === 'on') L.frame(); else if (p.climbing) L.frame(p.y > F.y - 6 ? { up: true } : { left: F.way > 0, right: F.way < 0, jump: true, press: i % 12 === 0 }); else if (p.y > F.y + 20) L.frame(Math.abs(d) > 9 ? { right: d > 0, left: d < 0 } : { up: true, jump: i % 20 < 10, press: i % 20 === 0 }); else { const e = L.b.x - p.x; L.frame({ right: e > 14, left: e < -14, jump: i % 26 < 20, press: i % 26 === 0 || i % 26 === 12 }); }
    }
    assert.ok(L.b.k === 12 && L.k.who === 1 && L.k.on === 'on' && L.t - t0 < (s === 'easy' ? 9 : 8), `${s}: ${(L.t - t0).toFixed(1)} s, he ${L.k.on} at ${L.r.p.x.toFixed(0)},${L.r.p.y.toFixed(0)}, it on floor ${L.b.k + 1}`);
    // (it stands where he can see it: at the edge, over the landing, its eyes open; and never comes down by itself)
    const w = laid('house', [12, 0], [10, -HEAD.shut], { two: true }); w.k.pair.met = true; assert.ok(w.wait(() => w.b.k === 11 && w.b.edge, 9)); w.go(6); assert.ok(w.b.k === 11 && w.b.edge && !w.b.asleep && w.k.looks[1].open[0] > 0.9);
    // (he is up on it: time for a word before it goes over the edge)
    Object.assign(w.a, { x: w.k.row.path[12].land!.beds[0], bed: true }); w.k.who = 1; w.k.on = 'on'; Object.assign(w.r.p, { x: w.b.x, y: w.b.top, vx: 0, vy: 0, grounded: true }); let up = 0; while (!w.b.air && up < 4) { w.frame(); up += 1 / 30; } assert.ok(up > TWO.up - 0.05 && up < TWO.up + 0.4, `${s}: ${up.toFixed(2)} s`);
  });
});

test('OVER TO THE OTHER: a hop with his thumb toward it, up to 210 px; further off, or the other way, he comes down where he was; between two that roll a fall is a heart on Normal, none on Easy, and he stands on the floor', () => {
  for (const s of BOTH) onHeads('ride', s, () => {
    const hop = (d: number, lean: 1 | -1) => { const q = laid('ride', [2, -60], [2, -60 + d]), dir = (q.k.row.path[2].way * lean) as 1 | -1, pad = { right: dir > 0, left: dir < 0, jump: true }; q.frame({ ...pad, press: true }); for (let i = 0; i < 10; i++) q.frame(pad); q.wait(() => q.k.on === 'on' || q.k.on === 'waits', 2); return q; };
    for (const d of [140, 170, 205]) { const q = hop(d, 1); assert.equal(q.k.who, 1, `${s}, ${d} px`); q.frame(); assert.ok(q.k.pair.met); } assert.equal(hop(240, 1).k.who, 0); assert.equal(hop(170, -1).k.who, 0);
    const q = laid('ride', [2, -60], [2, 100]); q.k.on = 'over'; Object.assign(q.r.p, { x: q.a.x + (q.a.dir > 0 ? 90 : -90), y: q.a.top - 20, vy: 0, grounded: false }); q.b.k = 4; q.b.y = q.k.row.path[4].y - HEAD.r; const f = q.k.row.path[2]; assert.ok(q.wait(() => q.did('missed') === 1, 2)); q.go(0.8); assert.ok(Math.abs(q.r.p.y - f.y) < 2 && q.k.on !== 'over', `${s}: he stands at ${q.r.p.y}`); assert.equal(q.r.p.hp, s === 'normal' ? 4 : 5);
  });
});

test('A LANDING: a word, and it goes to that bed; none, and it lies down on its own bed\'s side; the wrong bed does not fit; both in, and the floor opens, the empty one first; a head left behind: he is let go to fetch it', () => {
  for (const s of BOTH) onHeads('ride', s, () => {
    const K = 8, q = laid('ride', [7, 250], [7, 100]), L = q.k.row.path[K].land!; assert.ok(q.wait(() => q.a.k === K && q.b.k === K && q.a.asleep && q.b.asleep, 9)); assert.deepEqual([q.a.x, q.b.x], [place(L, 0), place(L, 1)]); assert.ok(q.a.x < q.b.x);
    // (on one of them: a word to its bed, and from there on to the other)
    q.go(0.4); q.go(0.3, { left: true }); assert.ok(q.wait(() => q.a.bed, 6)); q.frame(); assert.ok(q.a.x === L.beds[0] && q.k.on === 'waits' && !q.k.pair.landings[0].open); assert.ok(bringsDown(q, 60) < 60 && q.k.pair.landings[0].open); assert.ok(q.e.moments.includes('heads:open:1'));
    const drops = q.k.log.filter((e) => e.what === 'drop' && e.k === K); assert.ok(drops.length === 2 && !drops[0].n && drops[1].n === 1, 'the one he is not on goes first');
    // (the wrong bed: a bump, and over to its own by itself)
    const w = laid('ride', [K, 0, 1], [1, -HEAD.shut], { two: true }); assert.ok(w.wait(() => w.did('bump') === 1, 4) && Math.abs(w.a.x - L.beds[1]) < 1); assert.ok(w.wait(() => w.a.bed, 9) && w.a.x === L.beds[0]);
    // (alone there for three seconds: a line may wait on it; and he is his own)
    assert.ok(w.wait(() => w.e.moments.includes('heads:one'), 4)); assert.ok(bringsDown(w, 120) < 120 && w.both(), 'up the vines for the other');
    const h = laid('ride', [K, -69], [1, -HEAD.shut], { one: true, two: true }); h.frame({ right: true, jump: true, press: true }); for (let i = 0; i < 40; i++) h.frame({ right: true, jump: i < 9 }); assert.ok(h.k.on === 'waits' && h.a.asleep && h.r.p.y === h.k.row.path[K].y, `a hop off the sleeper, and he is on the floor: ${h.k.on}`);
  });
});

test('THE FACE: a bed opens its eye a breath later; ONCE BOTH ARE HOME he cannot breathe any more, however far apart they came, and it opens as fast as every landing; one home too long alone, and it yawns, both sleep in the middle, and the next time an eye stays open longer', () => {
  for (const s of BOTH) onHeads('hard', s, () => {
    const K = 3, stay = TWO.eye[s], breath = HEAD.breath[s], apart = (d: number) => {
      const q = laid('hard', [K, 0], [K, 0]), l = q.k.pair.landings[0], L = q.k.row.path[K].land!; Object.assign(q.a, { x: L.beds[0], bed: true }); Object.assign(q.b, { x: place(L, 1), asleep: true, look: 0 }); const t0 = q.r && q.k.log.length; void t0;
      let t = 0, eye = NaN; while (t < d) { q.frame(); t += 1 / 30; if (Number.isNaN(eye) && l.eyes[0] > 0) eye = t; } if (!l.misses) Object.assign(q.b, { x: L.beds[1], asleep: false, bed: true }); while (!l.open && !l.misses && t < 14) { q.frame(); t += 1 / 30; if (Number.isNaN(eye) && l.eyes[0] > 0) eye = t; } return { q, l, L, eye, open: t }; };
    for (let d = 0; d <= breath + stay - 0.15; d += 0.3) { const q = apart(d); assert.ok(q.l.open && !q.l.misses, `${s}: ${d.toFixed(1)} s apart`); const b = q.q.k.log.filter((e) => e.what === 'opens')[0].t; void b; assert.ok(q.open - d < TWO.opens + 0.15, `${s}: ${(q.open - d).toFixed(2)} s after the second`); if (d > breath + 0.1) assert.ok(Math.abs(q.eye - breath) < 0.12, `${s}: its eye after ${q.eye.toFixed(2)} s`); }
    const no = apart(breath + stay + 0.25); assert.ok(no.l.misses === 1 && !no.l.open); assert.ok(no.q.wait(() => no.q.a.asleep && no.q.b.asleep, 3)); assert.deepEqual([no.q.a.x, no.q.b.x], [place(no.L, 0), place(no.L, 1)]); assert.equal(no.q.k.pair.stays(no.l), stay + TWO.eye.more); assert.equal(no.q.r.p.hp, 5, 'no heart');
    // (HIS PATIENCE GROWS: 0.5 s for the first miss, 1.5 more for the second, 2.5 more for the third, and one at home alone so long and no longer: the lead, 12-23)
    [0, 0.5, 2, 4.5, 8].forEach((more, misses) => { const y = laid('hard', [K, 0], [K, 0]), m = y.k.pair.landings[0], M = y.k.row.path[K].land!; m.misses = misses; assert.equal(y.k.pair.stays(m), stay + more); Object.assign(y.a, { x: M.beds[0], bed: true }); Object.assign(y.b, { x: place(M, 1), asleep: true, look: 0 }); y.go(breath + stay + more - 0.15); assert.ok(m.misses === misses && y.a.bed && m.eyes[0] > 0.9, `${s}: ${misses}, too soon`); y.go(0.4); assert.equal(m.misses, misses + 1, `${s}: ${misses}, too late`); });
    // (the other is not here at all: the eye shuts again by itself, and is shut when the other lies in at last)
    const q = laid('hard', [1, -HEAD.shut], [K, 0], { one: true }), l = q.k.pair.landings[0], L = q.k.row.path[K].land!; Object.assign(q.b, { x: L.beds[1], bed: true }); assert.ok(q.wait(() => l.eyes[1] > 0.9, 4)); q.go(stay + 0.4); assert.ok(l.eyes[1] === 0 && !l.misses && q.b.bed); Object.assign(q.a, FREE, { k: K, x: L.beds[0], y: q.b.y, bed: true }); q.wait(() => l.open || l.misses > 0, 9); assert.ok(l.open && !l.misses, 'both home at last: open');
  });
});

test('OUT OF THE PICTURE: the one he is not on shows in a round window at that edge and that height; not while it is in it, nor the one under him', () => {
  onHeads('ride', 'normal', () => {
    const q = laid('ride', [6, 0], [2, 100], { two: true }), v = (x: number, y: number) => ({ x, y, w: 390 / 0.89, h: 844 / 0.89, zoom: 0.89 }) as Parameters<typeof q.k.behind>[0]; assert.deepEqual(q.k.behind(v(q.a.x - 200, q.a.y - 400)).map((b) => [b.n, b.side]), [[1, q.b.x < q.a.x ? -1 : 1]]); assert.deepEqual(q.k.behind(v(q.b.x - 200, q.b.y - 400)), []);
    // (none before he has come to the ride)
    const h = rider('ride'); Object.assign(h.r.p, { x: h.k.row.path[0].x - 1600, y: h.k.row.path[0].y }); h.frame(); assert.deepEqual(h.k.behind(v(h.r.p.x, h.r.p.y - 400)), []); const s = q.k.behind({ x: q.b.x - 3000, y: q.b.y - 480, w: 844 / 0.6, h: 390 / 0.6, zoom: 0.6 })[0]; assert.ok(s.side === 1 && s.y * 0.6 <= 195 + 1, 'sideways never down where the buttons are');
    const far = q.k.behind(v(q.b.x + 200, q.b.y - 400)); assert.ok(far[0].side === -1 && Math.abs(far[0].y - 400) < 2); assert.ok(q.k.behind(v(q.b.x - 200, q.b.y + 300))[0].y === 150 / 0.89 && Math.abs(q.k.behind(v(q.b.x - 200, q.b.y - 2000))[0].y - (844 - 120) / 0.89) < 1); assert.equal(q.k.behind(v(q.b.x - 430, q.b.y - 400)).length, 0); assert.equal(q.k.behind(v(q.b.x - 470, q.b.y - 400))[0].side, 1, 'out on the right');
  });
});

test('HE FALLS, AND IS PUT BACK at a flag: both heads sleep on his floor, a shut landing is whole again; from there both come down. At the start all is as at first', () => {
  for (const s of BOTH) for (const [toy, K] of [['ride', 8], ['hard', 2], ['hard', 3]] as Array<[Toy, number]>) onHeads(toy, s, () => {
    const q = laid(toy, [K, 0], [1, -HEAD.shut], { two: true }), f = q.k.row.path[K]; Object.assign(q.r.p, { x: f.x + 130, y: f.y, vx: 0, vy: 0, grounded: true }); q.k.respawn(q.e.pieceHost); assert.ok(q.balls().every((b) => b.k === K && b.asleep) && Math.abs(q.a.x - q.b.x) >= TWO.gap && q.k.on === 'waits', `${toy} ${K}`); assert.ok(bringsDown(q, 120) < 120 && q.both());
    Object.assign(q.r.p, { x: f.x, y: f.y }); q.k.respawn(q.e.pieceHost); assert.ok(q.k.pair.landings.every((l) => l.k < K || !l.open)); Object.assign(q.r.p, { x: q.k.row.path[0].x - 100, y: q.k.row.path[0].y - 190 }); q.k.respawn(q.e.pieceHost); assert.ok(q.balls()[0].k === 0 && q.balls()[1].k === q.k.row.second!.k && q.balls().every((b) => b.asleep));
  });
});

test('AT THE BOTTOM each lies down in its own place, and is taken from there once: no longer drawn, moved, or a floor', () => {
  onHeads('hard', 'normal', () => {
    const q = rider('hard'); q.on(); assert.equal(q.k.takeHead(0), null); assert.ok(bringsDown(q, 120) < 120); const h = q.k.row.homes!, e = q.k.row.end; for (const n of [0, 1] as const) { const t = q.k.takeHead(n)!; assert.ok(t.x === h[n] && t.y === e.y - HEAD.r && Number.isFinite(t.turn)); assert.equal(q.k.takeHead(n), null, 'once'); }
    let asked = 0; const H = q.e.pieceHost as unknown as { frame: (b: unknown) => void }, was = H.frame; H.frame = (b) => { asked++; was(b); }; for (let i = 0; i < 40; i++) q.frame(); H.frame = was; assert.equal(asked, 0, 'the view is no longer its own'); assert.equal(q.r.p.y, e.y, 'he stands on the floor');
  });
});

test('EVERYBODY BRINGS BOTH DOWN: the sure hand, an ordinary one, a child, who forgets one, who never changes over; and nobody is hurt by the face', () => {
  for (const s of BOTH) for (const toy of ['ride', 'hard'] as const) console.log(`    ${toy} ${s}: ` + (['sure', 'ordinary', 'child', 'forgets', 'never'] as const).map((who) => { const R = [1, 2, 3, 4].map((i) => rides(who, toy, s, i)); for (const [i, r] of R.entries()) assert.ok(r.down && r.t < 200, `${toy} ${s} ${who} ${i + 1}: ${r.down} ${r.t.toFixed(0)} s`); if (who === 'sure') assert.ok(R.every((r) => r.yawns === 0)); return `${who} ${R.map((r) => r.t.toFixed(0)).join('/')} s`; }).join(', '));
});

test('ANY HAND AT ALL: ninety that do anything for twenty seconds and are put back now and then; no head ever in the other, off its floor or out of it, his feet never off the one he rides; and after it both can be brought down (a thousand and more: tools/inspect/headsPlay.ts --hands 1-1000)', () => {
  const bad: string[] = []; for (let i = 1; i <= 90; i++) { const r = anyHand((['ride', 'hard', 'even'] as const)[i % 3], i % 2 ? 'normal' : 'easy', i); bad.push(...r.bad); if (!r.down) bad.push(`hand ${i}: not down`); } assert.deepEqual(bad, []);
});

test('two laid wrong throw, in words', () => {
  const bad = (toy: 'ride' | 'hard', f: (L: DirectLayout) => void, say: RegExp) => { const id = toy === 'ride' ? HEADS_TOY : HEADS_HARD, L = structuredClone(toy === 'ride' ? headsToyLayout('normal') : headsHardLayout('normal')); f(L); assert.throws(() => layDirect(threadFixtureLevel(id), L, 'normal'), say); }, h = (L: DirectLayout) => L.beats[0].heads![0], floors = (L: DirectLayout) => L.beats[0].floors!;
  for (const s of BOTH) { assert.doesNotThrow(() => layDirect(threadFixtureLevel(HEADS_TOY), headsToyLayout(s), s)); assert.doesNotThrow(() => layDirect(threadFixtureLevel(HEADS_HARD), headsHardLayout(s), s)); }
  bad('ride', (L) => { L.beats[0].climbs!.splice(3, 1); }, /floor 4: no vine under its open end/); bad('ride', (L) => { h(L).second!.at = 60; }, /the second head: on floor 3, 60 px along/); bad('ride', (L) => { h(L).homes = [h(L).end.x - 90, h(L).end.x + 330]; }, /the two heads' homes/);
  bad('ride', (L) => { delete h(L).second; }, /it wants two heads, and there is one/); bad('ride', (L) => { const f = h(L).path[8].land!; f.beds = [f.beds[0] + 80, f.beds[1]]; }, /206 px or more from the middle to a bed/); bad('hard', (L) => { const f = h(L).path[3]; f.land!.beds = [f.land!.beds[0], f.x + 60]; }, /they come down at/);
  bad('ride', (L) => { floors(L).push({ x0: h(L).end.x - 90, x1: h(L).end.x + 90, y: h(L).path[8].y, thin: 26, style: 'moss_stone' }); }, /no hole in the floor/); bad('ride', (L) => { const y = h(L).path[8].y; L.beats[0].floors = floors(L).filter((f) => !((f.thin ?? 0) > 200 && f.y + f.thin! === y + HEAD.slab)); }, /no wall beside its bed/);
  bad('ride', (L) => { const y = h(L).path[4].y; L.beats[0].floors = floors(L).filter((f) => !((f.thin ?? 0) > 200 && f.y + f.thin! === y + HEAD.slab)); }, /floor 5: no wall at its closed end/); bad('ride', (L) => { h(L).path[4].roll = 250; }, /it rolls 250 px\/s/); bad('ride', (L) => { h(L).path[4].shut = 60; }, /floor 5 at x \d+: its closed end 60 px from the landing: 90 to 180/); assert.doesNotThrow(() => layDirect(threadFixtureLevel(HEADS_TOY), headsHouseLayout('normal', 100), 'normal'));
  const line = (on: string) => (L: DirectLayout) => { L.beats[0].says = [{ x: 1800, text: 'Hm.', on }]; }; bad('hard', line('heads:open:2'), /no moment/); for (const on of ['heads:heard', 'heads:wrong', 'heads:met', 'heads:one', 'heads:missed', 'heads:open:1']) { const L = headsHardLayout('normal'); line(on)(L); assert.doesNotThrow(() => layDirect(threadFixtureLevel(HEADS_HARD), L, 'normal'), on); }
});

test('ONE THAT ASKS, AND HE LEAVES IT for the other on its floor: it shuts its eyes, and comes after him as he goes down, one floor behind; the lean he hopped over with was no word to it', () => {
  for (const s of BOTH) onHeads('ride', s, () => {
    const q = laid('ride', [2, 280], [3, 160], { two: true }), f = q.k.row.path[3]; assert.ok(q.wait(() => q.a.asks, 9), `${s}: it asks`);
    // (over to the other with a lean and a hop, and on with that one, floor by floor, at a word each time)
    const to = q.b.x > q.a.x ? { right: true } : { left: true }; for (let i = 0; i < 60 && q.k.who === 0; i++) q.frame({ ...to, jump: true, press: i === 1 }); assert.equal(q.k.who, 1, `${s}: over`); q.frame(); assert.ok(!q.a.asks && q.a.asleep, `${s}: it shuts its eyes`); void f;
    let n = 0; while (q.b.k < 6 && n++ < 60 * 30) { const g = q.k.row.path[q.b.k]; q.frame(n % 40 < 30 ? (g.way > 0 ? { right: true } : { left: true }) : {}); }
    assert.ok(q.b.k >= 6, `${s}: he is on floor ${q.b.k + 1}`); q.go(6); assert.ok(!q.a.asks && (q.a.after || q.a.k >= q.b.k - 1), `${s}: it comes after him: floor ${q.a.k + 1}, he on ${q.b.k + 1}`);
  });
});
