/** THE CRUST: whatever gets landed on, flips (flipStep.ts, pieces/flipPiece.ts; ENG-W5H): its rule, the one-flick thumb, and its toy (9-95) on the real engine at 30 frames */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOULDER, FLIP, LIZARD, FlickThumb, FlipWall, FOOT, OUT, boulderNext, fewest, flipFaults, type FlipRow } from './flipStep.ts';
import { LAVA_TOY, lastWall95, lavaToyLayout, wall95, WALLS95, wallOf } from './direct/lavaHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { FlipPiece } from './pieces/flipPiece.ts';

const DT = 1 / 30, UR = [0.66, -0.75] as const, UL = [-0.66, -0.75] as const, DR = [0.66, 0.75] as const, DL = [-0.66, 0.75] as const;
/** the wall of five with ground at its foot */
const FIVE = ['....#', '.#.#.', '#.#..', '.^...'];
const { read, solve, begin, step: beat, RULES } = await import('../../tools/engine/flipwall.mjs' as string);
const row = (pic: readonly string[], o: Partial<FlipRow> = {}) => wallOf(pic.map((l) => l.replaceAll('#', 'o')), 1000, 1000, o);
/** one beat of the tool with the two things the sketch adds: the lizard (it comes a beat sooner; a beat later it is cold for a beat, and its step black; not once he has jumped on it himself), and the longer
 *  stay beside a far step */
interface Beat { black: number; he: number; it: number; clock: number; cold: number; caught?: boolean; due?: boolean; knows?: boolean; nap?: boolean }
const more = (w: any, s: Beat, to: number, R: any, o: { lizard?: boolean; slow?: boolean }): Beat | null => {
  const far = w.cells.findIndex((q: { ch: string }) => q.ch === 'x'), slow = o.slow && s.it >= 0 && w.all[s.it].includes(far), n: Beat | null = beat(w, s, to, { ...R, ...(slow ? { every: BOULDER.slow } : {}), ...(o.lizard && !s.knows ? { enters: R.enters - LIZARD.cold } : {}) });
  if (!n || n.caught || !o.lizard) return n;
  n.knows = !!s.knows || (to !== s.he && s.it === to && s.cold === 0);
  if (s.nap && n.cold === 0) n.clock = 1;
  n.nap = !!s.due && !n.knows; n.due = !n.knows && s.it < 0 && n.it >= 0;
  if (n.nap) { n.black |= 1 << s.it; n.cold = LIZARD.cold; n.clock = 0; }
  return n;
};
/** every place he can get into: can it be done, in how few, and from how many can it never be done though he is safe */
const search = (w: any, R: any, o: { lizard?: boolean; slow?: boolean }) => {
  const key = (s: Beat) => [s.black, s.he, s.it, s.clock, s.cold, +!!s.due, +!!s.knows, +!!s.nap].join(), a: Beat = begin(w), seen = new Map([[key(a), 0]]), next = new Map<string, string[]>(), q: Beat[] = [a], good = new Set<string>(); let best = Infinity;
  for (const s of q) {
    const k = key(s), go: string[] = []; next.set(k, go);
    if (s.black === w.full) { good.add(k); best = Math.min(best, seen.get(k)!); continue; }
    for (const to of [...w.his[s.he], s.he]) { const n = more(w, s, to, R, o); if (!n || n.caught) continue; const m = key(n); go.push(m); if (!seen.has(m)) { seen.set(m, seen.get(k)! + 1); q.push(n); } }
  }
  for (let on = true; on;) { on = false; for (const [k, go] of next) if (!good.has(k) && go.some((m) => good.has(m))) { good.add(k); on = true; } }
  const alive = new Set([...seen.keys()].filter((k) => !good.has(k)));
  for (let on = true; on;) { on = false; for (const k of alive) if (!next.get(k)!.some((m) => alive.has(m))) { alive.delete(k); on = true; } }
  return { best, places: seen.size, stuck: alive.size };
};
const run = (w: FlipWall, s: number) => { for (let t = 0; t < s; t += DT) w.step(DT); };
const hop = (w: FlipWall, d: readonly [number, number], wait = FLIP.hop + 0.05) => { w.flick(d[0], d[1]); run(w, wait); };

test('a landing turns a step over: red, black, red again; black holds for ever, red a second, and then it sinks under him; it is back, red', () => {
  const w = new FlipWall(row(FIVE));
  hop(w, UL);
  assert.equal(w.at, 0); assert.ok(!w.steps[0].red);
  run(w, 8); assert.equal(w.at, 0, 'on black he may think as long as he likes');
  hop(w, UR); hop(w, DL);
  assert.ok(w.at === 0 && w.steps[0].red, 'landed on twice: red again');
  run(w, FLIP.hold.normal - 0.2); assert.equal(w.at, 0);
  run(w, 1); assert.equal(w.sank, 1); assert.equal(w.at, FOOT, 'with ground under it he is at the foot'); assert.ok(!w.steps[2].red, 'the rest is as he left it');
  run(w, FLIP.back); assert.ok(w.steps[0].there && w.steps[0].red);
  const easy = new FlipWall(row(FIVE), true);
  hop(easy, UL); hop(easy, UR); hop(easy, DL); run(easy, FLIP.hold.normal + 0.2); assert.equal(easy.at, 0, 'Easy holds longer');
});

test('it sinks: he drops to the step right below, which turns over too; over lava, with none below, it costs a heart', () => {
  const r = row([' #  ', '# # ', ' # #', '^   '], { lava: true }), w = new FlipWall(r);
  hop(w, UR); hop(w, UR); hop(w, UL);
  const top = r.steps.findIndex((q) => q.y === Math.min(...r.steps.map((s) => s.y))), low = r.steps.findIndex((q) => q.x === r.steps[top].x && q.y > r.steps[top].y);
  assert.equal(w.at, top);
  hop(w, DL); hop(w, UR);
  assert.ok(w.steps[top].red); run(w, 1.6);
  assert.equal(w.at, low); assert.ok(w.steps[low].red, 'he landed on it: it turned');
  run(w, 2); assert.ok(w.says.includes('burn')); assert.equal(w.at, FOOT);
});

test('one flick is one step: the nearest way to it is meant; a flick in the air waits for the landing; a level one between two means neither', () => {
  const w = new FlipWall(row(FIVE));
  assert.equal(w.aim(0.95, -0.3), 1, 'askew, and only one step that side');
  hop(w, UL); assert.equal(w.aim(0, -1), 2, 'straight up, with one step up there');
  hop(w, UR); assert.equal(w.at, 2); assert.equal(w.aim(1, 0), 1, 'down right is the only one to that side');
  const m = new FlipWall(row(['# #', ' # ', '# #', ' ^ ']));
  m.flick(...UR); m.step(DT); m.flick(...UL); run(m, 1); assert.equal(m.landed, 2, 'the second waited'); assert.equal(m.at, m.row.steps.findIndex((q) => q.x === 1000 && q.y === 1000 - 2 * FLIP.dy));
  assert.equal(m.aim(1, 0.05), null); assert.notEqual(m.aim(0.9, -0.5), null);
  assert.equal(m.aim(...DR), 1);
});

test('the thumb: a long slide is one flick; turned, it is the next, lifted or not; a rest says nothing', () => {
  const got: string[] = [], t = new FlickThumb((x, y) => got.push(`${x > 0 ? 'r' : 'l'}${y > 0 ? 'd' : 'u'}`));
  t.down(1, 200, 600); for (let i = 1; i <= 20; i++) t.move(1, 200 + i * 8, 600 - i * 9); assert.deepEqual(got, ['ru']);
  for (let i = 1; i <= 6; i++) t.move(1, 360 - i * 8, 420 - i * 9); assert.deepEqual(got, ['ru', 'lu'], 'never lifted: a turn is the next one');
  // (home again after every flick, never lifted: only the flicks; well past home, it is one the other way)
  const slide = (x0: number, y0: number, x1: number, y1: number) => { for (let i = 1; i <= 5; i++) t.move(1, x0 + ((x1 - x0) * i) / 5, y0 + ((y1 - y0) * i) / 5); };
  t.up(1); got.length = 0; t.down(1, 200, 600);
  for (const [x, y] of [[250, 545], [150, 545], [250, 545], [250, 545], [150, 655]]) { slide(200, 600, x, y); slide(x, y, 202, 598); }
  assert.deepEqual(got, ['ru', 'lu', 'ru', 'ru', 'ld']);
  slide(202, 598, 250, 545); slide(250, 545, 140, 666); assert.deepEqual(got.slice(5), ['ru', 'ld']); got.length = 2;
  t.up(1); t.down(2, 100, 100); for (let i = 0; i < 30; i++) t.move(2, 100 + (i % 3), 100 - (i % 2)); assert.equal(got.length, 2);
  t.move(2, 118, 116); assert.deepEqual(got.slice(2), ['rd']);
});

test('all black: the wall is whole, and turns no more; the first hop of the toy\'s second wall matters; a wall nobody can do is refused', () => {
  const w = new FlipWall(row(WALLS95.three));
  hop(w, UR); hop(w, UL); hop(w, UR); run(w, FLIP.whole + 0.1); assert.ok(w.whole);
  hop(w, DL); assert.ok(!w.steps[1].red && w.whole);
  const five = row(WALLS95.five), first = (x: number) => five.steps.findIndex((q) => q.x === 1000 + x * FLIP.dx && q.y === 1000 - FLIP.dy);
  assert.deepEqual([fewest(five, first(-1)), fewest(five, first(1))], [5, 9], 'left first, or right first');
  assert.match(flipFaults(row(['#...', '....', '..#.', '.^..'])).join(), /no way of flicks/);
  assert.match(flipFaults({ ...lastWall95(), out: { x: 0, y: 0 } }).join(), /not one flick from the top of the boulder/);
  for (const pic of Object.values(WALLS95)) assert.deepEqual(flipFaults(row(pic)), []);
});

test("every wall with a boulder can be done, and nobody can get stuck in it (SCOUT-W7's tool), also with the help after three misses; and where the jump on it is the lesson, no help takes it away", () => {
  for (const k of ['five', 'hunt', 'jump', 'lead'] as const) for (const helped of [false, true]) {
    const w = read(WALLS95[k].join('\n')), late = wall95(k).helpLate, R = { ...RULES, ...(helped ? (late ? { enters: BOULDER.late } : { cold: BOULDER.colder }) : {}) }, a = solve(w, R);
    assert.ok(a.can && a.stuck === 0, `${k}, helped ${helped}: can ${a.can}, stuck ${a.stuck}`);
    if (k === 'jump' || k === 'lead') assert.ok(!solve(w, { ...R, jumpOn: false }).can, `${k}, helped ${helped}: not to be done without the jump`);
  }
  // (with the lizard on the first; and with the longer stay on the third; helped or not)
  for (const R of [RULES, { ...RULES, enters: BOULDER.late }]) { const a = search(read(WALLS95.hunt.join('\n')), R, { lizard: true }); assert.ok(a.best < 9 && a.stuck === 0, `with the lizard: best ${a.best}, stuck ${a.stuck} of ${a.places}`); }
  for (const R of [RULES, { ...RULES, cold: BOULDER.colder }]) { const a = search(read(WALLS95.lead.join('\n')), R, { slow: true }); assert.ok(a.best < 15 && a.stuck === 0, `the longer stay: best ${a.best}, stuck ${a.stuck} of ${a.places}`); }
  assert.deepEqual([RULES.enters, RULES.every, RULES.cold], [BOULDER.enters, BOULDER.every, BOULDER.cold]);
});

test('the boulder as it runs is the boulder of the tool: 150 plays by chance or more on each wall, beat by beat, with the lizard and the longer stay too: the same steps black, it on the same step, him caught at the same beat', () => {
  let seed = 5, beats = 0, caught = 0, cold = 0, shown = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const [k, help] of [['hunt', 0], ['jump', 0], ['lead', 0], ['jump', 1], ['lead', 1], ['lead', 2]] as const) {
    const R = { ...RULES, cold: help === 1 ? BOULDER.colder : BOULDER.cold }, w = read(WALLS95[k].join('\n')), c0 = w.cells[w.start];
    for (let p = 0; p < (k === 'hunt' ? 300 : 150); p++) {
      const f = new FlipWall(wall95(k)), dt = f.beatS / 24, S = f.row.steps;
      const mine: number[] = w.cells.map((q: { r: number; c: number; ch: string }) => S.findIndex((a, i) => Math.abs(a.x - (q.c - c0.c) * FLIP.dx) < 1 && Math.round((a.y - (f.row.far?.includes(i) ? 78 : 0)) / FLIP.dy) === q.r - c0.r));
      f.tries = help === 1 ? BOULDER.tries : 0;
      let s: Beat = begin(w);
      for (let n = 0; n < 40; n++) {
        const opts: number[] = [...w.his[s.he], ...(n && (s.black >> s.he) & 1 && rnd() < 0.3 ? [s.he] : [])], to = opts[Math.floor(rnd() * opts.length)], was = s;
        s = more(w, s, to, R, { lizard: k === 'hunt', slow: help === 2 })!; if (help === 2) f.asked = BOULDER.asks;
        // (he stands where it comes down: the tool counts whole beats there, the game does not wait for them)
        if (was.it < 0 && was.clock + 1 >= RULES.enters - (k === 'hunt' ? LIZARD.cold : 0) && s.he === w.enter) break;
        if (to !== was.he) f.flick((w.cells[to].c - w.cells[was.he].c) * FLIP.dx, (w.cells[to].r - w.cells[was.he].r) * FLIP.dy);
        f.says.length = 0;
        let c = false; for (let i = 0; i < (n ? 24 : 26) && !c; i++) { f.step(dt); c = f.says.includes('caught'); }
        beats++; if (f.says.includes('shown')) shown++;
        // (all black before it lands again: done, and it never lands)
        if (!f.reds) break;
        assert.equal(c, !!s.caught, `${k}, play ${p}, beat ${n + 1}: caught`);
        if (c) { caught++; break; }
        if (s.cold) cold++;
        const it = !f.it || f.it.phase === 'away' || f.it.phase === 'drop' ? -1 : mine.indexOf(f.it.phase === 'leap' ? f.it.to : f.it.at);
        assert.deepEqual([w.cells.map((_: unknown, i: number) => +!f.steps[mine[i]].red).join(''), mine.indexOf(f.at), it], [w.cells.map((_: unknown, i: number) => (s.black >> i) & 1).join(''), s.he, s.it], `${k}, play ${p}, beat ${n + 1}`);
      }
    }
  }
  assert.ok(beats > 3000 && caught > 100 && cold > 500 && shown > 100, `${beats} beats, ${caught} caught, ${cold} with it cold, ${shown} shown by the lizard`);
});

test('he jumps on it: its step is black, it is cold and still, and he stands higher; it wakes when he is off; caught, he begins this wall again; after three misses it comes later, or stays cold longer', () => {
  const w = new FlipWall(lastWall95()), until = (f: () => boolean, s = 6) => { for (let t = 0; t < s && !f(); t += DT) w.step(DT); assert.ok(f()); };
  hop(w, UR); hop(w, UR); assert.equal(w.at, 2); assert.equal(w.aim(-1, -1.2), null, 'the ledge is out of reach');
  until(() => w.it?.phase === 'sits' && w.it.at === 1);
  hop(w, DL); assert.ok(w.onIt && !w.steps[1].red); assert.equal(w.y, w.row.steps[1].y - BOULDER.top);
  hop(w, UL); assert.equal(w.at, OUT); assert.ok(w.says.includes('up'));
  const c = new FlipWall(row(WALLS95.hunt, { helpLate: true })), at = c.at; const s0 = c.steps.map((q) => q.red).join();
  const lose = () => { hop(c, UL); let t = 0; for (; t < 20 && !c.says.includes('comes'); t += DT) c.step(DT); for (; t < 20 && !c.says.includes('caught'); t += DT) c.step(DT); const q = c.says.includes('caught'); c.says.length = 0; assert.ok(q); assert.equal(c.at, at); assert.equal(c.steps.map((x) => x.red).join(), s0); };
  const comes = () => { hop(c, UL); let t = 0; for (; t < 20 && !c.says.includes('comes'); t += DT) c.step(DT); return t; };
  const first = new FlipWall(row(WALLS95.hunt)); hop(first, UL); let t1 = 0; for (; !first.says.includes('comes'); t1 += DT) first.step(DT);
  lose(); lose(); lose(); assert.equal(c.tries, 3); assert.ok(comes() > t1 + 2);
  const j = new FlipWall(row(WALLS95.jump)); assert.equal(j.coldFor, 3); j.tries = 3; assert.equal(j.coldFor, 5);
});

test("nobody has to guess that he may jump on it: the lizard does it first, from where he cannot come, and the boulder hunts him from the same beat as without it; it lets him go first, and stops once he has done it; Dot's line is the next wall's", () => {
  const r = wall95('hunt'), q = r.show!; for (const p of r.steps) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > 110 || Math.abs(p.x - q.x) < 40, 'no step is a hop from its ledge');
  const w = new FlipWall(r), until = (f: () => boolean, s = 8) => { let t = 0; for (; t < s && !f(); t += DT) w.step(DT); assert.ok(f()); return t; };
  hop(w, UL); until(() => w.lizard!.phase === 'on'); assert.ok(w.it!.phase === 'cold' && !w.steps[w.it!.at].red && w.it!.at === r.boulder && !w.knows);
  until(() => w.lizard!.phase === 'home'); assert.ok(String(w.it!.phase) === 'sits' && w.lizard!.x === q.x, 'home, and it is awake');
  const leaps = (r: FlipRow) => { const u = new FlipWall(r); hop(u, UL); let t = 0; for (; t < 9 && !u.says.includes('leap'); t += DT) u.step(DT); return t; };
  assert.ok(Math.abs(leaps(r) - leaps({ ...r, show: undefined })) < 0.04, `its first hop: ${leaps(r)}, ${leaps({ ...r, show: undefined })}`);
  const m = new FlipWall(r); hop(m, UL); for (let t = 0; t < 6 && m.it!.phase !== 'sits'; t += DT) m.step(DT);
  m.flick(...UL); run(m, 4); assert.ok(m.knows && !m.says.includes('shows'), 'he was first');
  m.again(); hop(m, UL); run(m, 1.8); assert.ok(!m.says.includes('shows') && m.knows, 'and once is enough');
  assert.equal(wall95('jump').tell?.after, 2); assert.equal(wall95('hunt').tell, undefined);
});

test('a far step not turned for 40 s: beside it the boulder stays a beat longer, and looks at it first', () => {
  const w = new FlipWall(wall95('lead')), far = w.row.far![0];
  hop(w, UR); for (let t = 0; t < 6 && w.it!.phase !== 'sits'; t += DT) w.step(DT);
  const by = boulderNext(w.row)[far]; assert.ok(by.length > 0); assert.equal(w.every(by[0]), 2);
  w.asked = BOULDER.asks; for (let i = 0; i < w.steps.length; i++) assert.equal(w.every(i), by.includes(i) ? 3 : 2);
  Object.assign(w.it!, { at: by[0], phase: 'sits', t: 0.1 }); assert.equal(w.eyes, far); w.it!.t = w.beatS + 0.1; assert.equal(w.eyes, w.aims);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: the toy on the real engine: his thumb is the wall's from the first foot to the end, all black lifts him to the next, the lava comes after; a miss is a heart and this wall again; the end ends it`, () => {
  setDifficulty(s); DIRECT_LEVELS[LAVA_TOY] = { id: LAVA_TOY, layouts: [{ normal: lavaToyLayout('normal', 'last'), easy: lavaToyLayout('easy', 'last') }] };
  try {
    withFixtureConfig(threadFixtureLevel(LAVA_TOY), () => {
      const r = new RealPlay(LAVA_TOY, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; input: { thumbs: unknown } }, f = e.pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece;
      for (let i = 0; i < 300 && !f.on; i++) r.frame({ right: true });
      assert.ok(f.on && e.input.thumbs === f.thumb);
      const wait = (g: () => boolean, n = 400) => { for (let i = 0; i < n && !g(); i++) r.frame({}); assert.ok(g()); }, go = (d: readonly [number, number]) => { f.wall.flick(...d); r.frame({}); wait(() => f.wall.still || f.k > 0, 30); };
      go(UR); go(UL); go(UR); const y = r.p.y, lava = f.lava;
      wait(() => f.k === 1 && f.wall.still); assert.ok(r.p.y < y - 100 && f.lava < lava - 100, 'up, and the lava after him');
      assert.equal(f.lava, f.wall.row.bed); assert.ok(e.input.thumbs === f.thumb);
      const at = f.wall.place(f.wall.row.start!);
      (r as unknown as { safe: boolean }).safe = false; r.p.invincibleTimer = 0; const h0 = r.p.hp;
      go(UR); wait(() => f.log.some((q) => q.what === 'caught')); for (let i = 0; i < 6; i++) { r.frame({}); } assert.ok(Math.abs(r.p.x - at.x) < 1 && Math.abs(r.p.y - at.y) < 1 && f.on && f.k === 1, 'this wall again');
      assert.ok(r.p.hp < h0, `it costs a heart: ${h0}, ${r.p.hp}`);
      for (let i = 0; i < 40; i++) r.frame({});
      go(UR); go(UR); wait(() => f.wall.it?.phase === 'sits' && f.wall.it.at === 1); go(DL); go(UL);
      wait(() => !Number.isNaN(f.over)); assert.ok(!f.ends()); wait(() => f.ends()); assert.ok(f.lava > f.walls[0].row.bed, 'the lava is gone from the whole road');
    });
  } finally { delete DIRECT_LEVELS[LAVA_TOY]; setDifficulty('normal'); }
});
