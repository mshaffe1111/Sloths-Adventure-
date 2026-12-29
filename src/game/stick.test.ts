/** THE STICK HE BOUNCES ON (stick.ts, pieces/stickPiece.ts; ENG-W6LEAF): the rule by itself, the glass, and the whole gray sketch played by hands that know and hands that do not */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { BELLY, HOME, LOW, SAYS, homeAt, homeLong, wayHome, NESTLE, GlassWatch, airOf, REACH, STICK, bellyRise, newStick, riseOf, stepStick, stickFaults, type Hands, type StickEvent, type Under } from './stick.ts';
import { blindPepper, childPepper, ordinaryPepper, pepperToy, playPepper } from '../../tools/difficulty/pepperHand.ts';
import { PEPPER as T } from './direct/stickHarness.ts';
import { FEET, TREE } from './pieces/stickPiece.ts';
import { landUpAt } from './openRock.ts';

const DT = 1 / 30, H = STICK.hots, air: Under = { grounded: false, rises: false, hot: false, soft: false };
const up = () => { const r = newStick(H); stepStick(r, DT, { held: true, pull: false }, { ...air, rises: true }, 0, H); return r; };
const lands = (r: ReturnType<typeof up>, u: Partial<Under>, held = true, pull = false): StickEvent[] => {
  for (let i = 0; i < 12; i++) stepStick(r, DT, { held: true, pull: false }, air, 100, H);
  if (pull) stepStick(r, DT, { held: true, pull: true }, air, 100, H);
  const out = stepStick(r, DT, { held, pull: false }, { ...air, grounded: true, ...u }, 100, H);
  for (let i = 0; i < 8 && r.touch > 0; i++) out.push(...stepStick(r, DT, { held, pull: false }, { ...air, grounded: true, ...u }, 100, H));
  return out;
};
const what = (e: StickEvent[]) => e.map((q) => q.what).join(' ');

test('the thumb stays: it throws him, again and again, and on cool ground nothing burns off it; the thumb gone, he stands and has it still', () => {
  const r = up();
  for (let i = 0; i < 30; i++) assert.equal(what(lands(r, {})), 'lands throws');
  assert.equal(r.left, H);
  assert.equal(what(lands(r, {}, false)), 'off');
  assert.ok(r.has && !r.on);
});
test('hot ground burns a bit off it each time, two for a deep one; each throw is lower than the last; at nothing it is gone', () => {
  const r = up(), rises: number[] = [];
  let e: StickEvent[] = [];
  for (let i = 0; i < H; i++) { e = lands(r, { hot: true }); const t = e.find((q) => q.what === 'throws'); if (t?.what === 'throws') rises.push(t.rise); }
  assert.equal(rises.length, H - 1);
  for (let i = 1; i < rises.length; i++) assert.ok(rises[i] < rises[i - 1]);
  assert.equal(e.at(-1)!.what, 'gone');
  assert.ok(!r.has);
  const d = up(); lands(d, { hot: true }, true, true); assert.equal(d.left, H - 2);
});
test('pulled down: deep and high on hard ground; in soft earth it stays, and so does one he gets off there; only touched, it stands a moment and throws him low', () => {
  const r = up(), e = lands(r, {}, true, true).find((q) => q.what === 'throws');
  assert.ok(e?.what === 'throws' && e.deep && e.rise === riseOf(1, true));
  assert.equal(what(lands(up(), { soft: true }, true, true)), 'plants');
  assert.equal(what(lands(up(), { soft: true }, false)), 'plants');
  const s = lands(up(), { soft: true, hot: true }).find((q) => q.what === 'throws');
  assert.ok(s?.what === 'throws' && s.rise === STICK.softRise);
});
test('a pull right after the flick that threw him is the thumb falling back, and does nothing', () => {
  const r = up();
  assert.deepEqual(stepStick(r, DT, { held: true, pull: true }, air, 0, H), []);
});
test('the glass: a quick stroke down is one pull; a slow slide, a slide across and a flick up are none; a lifted finger is off it', () => {
  const go = (dx: number, dy: number, ms: number) => { const g = new GlassWatch(); g.down(1, 200, 600, 0); for (let i = 1; i <= 8; i++) g.move(1, 200 + (dx * i) / 8, 600 + (dy * i) / 8, (ms * i) / 8); return g; };
  const g = go(4, 40, 80);
  assert.equal(g.takePull(), 'quick'); assert.equal(g.takePull(), false);
  assert.equal(go(0, 40, 700).takePull(), 'slow'); assert.equal(go(0, 28, 700).takePull(), false);
  assert.equal(go(60, 30, 80).takePull(), false);
  assert.equal(go(0, -60, 80).takePull(), false);
  assert.equal(g.on, 1); g.up(1); assert.equal(g.on, 0);
});
test('in the engine: on the stick no leaf opens and no second jump is spent, however long the thumb stays', () => {
  const { sim, k } = pepperToy('normal');
  while (!k.run.has) sim.frame({ right: sim.p.x < T.stand - 8 });
  sim.frame({ press: true, jump: true });
  for (let i = 0; i < 120; i++) { sim.frame({ jump: true, press: i % 9 === 0 }); assert.ok(!(sim.e as unknown as { glide: { on: boolean } }).glide.on); assert.ok(!sim.p.isDoubleJumping); }
  assert.ok(k.log.filter((l) => l.what === 'throws' || l.what === 'deep').length >= 3);
});
for (const s of ['normal', 'easy'] as const) {
  test(`${s}: a hand that knows gets to the basin, planting in every bed, or leaving one out, and loses no heart`, () => {
    for (const beds of [[0, 1, 2], [0, 2], [1, 2]]) { const r = playPepper(s, beds, 140); assert.ok(r.won, `beds ${beds}: x ${Math.round(r.sim.p.x)}`); assert.ok(r.k.splash > 0); assert.equal(r.sim.p.hp, r.sim.p.maxHp); }
  });
  // (the lead, 12-28: a held right thumb ran 40 s over four walls and the lesson without ever pulling. On Normal the first step does not let it through: it costs nothing there, and he is told again and again)
  test(`${s}: a thumb that only ever holds on, to the right, and never pulls: ${s === 'easy' ? 'he shows it himself where he is stuck, and gets there' : 'it comes no further than the step where he learns it, whole, and is told till he does'}`, () => {
    const r = childPepper(s, 1, 'never', s === 'easy' ? 600 : 60); if (s === 'easy') { assert.ok(r.won, `x ${r.x}`); assert.ok(r.trees.length > 0); }
    else { assert.ok(!r.won && r.x < T.step[0], `x ${r.x}`); assert.equal(r.reds, 0); assert.ok(r.k.run.left === STICK.hots); }
  });
  test(`${s}: children who are told nothing of the earth find the tree by themselves, and get there`, () => {
    for (const kind of ['child', 'lifts'] as const) for (const seed of [1, 2, 3, 4]) { const r = childPepper(s, seed, kind, 320); assert.ok(r.won, `${kind} ${seed}: x ${r.x}`); assert.ok(r.trees.length > 0); }
  });
}
test('bare feet get nowhere on hot ground: red, and back where he last took a stick; twice at one place, and an old root sprouts in the next earth by itself', () => {
  const { sim, k } = pepperToy('normal'), reds = () => k.log.filter((l) => l.what === 'red').length;
  (k.row as { stands?: unknown }).stands = undefined; // (none to be had on his way)
  sim.frame({}); sim.frame({});
  for (let i = 0; i < 2; i++) { sim.stand(T.hot3[0] + 10, T.y); for (let j = 0; j < 400 && reds() <= i; j++) { k.run.has = false; sim.frame({}); } assert.equal(reds(), i + 1); for (let j = 0; j < 90 && k.holdsHim(); j++) sim.frame({}); assert.ok(sim.p.x < T.hot3[0]); }
  assert.equal(k.trees.length, 1);
  assert.ok(k.trees[0].x > T.beds[0][0] && k.trees[0].x < T.beds[0][1]);
});
/** he who lies on the earth before the wall has gone already */
const free = (q: ReturnType<typeof pepperToy>) => { const i = q.k.row.bellies!.findIndex((b) => b.yields !== undefined), pl = (q.sim.e as unknown as { platforms: Array<{ id: number; x: number }> }).platforms.find((z) => z.id === q.k.row.bellyIds[i])!; q.k.big[i].x = T.yields; pl.x = T.yields - 112; };
test('a tree planted right at the foot of the wall stands clear of it, and its shade ends where the hot ground does', () => {
  const { sim, k } = pepperToy('normal'); free({ sim, k });
  k.run.has = true; k.run.left = STICK.hots;
  sim.stand(T.hot3[1] - 24, T.y); sim.frame({}); sim.frame({ right: true, press: true, jump: true });
  for (let i = 0; i < 90 && !k.trees.length; i++) sim.frame({ right: true, jump: true, down: i > 12 });
  assert.equal(k.trees.length, 1);
  const q = k.trees[0]; assert.ok(q.x + q.w / 2 <= T.hot3[1]); assert.ok(k.shadeOf(q)[1] <= T.hot3[1]);
  for (let i = 0; i < 60 && !k.run.has; i++) sim.frame({});
  assert.ok(k.run.has, 'and he has a new stick off it from where he stands');
  // (pushing on against the wall, up and down again: he gets over it. 12-25: the crown ended a foot short of the wall, and he bounced in the gap for good)
  for (let i = 0; i < 900 && sim.p.x < T.top[0] + 20; i++) sim.frame({ right: true, jump: true, press: sim.p.grounded && !k.run.on, down: i % 33 > 28 });
  assert.ok(sim.p.x >= T.top[0] + 20, `still at ${Math.round(sim.p.x)}`);
});
for (const [s, half] of [['normal', 4], ['easy', 5]] as const) test(`${s}: how far a stick worn halfway goes is measured: REACH is under it; a wider gap is refused in words`, () => {
  const { sim, k } = pepperToy(s), row = k.row as { soft: unknown; bellies: unknown; bellyIds: unknown; stands: unknown };
  for (const id of k.row.bellyIds) (sim.e as unknown as { platforms: Array<{ id: number; broken?: boolean }> }).platforms.find((q) => q.id === id)!.broken = true;
  row.soft = []; row.bellies = row.stands = undefined; row.bellyIds = []; k.big.length = 0;
  sim.frame({}); sim.stand(T.hot3[0] - 4, T.y); k.run.has = true; k.run.left = half; sim.frame({}); sim.frame({ right: true, press: true, jump: true });
  for (let i = 0; i < 300 && k.run.has; i++) sim.frame({ right: true, jump: true });
  const far = k.log.filter((l) => l.what === 'lands').at(-1)!.x - T.hot3[0];
  assert.ok(far >= REACH[s] && far < REACH[s] + 60, `${Math.round(far)}`);
  assert.deepEqual(stickFaults({ soft: [] }, [{ x0: 0, x1: REACH[s], y: 0 }], s === 'easy'), []);
  assert.equal(stickFaults({ soft: [] }, [{ x0: 0, x1: REACH[s] + 1, y: 0 }], s === 'easy').length, 1);
});
test('a belly gives back a long fall as a long bounce, never less than its own and never more than the picture holds', () => {
  assert.equal(bellyRise(0), BELLY.rise); assert.ok(bellyRise(500) > bellyRise(400)); assert.equal(bellyRise(5000), BELLY.most);
  const { k } = playPepper('normal', [0, 1, 2], 200), down = k.log.filter((l) => l.what === 'belly' && T.steps.some((q) => l.x > q[0] && l.x < q[1])).filter((l, i, all) => /* (twice on the same one counts once) */ !i || Math.abs(l.x - all[i - 1].x) > 200).map((l) => l.n!);
  assert.equal(down.length, T.steps.length);
  // (down to the rock, and behind it two more; then those who fling him, each as high as her row says)
  for (const i of [1, 2, 4]) assert.ok(down[i] > down[i - 1], down.join()); assert.deepEqual(down.slice(5), [T.fling, T.near, T.kick.up, T.home]);
});
test('the petals over the first soft place: a stick pushed in reaches them, worn halfway too; a plain bounce, a whole one, does not', () => {
  const got = (left: number, deep: boolean): number => {
    const { sim, k } = pepperToy('normal'), mine = sim.stage.collectibles.filter((c) => c.type === 'flower' && c.x >= T.petals && c.x <= T.petals + 120);
    assert.equal(mine.length, 3);
    for (const x of Array.from({ length: 16 }, (_, i) => T.petals - 300 + i * 15)) {
      sim.stand(x, T.y); k.run.on = false; k.run.has = true; k.run.left = left; sim.frame({ press: true, jump: true, right: true });
      for (let i = 0; i < 52; i++) sim.frame({ jump: true, right: true, down: deep && sim.p.vy > 200 });
    }
    return mine.filter((c) => c.collected).length;
  };
  assert.equal(got(7, false), 0, 'a plain bounce');
  assert.ok(got(7, true) === 3, 'pushed in'); assert.ok(got(4, true) === 3, 'and worn halfway');
});
test('the last of the big ones comes into the basin too, and who climbs on his belly now is not thrown: he lies there and is carried a little way; the way out is open all the while', () => {
  const { sim, k } = playPepper('normal', [0, 1, 2], 200);
  void sim; assert.ok(k.friend, 'he sets out as Pokey is in');
  const q = pepperToy('normal'), up = T.y - T.low[2], n = T.steps.length;
  q.k.run.has = true; q.sim.frame({}); q.sim.stand(T.basin + 60, up); q.sim.frame({});
  assert.ok(q.k.splash >= 0);
  for (let i = 0; i < 60; i++) q.sim.frame({});
  assert.ok(q.k.friend!.in && q.k.hiss2 > 0); assert.ok(q.k.friend!.x > T.low[0] && q.k.friend!.x < T.basin);
  q.sim.stand(q.k.friend!.x, up - 80); let high = Infinity; const from = q.k.friend!.x;
  for (let i = 0; i < 120; i++) { q.sim.frame({}); if (i > 20) high = Math.min(high, q.sim.p.y); }
  assert.ok(up - high < 60, `not thrown: ${Math.round(up - high)}`); assert.ok(q.sim.p.grounded); assert.ok(q.k.friend!.x > from + 60 && Math.abs(q.sim.p.x - q.k.friend!.x) < 12);
  assert.equal(q.k.log.filter((l) => l.what === 'belly').length, 0); assert.ok(n > 0);
});
const bed = (q: ReturnType<typeof pepperToy>, i: number) => { const b = T.beds[i], x = (b[0] + b[1]) / 2; q.k.run.has = true; q.k.run.left = STICK.hots; q.sim.frame({}); q.sim.stand(x - 30, T.y); q.sim.frame({}); q.sim.frame({ press: true, jump: true }); for (let j = 0; j < 60 && !q.k.trees.length; j++) q.sim.frame({ jump: true, down: j > 8 }); assert.equal(q.k.trees.length, 1); return x; };
for (const i of [0, 1]) test(`a tree in soft place ${i + 1} gives the jaguar beside it shade: he rolls into it and sleeps there, and still throws who lands on his belly; with no tree he stays where he lay`, () => {
  const q = pepperToy('normal'), was = i ? T.belly4 : T.cubHot, n = q.k.big.findIndex((b) => b.x === was), late = q.k.row.bellies!.findIndex((b) => b.helped !== undefined);
  for (let j = 0; j < 90; j++) q.sim.frame({});
  assert.equal(q.k.big[n].x, was);
  bed(q, i); for (let j = 0; j < 240; j++) q.sim.frame({});
  const o = q.k.big[n], t = q.k.trees[0]; assert.ok(o.snug && Math.abs(o.x - t.x) < t.w / 2, `${Math.round(o.x)} by ${Math.round(t.x)}`);
  assert.equal(q.k.big.filter((b) => b.snug).length, 1);
  // (the cub beside the first: only then does it lie by its mother on the way down)
  assert.equal(!(q.sim.e as unknown as { platforms: Array<{ id: number; broken?: boolean }> }).platforms.find((z) => z.id === q.k.row.bellyIds[late])!.broken, i === 0);
  q.k.run.has = false; q.sim.stand(o.x, T.y - 90); for (let j = 0; j < 20 && !q.k.log.some((l) => l.what === 'belly'); j++) q.sim.frame({});
  assert.ok(q.k.log.some((l) => l.what === 'belly'));
});
test('all of him carries: head and hind paws throw a little, the belly far; nobody comes down in front of him', () => {
  for (const [dx, what] of [[-98, 'paws'], [0, 'belly'], [98, 'paws']] as const) { const { sim, k } = pepperToy('normal'); sim.frame({}); sim.stand(T.bellies[1] + dx, T.y - 220); let top = Infinity; for (let j = 0; j < 45; j++) { sim.frame({}); if (k.log.length) top = Math.min(top, sim.p.y); } assert.equal(k.log[0].what, what); const up = T.y - BELLY.h - top; assert.ok(what === 'belly' ? up > 280 : up > 110 && up < 150, `${what} ${Math.round(up)}`); }
});
test('the thumb that stays on the glass while he fans himself counts as soon as he is up: he is on his stick and bounces', () => {
  const { sim, k } = pepperToy('normal'), sits = () => (sim.e.pieces as unknown as Array<{ kind: string; sits?: boolean }>).find((q) => q.kind === 'heat')!.sits;
  sim.frame({}); sim.stand(T.hot3[0] + 60, T.y); k.run.has = true; k.run.left = STICK.hots;
  for (let i = 0; i < 400 && !sits(); i++) sim.frame({});
  assert.ok(sits()); sim.frame({ press: true, jump: true });
  for (let i = 0; i < 100; i++) sim.frame({ jump: true });
  assert.ok(k.log.filter((l) => l.what === 'throws').length >= 1, k.log.map((l) => l.what).join());
});
test('who breathes throws far while he is full and only a little while he is empty; and under the low rock the full one throws him against it, and he is thrown back', () => {
  const up = (x: number, y: number, full: boolean) => {
    const { sim, k } = pepperToy('normal'); sim.frame({}); const i = k.row.bellies!.findIndex((b) => b.x === x);
    for (let j = 0; j < 200 && !(full ? k.air[i] >= 1 : k.air[i] === 0 && airOf(k.row.bellies![i].breath!, k.now + 0.3) === 0); j++) sim.frame({});
    sim.stand(x, y - 60); let top = Infinity; for (let j = 0; j < 45; j++) { sim.frame({}); if (k.log.some((l) => l.what === 'belly' || l.what === 'paws')) top = Math.min(top, sim.p.y); }
    return { what: k.log.find((l) => l.what === 'belly' || l.what === 'paws')?.what, up: y - top };
  };
  const [x] = T.sleepers[1]; const a = up(x, T.y, true), b = up(x, T.y, false);
  assert.equal(a.what, 'belly'); assert.equal(b.what, 'paws'); assert.ok(a.up > 300 && b.up < 200, `${a.up} ${b.up}`);
  const { sim, k } = pepperToy('normal'); sim.frame({}); sim.stand(T.sleepersU[0][0], T.y - T.wall - 60); k.run.has = true; k.run.left = STICK.hots; sim.frame({ press: true, jump: true });
  for (let j = 0; j < 300 && !k.log.some((l) => l.what === 'bonk'); j++) { sim.frame({ jump: true }); assert.ok(sim.p.y - 78 > T.y - T.wall - T.lowRoofU - 30); }
  assert.ok(k.log.some((l) => l.what === 'bonk'));
});
test('under the low roof a whole stick knocks his head and a worn one goes by', () => {
  const go = (left: number) => { const { sim, k } = pepperToy('normal'); sim.frame({}); sim.stand(T.roof[0] - 120, T.y - T.wall); k.run.has = true; k.run.left = left; sim.frame({ press: true, jump: true, right: true }); for (let j = 0; j < 60; j++) sim.frame({ jump: true, right: true }); return k.log.filter((l) => l.what === 'bonk').length; };
  assert.ok(go(STICK.hots) > 0); assert.equal(go(4), 0);
});
test('deep on the crown of a small tree it shoots up a bit each time, and never over a tall one', () => {
  const q = pepperToy('normal'); q.k.run.has = true; q.k.run.left = 1; q.sim.frame({}); const x = (T.beds[2][0] + T.beds[2][1]) / 2; q.sim.stand(x - 30, T.y); q.sim.frame({}); q.sim.frame({ press: true, jump: true });
  for (let j = 0; j < 60 && !q.k.trees.length; j++) q.sim.frame({ jump: true, down: j > 8 });
  for (let j = 0; j < 40; j++) q.sim.frame({});
  const t = q.k.trees[0], h = t.h; assert.ok(h < TREE.high);
  q.sim.stand(t.x, t.y - t.h - 40); q.k.run.has = true; q.k.run.left = STICK.hots; q.sim.frame({ press: true, jump: true });
  let was = h; for (let j = 0; j < 900; j++) { q.sim.frame({ jump: true, down: j % 24 > 18 }); assert.ok(t.h - was <= TREE.shoots + 1e-6 && t.h <= TREE.high); was = t.h; }
  assert.ok(t.h > h);
});
test('on foot he does not walk through who lies there: the paws lift him onto the belly', () => {
  const { sim, k } = pepperToy('normal'); k.run.has = false; sim.frame({}); sim.stand(T.bellies[0] - 150, T.y); for (let j = 0; j < 30 && !k.log.some((l) => l.what === 'paws'); j++) sim.frame({ right: true });
  assert.ok(k.log.some((l) => l.what === 'paws')); let top = 0; for (let j = 0; j < 12; j++) { sim.frame({}); top = Math.max(top, T.y - sim.p.y); } assert.ok(top > 60, `${top}`);
});
test('the last stick stays by the pool, small and burnt, whatever he brings', () => {
  const { k } = playPepper('normal', [0, 1, 2], 200); assert.ok(k.last); assert.ok(Math.abs(k.last!.x - T.basin) < 300); assert.ok(!k.trees.some((t) => t.x > T.low[0]));
});
for (const every of [8, 11, 15, 19]) test(`a flick every ${every} frames over soft earth, whatever it plants: he never goes without a stick, and is never put back`, () => {
  for (const bed of [T.beds[0], T.beds[2], T.two.bed]) {
    const up = bed === T.two.bed ? T.two.up : 0, { sim, k } = pepperToy('normal'); k.run.has = true; k.run.left = STICK.hots; sim.frame({}); sim.stand(bed[0] - 60, T.y - up); sim.frame({}); sim.frame({ press: true, jump: true, right: true });
    let bare = 0;
    for (let j = 0; j < 420 && sim.p.x < bed[1] + 200; j++) { const m = j % every; sim.frame({ right: true, press: m === 3, jump: m >= 3 }); bare = k.run.has ? 0 : bare + 1; assert.ok(bare < 16, `bed ${bed[0]}: without for ${bare} frames at ${Math.round(sim.p.x)}, ${j}`); }
    assert.ok(!k.log.some((l) => l.what === 'red'));
  }
});
test('he plants it and just walks on: he has a new one before he is out of its shade', () => {
  const { sim, k } = pepperToy('normal'); k.run.has = true; k.run.left = STICK.hots; sim.frame({}); sim.stand(T.beds[0][0] + 30, T.y); sim.frame({}); sim.frame({ press: true, jump: true, right: true });
  for (let j = 0; j < 90 && !k.trees.length; j++) sim.frame({ jump: true, down: j > 8 });
  for (let j = 0; j < 30 && !k.run.has; j++) sim.frame({ right: true });
  assert.ok(k.run.has); const [a, b] = k.shadeOf(k.trees[0]); assert.ok(sim.p.x > a && sim.p.x < b);
});
test('at the foot of a tree one bounce takes him up through its leaves onto the crown; and who only pushes at a wall with a stick in his hands hops onto it by himself', () => {
  const { sim, k } = pepperToy('normal'); free({ sim, k }); k.run.has = true; k.run.left = STICK.hots; sim.frame({}); sim.stand(T.top[0] - 60, T.y); sim.frame({});
  sim.frame({ press: true, jump: true }); for (let j = 0; j < 90 && !k.trees.length; j++) sim.frame({ jump: true, down: j > 8 });
  for (let j = 0; j < 40; j++) sim.frame({}); assert.ok(k.run.has && !k.run.on);
  const t = k.trees[0], n = k.log.length; let top = 0; (sim.e as unknown as { input: { glass?: GlassWatch } }).input.glass = new GlassWatch(); (sim.e as unknown as { input: { glass: GlassWatch } }).input.glass.down(1, 200, 600, 0);
  for (let j = 0; j < 150; j++) { sim.frame({ right: true }); top = Math.max(top, T.y - sim.p.y); }
  assert.ok(k.log.slice(n).some((l) => l.what === 'on'), 'on it by himself');
  assert.ok(top > t.h && k.log.slice(n).some((l) => l.what === 'lands' && Math.abs(T.y - l.y - t.h) < 8), `${top} ${t.h}`);
});
test('the cub looks for shade: far off she lies by her mother; as he comes she rolls to the edge of the bare earth and waits there; a tree, and she sleeps', () => {
  const { sim, k } = pepperToy('normal'), i = k.row.bellies!.findIndex((b) => b.seeks !== undefined), o = k.big[i];
  for (let j = 0; j < 60; j++) sim.frame({}); assert.equal(o.x, T.cubHot);
  sim.stand(T.beds[0][0] - 60, T.y); k.run.has = true; for (let j = 0; j < 60; j++) { k.run.has = true; k.run.on = false; (sim.p as { y: number }).y = T.y; sim.frame({}); } assert.ok(Math.abs(o.x - T.cubSeeks) < 5 && o.eye > 0 && !o.snug, `${o.x}`);
});
test('who runs straight on from the pool still sees who comes in: the card waits for the two of them, and a tap ends it', () => {
  const { k } = pepperToy('normal'); k.exit(); assert.equal(k.exitHolds(), false);
  k.splash = 5; k.now = 6; assert.equal(k.exitHolds(), true); k.skip(); assert.equal(k.exitHolds(), false); k.exit(); k.now = 10; assert.equal(k.exitHolds(), false);
});
test('who breathe against each other: full after full he goes higher each time; who stays on one long enough has it breathe with him; on the stairs the second full one is enough for the wall, and after an empty one the next is full', () => {
  const to_ = (row: readonly (readonly number[])[], up: number, count: number, wait: 'full' | 'empty') => {
    const { sim, k } = pepperToy('normal'); sim.frame({}); const i0 = k.row.bellies!.findIndex((b) => b.x === row[0][0]);
    for (let j = 0; j < 200 && (wait === 'full' ? k.air[i0] < 1 : k.air[i0] > 0 || k.air[i0 + 1] > 0.2); j++) sim.frame({});
    sim.stand(row[0][0], T.y - up - (wait === 'full' ? 120 : 60)); let to = 0, n = k.log.length; const got: Array<{ what: string; n: number }> = [];
    for (let j = 0; j < 260 && got.length < count; j++) { const x = row[to][0]; sim.frame({ right: x - sim.p.x > 20, left: x - sim.p.x < -20 }); if (k.log.length > n) { n = k.log.length; const l = k.log.at(-1)!; if (l.what === 'belly' || l.what === 'paws') { got.push({ what: l.what, n: l.n! }); if (wait === 'full') to = 1 - to; } } }
    return got;
  };
  for (const [at, s] of [[T.three.pair, T.beat], [T.pair, T.beat]] as const) assert.ok([0, 0.4, 0.8, 1.2, 1.6, 2].every((t) => airOf({ s, at: at[0][1] }, t) < 1 || airOf({ s, at: at[1][1] }, t) < 1), 'never both full');
  const first = to_(T.pair, 0, 3, 'full').map((q) => q.n); assert.ok(first.length === 3 && first.every((q, j) => !j || q > first[j - 1] + 40), first.join());
  const stairs = to_(T.three.pair, T.three.up, 2, 'full').map((q) => q.n); assert.ok(stairs[0] + 53 < T.three.wall && stairs[1] + 28 > T.three.wall, `over the wall with the second: ${stairs}`);
  const miss = to_(T.three.pair, T.three.up, 3, 'empty'); assert.deepEqual(miss.map((q) => q.what), ['paws', 'belly', 'belly'], 'one miss, no second'); assert.ok(miss[2].n + 28 > T.three.wall);
  const up = T.three.up, at = T.three.pair, b = pepperToy('normal'); b.sim.frame({}); b.sim.stand(at[1][0], T.y - up - 60); for (let j = 0; j < 900; j++) b.sim.frame({ right: at[1][0] - b.sim.p.x > 12, left: at[1][0] - b.sim.p.x < -12 });
  assert.ok(Math.max(...b.k.log.filter((l) => l.what === 'belly').map((l) => l.n!)) > 460);
});
test('she sleeps in a small tree\'s shade on the earth before the wall, and he only bounces on her: she rolls half her length back, and the earth is free (the lead\'s late hand stood there 165 s)', () => {
  const { sim, k } = pepperToy('normal'), i = k.row.bellies!.findIndex((q) => q.yields !== undefined); sim.frame({});
  (k as unknown as { grow(x: number, y: number, share: number): void }).grow(T.beds[3][0] + 80, T.y, 0); sim.stand(T.beds[2][0] - 200, T.y); for (let j = 0; j < 150; j++) sim.frame({});
  assert.ok(k.big[i].snug); const was = k.big[i].x; k.log.length = 0;
  // (on what of her is not under the crown)
  const at = was + 66; sim.stand(at, T.y - 120); let t = 0; for (; t < 20 && k.big[i].snug; t += 1 / 30) sim.frame({ right: at - sim.p.x > 12, left: at - sim.p.x < -12 });
  assert.ok(t < 14, `${t.toFixed(1)} s`); for (let j = 0; j < 60; j++) sim.frame({});
  assert.ok(k.big[i].x < was - 100); let free = 0; for (let x = k.big[i].x + 112; x < T.beds[3][1]; x += 5) if (k.softAt(x, T.y)) free += 5; assert.ok(free > 90, `${free} px of earth`);
});
test('he who lies on the earth before the wall: a tree near him and he goes there; or he has had enough of who jumps on him', () => {
  for (const way of ['tree', 'jumps'] as const) {
    const q = pepperToy('normal'), i = q.k.row.bellies!.findIndex((b) => b.yields !== undefined), o = q.k.big[i];
    if (way === 'tree') bed(q, 2); else { q.sim.frame({}); q.sim.stand(T.inWay, T.y - 60); q.k.cool = { x: T.standF, y: T.y }; }
    for (let j = 0; j < 420; j++) q.sim.frame({});
    assert.ok(o.x < T.beds[3][0] + 1, `${way}: ${o.x}`); assert.equal(o.snug, way === 'tree');
  }
});
test('the one to be fetched rolls on a bit with each landing, and at the wall he stays; and who waits at the wall without him sees him come', () => {
  const q = pepperToy('normal'), i = q.k.row.bellies!.findIndex((b) => b.rolls), o = q.k.big[i]; let was = o.x, rolls = 0; q.sim.frame({}); q.sim.stand(o.x, T.y - T.one.up - 60);
  for (let j = 0; j < 500 && !o.snug; j++) { const x = o.t >= 0 ? o.to : o.x; q.sim.frame({ right: x - q.sim.p.x > 14, left: x - q.sim.p.x < -14 }); if (o.x > was + 100) { was = o.x; rolls++; } }
  assert.ok(o.snug && o.x === T.one.to && rolls >= 3, `${o.x} ${rolls}`);
  const b = pepperToy('normal'); b.k.run.has = true; b.k.run.left = STICK.hots; b.sim.frame({}); b.sim.stand(T.one.to + 20, T.y - T.one.up); b.sim.frame({}); b.sim.frame({ press: true, jump: true, right: true });
  for (let j = 0; j < 300 && !b.k.big[i].snug; j++) { b.k.run.left = STICK.hots; b.sim.frame({ jump: true, right: true }); }
  assert.ok(b.k.big[i].snug);
});
/** where a rock hangs low: the ground under it, the canes before it, the little one there */
const ROOMS = [{ q: T.under1, up: T.pillar.up, canes: T.pillar.stand }] as const;
const under = (s: 'normal' | 'easy', n: 0) => { const r = ROOMS[n], { sim, k } = pepperToy(s); sim.frame({}); sim.frame({}); sim.stand(r.q.to - 160, T.y - r.up); k.cool = { x: r.canes, y: T.y - r.up }; k.run.has = true; k.run.left = k.easy ? STICK.easyHots : STICK.hots; sim.frame({}); sim.frame({ press: true, jump: true }); return { sim, k, r }; };
test('DON\'T PULL: under a low rock he hops low by himself and fits; a pull there brings his head to the stone, he is off his stick, sits, looks back and trots to the canes, no heart lost, and the thumb that is down then counts; on Easy it costs nothing', () => {
  for (const n of [0] as const) {
    // (she is by the wall already: else she comes to him, and he bounces on her)
    const a = under('normal', n), y = T.y - a.r.up, she = a.k.big[a.k.row.bellies!.findIndex((b) => b.x === a.r.q.lies)]; she.x = a.r.q.to; let high = Infinity;
    for (let j = 0; j < 90; j++) { a.sim.frame({ jump: true }); if (j > 30) high = Math.min(high, a.sim.p.y); }
    assert.ok(y - high > 60 && y - high < LOW.hop + 12, `${n}: ${y - high}`); assert.ok(!a.k.log.some((l) => l.what === 'bonk' || l.what === 'knocked'));
    for (let j = 0; j < 40 && !a.k.bumps.length; j++) a.sim.frame({ jump: true, down: true });
    assert.equal(a.k.bumps.length, 1); assert.ok(a.k.bumps[0].sends && a.k.holdsHim());
    // (hard by the wall too he comes down at its foot, never up on it, and goes all the way on his feet)
    { const w = under('normal', n); w.sim.stand(w.r.q.wall[0] - 24, y); for (let j = 0; j < 90 && !w.k.bumps.length; j++) w.sim.frame({ right: true, jump: true, down: j > 4 }); assert.equal(w.k.bumps.length, 1); let was = w.sim.p.x; for (let j = 0; j < 180 && w.k.holdsHim(); j++) { w.sim.frame({ right: true, jump: true }); assert.ok(w.sim.p.x < w.r.q.wall[0] - 12 && Math.abs(w.sim.p.x - was) < 26, `${n}: ${was} to ${w.sim.p.x}`); was = w.sim.p.x; } }
    let back = 0; for (; back < 30 * 6 && a.k.holdsHim(); back++) a.sim.frame({ right: true, jump: true });
    assert.ok(back / 30 < 4.5, `${n}: back in ${(back / 30).toFixed(1)} s`); assert.ok(Math.abs(a.sim.p.x - a.r.canes) < 30, `${n}: ${a.sim.p.x}`); assert.equal(a.sim.p.hp, 5);
    { const x = a.sim.p.x; let j = 0; for (; j < 30 && a.sim.p.grounded && Math.abs(a.sim.p.x - x) < 3; j++) a.sim.frame({ right: true, jump: true }); assert.ok(j <= 9, `${n}: the thumb that stayed down is answered after ${(j / 30).toFixed(2)} s`); }
    const e = under('easy', n); for (let j = 0; j < 90; j++) e.sim.frame({ jump: true, down: j % 12 === 11 });
    assert.ok(!e.k.bumps.length && e.k.run.has);
  }
});
test('the wall under it: no plain bounce gets over it, the little one does; each landing rolls her nearer, never past the wall; who only waits there sees her come; what she has rolled she keeps, after a knock too', () => {
  for (const s of ['normal', 'easy'] as const) for (const n of [0] as const) {
    const a = under(s, n), i = a.k.row.bellies!.findIndex((b) => b.x === a.r.q.lies), her = a.k.big[i], over = () => T.y - a.sim.p.y > a.r.q.wall[2] - 2 && a.sim.p.x > a.r.q.wall[0];
    let t = 0; for (; t < 30 * 20 && !over(); t++) a.sim.frame({ right: true, jump: true });
    assert.ok(t > 30 * 3.5 && t < 30 * 12, `${s} ${n}: ${(t / 30).toFixed(1)} s`); assert.ok(her.x > a.r.q.to - 3 && her.x <= a.r.q.to + 1);
    // (nor does a flick from the ground, again and again)
    { const f = under(s, n); f.k.run.on = false; f.sim.stand(f.r.q.wall[0] - 60, T.y - f.r.up); f.k.big[i].t = -1; for (let j = 0; j < 60; j++) { f.sim.frame({ right: true, jump: j % 20 > 3, press: j % 20 === 5 }); assert.ok(T.y - f.sim.p.y < f.r.q.wall[2] - 2, `${s} ${n}, step ${j}`); } }
    // (brought there by who looks: three landings)
    const b = under(s, n), she = b.k.big[i]; let was = she.x, rolls = 0; for (let j = 0; j < 30 * 9 && she.x < b.r.q.to - 3; j++) { const aim = she.t >= 0 ? she.to : she.x; b.sim.frame({ jump: true, right: aim - b.sim.p.x > 10, left: aim - b.sim.p.x < -10 }); if (she.to > was + 5) { rolls++; was = she.to; } }
    assert.ok(she.x > b.r.q.to - 3 && rolls === 3, `${s} ${n}: ${rolls} rolls, at ${she.x}`);
    if (s === 'normal') { for (let j = 0; j < 60 && !b.k.bumps.length; j++) b.sim.frame({ jump: true, down: true }); for (let j = 0; j < 150; j++) b.sim.frame({}); assert.equal(b.k.bumps.length, 1); assert.ok(she.x > b.r.q.to - 3, `${she.x}`); }
  }
});
/** he comes under the rock from its left end, on his stick, the thumb to the right; `down`: when he pulls */
const comes = (n: 0, frames: number, down: (j: number, a: ReturnType<typeof under>) => boolean, a = under('normal', n), i = a.k.row.bellies!.findIndex((b) => b.x === a.r.q.lies)) => {
  a.sim.stand(a.r.q.rock[0] - 40, T.y - a.r.up); a.k.run.has = true; a.k.run.left = STICK.hots; a.sim.frame({}); a.sim.frame({ press: true, jump: true, right: true }); const her = a.k.big[i], knocks = a.k.bumps.length, at: Array<{ she: number; he: number }> = [];
  for (let j = 0; j < frames && a.k.bumps.length === knocks; j++) { a.sim.frame({ right: true, jump: true, down: down(j, a) }); at.push({ she: her.x, he: a.sim.p.x }); }
  return { a, her, at };
};
test('she is on her way before he stands there, rolling all the time, and at the wall within about two seconds of him; what she has rolled she keeps; he is told with the first knock, as she rolls; after the second she lies at the wall', () => {
  for (const n of [0] as const) {
    const { a, at } = comes(n, 30 * 12, () => false), q = a.r.q, there = at.findIndex((o) => o.he > q.wall[0] - 60), she = at.findIndex((o) => o.she > q.to - 3);
    assert.ok(there > 0 && at[there].she > q.lies + 60, `${n}: she has not set out when he stands there (${at[there]?.she})`); assert.ok(she > 0 && (she - there) / 30 < 2.4, `${n}: ${((she - there) / 30).toFixed(1)} s after him`);
    // (never still for longer than a breath while he is under it)
    let still = 0, most = 0; const from = at.findIndex((o) => o.she > q.lies + 3); for (let j = from; j < she; j++) { still = at[j].she === at[j - 1].she ? still + 1 : 0; most = Math.max(most, still); } assert.ok(most <= 34, `${n}: she lay still for ${(most / 30).toFixed(1)} s`);
    // knocked on the way: she stays where she got to. Knocked again: she goes to the wall and is there when he comes back
    const b = comes(n, 30 * 12, (j, o) => o.sim.p.x > q.rock[0] + 60 && j % 6 === 0), said: string[] = [], h = (b.a.sim.e as unknown as { pieceHost: { say?(t: string): void } }).pieceHost; h.say = (t) => said.push(t);
    assert.equal(b.a.k.bumps.length, 1); for (let j = 0; j < 60; j++) b.a.sim.frame({}); const lay = b.her.x; for (let j = 0; j < 150; j++) b.a.sim.frame({}); assert.ok(Math.abs(b.her.x - lay) < 1 && lay > q.lies + 60 && lay < q.to - 3 && said.at(-1) === SAYS.wait, `${n}: ${lay}, ${said}`);
    comes(n, 30 * 12, (j, o) => o.sim.p.x > q.rock[0] + 60 && j % 6 === 0, b.a); assert.equal(b.a.k.bumps.length, 2);
    let j = 0; for (; j < 30 * 8 && (!j || b.a.k.holdsHim()); j++) b.a.sim.frame({}); assert.ok(b.her.x > q.to - 3, `${n}: she is at ${b.her.x} when he is back`);
  }
});
/** the second low rock, a run: off the crest from `x`, the thumb to the right; `down`: when he pulls */
const runs = (set: 'normal' | 'easy', x: number, down: (t: number) => boolean = () => false, a = pepperToy(set)) => {
  const { sim, k } = a, R = T.under2, i = k.row.bellies!.findIndex((b) => b.rides), her = k.big[i]; sim.frame({}); sim.frame({}); sim.stand(x, T.y - (set === 'normal' ? T.crest : T.rock)[2]); k.cool = { x: T.stand7, y: T.y - T.rock[2] }; k.run.has = true; k.run.left = set === 'normal' ? 6 : STICK.easyHots; sim.frame({}); sim.frame({ press: true, jump: true, right: true });
  const t0 = sim.t, n0 = k.log.length, knocks = k.bumps.length, rolls: number[] = []; let woke = NaN, at = her.x;
  while (sim.t - t0 < 12 && sim.p.x < R.rock[1] + 40 && k.bumps.length === knocks) { sim.frame({ right: true, jump: true, down: down(sim.t - t0) }); if (!(woke >= 0) && her.eye > 0) woke = sim.t; if (her.x !== at && !rolls.length) rolls.push(sim.t); at = her.x; }
  return { sim, k, her, t: sim.t - t0, waking: rolls[0] - woke, landed: k.log.slice(n0).filter((l) => l.x > R.hot[0]) };
};
test('UNDER THE SECOND LOW ROCK, A RUN: right held and no pull, and he goes from one little one to the next, the last awake and on under him every time, there before he is; her waking is seen 0.9 s before she rolls; through on both settings from wherever he comes off the crest', () => {
  for (const set of ['normal', 'easy'] as const) for (let x = 18725; x < 18960; x += 25) {
    const q = runs(set, x), on = q.landed.filter((l) => l.what === 'belly' || l.what === 'paws'), at = `${set}, from ${x}`; assert.ok(q.sim.p.x > T.under2.rock[1] && !q.k.bumps.length && q.k.run.has, `${at}: at ${Math.round(q.sim.p.x)}`);
    assert.ok(on.length >= 4 && on.filter((l) => l.x > T.under2.rides[0]).length >= 3, `${at}: ${on.map((l) => Math.round(l.x))}`); assert.ok(q.waking >= 0.9, `${at}: awake for ${q.waking.toFixed(2)} s`); assert.ok(q.her.x > T.under2.rides[1] - 60);
    // (once with her he comes down on nothing else as long as the rock hangs over him)
    const first = q.landed.findIndex((l) => l.x > T.under2.rides[0] && l.what === 'belly'); assert.ok(q.landed.slice(first).every((l) => l.what !== 'lands' || l.x > T.under2.rides[1] + 60), `${at}: ${q.landed.map((l) => l.what + Math.round(l.x))}`);
  }
});
test('a pull anywhere under it knocks him and sends him back to the canes on the last rock; from there she comes to him again; six seconds from his push to its end, so a thumb that pulls every 2 to 5 s is never through; on Easy it costs nothing', () => {
  const R = T.under2; for (const w of [2.2, 3.4, 4.8, 5.8]) { const a = pepperToy('normal'), q = runs('normal', 18800, (t) => t > w, a); assert.equal(q.k.bumps.length, 1, `${w} s`); assert.ok(q.sim.p.x > R.rock[0] && q.sim.p.x < R.rock[1]); for (let i = 0; i < 30 * 6 && (i < 5 || q.k.holdsHim()); i++) q.sim.frame({ right: true, jump: true }); assert.ok(Math.abs(q.sim.p.x - T.stand7) < 30 && q.sim.p.hp === 5, `${w} s: ${q.sim.p.x}`);
    const again = runs('normal', 18800, () => false, a); assert.ok(again.sim.p.x > R.rock[1], `${w} s, again: ${again.sim.p.x}`); }
  for (const every of [2, 3, 4, 5]) for (let from = 0; from < every; from += 0.5) assert.ok(runs('normal', T.crest[0] + 10, (t) => (t + from) % every < 0.1 && t + from >= every).k.bumps.length === 1, `every ${every} s, ${from}`);
  assert.ok(runs('easy', 18800, (t) => t % 2 < 0.1).sim.p.x > R.rock[1]);
});
test('blue shade under a low rock says that it does not burn there: it lies on cool ground only, and on all of it', () => {
  for (const set of ['normal', 'easy'] as const) { const { sim, k } = pepperToy(set); sim.frame({}); const cool = (k as unknown as { coolUnder(q: object): Array<[number, number]> });
    for (const q of k.row.roofs!.filter((r) => r.low)) { const all = cool.coolUnder(q), hot = sim.stage.hotGround!.filter((h) => h.y > q.y && h.y < q.y + 400 && h.x1 > q.x0 && h.x0 < q.x1); for (const [a, b] of all) assert.ok(a >= q.x0 && b <= q.x1 && !hot.some((h) => h.x0 < b - 1 && h.x1 > a + 1), `${set}: ${a} to ${b}`); assert.equal(all.length, hot.length ? (set === 'easy' ? 2 : 1) : 1, `${set}, ${q.x0}: ${JSON.stringify(all)}`); } }
});
test('THE RIDE HOME: one flings him up over the mountain and he falls past the cliff; petals fork there, near or far, never both; between the two he comes down on cool stone, by a flag that always lights, and fresh canes; the far one laughs him off sideways to the last, and she throws him into the pool; from any start, on both settings, no heart lost, and nobody who lets go is stuck', () => {
  for (const set of ['normal', 'easy'] as const) for (const way of ['holds', 'near', 'lets go'] as const) for (let x0 = 20710; x0 <= 20890; x0 += 30) {
    const { sim, k } = pepperToy(set), at = `${set}, ${way}, from ${x0}`, near = T.steps[6][3]; sim.frame({}); sim.frame({}); sim.stand(x0, T.y - T.under2.floor[2]); k.run.has = true; k.run.left = set === 'normal' ? STICK.hots : STICK.easyHots; sim.frame({}); sim.frame({ press: true, jump: true, right: true });
    let flung = 0, high = Infinity, fast = 0, n = k.log.length; const t0 = sim.t;
    while (k.splash < 0 && sim.t - t0 < 25) { const f = !!flung && sim.t - flung < 2.4, x = sim.p.x; sim.frame(f && way === 'near' ? { jump: true, right: x < near - 20, left: x > near + 20 } : f && way === 'lets go' ? { jump: true } : { jump: true, right: true }); for (; n < k.log.length; n++) if (k.log[n].what === 'belly' && k.log[n].n === T.fling && !flung) flung = sim.t; if (flung) high = Math.min(high, sim.p.y); if (x > T.steps[7][3] && sim.p.x < T.steps[8][3]) fast = Math.max(fast, sim.p.vx); }
    assert.ok(k.splash >= 0 && sim.p.hp === 5, `${at}: at ${Math.round(sim.p.x)}`); assert.ok(sim.t - t0 < (way === 'lets go' ? 17 : 12), `${at}: ${(sim.t - t0).toFixed(1)} s`);
    assert.ok(sim.stage.checkpoints!.find((c) => c.x === T.flagL)!.reached, `${at}: the flag he lands by`); assert.ok(!sim.stage.hotGround!.some((h) => Math.abs(h.y - (T.y - T.steps[6][2])) < 5 && h.x0 < T.flagL + 90 && h.x1 > T.standL - 40));
    assert.ok(flung > 0 && T.y - high > T.steps[5][2] + T.fling, `${at}: ${Math.round(T.y - high)} high`); if (way !== 'lets go') assert.ok(fast >= T.kick.v - 30, `${at}: ${fast}`);
    const got = (q: ReadonlyArray<readonly [number, number]>) => q.filter(([x]) => sim.stage.collectibles.some((c) => c.type === 'flower' && Math.abs(c.x - x) < 3 && c.collected)).length; if (way === 'near') assert.equal(got(T.fork.near), 2, at); if (way === 'holds') assert.equal(got(T.fork.near), 0, at); assert.ok(!(got(T.fork.near) === 2 && got(T.fork.far) === 2), at);
  }
});
test('back to the nearest canes he came by, taken or not, never past them; and the word is only where she is', () => {
  const { sim, k } = pepperToy('normal'), said: string[] = [], where: number[] = []; sim.frame({}); sim.frame({}); const her = k.big[k.row.bellies!.findIndex((b) => b.x === T.under1.lies)];
  // (he flew over the canes before the rock with a whole stick from those before)
  sim.stand(T.under1.rock[0] + 60, T.y - T.pillar.up); k.cool = { x: T.two.stand, y: T.y - T.two.up }; k.run.has = true; k.run.left = STICK.hots; sim.frame({}); sim.frame({ press: true, jump: true, right: true });
  for (let i = 0; i < 90 && !k.bumps.length; i++) sim.frame({ right: true, jump: true, down: i > 10 }); assert.equal(k.bumps.length, 1);
  let far = sim.p.x; for (let i = 0; i < 30 * 12; i++) { sim.frame({ right: !k.holdsHim(), jump: !k.holdsHim() }); far = Math.min(far, sim.p.x); if (k.line === SAYS.wait) { said.push(k.line); where.push(Math.abs(her.x - sim.p.x)); } }
  assert.ok(Math.abs(far - T.pillar.stand) < 40, `back at ${Math.round(far)}`); assert.ok(said.length > 0 && Math.max(...where) <= 480, `${Math.max(...where)}`);
});
test('THE ORDINARY HAND (READ-1, 12-28): on to the right, a pull wherever it has stood still a while: past each low rock after two knocks at the most, and at the door', () => {
  for (const [w, seed] of [[0.7, 1], [1, 2], [1, 3], [1.5, 4], [2.2, 5]] as const) { const q = ordinaryPepper('normal', w, seed), at = (r: readonly [number, number]) => q.knocks.filter((x) => x > r[0] - 60 && x < r[1] + 60).length; assert.ok(q.won, `pulls after ${w} s: at ${Math.round(q.x)}, knocked at ${q.knocks}`); for (const u of [T.under1, T.under2]) assert.ok(at(u.rock) <= 2, `${w} s: ${q.knocks}`); }
});
test('THE BLIND THUMB (READ-1, 12-28): held to the right, a pull every 2 to 4 s, never looking: it is at no door on Normal; on Easy it is', () => {
  for (const every of [2, 3, 3.5, 4]) for (const phase of [0, 1]) { const q = blindPepper('normal', every, phase, 200); assert.ok(!q.won && q.far < T.under2.rock[1], `every ${every} s, from ${phase}: ${Math.round(q.far)}`); }
  assert.ok(blindPepper('easy', 3, 0, 200).won);
});
test('the first low rock is for learning: right behind the wall that wanted a pull; one there only sits him down for a moment, with his stick', () => {
  assert.ok(T.lesson.rock[0] > T.step[1] && T.lesson.rock[1] < T.hot2[0]);
  const { sim, k } = pepperToy('normal'); sim.frame({}); sim.frame({}); sim.stand((T.lesson.rock[0] + T.lesson.rock[1]) / 2, T.y); k.run.has = true; k.run.left = STICK.hots; sim.frame({}); sim.frame({ press: true, jump: true });
  for (let j = 0; j < 60 && !k.bumps.length; j++) sim.frame({ jump: true, down: j > 6 }); assert.equal(k.bumps.length, 1); assert.ok(!k.bumps[0].sends);
  const x = sim.p.x; for (let j = 0; j < 60; j++) sim.frame({}); assert.ok(k.run.has && !k.holdsHim() && Math.abs(sim.p.x - x) < 40);
  const b = pepperToy('normal'); b.sim.frame({}); b.sim.frame({}); b.sim.stand(T.lesson.rock[0] - 60, T.y); b.k.run.has = true; b.k.run.left = STICK.hots; b.sim.frame({}); b.sim.frame({ press: true, jump: true, right: true });
  for (let j = 0; j < 30 * 6 && b.sim.p.x < T.lesson.step[0] + 60; j++) b.sim.frame({ jump: true, right: true }); assert.ok(b.sim.p.x > T.lesson.step[0] + 40, 'who does not pull is through');
});
/** `s`: a thumb that only holds on to the right, from (x, up), by one who has pushed a stick in before */
const holdsOn = (s: 'normal' | 'easy', x: number, up: number, to: number, wait: number) => {
  const { sim, k } = pepperToy(s); for (let i = 0; i < wait; i++) sim.frame({});
  sim.stand(x, T.y - up); k.run.has = true; k.run.left = s === 'easy' ? STICK.easyHots : STICK.hots; sim.frame({}); sim.frame({ press: true, jump: true, right: true });
  let asked = false; for (let i = 0; i < 40 * 30 && sim.p.x < to; i++) { sim.frame({ jump: true, right: true }); asked ||= k.asks; }
  return { x: sim.p.x, asked };
};
test('the stretch under the rock and the last ride each ask for one thing on Normal that a thumb held to the right does not get (the lead, 12-27); on Easy it gets both', () => {
  for (const wait of [10, 36, 62]) for (const [x, up, stop, to] of [[T.restQ[0] + 30, T.wall, T.gapU[1], T.gapU[1] + 60], [T.stand6, T.peak[2], T.crest[0], T.basin - 200]] as const) {
    const n = holdsOn('normal', x, up, to, wait); assert.ok(n.x < stop, `Normal, to ${Math.round(n.x)}`); if (stop === T.crest[0]) assert.ok(n.asked, 'and he is told again'); else assert.ok(!n.asked, 'on earth a push only plants: no word');
    assert.ok(holdsOn('easy', x, up, to, wait).x >= to, 'Easy');
  }
});
test('no pull is lost: from a thumb that rested, quick or slow; standing still he pushes it in where he stands; on one of them it carries him higher', () => {
  // (a glass says nothing while a thumb rests: down, a second of nothing, and then two words of a quick pull)
  for (const steps of [[22, 44], [14, 28, 44], [44]]) { const g = new GlassWatch(); g.down(1, 200, 600, 0); steps.forEach((d, i) => g.move(1, 200, 600 + d, 1000 + 14 * i)); assert.equal(g.takePull(), 'quick', steps.join()); }
  { const g = new GlassWatch(); g.down(1, 200, 600, 0); for (let i = 1; i <= 8; i++) g.move(1, 200, 600 + (44 * i) / 8, 1000 + 44 * i); assert.equal(g.takePull(), 'slow'); }
  { const g = new GlassWatch(); g.down(1, 200, 600, 0); for (let i = 1; i <= 60; i++) g.move(1, 200 + i, 600 + i * 0.5, 1000 + 40 * i); assert.equal(g.takePull(), false, 'a thumb that creeps'); }
  const run = (at: number, hands: Partial<Hands>, u: Partial<Under> = {}) => { const r = newStick(8), out: string[] = []; for (let i = 0; i < 14; i++) out.push(...stepStick(r, 1 / 30, { held: true, pull: false, ...(i === at ? { pull: true, sank: true, ...hands } : {}) }, { grounded: i < at + 6, rises: false, hot: true, soft: false, ...u }, 0, 8).map((e) => (e.what === 'lands' ? `lands ${e.deep}` : e.what))); return out; };
  assert.deepEqual(run(3, {}).slice(0, 4), ['on', 'pull', 'lands true', 'throws']); assert.deepEqual(run(3, {}, { soft: true }), ['on', 'pull', 'plants']); assert.deepEqual(run(3, { sank: false }), []);
  const got = (pull: boolean) => { const { sim, k } = pepperToy('normal'); sim.stand(T.bellies[1], T.y - 200); k.run.has = k.run.on = true; k.run.pull = pull; const hit = () => k.log.find((l) => l.what === 'belly'); for (let i = 0; i < 60 && !hit(); i++) { k.run.on = true; k.run.pull = pull; sim.frame({ jump: true }); } return hit()!.n!; };
  assert.ok(Math.abs(got(true) - got(false) - BELLY.pulled) < 16, `${got(true)} ${got(false)}`);
});
test('whoever sits on one of them is safe, and nobody loses his stick waiting at her wall', () => {
  const { sim, k } = pepperToy('normal'), i = k.row.bellies!.findIndex((q) => q.rolls); sim.frame({});
  sim.stand(T.one.cool + 60, T.y - T.one.up); k.run.has = true; k.run.left = 3; let least = 3; for (let j = 0; j < 30 * 12 && sim.p.x < T.one.hot[1]; j++) { sim.frame({ jump: true, press: j === 0, right: true }); least = Math.min(least, k.run.left); } assert.equal(least, 3, 'no landing burned his stick');
  assert.ok(k.big[i].x > T.one.cool && sim.p.x >= T.one.hot[1], 'she comes, and up he goes');
});
test('sideways, at the foot of each wall the picture looks up, but he stays whole in it', () => {
  for (const [x, up] of [[T.four.bed[0] + 60, T.four.up], [T.one.cool + 40, T.one.up], [T.foot + 20, 0]] as const) assert.ok(landUpAt(pepperToy('normal').sim.stage.landUp!, x) > 100, `${x} ${up}`);
});
test('no dust from her fur, a tree\'s crown or the pool; from the ground beside them, yes', () => {
  const { k } = pepperToy('normal'), x = T.bellies[1]; (k as unknown as { grow(x: number, y: number, share: number): void }).grow(T.beds[0][0] + 60, T.y, 1);
  const t = k.trees[0], pool = T.y - T.low[2];
  for (const [a, b] of [[x, T.y - BELLY.h], [x + 100, T.y - 30], [t.x, t.y - t.h], [T.basin, pool], [T.basin + 150, pool + 20]]) assert.ok(k.dustless(a, b), `${a}, ${b}`);
  for (const [a, b] of [[x, T.y], [x + 160, T.y - BELLY.h], [t.x, t.y], [T.exit, pool], [T.stand, T.y]]) assert.ok(!k.dustless(a, b), `${a}, ${b}`);
});
test('the one word: five seconds, twenty apart, three times at a place at the most, and never to who has just pushed it in himself', () => {
  const { k } = pepperToy('normal'), q = k as unknown as { now: number; well: number }; k.run.has = true; k.run.left = 8; let shown = 0, was = false;
  for (let t = 0; t < 200; t += 0.1) { q.now = t; k.asked(1500); if (k.asks && !was) shown++; was = k.asks; }
  assert.equal(shown, 3); assert.ok(k.said.every((s, i) => !i || s.t - k.said[i - 1].t >= 20));
  q.now = 300; k.asked(3000); assert.ok(k.asks); q.well = 301; q.now = 301.1; assert.ok(!k.asks, 'he did it: gone'); q.now = 315; k.asked(5000); assert.ok(!k.asks, 'he has just done it'); q.now = 330; k.asked(5000); assert.ok(k.asks);
});

test('without a stick he does not sit and fan himself: he looks round and trots back to the last ones by himself, over the gap too, takes one, and it costs no heart; where a wall is in his way the picture closes on him', () => {
  const go = (x: number, y: number, home: number, hy: number) => {
    const { sim, k } = pepperToy('normal'), heat = (sim.e as unknown as { pieces: Array<{ kind: string; sits: boolean }> }).pieces.find((q) => q.kind === 'heat')!;
    sim.frame({}); sim.frame({}); sim.stand(x, y); k.cool = { x: home, y: hy };
    let sat = 0, trots = 0, back = 0, jump = 0, was = x;
    for (let i = 0; i < 300 && !(trots && !k.holdsHim()); i++) { if (!trots) k.run.has = false; sim.frame({ right: heat.sits || k.holdsHim() }); if (heat.sits) { sat++; if (sat > 30) back += sim.p.facing > 0 ? 0 : 1; } if (k.holdsHim()) { trots++; jump = Math.max(jump, Math.abs(sim.p.x - was)); } was = sim.p.x; }
    const end = sim.p.x; for (let i = 0; i < 45 && !k.run.has; i++) sim.frame({});
    return { sat, trots, back, jump, end, has: k.run.has, hp: sim.p.hp };
  };
  // out of the gorge on his stairs, over its lip, along hot ground: to the sticks
  const a = go(T.two.gorge[0] + 75, T.y - T.two.up + T.two.deep, T.two.stand, T.y - T.two.up);
  assert.ok(a.sat > 30 && a.back === 0, 'he looks over his shoulder the way he will go: his back is to it');
  assert.ok(a.trots > 20 && a.trots <= (HOME.most + 0.3) * 30 && a.jump < 25, `${a.trots} steps, the longest ${a.jump}`);
  assert.ok(Math.abs(a.end - T.two.stand) < 20 && a.has && a.hp === 5, JSON.stringify(a));
  // (the rock he took his last ones on is too high for him)
  const b = go(T.hotP[1] - 480, T.y, T.standB, T.y - T.restB[2]);
  assert.ok(b.trots > 0 && b.trots <= HOME.cut * 30 + 2 && Math.abs(b.end - T.standB) < 20 && b.has, JSON.stringify(b));
});
test('his way home: runs on the flat, leaps a gap, hops up what he can; nothing higher', () => {
  const f = [{ x0: 0, x1: 500, y: 100 }, { x0: 500, x1: 740, y: 220 }, { x0: 740, x1: 1200, y: 100 }, { x0: 1200, x1: 1500, y: -100 }], w = wayHome(1000, 100, 100, 100, f)!;
  assert.deepEqual(w.map((q) => q.up > 0), [false, true, false]);
  const n = homeLong(w); assert.equal(n, 900);
  for (let i = 0; i <= 900; i += 10) { const q = homeAt(w, i); assert.equal(Math.round(q.x), 1000 - i); assert.ok(q.y <= 100.01 && q.y >= 100 - HOME.over - 0.01); }
  assert.ok(wayHome(600, 220, 100, 100, f)); assert.equal(wayHome(1000, 100, 1300, -100, f), null);
});

test('where he is set back to is never hot: every place with sticks stands on cool ground, on both settings, the foot of the hot table too; and who has lost his stick far from the last ones, soft earth behind him, goes back no further than that: a tree has grown there', () => {
  const n = pepperToy('normal'), e = pepperToy('easy');
  for (const q of [n, e]) { assert.ok(q.k.row.stands!.some((s) => s.x === T.standF) && q.k.row.stands!.length > 15); for (const s of q.k.row.stands!) assert.ok(!q.sim.stage.hotGround!.some((h) => Math.abs(h.y - s.y) < 20 && h.x0 < s.x + 30 && h.x1 > s.x - 30), `${s.x}`); }
  n.sim.frame({}); n.sim.frame({}); n.sim.stand(T.gapU[0] - 60, T.y - T.wall); n.k.cool = { x: T.standR, y: T.y - T.wall }; assert.ok(T.gapU[0] - 60 - T.standR > FEET.far);
  for (let i = 0; i < 400 && !n.k.run.has; i++) n.sim.frame({});
  assert.ok(n.k.run.has && n.k.trees.length === 1 && Math.abs(n.sim.p.x - n.k.trees[0].x) < 110 && n.k.trees[0].x > T.gap[0] && n.k.trees[0].x < T.gap[1], `${n.sim.p.x}`);
});
test('the game shut at a flag where no sticks stand, and opened again: he has one in his hands', () => {
  const { sim, k } = pepperToy('normal'); sim.stand(2960, T.y - T.lesson.step[2]); k.cool = null; k.run.has = false;
  sim.frame({}); sim.frame({}); assert.ok(k.run.has);
  const b = pepperToy('normal'); b.sim.frame({}); b.sim.frame({}); assert.ok(!b.k.run.has, 'not at the start');
});
test('nothing in his hands, sticks only up on the wall, and he pushes at it from cool stone: he goes back for one himself', () => {
  const { sim, k } = pepperToy('normal'); sim.frame({}); sim.frame({}); sim.stand(T.one.hot[1] - 20, T.y - T.one.up); k.cool = { x: T.standV, y: T.y - T.wall }; k.run.has = false;
  for (let i = 0; i < 260 && !k.run.has; i++) sim.frame({ right: true });
  assert.ok(k.run.has && Math.abs(sim.p.x - T.standV) < 120, `${sim.p.x}`);
});

test('a gap with a tree in its middle holds nobody: a thumb that only holds on, to either side, comes up through its leaves and out', () => {
  for (const s of ['normal', 'easy'] as const) for (const [g, share] of [[T.gap, 0.5], [T.gap, 0], [T.gap, 1], [T.two.gorge, 1]] as const) {
    if (g === T.two.gorge && share < 1) continue;
    const up = g === T.gap ? T.wall : T.two.up, { sim, k } = pepperToy(s); sim.frame({}); sim.frame({}); const mid = (g[0] + g[1]) / 2;
    (k as unknown as { grow(x: number, y: number, share: number): void }).grow(mid, T.y - up + T.gapDeep, share); for (let j = 0; j < 30; j++) sim.frame({});
    sim.stand(mid, T.y - up + T.gapDeep); k.cool = { x: mid, y: T.y - up + T.gapDeep }; k.run.has = true; k.run.left = k.easy ? STICK.easyHots : STICK.hots; sim.frame({}); sim.frame({ press: true, jump: true, right: true });
    let t = 0; for (; t < 30 * 15 && !(sim.p.x > g[1] + 10 || (g === T.two.gorge && T.y - sim.p.y > up)); t++) sim.frame({ right: true, jump: true });
    assert.ok(t < 30 * 12, `${s}, from ${g[0]}, a stick of ${share}: still there after ${(t / 30).toFixed(0)} s, x ${Math.round(sim.p.x)}`);
  }
});
test('set back, the thumb still down: a pull of it gets him nowhere, he stands till it lifts', () => {
  const { sim, k } = pepperToy('normal'), h = (sim.e as unknown as { pieceHost: { oldPush?(): boolean } }).pieceHost, real = h.oldPush; sim.frame({}); sim.frame({}); sim.stand(T.pillar.stand, T.y - T.pillar.up); k.run.has = true; k.run.left = STICK.hots; k.log.length = 0;
  h.oldPush = () => true; for (let i = 0; i < 90; i++) sim.frame({ jump: true, down: i % 20 === 10 }); assert.ok(!k.run.on && !k.log.some((l) => l.what === 'on') && sim.p.grounded);
  h.oldPush = real; for (let i = 0; i < 40; i++) sim.frame({ right: true, jump: true, press: i === 0 }); assert.ok(k.log.some((l) => l.what === 'on') && sim.p.x > T.pillar.stand + 60);
});
test('what he is told goes when its moment is over, said or still waiting: under the low rock nobody is told to pull', () => {
  const { sim, k } = pepperToy('normal'), said: string[] = [], up = new Set<string>(), h = (sim.e as unknown as { pieceHost: { say?(t: string): void; passTip?(t: string): void } }).pieceHost;
  h.say = (t) => { said.push(t); up.add(t); }; h.passTip = (t) => { up.delete(t); }; const run = (n: number) => { for (let i = 0; i < n; i++) sim.frame({}); };
  run(2); k.run.has = true; k.run.left = STICK.hots; sim.stand(T.step[0] - 120, T.y); run(20); assert.deepEqual([...up], [SAYS.pull]);
  sim.stand(T.lesson.rock[0] - 60, T.y); run(20); assert.deepEqual([...up], [SAYS.low]); sim.stand(T.hot2[0] - 30, T.y - T.lesson.step[2]); run(3); assert.equal(up.size, 0, 'past the rock it is gone'); run(30 * 6); assert.equal(up.size, 0); assert.deepEqual(said, [SAYS.pull, SAYS.low]);
});
