/** THE CRUST: whatever gets landed on, flips (flipStep.ts, pieces/flipPiece.ts; ENG-W5H): its rule, the one-flick thumb, and its toy (9-95) on the real engine at 30 frames */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOULDER, FLIP, FlickPair, FlickThumb, FlipWall, FOOT, OUT, SLANT, WHY, boulderNext, fewest, flipFaults, flipNext, warned, type FlipRow } from './flipStep.ts';
import { LAVA_TOY, lastWall95, lavaToyLayout, wall95, WALLS95, wallOf } from './direct/lavaHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { FlipPiece } from './pieces/flipPiece.ts';

const DT = 1 / 30, UR = [0.66, -0.75] as const, UL = [-0.66, -0.75] as const, DR = [0.66, 0.75] as const, DL = [-0.66, 0.75] as const;
/** the wall of five with ground at its foot */
const FIVE = ['....#', '.#.#.', '#.#..', '.^...'];
const { read, begin, step: beat, RULES } = await import('../../tools/engine/flipwall.mjs' as string);
const row = (pic: readonly string[], o: Partial<FlipRow> = {}) => wallOf(pic.map((l) => l.replaceAll('#', 'o')), 1000, 1000, o);
/** one beat of the tool, with the longer stay beside a far step */
interface Beat { black: number; he: number; it: number; clock: number; cold: number; caught?: boolean }
const more = (w: any, s: Beat, to: number, R: any, slow = false): Beat | null => {
  // (a step with a foot holds him red too: the tool lets him stand on black only)
  const b = 1 << s.he; if (to === s.he && !(s.black & b) && w.holds & b) { const n = more(w, { ...s, black: s.black | b }, to, R, slow); return n && { ...n, black: n.black & ~b }; }
  return beat(w, s, to, slow && s.it >= 0 && w.all[s.it].includes(w.cells.findIndex((q: { ch: string }) => q.ch === 'x')) ? { ...R, every: BOULDER.slow } : R);
};
/** the same where some steps are stone: whatever lands on them, they are black */
const stone = (s: Beat | null, hard: number): Beat | null => (s && hard ? { ...s, black: s.black | hard } : s);
/** from each of these beginnings: in how few beats it is done (Infinity: never); and how many safe places he can get himself into from which it never is */
const search = (w: any, begins: Beat[], R: any, slow = false, done = (s: Beat) => s.black === w.full, hard = 0) => {
  const key = (s: Beat) => ((((s.black * 16 + s.he) * 16 + s.it + 1) * 8 + s.clock) * 8) + s.cold, at = new Map<number, number>(), q: Beat[] = [], next: number[][] = [];
  const add = (s: Beat) => { const k = key(s); let i = at.get(k); if (i === undefined) { at.set(k, (i = q.length)); q.push(s); } return i; };
  const b = begins.map(add);
  for (let i = 0; i < q.length; i++) { next[i] = []; if (!done(q[i])) for (const to of [...w.his[q[i].he], q[i].he]) { const n = stone(more(w, q[i], to, R, slow), hard); if (n && !n.caught) next[i].push(add(n)); } }
  const back: number[][] = q.map(() => []), d = q.map((s) => (done(s) ? 0 : Infinity)), ring = [...d.keys()].filter((i) => !d[i]);
  next.forEach((g, i) => g.forEach((n) => back[n].push(i)));
  for (const u of ring) for (const v of back[u]) if (d[v] === Infinity) { d[v] = d[u] + 1; ring.push(v); }
  const alive = new Set([...d.keys()].filter((i) => d[i] === Infinity));
  for (let on = true; on;) { on = false; for (const i of alive) if (!next[i].some((n) => alive.has(n))) { alive.delete(i); on = true; } }
  return { beats: b.map((i) => d[i]), places: q.length, stuck: alive.size };
};
/** a wall of the sketch as the tool has it: its boulder's own first step black too, where the sketch says so */
const tool = (k: keyof typeof WALLS95) => { const w = read(WALLS95[k].join('\n')); if (k === 'hunt' || k === 'lead') w.black |= 1 << w.enter; if (k === 'lead') w.cells.forEach((q: { c: number }, i: number) => { if (q.c === 0 || q.c === 5) w.holds |= 1 << i; }); return w; };
/** every coloring he can be sent back to: his first step is black */
const colors = (w: any): number[] => [...Array(w.full + 1).keys()].filter((m) => m & (1 << w.start));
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
  assert.ok(w.steps[top].red); run(w, FLIP.hold.normal + 0.6);
  assert.equal(w.at, low); assert.ok(w.steps[low].red, 'he landed on it: it turned');
  run(w, FLIP.hold.normal + 1); assert.ok(w.says.includes('burn')); assert.equal(w.at, FOOT);
});

test('one flick is one step: the nearest way to it is meant; a flick in the air waits for the landing; a level one between two is never lost: the red one, else up, never where the boulder is', () => {
  const w = new FlipWall(row(FIVE));
  assert.equal(w.aim(0.95, -0.3), 1, 'askew, and only one step that side');
  hop(w, UL); assert.equal(w.aim(0, -1), 2, 'straight up, with one step up there');
  hop(w, UR); assert.equal(w.at, 2); assert.equal(w.aim(1, 0), 1, 'down right is the only one to that side');
  const m = new FlipWall(row(['# #', ' # ', '# #', ' ^ ']));
  m.flick(...UR); m.step(DT); m.flick(...UL); run(m, 1); assert.equal(m.landed, 2, 'the second waited'); assert.equal(m.at, m.row.steps.findIndex((q) => q.x === 1000 && q.y === 1000 - 2 * FLIP.dy));
  const up = m.row.steps.findIndex((q) => q.x > 1000 && q.y < 1000 - 2 * FLIP.dy), low = m.row.steps.findIndex((q) => q.x > 1000 && q.y > 1000 - 2 * FLIP.dy);
  assert.ok(up >= 0 && low >= 0); m.steps[up].red = m.steps[low].red = true; assert.equal(m.aim(1, 0.05), up); m.steps[up].red = false; assert.equal(m.aim(1, 0.05), low, 'the red one'); m.steps[low].red = false; assert.equal(m.aim(1, 0.05), up);
  m.it = { at: up, phase: 'sits', t: 0, to: up, x: 0, y: 0 }; assert.equal(m.aim(1, 0.05), low, 'not onto the boulder'); m.it = null; assert.notEqual(m.aim(0.9, -0.5), null);
  assert.equal(m.aim(...DR), 1);
});

test('a lean and a flick together are one hop, whichever comes first, of one thumb or two; each alone is one too, a moment later only where it could mean two; two quick hops stay two', () => {
  const got: string[] = []; let torn = true; const q = new FlickPair(() => torn, (x, y) => got.push(`${Math.abs(x) < 0.4 ? '' : x > 0 ? 'r' : 'l'}${Math.abs(y) < 0.4 ? '' : y > 0 ? 'd' : 'u'}`)), wait = (s: number) => { for (let t = 0; t < s - 1e-6; t += DT) q.step(DT); }, take = () => { wait(0.4); return got.splice(0).join(' '); };
  q.hear(1, 0); wait(0.1); q.hear(0, -1); assert.equal(take(), 'ru', 'READ-2\'s own: 0.11 s of lean, and the flick');
  q.hear(0, 1); wait(0.1); q.hear(-1, 0.1); assert.equal(take(), 'ld'); q.hear(0.66, -0.75); wait(0.1); q.hear(1, 0); assert.equal(take(), 'ru', 'the lean comes after');
  q.hear(1, 0); assert.equal(got.length, 0); assert.equal(take(), 'r'); torn = false; q.hear(1, 0); assert.deepEqual(got, ['r'], 'only one step there: at once'); wait(0.1); q.hear(0, -1); assert.equal(take(), 'r');
  q.hear(0.66, -0.75); wait(0.2); q.hear(-0.66, -0.75); assert.equal(take(), 'ru lu'); q.hear(0.66, -0.75); wait(0.1); q.hear(-0.66, 0.75); assert.equal(take(), 'ru ld', 'back the way he came is meant');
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

test('a sloppy thumb on a wall: a tap that slips up to 40 px, whichever way, is nothing or ONE flick that way, never two and never a hole between them; a thumb that rests, creeps or lifts says nothing', () => {
  for (let far = 0; far <= 40; far += 2) for (let d = 0; d < 8; d++) for (const parts of [1, 2, 5, 9]) {
    const got: Array<[number, number]> = [], t = new FlickThumb((x, y) => got.push([x, y])), a = (d * Math.PI) / 4, X = Math.cos(a), Y = Math.sin(a);
    t.down(1, 200, 500); for (let i = 1; i <= parts; i++) t.move(1, 200 + (X * far * i) / parts, 500 + (Y * far * i) / parts); t.up(1);
    assert.equal(got.length, far > FLIP.flick || (far === FLIP.flick && got.length) ? 1 : 0, `${far} px, way ${d}, in ${parts}`); if (got.length) assert.ok(got[0][0] * X + got[0][1] * Y > 0.99);
  }
  const got: number[] = [], t = new FlickThumb(() => got.push(1)); t.down(1, 100, 100); for (let i = 0; i < 90; i++) t.move(1, 100 + Math.sin(i) * 6, 100 + Math.cos(i * 1.7) * 6); t.up(1); assert.equal(got.length, 0);
});

test('all black: the wall is whole, and turns no more; the first hop of the toy\'s second wall matters; a wall nobody can do is refused', () => {
  const w = new FlipWall(row(WALLS95.three));
  hop(w, UR); hop(w, UR); hop(w, DR); run(w, FLIP.whole + 0.1); assert.ok(w.whole);
  hop(w, UL); assert.ok(w.steps.every((q) => !q.red) && w.whole);
  const five = row(WALLS95.five), first = (x: number) => five.steps.findIndex((q) => q.x === 1000 + x * FLIP.dx && q.y === 1000 - FLIP.dy);
  assert.deepEqual([fewest(five, first(-1)), fewest(five, first(1))], [5, 9], 'left first, or right first');
  assert.match(flipFaults(row(['#...', '....', '..#.', '.^..'])).join(), /no way of flicks/);
  assert.match(flipFaults({ ...lastWall95(), out: { x: 0, y: 0 } }).join(), /not one flick from the top of the boulder/);
  for (const [k, pic] of Object.entries(WALLS95)) assert.deepEqual(flipFaults(k === 'shown' ? wall95('shown') : row(pic)), []);
});

test("the colors stay after a miss: from every coloring of every wall it can be done, and nobody can get stuck (SCOUT-W7's tool): the boulder just landed or cold, with the longer stay, with the help; the first with a boulder without the jump too, and where the jump is the lesson no help takes it away", () => {
  let n = 0;
  for (const k of ['hunt', 'jump', 'lead'] as const) for (const cold of [BOULDER.cold, BOULDER.colder]) for (const slow of k === 'lead' ? [false, true] : [false]) {
    const w = tool(k), R = { ...RULES, cold }, cs = colors(w), from = (m: number): Beat[] => (k === 'hunt' ? [0, 1, 2, 3].map((c) => ({ black: m, he: w.start, it: w.enter, clock: 0, cold: c })) : [{ ...begin(w), black: m }]);
    const a = search(w, cs.flatMap(from), R, slow); n += cs.length;
    assert.ok(a.beats.every((d) => d < Infinity) && a.stuck === 0, `${k}, cold ${cold}, slow ${slow}: ${a.beats.filter((d) => d === Infinity).length} beginnings of ${a.beats.length} cannot be done, stuck ${a.stuck}`);
    const no = search(w, k === 'hunt' ? cs.map((m) => from(m)[0]) : from(w.black), { ...R, jumpOn: false }, slow);
    if (k === 'hunt') assert.ok(no.beats.every((d) => d < Infinity), 'without the jump, however he has colored it'); else assert.equal(no.beats[0], Infinity, `${k}: not to be done without the jump`);
  }
  // (the fifth, once two of its steps are stone, or four: whichever they are)
  { const w = tool('lead'), x = w.cells.findIndex((q: { ch: string }) => q.ch === 'x'), of = (m: number) => [...Array(w.cells.length).keys()].filter((i) => (m >> i) & 1).length; let sets = 0;
    for (let m = 0; m <= w.full; m++) { if ((of(m) !== 2 && of(m) !== 4) || m & ((1 << w.start) | (1 << x))) continue; sets++;
      for (const slow of [false, true]) { const a = search(w, [...new Set(colors(w).map((c) => c | m))].map((c) => ({ ...begin(w), black: c })), { ...RULES, cold: BOULDER.colder }, slow, undefined, m); assert.ok(a.beats.every((d) => d < Infinity) && a.stuck === 0, `stone ${m}: stuck ${a.stuck}`); } }
    assert.equal(sets, 15); }
  assert.equal(n, 2 * 128 + 2 * 128 + 4 * 64);
  // (the second wall, with no boulder: from every coloring too)
  const five = row(WALLS95.five), black = (m: number) => five.steps.map((_, i) => i).filter((i) => (m >> i) & 1);
  for (let m = 0; m < 1 << five.steps.length; m++) if (m & (1 << five.start!)) assert.notEqual(fewest({ ...five, black: black(m) }), null, `the second wall, colored ${m}`);
  // (the last one: onto the boulder's back, on the middle step)
  const l = read('..o\n.o.\nS..'); l.enter = l.start; const mid = l.cells.findIndex((q: { r: number }) => q.r === 1), e = search(l, colors(l).map((m) => ({ ...begin(l), black: m })), RULES, false, (s) => s.he === mid && s.it === mid && s.cold > 0);
  assert.ok(e.beats.every((d) => d < Infinity) && e.stuck === 0, `the last: ${e.beats}, stuck ${e.stuck}`);
  assert.deepEqual([RULES.enters, RULES.every, RULES.cold], [BOULDER.enters, BOULDER.every, BOULDER.cold]);
});

test("the first wall with a boulder teaches that it hunts: its first hop is always onto a step that was black, toward him; it is never done before three such hops; the far step's wall is all black but that one, and it is not turned by itself", () => {
  const w = tool('hunt'), b0: Beat = { black: w.black, he: w.start, it: w.enter, clock: 0, cold: 0 }; let level: Beat[] = [b0];
  for (let n = 1; n <= 6; n++) {
    const next = new Map<string, Beat>();
    for (const s of level) for (const to of [...w.his[s.he], ...(n > 1 ? [s.he] : [])]) {
      const q = more(w, s, to, RULES); if (!q) continue;
      if (n === 2) { assert.ok(w.far[q.it][q.he] < w.far[w.enter][q.he], 'toward him'); assert.ok(q.caught || !(q.black & (1 << q.it)), 'and red again'); }
      if (!q.caught) { assert.notEqual(q.black, w.full, `done after ${n} beats`); next.set(JSON.stringify(q), q); }
    }
    level = [...next.values()];
  }
  const l = tool('lead'), x = l.cells.findIndex((q: { ch: string }) => q.ch === 'x'); assert.equal(l.black, l.full & ~(1 << x));
  let first = Infinity, at: Beat[] = [begin(l)]; at[0].black = l.black;
  for (let n = 1; n < 14 && first === Infinity; n++) { const next = new Map<string, Beat>(); for (const s of at) for (const to of [...l.his[s.he], s.he]) { const q = more(l, s, to, RULES); if (!q || q.caught) continue; if (q.black & (1 << x)) first = Math.min(first, n); next.set(JSON.stringify(q), q); } at = [...next.values()]; }
  assert.ok(first >= 6, `the far step can turn after ${first} beats`);
});

test('the boulder as it runs is the boulder of the tool: 150 plays by chance on each wall, beat by beat, the longer stay and the help too: the same steps black, it on the same step, him caught at the same beat', () => {
  let seed = 5, beats = 0, caught = 0, cold = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const [k, help] of [['hunt', 0], ['hunt', 1], ['hunt', 3], ['jump', 0], ['lead', 0], ['jump', 1], ['lead', 1], ['lead', 2], ['lead', 4]] as const) {
    const R = { ...RULES, cold: (help === 1 || help === 4) && k !== 'lead' ? BOULDER.colder : BOULDER.cold }, w = tool(k), c0 = w.cells[w.start];
    for (let p = 0; p < 150; p++) {
      const f = new FlipWall(help === 1 ? { ...wall95(k), eases: undefined } : wall95(k)), S = f.row.steps;
      const mine: number[] = w.cells.map((q: { r: number; c: number; ch: string }) => S.findIndex((a, i) => Math.abs(a.x - (q.c - c0.c) * FLIP.dx) < 1 && Math.round((a.y - (f.row.far?.includes(i) ? 78 : 0)) / FLIP.dy) === q.r - c0.r));
      const one = (f.row.eases?.[1] ?? 1) - 1; /* (one of its helps, not yet the second) */ f.tries = help === 1 ? BOULDER.tries : help === 4 ? one : 0; f.knows = help === 3; const dt = f.beatS / 24; /* (its beats are longer for who has lost here) */
      let s: Beat = { ...begin(w), black: w.black }, hard = 0;
      if (help === 4) { f.tries = one; f.again(); w.cells.forEach((_: unknown, i: number) => { if (f.steps[mine[i]].hard) hard |= 1 << i; }); assert.equal(f.steps.filter((q) => q.hard).length, 2); f.again(); assert.equal(f.steps.filter((q) => q.hard).length, 2, 'two, and not two more each time'); }
      // (that one is there before he begins, and the lizard has been on it; or he knows, and its landing has turned its step)
      if (k === 'hunt') { run(f, 4); assert.equal(f.it!.phase, 'sits'); s.it = w.enter; if (f.knows) s.black &= ~(1 << w.enter); }
      for (let n = 0; n < 40; n++) {
        const opts: number[] = [...w.his[s.he], ...(n && ((s.black | w.holds) >> s.he) & 1 && rnd() < 0.3 ? [s.he] : [])], to = opts[Math.floor(rnd() * opts.length)], was = s;
        s = stone(more(w, s, to, R, help === 2), hard)!; if (help === 2) f.asked = BOULDER.asks;
        // (he stands where it comes down: the tool counts whole beats there, the game does not wait for them)
        if (was.it < 0 && was.clock + 1 >= RULES.enters && s.he === w.enter) break;
        if (to !== was.he) f.flick((w.cells[to].c - w.cells[was.he].c) * FLIP.dx, (w.cells[to].r - w.cells[was.he].r) * FLIP.dy);
        f.says.length = 0;
        let c = false; for (let i = 0; i < (n ? 24 : 26) && !c; i++) { Object.assign(f, { idle: 0, here: 0, ...(help === 2 ? {} : { asked: 0 }) }); /* (who has lost twice and STANDS is spared, and a wall helps with time: they have their own tests below; here it is only the longer sleep) */ f.step(dt); c = f.says.includes('caught'); }
        beats++;
        // (all black before it lands again: done, and it never lands)
        if (!c && !f.reds) break;
        assert.equal(c, !!s.caught, `${k} ${help}, play ${p}, beat ${n + 1}: caught`);
        if (c) { caught++; break; }
        if (s.cold) cold++;
        const it = !f.it || f.it.phase === 'away' || f.it.phase === 'drop' ? -1 : mine.indexOf(f.it.phase === 'leap' ? f.it.to : f.it.at);
        assert.deepEqual([w.cells.map((_: unknown, i: number) => +!f.steps[mine[i]].red).join(''), mine.indexOf(f.at), it], [w.cells.map((_: unknown, i: number) => (s.black >> i) & 1).join(''), s.he, s.it], `${k} ${help}, play ${p}, beat ${n + 1}`);
      }
    }
  }
  assert.ok(beats > 3000 && caught > 100 && cold > 500, `${beats} beats, ${caught} caught, ${cold} with it cold`);
});

test('two boulders: from every coloring it can be done, nobody gets stuck, and most of a child\'s hands need them to meet; as they run they are the tool\'s, beat by beat; where they meet they sleep for good', async () => {
  const T = await import('../../tools/engine/flipwall2.mjs' as string), w = T.prep(read(WALLS95.two.map((l) => l.replace('2', 'o')).join('\n'))), o = { p: w.enter, q: w.cells.findIndex((q: { r: number; c: number }) => q.r === 0 && q.c === 6), hits: 1 };
  const a = T.solve(w, colors(w).map((m) => T.from(w, m)), o); assert.ok(a.stuck === 0 && a.d.every((d: number) => d < Infinity));
  assert.ok(T.play(w, o, 500, { jumps: 0 }).never < 0.02 && T.play(w, { ...o, hits: 0 }, 500, { jumps: 0 }).never > 0.3, 'the meeting is what it is about');
  let seed = 9, beats = 0, caught = 0, met = 0, cold = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let p = 0; p < 1200; p++) {
    const f = new FlipWall(wall95('two')), dt = f.beatS / 24, S = f.row.steps, c0 = w.cells[w.start], mine: number[] = w.cells.map((q: { r: number; c: number }) => S.findIndex((a) => Math.abs(a.x - (q.c - c0.c) * FLIP.dx) < 1 && Math.round(a.y / FLIP.dy) === q.r - c0.r));
    let s = T.from(w);
    for (let n = 0; n < 40; n++) {
      const opts: number[] = [...w.his[s.he], ...(n && (s.black >> s.he) & 1 && rnd() < 0.3 ? [s.he] : [])], to = opts[Math.floor(rnd() * opts.length)], was = s;
      s = T.beat(w, s, to, o);
      if (was.a < 0 && was.clock + 1 >= 2 && (s.he === o.p || s.he === o.q)) break;
      if (to !== was.he) f.flick((w.cells[to].c - w.cells[was.he].c) * FLIP.dx, (w.cells[to].r - w.cells[was.he].r) * FLIP.dy);
      f.says.length = 0; let c = false; for (let i = 0; i < (n ? 24 : 26) && !c; i++) { Object.assign(f, { here: 0 }); /* (a wall helps with time: its own test, below) */ f.step(dt); c = f.says.includes('caught'); }
      beats++; if (!c && !f.reds) break;
      assert.equal(c, !!s.caught, `play ${p}, beat ${n + 1}: caught`); if (c) { caught++; break; }
      const at = (it: FlipWall['it']) => (!it || it.phase === 'away' || it.phase === 'drop' ? -1 : mine.indexOf(it.phase === 'leap' ? it.to : it.at)); if (s.ca || s.cb) cold++;
      assert.deepEqual([w.cells.map((_: unknown, i: number) => +!f.steps[mine[i]].red).join(''), mine.indexOf(f.at), at(f.it), at(f.mate), !!f.it?.met], [w.cells.map((_: unknown, i: number) => (s.black >> i) & 1).join(''), s.he, s.a, s.b, !!s.sl], `play ${p}, beat ${n + 1}`);
      if (s.sl && !was.sl) { met++; assert.equal(f.it!.at, f.mate!.at); }
    }
  }
  assert.ok(beats > 2000 && caught > 60 && met > 100 && cold > 200, `${beats} beats, ${caught} caught, ${met} met, ${cold} cold`);
});

test('he jumps on it: its step is black, it is cold and still, and he stands higher; it wakes when he is off; caught, he begins this wall again with every color as it was; after three misses it stays cold longer', () => {
  const w = new FlipWall(lastWall95()), until = (f: () => boolean, s = 6) => { for (let t = 0; t < s && !f(); t += DT) w.step(DT); assert.ok(f()); };
  hop(w, UR); hop(w, UR); assert.equal(w.at, 2); assert.equal(w.aim(-1, -1.2), null, 'the ledge is out of reach');
  assert.ok(w.row.out!.y <= w.row.steps[1].y - 2 * FLIP.dy, 'and hangs two steps over it');
  until(() => w.it?.phase === 'sits' && w.it.at === 1);
  hop(w, DL); assert.ok(w.onIt && !w.steps[1].red); assert.equal(w.y, w.row.steps[1].y - BOULDER.top);
  hop(w, UL, 0.5); assert.equal(w.at, OUT); assert.ok(w.says.includes('up'));
  const c = new FlipWall(wall95('jump')), reds = () => c.steps.map((q) => +q.red).join('');
  hop(c, UL); let was = reds(); for (let t = 0; t < 20 && !c.says.includes('caught'); t += DT) { if (c.it?.phase !== 'cold') was = reds(); c.step(DT); }
  assert.ok(c.says.includes('caught') && c.why && c.it?.phase === 'sits' && c.it.at === c.at, 'who came down on him sits there and is seen'); run(c, WHY.s + 0.1); assert.ok(!c.why && c.at === c.row.start && c.tries === 1); assert.equal(reds(), was); assert.ok(was.split('0').length > 2 && !c.steps[c.row.start!].red, 'not all red again');
  assert.equal(c.coldFor, 3); c.tries = 3; assert.equal(c.coldFor, 5);
  // (over the lava the same; and his first step is hard again, whatever he left it)
  const f = new FlipWall(wall95('five')); hop(f, UL); hop(f, DR); hop(f, UL); hop(f, DR); assert.equal(f.at, f.row.start); const left = f.steps.map((q) => +q.red);
  hop(f, UR); run(f, 0.1); hop(f, UL); hop(f, DR); run(f, 3); assert.ok(f.says.includes('burn')); run(f, WHY.burnt); assert.ok(!f.why && !f.steps[f.row.start!].red && f.at === f.row.start); assert.equal(left.length, 6);
});

test('a hop he cannot make he tries, and shakes his head; the next flick is heard at once; it costs him nothing', () => {
  const w = new FlipWall(wall95('lead')); w.flick(0.4, 0.9); assert.ok(w.nope && w.at === w.row.start && w.says.includes('no'));
  run(w, FLIP.nope.tries + FLIP.nope.shakes + 0.1); assert.equal(w.nope, null); assert.equal(w.landed, 0); assert.equal(w.it!.t, 0, 'the boulder waits still');
  w.flick(0.4, 0.9); w.step(DT); w.flick(...UR); assert.ok(w.hop && !w.nope);
});

test('he stands where it comes down: it hangs over him, never in him, and falls when he goes', () => {
  const w = new FlipWall(wall95('jump')), B = w.row.boulder!, S = w.row.steps, to = (i: number) => { const a = w.place(w.at); w.flick(S[i].x - a.x, S[i].y - a.y); run(w, 0.32); };
  const mid = S.findIndex((q) => Math.abs(q.x - (S[B].x + S[w.row.start!].x) / 2) < 1 && q.y < S[B].y); to(mid); to(B); assert.equal(w.at, B);
  for (let t = 0; t < 5; t += DT) { w.step(DT); assert.ok(w.it!.y <= S[B].y - BOULDER.hangs + 1e-6 || w.at !== B); if (w.steps[B].red) w.steps[B].heat = 0; }
  assert.ok(w.it!.hangs && !w.says.includes('caught')); w.flick(...UL); assert.ok(w.hop); run(w, 0.4); assert.equal(String(w.it!.phase), 'sits');
});

test("nobody has to guess that he may jump on it: as the wall is there the lizard does it, from where he cannot come; the boulder waits for his first hop; he may be first; once is enough; Dot's line is the next wall's", () => {
  const r = wall95('hunt'), q = r.show!; for (const p of r.steps) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > 110, 'no step is a hop from its ledge');
  const w = new FlipWall(r), until = (f: () => boolean, s = 8) => { let t = 0; for (; t < s && !f(); t += DT) w.step(DT); assert.ok(f()); return t; };
  assert.ok(until(() => w.lizard!.phase === 'on') < 1.5); assert.ok(w.it!.phase === 'cold' && !w.steps[w.it!.at].red && w.it!.at === r.boulder && !w.knows);
  until(() => w.lizard!.phase === 'home'); run(w, 6); assert.ok(String(w.it!.phase) === 'sits' && w.it!.at === r.boulder && w.lizard!.x === q.x, 'home, and the boulder is awake, and waits');
  hop(w, UL); until(() => w.it!.at !== r.boulder); assert.ok(w.steps[w.it!.at].red);
  const m = new FlipWall(r); m.knows = true; run(m, 4); assert.ok(!m.says.includes('shows') && m.it!.phase === 'sits', 'he knows: nobody shows him');
  assert.equal(wall95('jump').tell?.after, 2); assert.equal(wall95('hunt').tell, undefined);
});

test('where he has to wait for it he may: the outermost steps of the fifth wall hold him red too, as long as he likes; they turn like any other', () => {
  const r = wall95('lead'), X = r.steps.map((q) => q.x), left = X.indexOf(Math.min(...X)); assert.equal(r.holds!.length, 2); assert.ok(!r.holds!.some((i) => r.far!.includes(i) || i === r.start));
  const w = new FlipWall(r), low = r.steps.findIndex((q, i) => q.x === (X[left] + X[r.start!]) / 2 && !r.far!.includes(i)); w.it = null;
  const go = (i: number) => { const a = w.place(w.at), b = r.steps[i]; w.flick(b.x - a.x, b.y - a.y); run(w, FLIP.hop + 0.05); assert.equal(w.at, i); };
  go(low); go(left); assert.ok(w.steps[left].red); run(w, 9); assert.equal(w.at, left); assert.equal(w.steps[left].heat, 0);
  go(low); go(left); assert.ok(!w.steps[left].red, 'landed on again: black'); go(low); run(w, 2.5); assert.ok(w.steps[low].red ? w.sank === 1 : w.sank === 0);
});

test('a far step not turned for 40 s: beside it the boulder stays a beat longer, and looks at it first', () => {
  const w = new FlipWall(wall95('lead')), far = w.row.far![0];
  hop(w, UR); for (let t = 0; t < 6 && w.it!.phase !== 'sits'; t += DT) w.step(DT);
  const by = boulderNext(w.row)[far]; assert.ok(by.length > 0); assert.equal(w.every(by[0]), 2);
  w.asked = BOULDER.asks; for (let i = 0; i < w.steps.length; i++) assert.equal(w.every(i), by.includes(i) ? 3 : 2);
  Object.assign(w.it!, { at: by[0], phase: 'sits', t: 0.1 }); assert.equal(w.eyes, far); w.it!.t = w.beatS + 0.1; assert.equal(w.eyes, w.aims);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: the toy on the real engine: his thumb is the wall's from the first foot to the end, all black lifts him to the next, the lava comes after; the first miss by a step that lets go is free, the next a heart, and this wall again; the end ends it`, () => {
  setDifficulty(s); DIRECT_LEVELS[LAVA_TOY] = { id: LAVA_TOY, layouts: [{ normal: lavaToyLayout('normal', 'last'), easy: lavaToyLayout('easy', 'last') }] };
  try {
    withFixtureConfig(threadFixtureLevel(LAVA_TOY), () => {
      const r = new RealPlay(LAVA_TOY, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; input: { thumbs: unknown } }, f = e.pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece;
      for (let i = 0; i < 300 && !f.on; i++) r.frame({ right: true });
      assert.ok(f.on && e.input.thumbs === f.thumb);
      const wait = (g: () => boolean, n = 400) => { for (let i = 0; i < n && !g(); i++) r.frame({}); assert.ok(g()); }, go = (d: readonly [number, number]) => { f.wall.flick(...d); r.frame({}); wait(() => f.wall.still || f.k > 0, 30); };
      go(UR); go(UR); go(DR); const y = r.p.y, lava = f.lava;
      wait(() => f.k === 1 && f.wall.still); assert.ok(r.p.y < y - 100 && f.lava < lava - 30, 'up, and the lava after him');
      assert.equal(f.lava, f.wall.row.bed); assert.ok(e.input.thumbs === f.thumb);
      const at = f.wall.place(f.wall.row.start!);
      (r as unknown as { safe: boolean }).safe = false; r.p.invincibleTimer = 0; const h0 = r.p.hp;
      const on = (d: readonly [number, number]) => { f.wall.flick(d[0], d[1]); r.frame({}); wait(() => f.wall.still, 30); }; on(UR); on(UR); on(DL); wait(() => f.log.some((q) => q.what === 'burn')); assert.ok(f.log.findIndex((q) => q.what === 'warns') >= 0 && f.log.findIndex((q) => q.what === 'warns') < f.log.findIndex((q) => q.what === 'burn'), 'warned');
      // (the first one that lets go under him costs nothing: there he learns it. The next does)
      for (let i = 0; i < 40; i++) r.frame({}); assert.equal(r.p.hp, h0, 'the first costs nothing'); f.wall.fall = { v: 0, y: f.wall.row.bed, to: null }; wait(() => f.log.filter((q) => q.what === 'burn').length > 1); for (let i = 0; i < 24; i++) { r.frame({}); } assert.ok(Math.abs(r.p.x - at.x) < 1 && Math.abs(r.p.y - at.y) < 1 && f.on && f.k === 1, 'this wall again');
      assert.ok(r.p.hp < h0, `it costs a heart: ${h0}, ${r.p.hp}`);
      for (let i = 0; i < 40; i++) r.frame({});
      on(UR); on(UR); on(DL); on(UR); assert.ok(!f.wall.steps[2].red); wait(() => f.wall.it?.phase === 'sits' && f.wall.it.at === 1); go(DL); go(UL);
      wait(() => !Number.isNaN(f.over)); assert.ok(!f.ends());
      // (who hunted him comes up once more, and goes to sleep beside him; it costs him nothing)
      const h1 = r.p.hp, out = f.wall.row.out!; wait(() => f.wall.it!.y === out.y && f.wall.it!.phase === 'cold'); assert.ok(f.wall.it!.x - r.p.x > BOULDER.r + 20 && f.lava < f.walls[0].row.bed && r.p.hp === h1, 'beside him, before the lava goes');
      wait(() => f.ends()); assert.ok(f.lava > f.walls[0].row.bed, 'the lava is gone from the whole road');
    });
  } finally { delete DIRECT_LEVELS[LAVA_TOY]; setDifficulty('normal'); }
});

test('the last wall costs nobody a heart by the boulder: it comes down on the step under the way out, behind him, and sits there till he is on its back, however long he looks at it, on any step', () => {
  for (const easy of [false, true]) for (const where of [0, 2]) {
    const w = new FlipWall(lastWall95(), easy), mid = w.row.short!; assert.equal(w.row.boulder, mid);
    hop(w, UR); hop(w, where ? UR : DL); if (w.steps[w.at].red) { hop(w, UR); hop(w, DL); }
    for (let t = 0; t < 30; t += DT) w.step(DT);
    assert.deepEqual([w.it!.at, w.it!.phase, w.at, w.tries], [mid, 'sits', where, 0], 'it waits for him');
    hop(w, where ? DL : UR); assert.ok(w.onIt); hop(w, UL, 0.5); assert.equal(w.at, OUT);
  }
});

test('HELP by misses: who has lost at a wall has it not come down on him while he stands; twice, and its beats are slower, its holds longer; when he moves again he has the best part of a second first', () => {
  for (const k of ['hunt', 'jump', 'two'] as const) for (const easy of [false, true]) {
    const stands = (tries: number) => { const w = new FlipWall(wall95(k), easy); w.tries = tries; w.again(); const d = k === 'hunt' ? UL : UR; w.flick(d[0], d[1]); run(w, 0.4); const at = w.at; w.steps[at].hard = true; w.steps[at].red = false; run(w, 40); return { w, at }; };
    const fresh = new FlipWall(wall95(k), easy), { w, at } = stands(2); assert.ok(w.beatS >= fresh.beatS * 1.4); assert.equal(w.hold, fresh.hold, 'a red step holds as long as ever'); assert.deepEqual([w.at, w.tries], [at, 2], `${k}: he stood there`);
    for (const q of [w.it, w.mate]) if (q?.phase === 'sits' && w.aimOf(q) === at) assert.ok(BOULDER.every * w.beatS - q.t >= BOULDER.dares.again + BOULDER.leap - 1e-6);
    assert.ok(stands(0).w.says.includes('caught'), `${k}: the first time it does come`); { const o = stands(1); assert.deepEqual([o.w.at, o.w.tries], [o.at, 1], `${k}: not the second`); }
  }
});

test('A RED STEP HOLDS THE SAME TIME, ALWAYS: after no loss and after many, on every wall; and the lump sleeps no longer for who has lost where it has a step to turn', () => {
  for (const easy of [false, true]) for (const lost of [0, 1, 2, 5, 9]) for (const k of ['five', 'peak', 'hunt', 'jump', 'shown', 'lead', 'two', 'nap'] as const) {
    const w = new FlipWall({ ...wall95(k), boulder: undefined, boulder2: undefined, naps: undefined, eases: undefined }, easy); w.tries = w.burned = lost; const i = flipNext(w.row, w.at)[0]; w.steps[i].red = false; w.steps[i].hard = w.steps[i].keeps = false; if (w.steps[i].holds) continue;
    // (he hops on a black one, and stands and looks: red under him, a second's warning, always the same, and then it goes)
    w.flick(w.row.steps[i].x - w.x, w.row.steps[i].y - w.y); let t = 0, warns = NaN, sinks = NaN; for (; t < 8 && Number.isNaN(sinks); t += DT) { w.step(DT); if (w.at === i && w.still && w.steps[i].heat === 0) t = 0; const s = w.says.splice(0); if (s.includes('warns')) warns = t; if (s.includes('sink')) sinks = t; }
    assert.ok(Math.abs(sinks - warns - FLIP.warns) < 2 * DT, `${k}, ${lost} lost: warned ${(sinks - warns).toFixed(2)} s before`); assert.ok(Math.abs(sinks - (easy ? FLIP.hold.easy : FLIP.hold.normal)) < 3 * DT, `${k}: ${sinks.toFixed(2)}`);
  }
  // (and within that second a flick still goes)
  { const w = new FlipWall(wall95('five')); const i = flipNext(w.row, w.at)[0]; w.steps[i].red = false; w.flick(w.row.steps[i].x - w.x, w.row.steps[i].y - w.y); run(w, FLIP.hop + w.hold - 0.1); assert.equal(w.at, i); assert.ok(warned(w.steps[i], w.hold) > 0.8); const j = flipNext(w.row, i).find((k) => k >= 0 && k !== i)!; w.flick(w.row.steps[j].x - w.x, w.row.steps[j].y - w.y); run(w, 0.5); assert.equal(w.at, j); assert.equal(w.sank, 0); }
  const l = new FlipWall(wall95('lead')), j = new FlipWall(wall95('jump')); l.tries = j.tries = BOULDER.tries; assert.equal(l.coldFor, BOULDER.cold); assert.equal(j.coldFor, BOULDER.colder);
});
test('LOOKING COSTS NOTHING: at the start of every wall he may stand as long as he likes, and after a loss too; whatever red step he lands on holds him, black; and a fall never finishes a wall', () => {
  for (const easy of [false, true]) for (const k of Object.keys(WALLS95) as Array<keyof typeof WALLS95>) {
    const row = k === 'three' ? { ...wallOf(WALLS95.three, 0, 0), bed: 0 } : wall95(k), w = new FlipWall({ ...row, boulder: undefined, boulder2: undefined, naps: undefined, show: undefined }, easy); run(w, 30); assert.equal(w.sank, 0, k); w.again(); run(w, 30); assert.equal(w.sank, 0, k);
    for (const i of flipNext(w.row, w.at)) if (i >= 0 && w.steps[i].red) { const q = new FlipWall(w.row, easy); q.flick(q.row.steps[i].x - q.x, q.row.steps[i].y - q.y); run(q, 20); if (q.at === i) assert.equal(q.sank, 0, `${k} ${i}`); }
    if (row.start === undefined) continue;
    // (only his own first step is red as he falls: he has one hop to make, not none)
    const f = new FlipWall(row, easy); for (const s of f.steps) s.red = false; f.steps[row.start].red = true; f.tries = 9; f.again(); run(f, 2); assert.ok(!f.whole, `${k}: finished by a fall`);
  }
});
test('WAITING: he stands still, safe, two hops or more from the lump, and it is not coming at him: then it need not dawdle; never where it could hurt him, and never on a wall that has no step for it alone', () => {
  const w = new FlipWall(wall95('shown')); hop(w, UR); hop(w, DL); hop(w, UL); let brisk = 0, all = 0; for (let t = 0; t < 12 && !w.whole; t += DT) { all++; if (w.waiting) { brisk++; assert.ok(w.still && !w.steps[w.at].red); for (const q of [w.it!]) assert.ok(q.phase !== 'leap' || q.to !== w.at); } w.step(DT); } assert.ok(w.whole && brisk > all / 3, `${brisk} of ${all}`);
  const near = new FlipWall(wall95('shown')); hop(near, UR); run(near, 4); assert.equal(near.waiting, false, 'where it comes at him'); for (const k of ['hunt', 'jump', 'two'] as const) { const q = new FlipWall(wall95(k)); hop(q, UL); q.steps[q.at].red = false; run(q, 1); assert.equal(q.waiting, false, k); }
});
test('A FLICK GOES DOWN TOO: the first wall is laid so that its last step lies slantwise below him and is the only one left; there Dot has a word, and again after 6 s; where a red step lies over him too she says nothing, nor when he has gone down', () => {
  const r = { ...wallOf(WALLS95.three, 0, 0), bed: 0, slant: 'x' } as FlipRow; for (const k of ['three', 'five'] as const) if (k === 'five') assert.ok(wall95(k).slant!.split(' ').length <= 8);
  const w = new FlipWall(r); run(w, 2); assert.equal(w.downFor, 0, 'at its foot: up'); hop(w, UR); run(w, 1); assert.equal(w.downFor, 0); hop(w, UR); assert.equal(w.reds, 1); run(w, SLANT.first + 0.1); assert.ok(w.downFor > SLANT.first && w.downFor < SLANT.again); run(w, SLANT.again); assert.ok(w.downFor > SLANT.again);
  for (const d of [DR, [1, 0.1], [0.5, 0.9]] as const) { const q = new FlipWall(r); hop(q, UR); hop(q, UR); hop(q, d); assert.equal(q.reds, 0, `${d}`); } hop(w, DR); run(w, 0.5); assert.ok(w.whole); assert.equal(w.downFor, 0);
  assert.equal(new FlipWall({ ...r, slant: undefined }).downFor, 0);
});
test("Easy's eighth wall: the second lump lies asleep where a child's first hop goes, black under it, and never wakes; he may stand on it; the first comes and lies down beside it; whatever he does it ends, and it costs a child less than Normal's", () => {
  const R = wall95('nap'), m = R.boulder2!, S = R.steps[R.start!]; assert.deepEqual(flipFaults(R), []); assert.ok(Math.abs(Math.abs(R.steps[m].x - S.x) - FLIP.dx) < 1 && R.steps[m].y === S.y - FLIP.dy, 'one hop up from where he begins');
  const w = new FlipWall(R, true); assert.deepEqual([w.mate!.phase, w.steps[m].red], ['cold', false]); hop(w, UR); assert.equal(w.at, m); assert.ok(w.onIt && !w.steps[m].red); run(w, 60); assert.ok(w.mate!.phase === 'cold' || w.whole);
  const play = (k: 'nap' | 'two') => { let lost = 0; for (let n = 0; n < 150; n++) { let seed = 11 + 7919 * n, t = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), q = new FlipWall(wall95(k), true); for (; t < 240 && !q.whole; t += DT) { if (q.still && rnd() < 0.05) q.flick(rnd() - 0.5, rnd() - 0.5); q.step(DT); } assert.ok(q.whole, `${k}, play ${n}`); lost += q.tries; } return lost; };
  assert.ok(play('nap') < 0.75 * play('two'));
});
test('he stands under it and stays: after five seconds Dot has a word for him, once; not where nothing hangs', () => {
  const w = new FlipWall(wall95('shown')), b = w.row.boulder!; w.at = b; w.x = w.row.steps[b].x; w.y = w.row.steps[b].y; w.steps[b].red = false; w.it!.t = 1e-6; run(w, 4); assert.equal(w.it!.hangs, true); assert.ok(w.hung < BOULDER.word); run(w, 4); assert.ok(w.hung > BOULDER.word); assert.ok(w.row.hung!.split(' ').length <= 8); w.flick(...UL); run(w, 0.5); assert.equal(w.hung, 0); assert.equal(wall95('five').hung, undefined);
});
test('it always ends: every other step is stone by now, and he only jumps on the lump again and again; it goes to its step for him all the same, soon', () => {
  for (const k of ['shown', 'lead'] as const) for (const easy of [false, true]) for (let n = 0; n < 40; n++) {
    let seed = 11 + 7919 * n, t = 0, act = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), w = new FlipWall(wall95(k), easy); w.tries = 3; w.again();
    for (; t < 150 && !w.whole; t += DT) { if (w.still && t > act) { const it = w.it, o = flipNext(w.row, w.at).filter((i) => w.steps[i].there), back = o.find((i) => it?.at === i && it.phase === 'sits'), i = back ?? o[Math.floor(rnd() * o.length)]; if (i !== undefined) { const q = w.row.steps[i]; w.flick(q.x - w.x, Math.sign(q.y - w.y) * 72); act = t + 0.35 + rnd() * 0.3; } } w.step(DT); }
    assert.ok(w.whole, `${k}, ${easy ? 'Easy' : 'Normal'}, play ${n}: ${w.steps.map((q) => (q.hard ? 's' : q.red ? 'R' : 'b')).join('')}`);
  }
});
test('HELP by time: a wall that has gone on too long turns to stone two by two, never under anybody; and a far step not turned for long is where the boulder goes by itself: whatever he does, it ends', () => {
  let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const k of ['lead', 'two'] as const) for (const easy of [false, true]) for (let n = 0; n < 60; n++) {
    const w = new FlipWall(wall95(k), easy); let t = 0; for (; t < 240 && !w.whole; t += DT) { if (w.still && rnd() < 0.05) w.flick(rnd() - 0.5, rnd() - 0.5); w.step(DT); }
    assert.ok(w.whole, `${k}, play ${n}: not after ${t.toFixed(0)} s, lost ${w.tries}, ${w.steps.map((q) => (q.hard ? 's' : q.red ? 'R' : 'b')).join('')}`);
  }
});

test('the wall that shows asks for one choice: he stands to the left, and what comes after him turns the one he cannot; he stands to the right, and it comes at him and undoes that step. The first time costs no heart: it sits on the stone and looks after him', () => {
  const R = wall95('shown'), low = R.far![0], B = R.steps[R.boulder!], left = R.steps.findIndex((q) => q.x < B.x - 130 && q.y < B.y), right = R.steps.findIndex((q) => q.x === B.x - FLIP.dx && q.y < B.y); assert.equal(R.steps.length, 5); assert.deepEqual([...R.keeps!].sort(), R.steps.map((_, i) => i).filter((i) => i !== low && i !== right)); assert.deepEqual(flipFaults(R), []);
  for (const easy of [false, true]) {
    const a = new FlipWall(R, easy); hop(a, UR); hop(a, DL); hop(a, UL); assert.equal(a.at, left); let t = 0; for (; t < 30 && !a.whole; t += DT) a.step(DT); assert.ok(a.whole && !a.tries, 'to the left: done'); assert.ok(t < 8 * a.beatS, `${t}`);
    const b = new FlipWall(R, easy); hop(b, UL); hop(b, DR); hop(b, UR); assert.equal(b.at, right); assert.equal(b.steps[right].red, false); for (t = 0; t < 30 && !b.tries; t += DT) b.step(DT);
    assert.deepEqual([b.tries, b.spared, b.steps[right].red, b.still, b.it!.at, b.it!.phase], [1, true, true, false, right, 'sits'], 'to the right: undone, and it is seen'); assert.ok(b.it!.look); b.flick(...UL); assert.equal(b.next, null, 'nothing he does is heard yet');
    run(b, WHY.back + 0.1); assert.deepEqual([b.x, b.y], [b.row.foot.x, b.row.foot.y], 'he is at his first step, and it still sits there'); assert.equal(b.it!.at, right); run(b, WHY.s); assert.ok(b.still && b.at === R.start && b.it!.phase === 'away' && b.it!.look === undefined, 'and he may go on');
    b.tries = 2; assert.equal(b.spared, false, 'the next one costs');
    // (whatever he does there, it ends)
    let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); for (let n = 0; n < 100; n++) { const w = new FlipWall(R, easy); for (t = 0; t < 240 && !w.whole; t += DT) { if (w.still && rnd() < 0.05) w.flick(rnd() - 0.5, rnd() - 0.5); w.step(DT); } assert.ok(w.whole, `play ${n}: lost ${w.tries}`); }
  }
});
test('the wall of the lure: its first loss costs no heart, by the boulder or by a step that sinks; after the second Dot says it in eight words, though he has jumped on it already', () => {
  const r = wall95('lead'); assert.equal(r.free, 1); assert.deepEqual([r.tell!.after, r.tell!.still], [2, true]); assert.ok(r.tell!.say.split(' ').length <= 8); for (const k of ['hunt', 'shown', 'lead', 'two'] as const) assert.equal(wall95(k).free, 1, `${k}: something new there, and its first loss costs no heart (the lead, 12-30: a child lost two at the fourth wall and two at the eighth)`); for (const k of ['jump', 'five', 'peak', 'nap'] as const) assert.equal(wall95(k).free, undefined, k);
  const w = new FlipWall(r); w.tries = 1; assert.ok(w.spared); w.tries = 2; assert.ok(!w.spared); const h = new FlipWall(wall95('hunt')); h.tries = 1; assert.equal(h.spared, true); h.tries = 2; assert.equal(h.spared, false); const j = new FlipWall(wall95('jump')); assert.equal(j.spared, true); j.tries = 1; assert.equal(j.spared, false);
});
