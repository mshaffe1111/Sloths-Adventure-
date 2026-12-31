/** the bent tree (bentTree.ts, ENG-STEPFOOT): its one rule, and that nobody is stuck on it, in the real engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BENT, BREATH, BREATH_ROUND, OLD, ROUGH, ROUGH_ROUND, ROW, ROW_ROUND, kindAt, roughAt, rowAt, bendFor, breathAt, landsAt, pullOf, PullThumb, throwOf, tipAt, withBreath, type BentTreeRow } from './bentTree.ts';
import { AHEAD } from './cameraFollow.ts';
import { GameEngine } from './engine.ts';
import { validateStage } from './levelCheck.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { LIFT_LINE } from './liftAgain.ts';
import { chairToy } from './direct/chairsToy.ts';
import { BENT_ROW as T, BENT_TOY, bentLevelTrees, bentToyLayout } from './direct/bentTreeHarness.ts';
import type { Setting } from './direct/lay.ts';
import { SLIDE, type BentTreePiece } from './pieces/bentTreePiece.ts';

const row: BentTreeRow = { x: 0, floor: 0, far: T.far };
const lands = (dx: number, dy: number) => { const t = throwOf(row, pullOf(dx, dy, 1)!); return landsAt(t.vx, t.up, BENT.tall)!; };

test('twice as far bent is twice as far thrown, whichever way back the thumb pulled, and to either side alike', () => {
  for (const deg of [10, 45, 75]) for (const k of [0.25, 0.5, 1]) {
    const len = BENT.dead + k * (BENT.pull - BENT.dead), a = (deg * Math.PI) / 180, x = lands(-Math.cos(a) * len, Math.sin(a) * len);
    assert.ok(Math.abs(x - T.far * k) < 8, `${deg} deg, bend ${k}: ${x.toFixed(0)}, not ${T.far * k}`);
    assert.ok(Math.abs(x + lands(Math.cos(a) * len, Math.sin(a) * len)) < 1, 'the other side');
  }
});
test('a little further bent is seen: the tip goes as evenly as the throw', () => {
  for (let k = 0; k < 1; k += 0.1) { const a = tipAt({ k, side: -1 }), b = tipAt({ k: k + 0.1, side: -1 }); assert.ok(Math.hypot(b.x - a.x, b.y - a.y) > 13); }
});
/** a pull down and back, this much of the full bend (css px) */
const back = (k: number): [number, number] => { const n = (BENT.dead + k * (BENT.pull - BENT.dead)) / Math.SQRT2; return [-n, n]; };
const toy = (way = 'first', setting: Setting = 'normal') => {
  const sim = chairToy(BENT_TOY, (s) => bentToyLayout(s, way), setting), e = sim.e as unknown as { pieces: Array<{ kind: string }>; player: { x: number; y: number; hp: number; grounded: boolean } }, P = e.pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece;
  const until = (f: () => boolean, n: number, what: string) => { while (!f() && n-- > 0) sim.frame(); assert.ok(f(), `${what}: ${P.state} at ${Math.round(e.player.x)},${Math.round(e.player.y)}`); };
  const walk = (d: 1 | -1) => { let n = 200; while (P.state !== 'on' && n-- > 0) sim.frame({ right: d > 0, left: d < 0 }); assert.equal(P.state, 'on', 'he walks to the tree and is on it'); };
  const pull = (dx: number, dy: number) => { const n = P.shots.length; P.thumb.down(1, 200, 300, 0); P.thumb.move(1, 200 + dx, 300 + dy); sim.frame(); P.thumb.up(1, 400); until(() => P.shots.length > n, 200, 'he comes down'); return P.shots[n]; };
  return { e, P, sim, until, walk, pull };
};
test('played: too short he falls, and is on the same tree again for nothing; further he stands on the far ledge', () => {
  const t = toy(), hp = t.e.player.hp;
  t.walk(1);
  assert.ok(t.pull(...back(0.54)).fell, 'short');
  t.until(() => t.P.state === 'on', 20, 'back on the tree');
  assert.equal(t.e.player.hp, hp);
  const s = t.pull(...back(0.78));
  assert.ok(!s.fell && Math.abs(s.x - T.door.at) < T.door.w / 2 + 20, `at ${s.x}`);
});
test('played: pulled the wrong way he is thrown back over his own ground, and walks to the tree again; a tap throws nobody', () => {
  const t = toy();
  t.walk(1);
  assert.ok(!t.pull(60, 60).fell);
  t.walk(1);
  t.P.thumb.down(1, 200, 300, 0); t.P.thumb.up(1, 90);
  for (let i = 0; i < 20; i++) t.sim.frame();
  assert.equal(t.P.state, 'on');
});
test('the breath bends the tree the way it blows, and adds to his pull: out throws him further right than any thumb, in further left; against his pull it takes from it', () => {
  const full = { k: 1, side: -1 as const };
  assert.ok(Math.abs(withBreath(full, 1).k - 1 - BREATH.adds) < 1e-9 && withBreath(full, 1).side === -1);
  assert.ok(Math.abs(withBreath({ k: 1, side: 1 }, -1).k - 1 - BREATH.adds) < 1e-9);
  assert.ok(withBreath(full, -1).k < 0.6);
  let out = 0; for (let t = 0; t < BREATH_ROUND; t += 0.01) out += breathAt(t);
  assert.ok(Math.abs(out) < 0.5, 'as much in as out');
});
/** the ledge after tree `i` */
const nextOf = (i: number) => { const rows = bentLevelTrees(), r = rows[i], n = rows[i + 1]; return { r, n, dx: n.x - r.x, up: r.floor - n.floor }; };
const LAST = bentLevelTrees().findIndex((q) => q.mouth), OLDEST = bentLevelTrees().findIndex((q) => q.old), LONE = OLDEST - 1;
type Toy = ReturnType<typeof toy>;
/** the mountain's own clock in the next picture: after a miss it holds its breath and begins anew (AGAIN) */
const clockOf = (t: Toy) => { const q = t.P as unknown as { zero: number; turns: unknown; fresh: number }; return { T: (t.sim.e as unknown as { gameTime: number }).gameTime + 1 / 30 - q.zero, quiet: !!q.turns || q.fresh <= 0 }; };
const now = (t: Toy) => { const c = clockOf(t); return c.quiet ? 0 : breathAt(c.T); };
/** set him on tree `i` */
/** what the one of smoke gives after some misses is taken away: the throw is the thumb's alone */
const alone = (t: Toy) => { const P = t.P as unknown as { ever: Map<unknown, number>; past: Set<unknown>; since: Map<unknown, number> }; P.ever.clear(); P.past.clear(); P.since.clear(); };
const put = (t: Toy, i: number) => { alone(t); const r = bentLevelTrees()[i], p = t.e.player as unknown as { x: number; y: number; vx: number; vy: number; grounded: boolean }; if (t.P.state !== 'off') t.P.respawn((t.sim.e as unknown as { pieceHost: never }).pieceHost); Object.assign(p, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true }); t.until(() => t.P.state === 'on' && t.P.at!.x === r.x, 60, `on tree ${i + 1}`); return r; };
const r_old = (i: number) => i === OLDEST;
/** pull `k` of the way back (to the left), wait for `when` of the breath, let go; what came of it */
const shoot = (t: Toy, k: number, when: (b: number) => boolean = () => true, /** and pulls only once the breath is so */ from: (b: number) => boolean = () => true) => {
  t.until(() => from(now(t)), 200, 'to pull');
  const was = t.P.shots.length, px = BENT.dead + k * (BENT.pull - BENT.dead);
  t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 300 - px, 300); t.sim.frame();
  t.until(() => when(now(t)), 200, 'the moment'); t.P.thumb.up(1, 900);
  t.until(() => t.P.shots.length > was, 200, 'down');
  return t.P.shots[was];
};
for (const setting of ['normal', 'easy'] as const) {
  test(`played, ${setting}: the whole way up, each throw let go at the bend it needs, waiting for the breath where no thumb is enough; and he lets go with the breath in, and the mouth has him`, () => {
    const t = toy('level', setting);
    t.walk(1);
    for (let i = 0; i < LAST; i++) {
      if (i === OLDEST) { t.until(() => t.P.state === 'on', 120, 'on the old tree'); const s = shoot(t, 1, (b) => b > 0.9, (b) => b < 0); assert.ok(!s.fell && s.y < -400, `old: ${s.x},${s.y}`); continue; }
      const { r, dx, up } = nextOf(i), mid = (bendFor(r, dx, up, 1.4) ?? bendFor(r, dx - 60, up))!, /* (a ledge a full pull gets onto, if not to its middle) */ want = { ...mid, k: bendFor(r, dx - 60, up)!.k < 0.95 ? Math.min(mid.k, 0.97) : mid.k };
      t.until(() => t.P.state === 'on' && t.P.at!.x === r.x, 120, `on tree ${i + 1}`);
      // (the thumb gives what the bend still wants with the breath of this moment, once that is a thumb's pull)
      const give = () => want.k - (r.breath ? BREATH.adds * now(t) : 0);
      t.until(() => give() <= 1 && give() > 0.1, 300, 'a moment for it');
      const was = t.P.shots.length, k = give();
      t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 300 - BENT.dead - k * (BENT.pull - BENT.dead), 300); t.P.thumb.up(1, 900);
      t.until(() => t.P.shots.length > was, 200, 'down');
      const s = t.P.shots[was]; assert.ok(!s.fell && Math.abs(s.y + up) < 3, `tree ${i + 1}: bend ${s.k.toFixed(2)}, came down at ${s.x},${s.y}, not ${dx},${-up}`);
    }
    t.until(() => t.P.state === 'on' && t.P.at!.x === bentLevelTrees()[LAST].x, 120, 'on the last');
    const s = shoot(t, 0.6, (b) => b < -0.3);
    assert.ok(s.caught);
    // (and whoever sleeps there answers: out he comes, into the leaves up there, and down onto his feet)
    t.until(() => t.P.at!.rest === true && t.P.state === 'on', 330, 'coughed out');
    t.until(() => t.P.ends(), 180, 'done'); assert.ok(t.e.player.grounded && Math.abs(t.e.player.y - t.P.at!.floor) < 4, 'on his feet');
  });
}
test('the leaves of the next tree take him out of the air: a throw that comes through them is the fine shot, and he is on that tree', () => {
  const t = toy('level');
  for (let i = 0; i < LAST; i++) {
    let caught = 0, stood = 0, row = '';
    for (let k = 0.3; k <= 1.001; k += 0.05) { const r = put(t, i), s = r.old ? shoot(t, k, (b) => b > 0.85 + (k - 0.3) / 7, (b) => b < 0) : shoot(t, k, (b) => !r.breath || b > 0.9); row += s.caught ? 'C' : s.fell || s.y > -100 ? '.' : 'L'; if (s.caught) { caught++; assert.equal(t.P.at!.x, nextOf(i).n.x); assert.equal(t.P.state, 'on'); } else if (!s.fell && s.y < -100) stood++; }
    console.log('tree', i + 1, row); assert.ok(caught >= (r_old(i) ? 1 : 2) && stood >= 1, `tree ${i + 1}: ${row}`);
  }
});
test('the ledge that wants the breath: no pull gets there without it, in its leaves or on its floor', () => {
  const t = toy('level');
  for (let k = 0.4; k <= 1.001; k += 0.05) { put(t, LONE); const s = shoot(t, k, (b) => b === 0); assert.ok(s.fell || s.y >= 0, `pull ${k.toFixed(2)}: ${s.x},${s.y}`); }
  put(t, LONE); assert.ok(!shoot(t, 1, (b) => b > 0.95).fell, 'with it, he does');
});
test('at the mouth: against the breath, or in the still, he is spat back onto his tree, any pull; with it, any pull takes him in', () => {
  const t = toy('level'), hp = t.e.player.hp;
  for (const k of [0.4, 0.7, 1]) for (const when of [(b: number) => b > 0.8, (b: number) => b > 0.05 && b < 0.4]) {
    const r = put(t, LAST), s = shoot(t, k, when);
    assert.ok(s.fell, `pull ${k}`); t.until(() => t.P.state === 'on' && t.P.at!.x === r.x, 90, 'on his tree again');
  }
  assert.equal(t.e.player.hp, hp);
  for (const k of [0.2, 1]) { const u = toy('level'); put(u, LAST); assert.ok(shoot(u, k, (b) => b < -0.2).caught); u.until(() => u.P.ends(), 500, 'done'); }
});
test('Dot\'s line: up till his first good throw, then only once he has missed twice in a row, and never over the one of smoke', () => {
  const t = toy('level');
  t.walk(1); assert.ok(t.P.tells);
  shoot(t, 0.72); t.until(() => t.P.state === 'on', 90, 'on'); assert.ok(!t.P.tells, 'gone');
  const again = () => { shoot(t, 0.22); t.until(() => t.P.state === 'on', 120, 'on'); };
  again(); assert.ok(!t.P.tells, 'one miss'); again(); assert.ok(t.P.tells, 'two'); again();
  t.until(() => !t.P.tells, 60, 'the smoke comes, the line goes');
});
test('no jump, double jump or leaf gets him up a step, on Easy, from the lip or the middle', () => {
  const t = toy('level', 'easy'), p = t.e.player as unknown as { x: number; y: number; vx: number; vy: number; grounded: boolean }, r = bentLevelTrees()[0], n = bentLevelTrees()[1];
  let top = 0;
  for (const at of [r.ledge!.x1 - 4, r.ledge!.x1 - 40, r.x - 120]) for (const second of [6, 9, 12, 15]) {
    Object.assign(p, { x: at, y: r.floor, vx: 0, vy: 0, grounded: true });
    for (let i = 0; i < 70; i++) { t.sim.frame({ right: i > 0, press: i === 0 || i === second, jump: i !== second - 1 }); top = Math.max(top, r.floor - p.y); if (t.P.state !== 'off') break; assert.ok(!(p.grounded && Math.abs(p.y - n.floor) < 40), `up there from ${at}, second at ${second}`); }
    t.P.respawn((t.sim.e as unknown as { pieceHost: never }).pieceHost);
  }
  console.log('# highest', Math.round(top)); assert.ok(top > 90, `he did jump (${Math.round(top)})`);
  assert.ok(top < 230, `${Math.round(top)} px`);
});
test('the old tree: the breath alone does not move it, nor help who pulls once it blows; held as it begins it has hold of it, and he is up there. A short throw lands on his own ledge, and he is on the tree again', () => {
  const t = toy('level'), hp = t.e.player.hp; put(t, OLDEST);
  let most = 0; for (let i = 0; i < 140; i++) { t.sim.frame(); most = Math.max(most, t.P.bend.k); }
  assert.ok(most < 0.3, `it bent by itself: ${most}`);
  // (pulled in the middle of it, as the tree before taught him; and let go in the still)
  for (const [when, from] of [[(b: number) => b > 0.9, (b: number) => b > 0.5], [(b: number) => b === 0, (b: number) => b === 0]] as const) {
    put(t, OLDEST); const s = shoot(t, 1, when, from);
    assert.ok(Math.abs(s.k - OLD.gives) < 0.02 && !s.fell && Math.abs(s.y) < 3, `bend ${s.k}, at ${s.x},${s.y}`);
    t.until(() => t.P.state === 'on' && t.P.at!.old === true, 60, 'on it again, at once');
  }
  assert.equal(t.e.player.hp, hp);
  put(t, OLDEST); const s = shoot(t, 1, (b) => b > 0.9, (b) => b < 0);
  assert.ok(s.k > 1.35 && s.y < -400, `held: bend ${s.k}, at ${s.x},${s.y}`);
});
const rough = (setting: Setting = 'normal') => { const t = toy('rough', setting); t.walk(1); return t; };
const sick = (t: Toy) => { const c = clockOf(t), at = ((c.T % ROUGH_ROUND) + ROUGH_ROUND) % ROUGH_ROUND; return { b: c.quiet ? 0 : roughAt(c.T), short: !c.quiet && at < 2 * (ROUGH.short + ROUGH.gap) - 0.1 }; };
/** on tree `i` of the spoilt sleep: pull all he can and let go as the breath is so */
const roughShot = (t: Toy, when: (b: ReturnType<typeof sick>) => boolean, k = 1) => { const was = t.P.shots.length; t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 300 - BENT.dead - k * (BENT.pull - BENT.dead), 300); t.sim.frame(); t.until(() => when(sick(t)), 300, 'the moment'); t.P.thumb.up(1, 900); t.until(() => t.P.shots.length > was, 200, 'down'); return t.P.shots[was]; };
const SHORT = (q: ReturnType<typeof sick>) => q.short && q.b > ROUGH.low * 0.9, LONG = (q: ReturnType<typeof sick>) => q.b > 0.9;
test('the spoilt sleep: short, short, long, and in; the short ones give little', () => {
  let outs: number[] = [], top = 0; for (let t = 0; t < ROUGH_ROUND; t += 0.01) { const b = roughAt(t); if (b > 0) top = Math.max(top, b); else if (top) { outs.push(top); top = 0; } }
  assert.deepEqual(outs.map((q) => Math.round(q * 100) / 100), [ROUGH.low, ROUGH.low, 1]);
});
test('played: let go in a short breath he falls short, on every tree there; in the long one he gets there, on both settings, to the end', () => {
  for (const setting of ['normal', 'easy'] as const) {
    const t = rough(setting), n = t.P.rows.length;
    for (let i = 0; i < n; i++) {
      t.until(() => t.P.state === 'on' && t.P.at === t.P.rows[i], 120, `on tree ${i + 1}`);
      assert.ok(roughShot(t, SHORT).fell, `${setting}, tree ${i + 1}: a short breath is enough`);
      t.until(() => t.P.state === 'on', 90, 'on a tree');
      if (t.P.at !== t.P.rows[i]) { assert.ok(!roughShot(t, LONG).fell); t.until(() => t.P.at === t.P.rows[i] && t.P.state === 'on', 90, 'back up'); }
      assert.ok(!roughShot(t, LONG).fell, `${setting}, tree ${i + 1}: the long one is not`);
    }
    t.until(() => t.P.ends(), 120, 'done');
  }
});
test('at stake there: on Normal a miss sets him one tree back, never two, and never off a tree with a flag; on Easy he is on the same tree', () => {
  const t = rough(), hp = t.e.player.hp, [a, b] = t.P.rows;
  roughShot(t, SHORT); t.until(() => t.P.state === 'on', 90, 'on'); assert.equal(t.P.at, a, 'the flag');
  roughShot(t, LONG); t.until(() => t.P.state === 'on' && t.P.at === b, 120, 'up');
  roughShot(t, SHORT); t.until(() => t.P.state === 'on', 90, 'on'); assert.equal(t.P.at, a, 'one back');
  assert.equal(t.e.player.hp, hp);
  const u = rough('easy'); roughShot(u, LONG); u.until(() => u.P.state === 'on' && u.P.at === u.P.rows[1], 120, 'up');
  roughShot(u, SHORT); u.until(() => u.P.state === 'on', 90, 'on'); assert.equal(u.P.at, u.P.rows[1], 'Easy');
});
test('a miss where something is at stake costs one tree, once: any pull back takes him up it again, and a second miss leaves him where he is', () => {
  const t = rough(), rows = t.P.rows as BentTreeRow[]; rows[0].flag = undefined;
  roughShot(t, LONG); t.until(() => t.P.state === 'on' && t.P.at === rows[1], 120, 'up');
  roughShot(t, SHORT); t.until(() => t.P.state === 'on', 90, 'on'); assert.equal(t.P.at, rows[0], 'one back');
  shoot(t, 0.3); t.until(() => t.P.state === 'on', 120, 'on'); assert.equal(t.P.at, rows[1], 'what was done stays done');
  roughShot(t, SHORT); t.until(() => t.P.state === 'on', 90, 'on'); assert.equal(t.P.at, rows[1], 'and he stays');
});
test('the cough: the mouth has him, and he is in the leaves of the tree up there in under eight seconds, whatever his thumb does; and no heart', () => {
  const t = toy('cough'), hp = t.e.player.hp; t.walk(1);
  shoot(t, 0.7, (b) => b < -0.4); let n = 0;
  while (t.P.state !== 'on' && n++ < 400) { if (n % 9 === 0) { t.P.thumb.down(n, 200, 300, 0); t.P.thumb.move(n, 100, 380); t.P.thumb.up(n, 400); } t.sim.frame(); }
  assert.equal(t.P.at, t.P.rows[1]); assert.ok(n / 30 < 8, `${(n / 30).toFixed(1)} s`); assert.equal(t.e.player.hp, hp);
  assert.ok(Math.hypot(t.e.player.x - t.P.rows[1].x, t.e.player.y - t.P.rows[1].floor + BENT.tall) < 90, 'in its leaves');
});
const time = (t: Toy) => (t.sim.e as unknown as { gameTime: number }).gameTime;
/** on an old tree of the row: pulls as `from` says, lets go as `when` does (the moment within a round, s) */
const rowShot = (t: Toy, from: (u: number) => boolean, when: (u: number) => boolean) => { const u = () => (time(t) + 1 / 30) % ROW_ROUND, was = t.P.shots.length; t.until(() => from(u()), 200, 'to pull'); t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 150, 300); t.sim.frame(); t.until(() => when(u()), 200, 'to let go'); t.P.thumb.up(1, 900); t.until(() => t.P.shots.length > was, 200, 'down'); return t.P.shots[was]; };
const LESS0 = ROW.long + ROW.hold, nearTo = (at: number) => (u: number) => Math.abs(u - at) < 0.05, calm = (u: number) => u > ROW_ROUND - ROW.rest - ROW.in && u < ROW_ROUND - 0.1;
test('the row: one breath for each tree. Held before the long one it takes him into the leaves, and in time for the next; the lesser one after it is enough for the plain ledge; nobody waits a whole round', () => {
  const t = toy('row'); t.walk(1); const rows = t.P.rows;
  for (let i = 0; i < 3; i++) { const s = rowShot(t, calm, nearTo(ROW.long / 2)); assert.ok(s.caught, `tree ${i + 1}: ${s.x},${s.y}, bend ${s.k.toFixed(2)}`); t.until(() => t.P.state === 'on' && t.P.at === rows[i + 1], 60, 'on the next'); const u = time(t) % ROW_ROUND; assert.ok(u < ROW_ROUND - 0.9, `on tree ${i + 2} at ${u.toFixed(2)} of ${ROW_ROUND.toFixed(2)}: too late for its breath`); }
  // (too late for the long one: he pulls in the still after it)
  const v = toy('row'); v.walk(1);
  for (let i = 0; i < 3; i++) { const s = rowShot(v, (u) => u > ROW.long + 0.02 && u < LESS0 - 0.1, nearTo(LESS0 + ROW.less / 2)); assert.ok(!s.fell && !s.caught && s.y < -400, `lesser, tree ${i + 1}: ${s.x},${s.y}, bend ${s.k.toFixed(2)}`); v.until(() => v.P.state === 'on' && v.P.at === v.P.rows[i + 1], 90, 'on the next'); }
  let still = 0, most = 0; for (let u = 0; u < 3 * ROW_ROUND; u += 0.01) { still = rowAt(u) > 0 ? 0 : still + 0.01; most = Math.max(most, still); } assert.ok(most < 2, `${most.toFixed(1)} s without a breath out`);
});
test('the still tree: nothing stirs there, a small pull is enough, and as he is up on the next ledge the mountain breathes out again; whoever holds it bent and waits hears Dot once the table is done; whoever touches nothing gets to sit, without a word', () => {
  const t = toy('still'); t.walk(1); let bent = 0, told = -1;
  for (let i = 0; i < 100; i++) { t.sim.frame(); if (i > 40) bent = Math.max(bent, t.P.bend.k); assert.ok(!t.P.tells); } assert.ok(bent < 0.02, `${bent}`); assert.equal(t.P.state, 'sits');
  t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 240, 300); t.until(() => t.P.state === 'on', 40, 'up again');
  for (let i = 0; i < 210; i++) { t.sim.frame(); if (told < 0 && t.P.tells) told = i / 30; }
  assert.ok(told > 3.3 && told < 5, `the line after ${told} s`); assert.equal(t.P.state, 'on');
  t.P.thumb.move(1, 300, 300); t.P.thumb.up(1, 9000); t.sim.frame(); t.sim.frame();
  const s = shoot(t, 0.6); assert.ok(!s.fell && s.y < -200, `${s.x},${s.y}`);
  t.until(() => t.P.state === 'off', 5, 'down'); t.sim.frame(); t.sim.frame();
  t.until(() => t.P.ends(), 60, 'done');
  // (and too short a one lands on his own long ledge, table or not)
  const u = toy('still'); u.walk(1); u.P.thumb.down(1, 300, 300, 0); u.P.thumb.up(1, 90); u.sim.frame(); u.sim.frame(); const q = shoot(u, 0.33); assert.ok(!q.fell && Math.abs(q.y) < 3, `${q.x},${q.y},${q.k}`); u.until(() => u.P.state === 'on', 60, 'on it again');
});
test('at the smoke table whoever touches nothing sits down on the small chair, as long as he likes, and the table stands; a touch takes him back up, a tap throws him nowhere, and the pull that called him goes on', () => {
  const t = toy('still'); t.walk(1); const p = t.e.player, gone = () => (t.P as unknown as { blownT: number }).blownT, x = t.P.rows[0].x + 215 - 104, y = t.P.rows[0].floor - 40;
  t.until(() => t.P.state === 'sits', 160, 'he sits down'); for (let i = 0; i < 300; i++) { t.sim.frame(); assert.ok(!t.P.tells && gone() < 0 && t.P.state === 'sits'); } assert.ok(Math.abs(p.x - x) < 1 && Math.abs(p.y - y) < 4, `${p.x - x},${p.y - y}`);
  t.P.thumb.down(1, 300, 300, 0); t.P.thumb.up(1, 90); t.until(() => t.P.state === 'on', 40, 'up again'); for (let i = 0; i < 20; i++) t.sim.frame(); assert.ok(t.P.state === 'on' && !t.P.shots.length && gone() < 0);
  t.until(() => t.P.state === 'sits', 160, 'and down'); for (let i = 0; i < 20; i++) t.sim.frame();
  const side = t.P.asks!.side; t.P.thumb.down(2, 300, 300, 0); t.P.thumb.move(2, 300 + side * 50, 300); t.until(() => t.P.state === 'on', 60, 'up'); for (let i = 0; i < 8; i++) t.sim.frame(); assert.ok(t.P.bend.k > 0.4, 'his pull goes on');
  t.P.thumb.up(2, 900); t.until(() => t.P.shots.length > 0, 200, 'down'); assert.ok(!t.P.shots[0].fell && t.P.shots[0].y < -200);
});
test('the table: a tap ends his sitting at once, and he may go (whoever pulls is thrown by it at any moment: the lead, 12-30, after a stranger took the lost pull for a bug; before that the chair came first)', () => {
  const u = toy('still'); u.walk(1); u.P.thumb.down(1, 300, 300, 0); u.P.thumb.up(1, 90); u.sim.frame(); u.sim.frame(); const s = shoot(u, 0.6); assert.ok(!s.fell && s.y < -200, 'a tap, and he may go');
  const t = toy('still'); t.walk(1); t.until(() => t.P.state === 'sits' && (t.P as unknown as { seat: number }).seat > 0.2, 90, 'he sits'); t.P.thumb.down(1, 300, 300, 0); t.P.thumb.up(1, 90); t.until(() => t.P.state === 'on', 25, 'a tap, and he is up again');
});
test('a thumb that is down before he sits in the leaves counts from then on: the tree bends to it, and the throw is his', () => {
  const t = toy('level'); t.walk(1); shoot(t, 0.63); t.P.respawn((t.sim.e as unknown as { pieceHost: never }).pieceHost); const r = t.P.rows[1];
  Object.assign(t.e.player, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true }); t.until(() => t.P.state === 'on', 60, 'on'); shoot(t, 0.4, undefined, undefined); // (short: he comes down by the same tree and climbs it again)
  t.P.thumb.down(4, 300, 300, 0); t.P.thumb.move(4, 240, 300); assert.notEqual(t.P.state, 'on'); t.until(() => t.P.state === 'on', 90, 'on again'); let bent = 0; for (let i = 0; i < 40; i++) { t.sim.frame(); bent = Math.max(bent, t.P.bend.k); }
  assert.ok(bent > 0.6, `${bent}`); const n = t.P.shots.length; t.P.thumb.up(4, 900); t.until(() => t.P.shots.length > n, 200, 'thrown');
});
test('somebody\'s bed: jerked, the tree slips out of his hand and nothing is lost; bent softly it throws him; after three it has moved over and any pull will do. And a crooked tree flies as far as it is SEEN bent', () => {
  const at = (setting: 'normal' | 'easy' = 'normal') => { const t = toy('whole', setting), i = t.P.rows.findIndex((q) => q.bed), r = t.P.rows[i]; Object.assign(t.e.player, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true }); t.until(() => t.P.at === r && t.P.state === 'on', 60, 'on the bed'); for (let k = 0; k < 12; k++) t.sim.frame(); return { t, r }; };
  const pull = (t: Toy, k: number, frames: number) => { const side = t.P.asks!.side, px = BENT.dead + k * (BENT.pull - BENT.dead); t.P.thumb.down(1, 300, 300, 0); for (let j = 1; j <= frames; j++) { t.P.thumb.move(1, 300 + (side * px * j) / frames, 300); t.sim.frame(); } };
  const { t, r } = at(), k = t.P.asks!.k;
  for (let n = 1; n <= 3; n++) { pull(t, k, 3); for (let j = 0; j < 6; j++) t.sim.frame(); assert.ok(!t.P.pull, 'it slips'); t.P.thumb.up(1, 900); for (let j = 0; j < 30; j++) t.sim.frame(); assert.ok(t.P.at === r && !t.P.shots.length); if (n === 2) assert.match(String(t.P.line), /Softly/); }
  pull(t, k, 3); for (let j = 0; j < 6; j++) t.sim.frame(); assert.ok(t.P.pull, 'it has moved over');
  const v = at().t; pull(v, k, 20); assert.ok(v.P.pull); v.until(() => Math.abs((v.P as unknown as { wind: number }).wind) < 0.02, 200, 'the still'); v.P.thumb.up(1, 900); v.until(() => v.P.shots.length > 0, 200, 'down'); assert.ok(!v.P.shots[0].fell && v.P.shots[0].y < -200, `${v.P.shots[0].x},${v.P.shots[0].y}`);
  assert.deepEqual(withBreath({ k: 1, side: -1 }, 0, false, false, 0.3), { k: 0.7, side: -1 }); assert.deepEqual(withBreath({ k: 0.5, side: 1 }, 0, false, false, 0.3), { k: 0.8, side: 1 });
});
test('the last bed stands round a slender tree: with the wind any soft pull throws him on, from under half a thumb to three quarters; without it none does', () => {
  /** pulled so far in 0.3 s, held till the wind helps this much, let go: is he on the next tree? */
  const goes = (k: number, wind: number) => {
    const t = toy('whole'), i = t.P.rows.findLastIndex((q) => q.bed), r = t.P.rows[i], W = t.P as unknown as { wind: number }; Object.assign(t.e.player, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true });
    t.until(() => t.P.at === r && t.P.state === 'on', 60, 'on the bed'); for (let j = 0; j < 12; j++) t.sim.frame();
    const side = t.P.asks!.side, px = BENT.dead + k * (BENT.pull - BENT.dead); t.P.thumb.down(1, 300, 300, 0); for (let j = 1; j <= 9; j++) { t.P.thumb.move(1, 300 + (side * px * j) / 9, 300); t.sim.frame(); }
    t.until(() => (wind ? -side * W.wind > wind : Math.abs(W.wind) < 0.02), 200, 'the wind'); assert.ok(t.P.pull, `${k}: nobody wakes`); t.P.thumb.up(1, 5000);
    const n = t.P.shots.length; t.until(() => t.P.shots.length > n, 200, 'down'); for (let j = 0; j < 40 && t.P.state !== 'on'; j++) t.sim.frame();
    return t.P.at === t.P.rows[i + 1];
  };
  for (const k of [0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75]) { assert.ok(goes(k, 0.9), `${k} with the wind`); assert.ok(!goes(k, 0), `${k} without`); }
  assert.ok(goes(0.65, 0.5) && goes(0.75, 0.5), 'and with half of it');
});
test('the third miss on a tree brings two long breaths in a row, from the start of a round on, in a round just as long', () => {
  let top = 0; const outs: number[] = []; for (let t = 0; t <= ROUGH_ROUND + 0.01; t += 0.01) { const b = kindAt(t); if (b > 0) top = Math.max(top, b); else if (top) { outs.push(Math.round(top * 100) / 100); top = 0; } }
  assert.deepEqual(outs, [1, 1]); assert.ok(kindAt(ROUGH_ROUND - 0.05) === 0 && kindAt(0) === 0 && kindAt(ROUGH_ROUND - 0.8) < 0);
});
/** on foot to the right till a tree has him: ONE hop where he is stopped (nobody ever tells him of a second: the lead, 12-26). How long (s), and the longest he got nowhere */
const onFoot = (t: Toy, to: BentTreeRow, most = 25) => {
  let n = 0, stuck = 0, x = t.e.player.x, hop = -99; const from = time(t);
  while (t.P.at !== to || t.P.state === 'off') {
    assert.ok(n++ < most * 30, `on foot: ${Math.round(t.e.player.x)},${Math.round(t.e.player.y)}, to ${to.x}, ${t.P.state}`);
    stuck = Math.abs(t.e.player.x - x) < 1 ? stuck + 1 : 0; x = t.e.player.x;
    if (stuck > 2 && t.e.player.grounded && n - hop > 20) hop = n;
    const u = n - hop; t.sim.frame({ right: true, press: u === 0, jump: u < 9 });
  }
  return time(t) - from;
};
const petals = (t: Toy) => (t.sim.e as unknown as { collectibles: Array<{ type: string; x: number; y: number; collected?: boolean }> }).collectibles.filter((q) => q.type === 'flower');
test('the petals: at most six in a picture, never two screens without one, none in the rock', () => {
  const t = toy('whole'), all = petals(t), rows = t.P.rows, plats = (t.sim.e as unknown as { platforms: Array<{ x: number; y: number; width: number; height: number }> }).platforms; assert.ok(all.length >= 29, `${all.length}`);
  for (const q of all) assert.ok(!plats.some((z) => q.x > z.x && q.x < z.x + z.width && q.y > z.y && q.y < z.y + z.height), `${q.x},${q.y} is in the rock`);
  // (what a phone shows at the widest, him at his smallest: 48 px upright, 45 sideways)
  for (const [w, h] of [[684, 1477], [1576, 728]]) for (const q of all) for (const [dx, dy] of [[0, 0], [w, 0], [0, h], [w, h], [w / 2, h / 2]]) {
    const n = all.filter((z) => z.x >= q.x - dx && z.x <= q.x - dx + w && z.y >= q.y - dy && z.y <= q.y - dy + h).length; assert.ok(n <= 6, `${n} in one picture of ${w} x ${h} at ${q.x},${q.y}`);
  }
  // (his way: over the walks and from tree to tree; the cough carries him over a stretch of its own)
  const way = [{ x: 260, y: rows[0].floor }, ...rows.flatMap((r) => [{ x: r.x, y: r.floor }, ...(r.land ? [{ x: r.land.x, y: r.land.floor }] : [])])];
  for (const [w, h] of [[684, 1477], [1576, 728]]) { let gone = 0; for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 40)); if (rows.some((r) => r.mouth && r.x === a.x)) { gone = 0; continue; }
    for (let k = 1; k <= n; k++) { const x = a.x + ((b.x - a.x) * k) / n, y = a.y + ((b.y - a.y) * k) / n; gone = all.some((q) => Math.abs(q.x - x) < w / 2 && Math.abs(q.y - y) < h / 2) ? 0 : gone + Math.hypot(b.x - a.x, b.y - a.y) / n / Math.min(w, h); assert.ok(gone < 2, `${gone.toFixed(1)} screens without, at ${Math.round(x)},${Math.round(y)}`); } } }
});
test('the whole level, twenty-nine trees and three walks: every ledge can be had with the bend its tree asks for, at its moment, on both settings; the walks on foot; no heart is lost', () => {
  for (const setting of ['normal', 'easy'] as const) {
    const t = toy('whole', setting), hp = t.e.player.hp, rows = t.P.rows; assert.equal(rows.length, 29);
    for (let i = 0; i < rows.length; i++) {
      if (t.P.state === 'off') onFoot(t, rows[i]);
      t.until(() => t.P.at === rows[i] && (t.P.state === 'on' || t.P.state === 'pinned'), 330, `on tree ${i + 1}`);
      const r = rows[i], was = t.P.shots.length;
      if (r.pinned) { t.until(() => t.P.shots.length > was, 220, 'up it goes'); assert.ok(!t.P.shots[was].fell && t.P.shots[was].y < -200, 'the pinned tree'); continue; }
      const want = t.P.asks!, wind = () => (t.P as unknown as { wind: number }).wind, own = want.k - (r.lean ?? 0) * want.side, px = r.mouth ? 50 : r.old || (r.breath && !r.still && own > 1) ? BENT.pull : BENT.dead + Math.min(1, own) * (BENT.pull - BENT.dead);
      if (r.old) t.until(() => wind() * -want.side <= 0, 200, 'before the wind');
      if (r.still) t.until(() => t.P.state === 'sits' && (t.P as unknown as { seat: number }).seat > 1, 120, 'he has his chair');
      t.P.thumb.down(1, 300, 300, 0); for (let u = r.bed ? 0.05 : 1; u < 1.001; u += 0.05) { t.P.thumb.move(1, 300 + want.side * px * u, 300); t.sim.frame(); } // (softly, where somebody sleeps)
      if (r.still) { t.until(() => t.P.state === 'on', 60, 'up again'); for (let u = 0; u < 8; u++) t.sim.frame(); }
      t.until(() => (r.mouth ? wind() < -0.4 : !r.breath || !!r.still || (own > 1 ? t.P.bend.k >= want.k - 0.05 && t.P.bend.side === want.side : Math.abs(t.P.bend.k - want.k) < 0.08)), 300, `the moment on tree ${i + 1}`);
      t.P.thumb.up(1, 900); t.until(() => t.P.shots.length > was, 220, 'down');
      const s = t.P.shots[was]; assert.ok(!s.fell && (s.caught || s.y < -200), `${setting}, tree ${i + 1}: bend ${s.k.toFixed(2)}, asked ${want.k.toFixed(2)}: ${s.x},${s.y}`);
      for (let k = 0; k < 3; k++) t.sim.frame();
    }
    t.until(() => t.P.ends(), 160, 'done'); assert.equal(t.e.player.hp, hp);
    // (every petal at a tree's leaves is his by getting there, on the good shot or up from the ledge)
    const left = petals(t).filter((q) => !q.collected && rows.some((r) => Math.abs(q.x - r.x) < 60 && r.floor - q.y > 200 && r.floor - q.y < 230)); assert.deepEqual(left.map((q) => `${q.x},${q.y}`), [], setting);
  }
});
test('no two trees in a row ask the same of the thumb: another side, another moment, or a bend that is plainly another', () => {
  const t = toy('whole'), rows = t.P.rows, P = t.P as unknown as { at: BentTreeRow | null };
  const asks = rows.map((r) => { P.at = r; const a = t.P.asks!; return r.pinned ? 'his turn off' : r.mouth ? 'in with it' : [a.side, a.k > 1 ? (r.old ? 'held before it' : r.breath) : 'any', a.k > 1 ? '' : a.k] as const; });
  for (let i = 1; i < rows.length; i++) { const a = asks[i - 1], b = asks[i]; if (typeof a === 'string' || typeof b === 'string') { assert.notEqual(a, b); continue; } assert.ok(a[0] !== b[0] || a[1] !== b[1] || (a[2] !== '' && Math.abs(Number(a[2]) - Number(b[2])) >= 0.1), `trees ${i} and ${i + 1}: ${a} | ${b}`); }
});
test('the first walk, dropped between any two of its sleepers, on both settings: one hop gets him on from everywhere', () => {
  for (const setting of ['normal', 'easy'] as const) for (const back of [1600, 1250, 780, 480]) {
    const t = toy('whole', setting), r = t.P.rows[0]; Object.assign(t.e.player, { x: r.x - back, y: r.floor, vx: 0, vy: 0, grounded: true }); t.sim.frame(); onFoot(t, r);
  }
});
test('off the edge of a walk he loses nothing: back on the tree under it, or, over nothing at all, set down where he stood', () => {
  const t = toy('whole'), p = t.e.player as unknown as { x: number; y: number; vx: number; vy: number; grounded: boolean; hp: number }, R = t.P.rows, L = R.findIndex((q) => q.land), W = R[L].land!, hp = p.hp;
  Object.assign(p, { x: W.x, y: W.floor, vx: 0, vy: 0, grounded: true }); for (let i = 0; i < 5; i++) t.sim.frame();
  for (let i = 0; i < 160 && t.P.state === 'off'; i++) t.sim.frame({ left: i < 40 });
  assert.ok((t.P.at === R[L] && t.P.state !== 'off') || Math.abs(p.y - W.floor) < 4, `under it: ${p.x - W.x},${p.y - W.floor}`); assert.equal(p.hp, hp);
  const u = toy('whole'), q = u.e.player as unknown as typeof p, V = u.P.rows.find((z) => z.land?.guide)!.land!, X = V.x - 90, Y = V.floor;
  Object.assign(q, { x: X, y: Y, vx: 0, vy: 0, grounded: true }); for (let i = 0; i < 5; i++) u.sim.frame();
  let low = q.y; for (let i = 0; i < 130; i++) { u.sim.frame({ left: i < 40 }); low = Math.max(low, q.y); }
  assert.ok(low > Y + 150 && Math.abs(q.y - Y) < 4 && q.hp === hp, `${low - Y} under it, now at ${q.x - X},${q.y - Y}`);
});
test('the pull fits a thumb: the whole bend is 75 px, and a thumb that came down near the edge has it in what there is, whichever way it pulls', () => {
  const T = new PullThumb(); T.glass = { w: 390, h: 844 };
  const whole = (x: number, y: number, dx: number, dy: number) => { T.reset(); T.down(1, x, y, 0); const n = T.full(dx, dy); T.move(1, x + (dx / Math.hypot(dx, dy)) * n, y + (dy / Math.hypot(dx, dy)) * n); assert.equal(Math.round(pullOf(T.dx, T.dy, 1, T.full(T.dx, T.dy))!.k * 100), 100); return Math.round(n); };
  assert.equal(whole(200, 400, -1, 0), 75);
  assert.equal(whole(90, 600, -1, 0), 75);       // a left thumb at rest
  assert.equal(whole(60, 600, -1, 0), 48);       // and nearer: what it has, less 12
  assert.equal(whole(330, 600, 1, 0), 48);
  assert.equal(whole(300, 790, 0, 1), 42);
  assert.ok(whole(90, 600, -1, 1) === 75);
  assert.equal(whole(20, 600, -1, 0), 30);
});
test('Dot after two misses by the moment speaks of the breath, by the pull of the pull', () => {
  const t = toy('level'); put(t, LONE); const again = (k: number, w: (b: number) => boolean) => { shoot(t, k, w); t.until(() => t.P.state === 'on', 120, 'on'); };
  again(1, (b) => b === 0); again(1, (b) => b === 0); assert.match(String(t.P.line), /breathes/);
  const u = toy('level'); put(u, LONE); for (let i = 0; i < 2; i++) { shoot(u, 0.4, (b) => b > 0.9); u.until(() => u.P.state === 'on', 120, 'on'); } (u.P as unknown as { made: boolean }).made = true; assert.match(String(u.P.line), /^Further back/);
  // (where a miss costs a tree he goes back and forth: what he hears on the hard one is still its own cure; and who flies over a near one is not told to pull)
  const v = toy('rough'); v.walk(1); const hard = v.P.rows[1], up = () => { if (v.P.at === hard) return; v.P.respawn((v.sim.e as unknown as { pieceHost: never }).pieceHost); Object.assign(v.e.player, { x: hard.x, y: hard.floor, vx: 0, vy: 0, grounded: true }); v.until(() => v.P.at === hard && v.P.state === 'on', 60, 'the hard one'); };
  for (let i = 0; i < 2; i++) { v.until(() => v.P.state === 'on', 200, 'on'); up(); shoot(v, 1, (b) => b === 0); v.until(() => v.P.state === 'on', 200, 'on'); }
  up(); assert.match(String(v.P.line), /Hold on tight/);
  const w = toy('level'); w.walk(1); for (let i = 0; i < 2; i++) { shoot(w, 1); w.until(() => w.P.state === 'on', 200, 'on'); } if (w.P.at === w.P.rows[0]) assert.match(String(w.P.line), /Not so far/);
});
test('let go in the still after the breath out he gets to the mouth as it draws in, and bounces off all the same: only who let go with the breath is taken; after three misses, whoever gets there in it', () => {
  const t = toy('level'); put(t, LAST); const late = () => { const u = (time(t) + 1 / 30) % BREATH_ROUND; return u > BREATH.out + 0.1 && u < BREATH.out + 0.25; };
  for (let i = 0; i < 3; i++) { (t.P as unknown as { since: Map<unknown, number> }).since.clear(); assert.ok(shoot(t, 0.9, late).fell, `try ${i + 1}`); t.until(() => t.P.state === 'on', 120, 'on'); }
  let got = false; for (let i = 0; i < 4 && !got; i++) { got = !!shoot(t, 0.9 - i * 0.1, late).caught; if (!got) t.until(() => t.P.state === 'on', 120, 'on'); }
  assert.ok(got, 'and then it is kinder');
});
test('nothing of any of these stages goes over the top of its world: the view stops there, and he would fly out of it', () => {
  for (const way of ['level', 'cough', 'whole', 'rough', 'row', 'still']) for (const b of bentToyLayout('normal', way).beats) for (const r of b.bentTrees ?? []) {
    assert.ok(r.floor > 700, `${way}: a tree at ${r.floor}`);
    if (r.mouth?.cough) assert.ok(r.mouth.cough.y > 700, `${way}: the smaller hole at ${r.mouth.cough.y}`);
  }
});
test('WHO SITS THERE AND NEVER PULLS is helped as long as he sits: six seconds each, twenty apart, every second time in other words (the lead, 12-31: three times, and then nothing for four minutes)', () => {
  const t = toy('level'); t.walk(1); const ups: Array<{ t: number; w: string }> = []; let was: string | false = false, up = 0;
  for (let i = 0; i < 240 * 30; i++) { t.sim.frame(); const now = t.P.says; if (now && now !== was) ups.push({ t: time(t), w: now }); was = now; if (now) up++; }
  assert.ok(ups.length >= 11 && ups.length <= 12, `${ups.length}`); for (let i = 1; i < ups.length; i++) { const d = ups[i].t - ups[i - 1].t; assert.ok(d >= 20 && d < 21, `${d}`); assert.notEqual(ups[i].w, ups[i - 1].w); }
  assert.deepEqual([...new Set(ups.map((q) => q.w))].sort(), ['Pull back... and let go!', SLIDE]); assert.ok(up / 30 / ups.length < 6.2, 'and between them it is quiet');
});
test('no card of hers goes on the leaves he aims at, as long as he sits there; in the air nothing is kept free', () => {
  const t = toy('level'); put(t, 2); const D: Array<{ x0: number; y0: number; x1: number; y1: number }> = [], n = t.P.rows[3]; t.P.guideDangers(D); assert.equal(D.length, 1); const b = D[0], y = n.floor - BENT.tall; assert.ok(b.x0 < n.x - 50 && b.x1 > n.x + 50 && b.y0 < y - 50 && b.y1 > y, JSON.stringify(b));
  t.pull(...back(1)); t.until(() => t.P.state !== 'on', 60, 'off'); D.length = 0; if (t.P.state === 'flies') { t.P.guideDangers(D); assert.equal(D.length, 0); }
});
test('who flies well and then sits on a later tree and does nothing is helped too, after twenty seconds and not before, by what THAT tree wants', () => {
  for (const [i, want] of [[2, /^(Pull back|Slide)/], [OLDEST, /Hold on tight/]] as const) {
    const t = toy('level'); put(t, i); (t.P as unknown as { made: boolean }).made = true; const ups: Array<{ t: number; w: string }> = [], from = time(t); let was: string | false = false;
    for (let k = 0; k < 90 * 30; k++) { t.sim.frame(); const now = t.P.says; if (now && now !== was) ups.push({ t: time(t) - from, w: now }); was = now; }
    assert.ok(ups.length >= 3 && ups[0].t >= 19 && ups[0].t < 22, `${i}: ${JSON.stringify(ups)}`); for (const u of ups) assert.match(u.w, want, `tree ${i}`);
  }
});
test('who throws and misses hears the same words three times at one tree and no more: the tree is kinder to him by then', () => {
  const t = toy('level'); put(t, LONE); (t.P as unknown as { made: boolean }).made = true; (t.P as unknown as { helped: () => boolean }).helped = () => false; const look = (s: number) => { for (let k = 0; k < s * 30; k++) t.sim.frame(); };
  for (let i = 0; i < 14; i++) { t.until(() => t.P.state === 'on', 200, 'on'); if (t.P.at !== t.P.rows[LONE]) put(t, LONE); look(8); shoot(t, 0.3); }
  const n = [...(t.P as unknown as { told: Map<string, { n: number }> }).told.values()].map((q) => q.n); assert.ok(Math.max(...n) === 3, n.join());
});
test('off the edge of a walk with the thumb held down he is set back once, well in from the edge, and stands there till it is lifted: one fall, not one after the other; and after 1.2 s Dot says what to do', () => {
  const t = toy('whole'), p = t.e.player as unknown as { x: number; y: number; vx: number; vy: number; grounded: boolean }, W = t.P.rows.find((q) => q.land?.guide)!.land!, h = (t.sim.e as unknown as { pieceHost: { glass?: () => unknown } }).pieceHost, end = W.x - 100, r = { floor: W.floor };
  let down = true, moves = 1; h.glass = () => ({ pushes: down ? -1 : 0, moves, finger: down ? { id: 1, x: 200, lean: -1 } : null });
  Object.assign(p, { x: end + 14, y: r.floor, vx: 0, vy: 0, grounded: true }); for (let i = 0; i < 4; i++) t.sim.frame();
  let falls = 0, low = false, said = false; for (let i = 0; i < 300; i++) { t.sim.frame({ left: down }); if (p.y > r.floor + 200) low = true; else if (low && p.grounded) { low = false; falls++; } if (t.P.says === LIFT_LINE) said = true; }
  assert.equal(falls, 1); assert.ok(p.x > end + 60 && Math.abs(p.y - r.floor) < 4, `${p.x - end}`); assert.ok(said, 'the line');
  down = false; for (let i = 0; i < 5; i++) t.sim.frame(); assert.ok(!t.P.holdsHim(), 'lifted: he is free');
});
test('let go when the wind has taken nearly all of it: never nothing. A hand\'s breadth up, back into his leaves, and a try all the same', () => {
  const t = toy('level'); put(t, LONE); const y = t.e.player.y, was = t.P.shots.length; t.until(() => now(t) < -0.9, 200, 'against'); t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 300 - BENT.dead - 0.5 * 63, 300); t.sim.frame(); t.P.thumb.up(1, 900); t.sim.frame(); assert.equal(t.P.state, 'hopped');
  let top = y; while (t.P.state === 'hopped') { t.sim.frame(); top = Math.min(top, t.e.player.y); } assert.ok(y - top > 40 && y - top < 200, `${y - top}`); assert.equal(t.P.state, 'on'); assert.ok(Math.abs(t.e.player.x - t.P.at!.x) < 60); assert.equal(t.P.shots.length, was + 1);
});
/** THE HANDS (the lead's page of 12-29): each says what it does next: wait (s), then pull so far (css px) that way (rad off straight back), over so long, hold, and let go. `lull`: lets go only while no breath helps */
type Hand = (r: () => number) => { wait: number; px: number; off: number; over: number; hold: number; wrong?: boolean; lull?: true };
const HANDS: Record<string, Hand> = {
  'never stops': (r) => ({ wait: 0.06 + r() * 0.04, px: 24 + r() * 70, off: (r() - 0.5) * 2, over: 0.05, hold: 0, wrong: r() < 0.12 }),
  'all of it, at once, again and again': () => ({ wait: 1, px: 90, off: 0, over: 0.03, hold: 0 }),
  'hardly pulls': (r) => ({ wait: 0.8, px: 30 + r() * 8, off: 0.3, over: 0.4, hold: 0.2 }),
  'always at the wrong moment': () => ({ wait: 0.6, px: 90, off: 0, over: 0.2, hold: 0.1, lull: true }),
  'sloppy: slips as it lands, then pulls askew': (r) => ({ wait: r() < 0.5 ? 0.5 : 0.9, px: r() < 0.4 ? 12 + r() * 28 : 45 + r() * 40, off: (r() - 0.5) * 1.8, over: 0.12 + r() * 0.1, hold: 0.05 }),
  'impatient': (r) => ({ wait: 1, px: 40 + r() * 35, off: 0.4, over: 0.15, hold: 0.1 }),
  'slow and heavy': (r) => ({ wait: 0.9, px: 60 + r() * 20, off: 0.5, over: 0.9, hold: 0.6 }),
};
test('NO DEAD ENDS: from every tree of the level, on both settings, any hand that pulls back at all is past it in fifteen seconds', () => {
  const worst: string[] = [], slow: string[] = [];
  for (const setting of ['normal', 'easy'] as const) for (const [name, hand] of Object.entries(HANDS)) {
    let seed = 7; const roll = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const t = toy('whole', setting), rows = t.P.rows; let most = 0, at = 0, id = 1;
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].pinned) continue;
      alone(t); t.P.respawn((t.sim.e as unknown as { pieceHost: never }).pieceHost); Object.assign(t.e.player, { x: rows[i].x, y: rows[i].floor, vx: 0, vy: 0, grounded: true }); t.until(() => t.P.at === rows[i] && t.P.state === 'on', 60, `on tree ${i + 1}`);
      const from = time(t), past = () => rows.indexOf(t.P.at!) > i || t.P.state === 'gulp' || (t.P.state === 'off' && !!rows[i].land) || t.P.ends();
      let n = 0, stuck = 0, hop = -99, x0 = 0; const frame = () => { if (t.P.state === 'off') { const p = t.e.player; stuck = Math.abs(p.x - x0) < 1 ? stuck + 1 : 0; x0 = p.x; if (stuck > 2 && p.grounded && n - hop > 20) hop = n; t.sim.frame({ right: true, press: n === hop, jump: n - hop < 9 }); } else t.sim.frame(); assert.ok(n++ < 45 * 30, `${setting}, ${name}, tree ${i + 1}: still there after 45 s, ${t.P.state}, tries ${t.P.shots.length}`); };
      while (!past()) {
        if (t.P.state === 'off') { frame(); continue; } // (thrown down to where he walks: he walks)
        const h = hand(roll); for (let k = 0; k < h.wait * 30 && !past(); k++) frame(); if (past()) break;
        const side = (t.P.asks?.side ?? -1) * (h.wrong ? -1 : 1), a = h.off, steps = Math.max(1, Math.round(h.over * 30)), t0 = Math.round(time(t) * 1000); id++;
        t.P.thumb.down(id, side < 0 ? 200 : 190, 520, t0); for (let k = 1; k <= steps; k++) { t.P.thumb.move(id, (side < 0 ? 200 : 190) + (side * Math.cos(a) * h.px * k) / steps, 520 + (Math.abs(Math.sin(a)) * h.px * k) / steps); frame(); }
        for (let k = 0; k < h.hold * 30; k++) frame();
        if (h.lull) for (let k = 0; k < 150 && (t.P as unknown as { wind: number }).wind * -side > 0; k++) frame();
        t.P.thumb.up(id, Math.round(time(t) * 1000)); frame();
      }
      const s = time(t) - from; if (s > most) { most = s; at = i + 1; } if (s > 15) slow.push(`${setting}, ${name}, tree ${at}: ${s.toFixed(1)} s`);
      for (let k = 0; k < 400 && t.P.state === 'gulp'; k++) t.sim.frame();
    }
    worst.push(`${setting}, ${name}: ${most.toFixed(1)} s at tree ${at}`);
  }
  console.log(worst.join('\n')); assert.deepEqual(slow, []);
});
test('a thumb that slips as it lands, rests, or creeps never throws him: every slip up to 40 px, eight ways, down for 0.2 to 0.35 s, from 90 px off either edge; a pull just longer does', () => {
  const t = toy('level'); t.walk(1); let id = 9; const n = () => t.P.shots.length;
  const touch = (x: number, dx: number, dy: number, ms: number) => { const t0 = Math.round(time(t) * 1000); t.P.thumb.down(++id, x, 520, t0); t.P.thumb.move(id, x + dx, 520 + dy); t.sim.frame(); t.P.thumb.up(id, t0 + ms); for (let i = 0; i < 4; i++) t.sim.frame(); };
  for (const x of [90, 300]) for (const ms of [200, 350, 440]) for (let d = 0; d <= 40; d += 2) for (let a = 0; a < 8; a++) { touch(x, Math.cos((a * Math.PI) / 4) * d, Math.sin((a * Math.PI) / 4) * d, ms); assert.ok(n() === 0 && t.P.state === 'on', `${d} px, way ${a}, ${ms} ms`); }
  // (it rests, and creeps 24 px in four seconds, and is lifted)
  t.P.thumb.down(++id, 200, 520, 0); for (let i = 0; i < 120; i++) { t.P.thumb.move(id, 200 - i * 0.2, 520); t.sim.frame(); } t.P.thumb.up(id, 4000); for (let i = 0; i < 6; i++) t.sim.frame(); assert.equal(n(), 0);
  // (and a quick pull that is meant: 0.2 s, 52 px. From finger to flight)
  const t0 = time(t); t.P.thumb.down(++id, 200, 520, 0); t.P.thumb.move(id, 148, 520); t.sim.frame(); const up = time(t); t.P.thumb.up(id, 200); t.until(() => t.P.state === 'flies', 20, 'off he goes'); assert.ok(time(t) - up <= 0.25, `${time(t) - up} s from the finger, ${t0}`);
});
test('the blind thumb on Normal never gets to the end: right held, and a pull to the right every 1.5 to 4 s; nor does one that only holds, or only rests', () => {
  for (const way of ['pulls', 'holds', 'rests'] as const) {
    let seed = 11; const roll = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const t = toy('whole'); let next = 2, id = 1, down = false, far = 0;
    for (let n = 0; n < 300 * 30; n++) {
      const s = time(t), on = t.P.state !== 'off';
      if (way !== 'rests' && on) { if (!down) { t.P.thumb.down(++id, 200, 520, 0); t.P.thumb.move(id, 280, 520); down = true; } else if (way === 'pulls' && s > next) { t.P.thumb.up(id, 9000); down = false; next = s + 1.5 + roll() * 2.5; } } else if (!on) down = false;
      const hop = !on && s > next; if (hop) next = s + 1.5 + roll() * 2.5;
      t.sim.frame({ right: way !== 'rests', press: hop, jump: !on && next - s > 1.2 }); far = Math.max(far, t.P.rows.indexOf(t.P.at!)); assert.ok(!t.P.ends());
    }
    assert.ok(far < 3, `${way}: as far as tree ${far + 1}`);
  }
});
test('in the leaves early: as a throw takes him up, the picture goes with him faster than a jump\'s (the frame\'s own step, engine.ts)', () => {
  const t = toy('level'); t.walk(1); const e = t.sim.e as unknown as { camera: { y: number }; viewCssW: number; viewCssH: number; updateCamera: () => void; applyZoom(): void }, c = e.camera; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); e.viewCssW = 844; e.viewCssH = 390; e.applyZoom(); for (let i = 0; i < 60; i++) t.sim.frame(); let y = c.y; const most = { flies: 0 };
  t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 300 - BENT.dead - 0.63 * (BENT.pull - BENT.dead), 300); t.sim.frame(); t.P.thumb.up(1, 900); t.until(() => t.P.state === 'flies', 10, 'thrown'); most.flies = 99; for (let i = 0; i < 9; i++) { y = c.y; t.sim.frame(); if (i > 1) most.flies = Math.min(most.flies, y - c.y); }
  assert.ok(most.flies > 15, `as he flies: ${most.flies}`); // (engine.ts, two lines: the climb over a jump's height, and a frame's own way there and back; either one dead: 11)
});
test("a frame that stands still both ways and says nothing more keeps him over the clear view's foot, as before 9-7; only one that says `low`, as the trees' does, lets him down to the picture's own (REL-52, 12-30: 9-2 and 8-1 had moved by it)", () => {
  type E = { camera: { y: number; viewportHeight: number }; viewCssW: number; viewCssH: number; updateCamera: () => void; applyZoom(): void; pieces: object[]; player: { x: number; y: number } };
  const feet = (more: object) => {
    const t = toy('level'), e = t.sim.e as unknown as E; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); e.viewCssW = 844; e.viewCssH = 390; e.applyZoom(); for (let i = 0; i < 30; i++) t.sim.frame();
    const p = e.player; e.pieces = [{ kind: 'box', layers: [], step: (_dt: number, h: { frame(b: object): void }) => h.frame({ x0: p.x - 300, x1: p.x + 300, y0: p.y - 420, y1: p.y + 2, foot: 0.995, still: 'both', ...more }), draw() {} }];
    for (let i = 0; i < 90; i++) t.sim.frame(); return (p.y - e.camera.y) / e.camera.viewportHeight;
  };
  const old = feet({}), low = feet({ low: true }); assert.ok(old <= AHEAD.heroPad.b + 0.005, `as before: ${old.toFixed(3)}`); assert.ok(low > 0.97, `low: ${low.toFixed(3)}`);
  // (and the trees' own box says it)
  const t = toy('level'), e = t.sim.e as unknown as E; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); e.viewCssW = 844; e.viewCssH = 390; e.applyZoom(); t.walk(1); for (let i = 0; i < 60; i++) t.sim.frame();
  t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 300 - BENT.pull, 300); const y = e.camera.y; for (let i = 0; i < 40; i++) t.sim.frame(); assert.ok(Math.abs(e.camera.y - y) < 1 && t.P.bend.k > 0.9, `the view goes after him as he pulls: ${(e.camera.y - y).toFixed(1)}`);
});
test('the level check walks the whole level by its throws, on both settings; and with any one tree that throws too short it says so', () => {
  for (const setting of ['normal', 'easy'] as const) {
    const stage = (toy('whole', setting).sim.e as unknown as { currentStage: GeneratedStage & { bentTrees: BentTreeRow[] } }).currentStage; assert.deepEqual(validateStage(stage).errors, [], setting);
if (setting === 'normal') stage.bentTrees.forEach((q, i) => { if (q.mouth) return; const far = stage.bentTrees.map((r, k) => (k === i ? { ...r, far: 60 } : r)); assert.ok(validateStage({ ...stage, bentTrees: far } as never).errors.some((z) => /not reachable|not on a reachable/.test(z)), `tree ${i + 1} throws nobody, and nobody notices`); });
  }
});
test('after a miss nobody stands a whole round: wherever the breath was, the one this tree wants is there within two seconds, whatever it was doing', () => {
  const t = toy('whole'), P = t.P as unknown as { at: BentTreeRow; rows: BentTreeRow[]; misses: number; wind: number; state: string; open(r: BentTreeRow, h: never): void; hush: boolean };
  const host = (t.sim.e as unknown as { pieceHost: never }).pieceHost, time = () => (t.sim.e as unknown as { gameTime: number }).gameTime; let asked = 0;
  P.rows.forEach((r, i) => {
    if (!r.breath || r.still || r.pinned || r.mouth) return;
    const side = (r.land?.x ?? P.rows[i + 1].x) > r.x ? 1 : -1;
    for (let k = 0; k < 6; k++) {
      Object.assign(t.e.player, { x: r.x, y: r.floor - 200 }); P.misses = 1; P.open(r, host); const from = time(), was = `tree ${i + 1}, try ${k + 1}`; for (let n = 0; n < 9; n++) t.sim.frame();
      while (P.wind * side < 0.15 && time() - from < 5) t.sim.frame();
      const s = time() - from; if (k) { assert.ok(s < 2, `${was}: ${s.toFixed(1)} s`); asked++; } // (the first time he has only just come here: no miss)
      for (let n = 0; n < 11 + 17 * k; n++) t.sim.frame(); // (another moment of the round every time)
    }
  });
  assert.ok(asked > 70, `${asked}`);
});
test('at the tea table no pull is lost: whenever he pulls, before he sits, as he hops down or on the chair, a slow pull or a quick one, he is thrown by it; and he sits down only when nothing touches the glass', () => {
  for (const quick of [true, false]) for (let wait = 0; wait <= 120; wait += 3) {
    const t = toy('whole'), i = t.P.rows.findIndex((r) => r.still), r = t.P.rows[i]; Object.assign(t.e.player, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true }); t.until(() => t.P.at === r && t.P.state === 'on', 60, 'on it');
    for (let k = 0; k < wait; k++) t.sim.frame();
    const n = t.P.shots.length, px = BENT.dead + t.P.asks!.k * (BENT.pull - BENT.dead), time0 = Math.round(time(t) * 1000); t.P.thumb.down(1, 300, 300, time0);
    for (let k = 1; k <= (quick ? 5 : 24); k++) { t.P.thumb.move(1, 300 - (px * k) / (quick ? 5 : 24), 300); t.sim.frame(); assert.ok(!(k > 1 && t.P.state === 'sits' && k > 6), `${wait}: he sits while the thumb is down`); }
    t.P.thumb.up(1, time0 + (quick ? 600 : 1200)); t.until(() => t.P.shots.length > n, 90, `${quick ? 'quick' : 'slow'}, ${wait} frames on: thrown`);
    const s = t.P.shots[n]; assert.ok(!s.fell && s.k > 0.5, `${quick ? 'quick' : 'slow'}, ${wait} frames on: ${s.k.toFixed(2)}`);
  }
  const u = toy('whole'), r = u.P.rows.find((q) => q.still)!; Object.assign(u.e.player, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true }); u.until(() => u.P.state === 'on', 60, 'on it'); u.until(() => u.P.state === 'sits', 60, 'left alone he sits');
});
test('the bed that wants the wind as well: she says both with his first look at it, before he has pulled; and after a jerk again', () => {
  const t = toy('whole'), rows = t.P.rows, i = rows.map((r) => !!r.bed).lastIndexOf(true); (t.P as unknown as { made: boolean }).made = true;
  Object.assign(t.e.player, { x: rows[i].x, y: rows[i].floor, vx: 0, vy: 0, grounded: true }); t.until(() => t.P.at === rows[i] && t.P.state === 'on', 60, 'on it'); t.sim.frame();
  assert.equal((t.P as unknown as { says: unknown }).says, 'Softly... and wait for the wind.');
});
test('thrown off the wrong way, down to where he walks: he walks back once, and the second time he is up in the same tree at once', () => {
  const t = toy('whole'), rows = t.P.rows, i = rows.findIndex((r) => r.still) + 1, r = rows[i], throws = () => { t.until(() => t.P.at === r && t.P.state === 'on', 60, 'on it'); const n = t.P.shots.length, s = -t.P.asks!.side; t.P.thumb.down(1, 300, 300, 0); t.P.thumb.move(1, 300 + s * 75, 300); t.until(() => (t.P as unknown as { wind: number }).wind * -s >= 0, 200, 'no wind against it'); t.P.thumb.up(1, 900); t.until(() => t.P.shots.length > n, 200, 'down'); t.sim.frame(); };
  Object.assign(t.e.player, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true }); throws(); assert.equal(t.P.state, 'off', 'on the walk under it');
  Object.assign(t.e.player, { x: r.x, y: r.floor, vx: 0, vy: 0, grounded: true }); throws(); assert.equal(t.P.state, 'hops'); assert.equal(t.P.at, r); t.until(() => t.P.state === 'on', 60, 'up again');
});
