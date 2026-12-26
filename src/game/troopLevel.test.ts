/** 8-3 laid as a level (ENG-W5E; direct/troopHarness.ts troopLevelLayout): what the level has over the toy: nobody is lost for what another did, a heart once at each bough, the find on purpose only, and the smallest one */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import './headlessDom.ts';
import { flown, hurl, landsOn, moments, onward, throwAt, TROOP, type MonkeyRow } from './troop.ts';
import { smallRun, smallStep, SMALLEST } from './smallest.ts';
import { TugRun } from './tug.ts';
import { CHAIN, waitsAt } from './chain.ts';
import { ChainRun } from './pieces/chainRun.ts';
import { TROOP_TOY, troopLevelLayout, troopPartLayout } from './direct/troopHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import { troopPainted } from './direct/level83.ts';
import type { TroopPiece } from './pieces/troopPiece.ts';
import { playCatch } from '../../tools/difficulty/catchHand.ts';

const L = troopLevelLayout('normal').beats[0], rows = L.troop!.monkeys, awake: MonkeyRow[] = rows.map((m) => ({ ...m, dozes: undefined }));
const start = (part: number) => { const r = chairToy(TROOP_TOY, (s) => troopPartLayout(s, part, true), 'normal'); return { r, t: r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece }; };

test('from every pair of hands in the level somebody he may go to can be reached, and long enough for a thumb', () => {
  awake.forEach((m, i) => {
    if (m.sits || m.asleep || m.back || m.chain) return;
    const on = onward(awake, i).filter((k) => !awake[k].back), best = Math.max(0, ...[0, 1].flatMap((lean) => moments(awake, i, lean).filter(([w]) => on.includes(w)).map(([, a, b]) => b - a)));
    assert.ok(best >= (onward(awake, i).some((k) => awake[k].back) ? 0.14 : 0.27), `monkey ${i + 1}: ${best.toFixed(2)} s`);
  });
});

test('the last climb: a plain throw goes to the other troop every time, and only a leaned one over them', () => {
  const over = awake.map((m, i) => i).filter((i) => i > 36 && awake[i + 1]?.back && !awake[i + 1].tugs && awake[i].to?.[0] === 2);
  assert.equal(over.length, 2);
  for (const i of over) { const on = moments(awake, i, 0).filter(([, a]) => a < 0.6).map(([w]) => w); assert.deepEqual([...new Set(on)], [i + 1], `monkey ${i + 1} plain`); assert.ok(moments(awake, i, 1).some(([w, a, b]) => w === i + 2 && b - a > 0.25), `monkey ${i + 1} leaned`); }
});

test('whom the pale one tosses him back to has him, though her eyes were shut that moment', () => {
  const i = rows.findIndex((m, k) => m.dozes && rows[k + 1]?.back && onward(rows, k).includes(k + 1));
  assert.ok(i > 0);
  for (let wait = 0; wait < 12; wait++) {
    const { r, t } = start(6), pale = t.row.monkeys[i + 1], take = t as unknown as { take(i: number, x: number, y: number, d: number): void; from: number };
    for (let f = 0; f < 4 + wait * 6; f++) r.frame({});
    take.take(i, rows[i].x, rows[i].y + 150, 1); take.from = i; take.take(i + 1, pale.x, pale.y + 150, 1); take.from = i;
    for (let f = 0; f < 60 && t.log.filter((l) => l.what === 'back').length < 1; f++) r.frame({});
    for (let f = 0; f < 45 && t.by < 0; f++) r.frame({});
    assert.equal(t.by, i, `after ${wait * 6} frames`);
  }
});

test('lost over the dark: a heart the first time at a bough, none the second, and set down on it', () => {
  const { r, t } = start(5), hearts: number[] = [], full = r.p.hp, h = L.troop!.rests![3];
  for (let f = 0; f < 30; f++) r.frame({});
  // (he can be hurt: else "none the second" would prove nothing. ENG-W6MUD, 12-25)
  r.safe = false; r.p.invincibleTimer = 0;
  for (let n = 1; n <= 2; n++) { Object.assign(r.p, { x: h.x1 + 200, y: h.y + 340, vx: 0, vy: 300, grounded: false }); for (let f = 0; f < 50; f++) r.frame({}); hearts.push(r.p.hp); r.p.invincibleTimer = 0; assert.equal(t.log.filter((l) => l.what === 'set').length, n); assert.ok(Math.abs(r.p.y - h.y) < 6 && Math.abs(r.p.x - h.at) < 40, `at ${r.p.x}, ${r.p.y}`); }
  assert.deepEqual(hearts, [full - 1, full - 1]);
});

test('both have him: a slow thumb wins it as well as a quick one, and one that flicks at nobody loses nothing by it', () => {
  const play = (react: number) => { const g = new TugRun({ x: 0, y: 0 }, 1, 4); let due = -1, was = false, t = 0; for (; t < 30 && !g.won; t += 1 / 30) { if (g.asks && !was && due < 0) due = t + react; was = g.asks; const flick = due >= 0 && t >= due; if (flick) due = -1; g.step(1 / 30, flick); } return g.won ? t : Infinity; };
  assert.ok(play(0.25) < 7, `quick: ${play(0.25)}`); assert.ok(play(0.6) < 12, `slow: ${play(0.6)}`); assert.ok(play(0.7) < 16, `very slow: ${play(0.7)}`);
  // (nobody is stuck in it: who only ever flicks wrong, and who never flicks at all)
  const stuck = (flick: (g: TugRun, f: number) => boolean) => { const g = new TugRun({ x: 0, y: 0 }, 1, 4); let f = 0; for (; f < 1200 && !g.won; f++) g.step(1 / 30, flick(g, f)); return g.won ? f / 30 : Infinity; };
  assert.ok(stuck((g, f) => f % 20 === 0 && !g.asks && g.phase < -0.5) < 20, 'always wrong'); assert.ok(stuck(() => false) < 20, 'never');
});

test('the find: the pale one lifts only who comes to her a second time, thrown high and late; on to its bough, over solid ground', () => {
  const i = rows.findIndex((m) => m.lifts), up = rows[i].lifts!, floors = L.floors!;
  const bough = floors.find((f) => f.y === up.y && up.x > f.x0 && up.x < f.x1)!, under = floors.find((f) => f.y > up.y && f.x0 <= bough.x0 && f.x1 >= bough.x1 && f.y < up.y + 900);
  assert.ok(bough && under, 'he comes down again on to a bough');
  assert.ok(L.finds!.some((q) => q.floor === up.y && q.x > bough.x0 && q.x < bough.x1));
  const play = (late: boolean) => {
    const { r, t } = start(3); let was = 0, cue = -1, last = -99;
    for (let f = 0; f < 900; f++) {
      const ph = (t as unknown as { phase: number }).phase, at = late ? 1.3 : 0.35, first = rows[i - 2]; if (t.by !== i - 2) cue = -1; else if (t.cue && cue < 0) cue = f;
      const press = f - last > 12 && (t.by === i - 1 ? was < at && ph >= at && ph < 3 : t.by === i - 2 && cue >= 0 && f - cue === 11); if (press) last = f; was = ph;
      r.frame({ press, right: t.by < 0 && !t.fly && r.p.x < first.x - 8, left: t.by < 0 && !t.fly && r.p.x > first.x + 8 });
      if (t.by < 0 && !t.fly && r.p.grounded && t.log.some((l) => l.what === 'back')) return { y: r.p.y, backs: t.log.filter((l) => l.what === 'back').length };
    }
    return { y: NaN, backs: -1 };
  };
  const a = play(true), b = play(false);
  assert.ok(Math.abs(a.y - up.y) < 6 && a.backs === 2, `late: ${JSON.stringify(a)}`);
  assert.ok(b.y > up.y + 200 && b.backs === 1, `early: ${JSON.stringify(b)}`);
});

test('the smallest one comes to who stands still, looks, and goes home again; never to who walks on, and never twice', () => {
  const q = { x: 1000 }, dt = 1 / 30, run = (calm: (t: number) => boolean) => { const r = smallRun(q), seen = new Set<string>(); for (let t = 0; t < 14; t += dt) { smallStep(r, q, 800, calm(t), dt); seen.add(r.part); } return { r, seen }; };
  const still = run(() => true); assert.deepEqual([...still.seen], ['peeps', 'comes', 'looks', 'back']); assert.equal(still.r.part, 'peeps'); assert.equal(still.r.x, q.x);
  assert.deepEqual([...run(() => false).seen], ['peeps']);
  assert.ok(!run((t) => t < SMALLEST.still + 0.3).seen.has('looks'), 'he walks off: she turns back');
});

test('the page of its own is built with every picture the level shows: a toy keeps only what its list names, and the rest is one clear pixel (12-25: flags without posts, a door that was only its light)', () => {
  const list = /w83p: \/(.+?)\/,/.exec(readFileSync(new URL('../../tools/testlink/vite.testlink.config.ts', import.meta.url), 'utf8').split('TOY_PAINTED')[1])![1], keeps = new RegExp(list);
  for (const f of ['w8/troop', 'w8/troop-far', 'w8/troop-land', 'w8/troop-moon', 'w8/pokey-jar', 'props/stage-art', 'props/gates/w8', 'story/finds/snail']) { assert.ok(keeps.test(`/x/src/assets/${f}.webp`), f); assert.ok(existsSync(new URL(`../assets/${f}.webp`, import.meta.url)), f); }
});

test('a stolen one: he hangs where he hung till she above has him by both paws, and only then is he drawn up', () => {
  const m = { x: 0, y: 0 }, c = new ChainRun(m, { joins: [1, 1], pale: [1] }, 1); let t = 0, got: string | null = null; const dt = 1 / 30;
  // (the friend by a flick as she asks; then, half a swing on, the pale one's side)
  for (let on = 0; t < 40 && got !== 'pale'; t += dt) { got = c.step(dt, c.on === 0 ? c.asks : t - on > 1 && c.tease && !c.asks, t); if (got === 'on') on = t; }
  assert.equal(got, 'pale'); const long = c.n;
  for (let s = dt; s < CHAIN.grabs - 1e-6; s += dt) { c.step(dt, false, t += dt); assert.equal(c.n, long); }
  let last = c.n; for (let s = 0; s < CHAIN.shrinks + 0.1; s += dt) { c.step(dt, false, t += dt); assert.ok(last - c.n <= dt / CHAIN.shrinks + 1e-6 && c.n <= last); last = c.n; }
  assert.equal(c.n, c.on + 1);
});

test('the tug answers his thumb: every flick yanks him a hand over to his friend at once, called for or not, and the pale one draws him back more slowly; hers she keeps some of; nobody flicking, it ends by itself', () => {
  for (const wins of [2, 3, 4]) for (const phase of [-2.4, -1.2, 0.1, 1.2, 2.6]) {
    const g = new TugRun({ x: 0, y: 0 }, 1, wins); for (let i = 0; i < 12; i++) g.step(1 / 30, false); g.phase = phase; for (let i = 0; i < 6; i++) g.step(1 / 30, false); g.phase = phase;
    const x0 = g.at().x, what = g.step(1 / 30, true); let near = x0, f = 1; for (let k = 1; k < 7; k++) { g.step(1 / 30, false); if (g.at().x < near) { near = g.at().x; f = k + 1; } }
    assert.ok(x0 - near > 26 && f <= 7, `wins ${wins}, phase ${phase}: ${what}, ${Math.round(x0 - near)} px in ${f} frames`); assert.equal(g.gains, -1, 'he looks to his friend');
    if (g.won) continue; let back = 0; while (g.pull > 0) { g.step(1 / 30, false); back++; } assert.ok(back / 30 > 0.35, `drawn back in ${back / 30} s`); if (what === 'yank') assert.equal(g.heaves, 0);
  }
  const g = new TugRun({ x: 0, y: 0 }, 1, 4); let t = 0; for (; t < 20 && !g.won; t += 1 / 30) g.step(1 / 30, false); assert.ok(t > 7 && t < 12, `nobody flicks: ${t.toFixed(1)} s`);
});

test('the whole chain has flown: the log and its boughs stay where they were, and the four go on out of the picture, not in one frame', () => {
  const src = readFileSync(new URL('./pieces/troopPiece.ts', import.meta.url), 'utf8');
  assert.ok(!/chains\.delete/.test(src), 'a chain that has flown keeps its boughs'); assert.ok(/if \(this\.gone\) this\.farewell\(/.test(src));
  const { r, t } = start(4), q = t as unknown as { gone: null | { t: number }; whole: unknown; chains: Map<number, ChainRun> }; let seen = 0, due = -1, was = false;
  for (let f = 0; f < 2400 && !q.gone; f++) { const ask = t.cue, press = f === due; if (ask && !was) due = f + 9; was = ask; r.frame({ press, right: t.by < 0 && !t.fly }); if (q.whole) seen++; }
  assert.ok(seen > 20 && q.gone, 'they flew, and he is down'); assert.ok([...q.chains.values()].some((c) => c.gone));
});

test('where only a lean gets him on, it is said in words: after a while of only hanging there, at once if he has fallen, and never while his thumb is over', () => {
  const { r, t } = start(5), q = t as unknown as { falls: number; best: number; idle: number; take(i: number, x: number, y: number, d: number): void }, i = rows.findIndex((m) => m.does), m = rows[i];
  const hangs = (falls: number) => { q.take(i, m.x + 40, m.y + 130, 1); q.falls = falls; q.best = 99; };
  hangs(0); r.frame({}); assert.equal(t.tells, null); let f = 0; for (; f < 120 && !t.tells; f++) r.frame({}); assert.equal(t.tells, 'Hold to a side: wider!'); assert.ok(f > 40, `after ${f} frames`);
  r.frame({ right: true }); r.frame({ right: true }); assert.equal(t.tells, null, 'he does it: no word');
  hangs(1); r.frame({}); r.frame({}); assert.equal(t.tells, 'Hold to a side: wider!', 'he has fallen from here: at once');
});

test('no log hangs in the open sky (Matt: a branch hangs on something): each has a trunk behind it, its chains\' small boughs too, on both settings', () => {
  // (a trunk is 250 px across over its foot, a short log 148, a chain's great one 240 and its small boughs 94)
  for (const set of ['normal', 'easy'] as const) {
    const q = troopLevelLayout(set).beats[0].troop!, by = (x: number, half: number) => q.trunks!.some((z) => Math.abs(z.x - x) < 125 + half);
    q.monkeys.forEach((m, i) => {
      if (m.sits) return; assert.ok(by(m.x, m.chain ? 115 : 70), `${set}: monkey ${i + 1} at ${m.x}`); if (!m.chain) return;
      m.chain.joins.forEach((s, k) => assert.ok(by(m.x + waitsAt(m.chain!, k).x + s * 44, 45), `${set}: bough ${k + 1} of the chain at ${m.x}`));
      for (const k of m.chain.pale ?? []) assert.ok(by(m.x + waitsAt(m.chain, k, true).x - m.chain.joins[k] * 44, 45), `${set}: the pale one's bough ${k + 1} at ${m.x}`);
    });
  }
});

test('A LEAN IS NEVER WORSE THAN NONE (Matt, 12-25: "when you have to do the wider, it just flings them sideways"): from everybody in the level, however far he leans, the moment for a friend further on is as long as a plain one\'s', () => {
  const N = 150, longest = (hit: boolean[]) => { let b = 0, r = 0; for (let k = 0; k < N * 2; k++) { r = hit[k % N] ? r + 1 : 0; b = Math.max(b, Math.min(r, N)); } return (b / N) * TROOP.T; };
  const open = (i: number, lean: number, how: (f: number) => number) => { const on = onward(awake, i).filter((k) => !awake[k].back); void lean; return longest(Array.from({ length: N }, (_, k) => on.includes(how((k / N) * Math.PI * 2)))); };
  // (Easy hangs them in the very same places)
  assert.deepEqual(troopLevelLayout('easy').beats[0].troop!.monkeys.map((m) => [m.x, m.y]), rows.map((m) => [m.x, m.y]));
  let old = 0, many = 0;
  awake.forEach((m, i) => {
    if (m.sits || m.asleep || m.back || m.chain) return; many++; const plain = open(i, 0, (f) => hurl(awake, i, f, 0, 0).by);
    for (const lean of [0.1, 0.25, 0.5, 0.75, 1]) {
      const now = open(i, lean, (f) => hurl(awake, i, f, lean, 0).by), was = open(i, lean, (f) => landsOn(awake, i, throwAt(awake[i], f, lean), 0)); if (was < plain - 0.005) old++;
      assert.ok(now >= plain - 0.005, `monkey ${i + 1}, lean ${lean}: ${now.toFixed(2)} s, plain ${plain.toFixed(2)}`);
    }
  });
  assert.ok(many > 20 && old > 30, `thrown as hard as he leans it was so ${old} times (the test can go red)`);
});

test('what is asked many times a step is asked quickly, and says the same as the whole flight', () => {
  for (let i = 0; i < rows.length; i++) { if (rows[i].sits) continue; for (let k = 0; k < 24; k++) for (const lean of [0, 0.5, 1]) for (const t of [0, 1.7]) { const q = throwAt(rows[i], (k / 24) * Math.PI * 2, lean); assert.equal(landsOn(rows, i, q, t), flown(rows, i, q, t).by, `monkey ${i + 1}, ${k}/24, lean ${lean}, at ${t}`); } }
});

test('a wide throw: a flick through the bottom of the swing, on the way there, waits for its moment; one on the way back is held on to, once, and the second goes', () => {
  const i = rows.findIndex((m, k) => !m.sits && !m.back && !m.chain && !m.first && rows[k + 1] && !rows[k + 1].sits && Math.abs(rows[k + 1].x - m.x) >= 300); assert.ok(i > 0);
  type Priv = { take(i: number, x: number, y: number, d: number): void; phase: number; whirl: number; falls: number; best: number }; const { r, t } = start(1), q = t as unknown as Priv;
  const hangs = (phase: number) => { for (let k = 0; k < 40; k++) r.frame({}); (t as unknown as { fly: unknown }).fly = null; q.take(i, rows[i].x, rows[i].y + 150, 1); q.whirl = 0; q.falls = 0; q.best = 99; q.phase = phase; t.log.length = 0; };
  const seen = () => t.log.map((l) => l.what).filter((w) => w !== 'asks'), way = Math.sign(rows[i + 1].x - rows[i].x);
  // (0: through the middle to the right; a tenth of a swing after it)
  for (const lean of [false, true]) { hangs(way > 0 ? 0.3 : Math.PI + 0.3); r.frame({ press: true, right: lean }); for (let f = 0; f < 45 && !t.log.some((l) => l.what === 'catch' || l.what === 'miss'); f++) r.frame({ right: lean && f < 3 }); assert.deepEqual(seen().slice(0, 2), ['throw', 'catch'], `leaned ${lean}: ${seen()}`); assert.equal(t.by, i + 1); }
  // (on the way back, and nobody there at all: not even she he came from)
  const back = Array.from({ length: 40 }, (_, k) => (way > 0 ? Math.PI * 0.62 : Math.PI * 1.62) + k * 0.05).find((f) => [0, 0.1, 0.2, 0.3].every((d) => hurl(rows, i, f + d, 0, 0).by < 0))!; assert.ok(back > 0);
  hangs(back); r.frame({ press: true }); r.frame({}); assert.deepEqual(seen(), ['spared']); assert.equal(t.by, i, 'she has him still'); r.frame({});
  // (at once again: the second half of the same flick, and nothing; ENG-BOTS2, 12-26. A second flick, by itself: he has his way)
  q.phase = back; r.frame({ press: true }); r.frame({}); assert.deepEqual(seen(), ['spared']); assert.equal(t.by, i);
  for (let k = 0; k < Math.ceil(TROOP.second * 30); k++) r.frame({}); q.phase = back; r.frame({ press: true }); r.frame({}); assert.deepEqual(seen(), ['spared', 'throw']);
});

test('the pale one who has had him three times laughs too hard to catch him: he flies by her, to his friend', () => {
  const i = rows.findIndex((m) => m.back && !m.tugs) - 1, pale = rows[i + 1]; type Priv = { take(i: number, x: number, y: number, d: number): void; from: number; robbed: boolean; fly: unknown; had: number[] };
  const { r, t } = start(3), q = t as unknown as Priv; q.robbed = true;
  for (let n = 1; n <= TROOP.tires; n++) { q.take(i, rows[i].x, rows[i].y + 150, 1); q.from = i; q.take(i + 1, pale.x, pale.y + 150, 1); q.from = i; for (let f = 0; f < 90 && t.log.filter((l) => l.what === 'back').length < n; f++) r.frame({}); assert.equal(t.log.filter((l) => l.what === 'back').length, n); }
  for (let f = 0; f < 60 && t.by !== i; f++) r.frame({}); const n = t.log.length; let was = 0;
  // (at the top of the swing, where she always had him)
  for (let f = 0; f < 200 && t.by === i; f++) { const ph = (t as unknown as { phase: number }).phase; r.frame({ press: was < 1.3 && ph >= 1.3 && ph < 2 }); was = ph; } for (let f = 0; f < 60 && t.by < 0 && (t as unknown as { fly: unknown }).fly; f++) r.frame({});
  assert.ok(!t.log.slice(n).some((l) => l.what === 'catch' && l.who === i + 1), t.log.slice(n).map((l) => `${l.what} ${l.who + 1}`).join(', '));
});

test('the jump that brings him into her hands is no flick: pressed as she takes him or just after, it costs him nothing, and his first wrong flick is still held', () => {
  for (const late of [-3, -1, 0, 1, 2, 4, 7]) {
    const { r, t } = start(2), q = t as unknown as { phase: number; spared: number }, i = rows.findIndex((m) => m.asleep) - 1; let from = -1;
    // (he walks under her, and jumps `late` frames after she has him; before it, as many before)
    const x = rows[i].x - 46 + late * 9.5; for (let f = 0; f < 200 && (from < 0 || (t.by !== i && !t.log.length) || f < from + 12); f++) { const now = late < 0 ? from < 0 && r.p.x > x && r.p.grounded : from >= 0 && f === from + late; if (late < 0 && now) from = f; if (late >= 0 && from < 0 && t.by === i) from = f; r.frame({ right: t.by < 0, press: late < 0 ? now : from >= 0 && f === from + late }); }
    assert.equal(t.by, i, `jump ${late}: she has him`); assert.equal(q.spared, 0, `jump ${late} took her patience`); assert.ok(!t.log.some((l) => l.what === 'throw' || l.what === 'spared'), `jump ${late}: ${t.log.map((l) => l.what)}`);
    for (let f = 0; f < 14; f++) r.frame({}); const back = Array.from({ length: 60 }, (_, k) => Math.PI * 0.62 + k * 0.05).find((f) => [0, 0.1, 0.2, 0.3].every((d) => hurl(rows, i, f + d, 0, 0).by < 0))!; q.phase = back; r.frame({ press: true }); r.frame({});
    assert.equal(t.by, i, `jump ${late}: a wrong flick, and she holds him`); assert.equal(t.log.at(-1)!.what, 'spared');
  }
});

test('where only a lean gets him on, a thumb that flicks at random and never leans is not lost for good: thrown into nothing twice, she leans out for him at once', () => {
  const { r, t } = start(5), q = t as unknown as { take(i: number, x: number, y: number, d: number): void; rocks: number; lean: number; fly: unknown }, i = rows.findIndex((m) => m.does);
  q.take(i, rows[i].x, rows[i].y + 150, 1); assert.ok(q.rocks >= 0, 'only a lean gets him on from her'); const to = q.rocks; let falls = 0, on = false; const soon: number[] = [];
  while (falls < 6 && !on) {
    q.take(i, rows[i].x, rows[i].y + 150, 1); const n = t.log.length; let lean = 0;
    for (let f = 1; f < 300 && !on; f++) { r.frame({ press: f % 33 === 0 }); if (f < 45 && t.by === i) lean = Math.max(lean, Math.abs(q.lean)); on = t.by === to; if (t.by !== i && !q.fly && !on) break; }
    soon.push(lean); assert.ok(t.log.length > n); if (!on) falls++;
  }
  assert.ok(on, `he gets on to ${to + 1}`); assert.equal(falls, TROOP.twice, 'by the third time');
  assert.ok(soon.slice(0, TROOP.twice).every((l) => l < 0.05) && soon[TROOP.twice] > 0.3, `she leans for him only then: ${soon}`);
});

test('the bough he stood on last is his only while he is about there: put down far below by a flag or a fresh start, in the air, he falls to the ground there and is not lifted up to it', () => {
  for (const by of ['a flag', 'put there'] as const) {
    const { r, t } = start(5), low = L.floors![0]; for (let f = 0; f < 30; f++) r.frame({}); assert.ok((t as unknown as { home?: unknown }).home, 'he has a bough');
    Object.assign(r.p, { x: low.x0 + 200, y: low.y - 60, vx: 0, vy: 0, grounded: false }); if (by === 'a flag') t.respawn();
    for (let f = 0; f < 60; f++) r.frame({}); assert.ok(Math.abs(r.p.y - low.y) < 6, `${by}: he is at ${Math.round(r.p.y)}, not on the ground at ${low.y}`); assert.ok(!t.log.some((l) => l.what === 'set'), by);
  }
});
/** the bough he would be set back on from her: the last one before her */
const homeOf = (m: MonkeyRow) => [...L.troop!.rests!].filter((q) => q.at < m.x + 200 && q.y > m.y).sort((p, q) => q.at - p.at)[0];
test('no first flick is a fall (SCOUT-W7, 12-26: three of six were, thrown down to those of the climb he had come from, whom the reckoning called somebody): from everybody whose friend is only for a wide throw, at any moment, a side held or none, he is caught, or she holds on to him; and once she has, the words are there at once', () => {
  type Priv = { take(i: number, x: number, y: number, d: number): void; wideTo(on: readonly number[]): number; falls: number; fly: unknown; spared: number; best: number; home: unknown; had: number[]; robbed: boolean }; const { r, t } = start(1), q = t as unknown as Priv, lost: string[] = [];
  let wides = 0, held = 0, said = 0;
  rows.forEach((m, i) => {
    if (m.sits || m.back || m.asleep || m.chain || m.tug) return;
    for (const side of [0, 1, -1]) for (let d = 0.4; d < 2.6; d += 0.2) {
      q.fly = null; q.take(i, m.x, m.y + 150, 1); q.falls = 0; q.best = 99; q.home = homeOf(m); q.had.length = 0; r.frame({}); if (!q.wideTo(onward(rows, i))) return; if (!side && d === 0.4) wides++;
      const t0 = r.t; let flicked = -1; for (let f = 0; f < 200; f++) {
        const now = flicked < 0 && r.t - t0 >= d; if (now) flicked = r.t; r.frame({ right: side > 0, left: side < 0, press: now }); if (flicked < 0) continue;
        const after = t.log.filter((l) => l.t >= flicked - 0.001), first = after.find((l) => l.what === 'spared' || l.what === 'throw'); if (!first) continue;
        if (first.what === 'spared') { held++; if (m.does && !side) { assert.ok(t.tells, 'the words, at once'); said++; } break; }
        // (caught; or he stands: on a friend's bough it is the way on, anywhere else, or in the hands of somebody he has come by already, he has lost his climb by it)
        const end = after.find((l) => l.what === 'catch' || l.what === 'pale' || l.what === 'set'), stands = r.p.grounded && !end; if (!end && !stands) continue;
        if (stands ? !onward(rows, i).some((k) => rows[k].sits && Math.abs(r.p.y - rows[k].y) < 12) : end!.what === 'set' || (end!.what === 'catch' && end!.who < i)) lost.push(`${i + 1}, side ${side}, ${d.toFixed(1)} s: ${stands ? `he stands at ${Math.round(r.p.x - m.x)}, ${Math.round(r.p.y - m.y)}` : 'set back'}`); break;
      }
    }
  });
  // (and leaned all the way, at every moment of the swing: from the 36th one in a hundred went by a pale one of the climb below, SCOUT-W7)
  rows.forEach((m, i) => {
    if (m.sits || m.back || m.asleep || m.chain || m.tug) return;
    for (const lean of [0, 1]) for (let k = 0; k < 90; k += 2) {
      q.fly = null; q.take(i, m.x, m.y + 150, 1); q.had.length = 0; Object.assign(q, { robbed: false, falls: 0, best: 99, home: homeOf(m), whirl: 0, lean, brought: -9, phase: (k / 90) * Math.PI * 2 }); if (!q.wideTo(onward(rows, i))) return;
      const from = t.log.length; for (let f = 0; f < 120; f++) {
        r.frame({ press: f === 0, right: lean > 0 }); const after = t.log.slice(from), end = after.find((l) => l.what === 'spared' || l.what === 'catch' || l.what === 'pale' || l.what === 'set');
        if (!end && !(r.p.grounded && !q.fly)) { if (f > 30 && !after.some((l) => l.what === 'throw')) break; continue; }
        if (end ? end.what === 'set' || (end.what === 'catch' && end.who < i) : !onward(rows, i).some((z) => rows[z].sits && Math.abs(r.p.y - rows[z].y) < 12)) lost.push(`${i + 1}, lean ${lean}, moment ${k} of 90`); break;
      }
    }
  });
  assert.deepEqual(lost, []); assert.ok(wides >= 6 && held > 20 && said > 0, `${wides} wide, held ${held}, said ${said}`);
});
test('who is promised a catch gets it (ENG-BOTS2, 12-26: leaned, he came down faster than 900 px/s and was given up just over the bough): from everybody, however far he leans, a throw that lands with a friend by the reckoning lands with a friend in play', () => {
  type Priv = { take(i: number, x: number, y: number, d: number): void; phase: number; lean: number; whirl: number; falls: number; fly: unknown; home: unknown; had: number[] }; const { r, t } = start(1), q = t as unknown as Priv, lost: string[] = []; let n = 0, fast = 0;
  rows.forEach((m, i) => {
    if (m.sits || m.back || m.asleep || m.chain) return; const on = onward(rows, i).filter((k) => !rows[k].back);
    for (const lean of [0, 0.5, 1]) for (let k = 0; k < 48; k += 2) {
      const f = (k / 48) * Math.PI * 2, h = hurl(awake, i, f, lean, 0); if (!on.includes(h.by) || rows[h.by].dozes) continue;
      q.fly = null; q.take(i, m.x, m.y + 150, 1); q.home = homeOf(m); const t0 = r.t; q.had.length = 0; Object.assign(q, { fly: { ...h.fly }, from: i, by: -1, away: 1e9, /* (the pale one has had him and tossed him back: her long arm lets him by) */ robbed: true, tug: null }); (t as unknown as { freeAt: number[] }).freeAt[i] = r.t + 0.45; n++;
      for (let z = 0; z < 90; z++) { r.frame({}); fast = Math.max(fast, r.p.vy); const l = t.log.filter((e) => e.t > t0).find((e) => e.what === 'catch' || e.what === 'set'); if (l?.what === 'set') lost.push(`${i + 1}, lean ${lean}, moment ${k}`); if (l || r.p.grounded) break; }
    }
  });
  assert.deepEqual(lost, []); assert.ok(n > 150, `${n} throws`);
});
test("the second half of a child's double flick throws him to nobody no more (ENG-BOTS2, 12-26: one to two hearts a play), on both settings; and a flick that somebody waits for goes at once, however soon", () => {
  for (const easy of [false, true]) {
    const r = chairToy(TROOP_TOY, (s) => troopPartLayout(s, 1, true), easy ? 'easy' : 'normal'), t = r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece, q = t as unknown as { take(i: number, x: number, y: number, d: number): void; home: unknown; falls: number; fly: unknown; brought: number; had: number[] }, own = troopLevelLayout(easy ? 'easy' : 'normal').beats[0].troop!.monkeys, lost: string[] = []; let twos = 0;
    own.forEach((m, i) => {
      if (m.sits || m.back || m.asleep || m.chain || m.tug || onward(own, i).some((k) => own[k].sits || own[k].chain || own[k].tug)) return;
      for (const gap of [0.3, 0.45, 0.6, 0.7, ...(easy ? [0.9, 1.1, 1.2, 1.25] : [])]) {
        q.fly = null; q.take(i, m.x, m.y + 150, 1); q.home = homeOf(m); q.falls = 0; q.brought = -9; q.had.length = 0; r.frame({}); let first = -1, second = -1; const dx = own[onward(own, i)[0]].x - m.x;
        for (let f = 0; f < 240; f++) {
          const go = first < 0 && t.cue, two = first >= 0 && second < 0 && r.t - first >= gap; if (go) first = r.t; if (two) second = r.t;
          r.frame({ press: go || two, right: first < 0 && f > 50 && dx > 0, left: first < 0 && f > 50 && dx < 0 }); if (second < 0) continue; if (r.t - second > 1.6) break;
          if (t.log.some((l) => l.t >= second && l.what === 'set')) { lost.push(`${i + 1}, ${gap} s: ${t.log.filter((l) => l.t >= first).map((l) => `${(l.t - first).toFixed(2)} ${l.what} ${l.who + 1}`).join(', ')}`); break; }
        }
        if (second >= 0) twos++;
      }
    });
    assert.deepEqual([easy, lost], [easy, []]); assert.ok(twos > 30, `${twos} double flicks`);
  }
});
test('who hangs on the chain and gets nowhere is told (READ-2, 12-26: 80 s, a dozen flicks, and not a word), by the clock or after two flicks that went nowhere; three times at most, 20 s apart; with somebody new on, or off it, all begins again. And who flies on never hears it', () => {
  type Priv = { take(i: number, x: number, y: number, d: number): void; fly: unknown; next: number }; const c = rows.findIndex((m) => m.chain?.all); assert.ok(c > 0);
  const hang = (easy: boolean, i: number, secs: number, press: (t: number, cue: boolean) => boolean) => {
    const r = chairToy(TROOP_TOY, troopPainted, easy ? 'easy' : 'normal'), t = r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece, q = t as unknown as Priv, m = t.row.monkeys[i], out: Array<{ at: number; text: string }> = [];
    const host = (r.e as unknown as { pieceHost: { help?(text: string, o: { now?: true }): void; helped?(a: string): void } }).pieceHost; let gone = 0; host.help = (text, o) => { assert.ok(o.now); out.push({ at: r.t - t0, text }); }; host.helped = () => { gone++; };
    q.fly = null; q.take(i, m.x, m.y + 150, 1); const t0 = r.t; while (r.t - t0 < secs && t.by === i) r.frame({ press: press(r.t - t0, t.cue) }); return { at: out.map((o) => Math.round(o.at)), text: [...new Set(out.map((o) => o.text))], gone, by: t.by };
  };
  for (const easy of [false, true]) {
    // (his thumb never moves: three times, and no more)
    assert.deepEqual(hang(easy, c, 95, () => false), { at: [10, 30, 50], text: ['Flick when her hands open!'], gone: 0, by: c });
    // (two flicks while nobody holds out her hands: a second after the second)
    let n = 0; const two = hang(easy, c, 9, (s, cue) => !cue && s > 1 + n * 0.9 && n < 2 && !!++n); assert.equal(two.at.length, 1, `${two.at}`); assert.ok(two.at[0] <= 5, `${two.at}`);
    // (and one who hangs by a single pair of hands as long)
    const lone = rows.findIndex((m, k) => k > 1 && !m.sits && !m.back && !m.asleep && !m.chain && !m.tug && !m.tugs && !m.does); assert.deepEqual(hang(easy, lone, 14, () => false).at, [10]);
    // (told, and then he does it: it goes as she lets go)
    const does = hang(easy, lone, 30, (s, cue) => s > 12 && cue); assert.deepEqual(does.at, [10]);
    for (const [who, seed] of [['quick', 1], ['typical', 3], ['slow', 2]] as const) assert.deepEqual(playCatch(easy ? 'easy' : 'normal', who, seed, troopPainted).helped, [], `${who}: he gets on by himself`);
  }
});
