/**
 * 7-8, the tower where you go one way and he goes the other: what must stay true of it, whatever is changed (DIRECT-56). The way up is read off the data on both settings; the engine is asked at the
 * places where a wrong number would hurt somebody: up without the stone, a window that has shut, a life lost.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALBUM, CROSSINGS, FLIGHTS, footOf, HARD, LAST, layout78, LEVEL_78, LINE_78, ROOM, SHAFT, STAIR, TOP, TOWER78, towerRow, type Flight, type Ledge } from './direct/level78.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { keepThanks } from './friendThanked.ts';
import { memStorage, withLocalStorage } from './saveFill.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { waysFaults } from './twoWays.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import type { WaysPiece } from './pieces/waysPiece.ts';

const SETTINGS = ['normal', 'easy'] as const, X = (n: number) => TOWER78.x0 + n, Y = (h: number) => TOWER78.foot - h;
/** no hold after the last ledge nearer than this: his feet come 168 up on Normal and 188 on Easy, and with his hands on the lip he gets a little further (200 was too little, 12-23) */
const OUT_OF_REACH = 210;
const ledges = (f: Flight, easy: boolean): Ledge[] => f.ledges.filter((q) => easy || !q.easy);
/** the first hold over the stone */
const over = (f: Flight): number => Math.min(f.high, ...(f.then ?? []).map((q) => q.up));
const play = <T>(easy: boolean, fn: (sim: RealPlay, w: WaysPiece) => T): T => { setDifficulty(easy ? 'easy' : 'normal'); try { const sim = new RealPlay('7-8', 1); sim.safe = false; return fn(sim, (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ways') as unknown as WaysPiece); } finally { setDifficulty('normal'); } };

test('the rows have no fault, and the game plays this level under its own name', () => {
  for (const s of SETTINGS) assert.deepEqual(waysFaults(towerRow(s)), [], s);
  assert.equal(DIRECT_LEVELS['7-8'], LEVEL_78);
});

/** what is wrong with the flights, in words */
function flightFaults(all: readonly Flight[], easy: boolean): string[] {
  return all.flatMap((f, i) => {
    const l = ledges(f, easy), last = l[l.length - 1].up, bad: string[] = [], at = `flight ${i + 1}`;
    if (over(f) - last < OUT_OF_REACH) bad.push(`${at}: from its last ledge the next hold is ${over(f) - last} up: he needs no stone`);
    let from = Math.max(0, f.spot ?? 0); for (const q of [...l.map((k) => k.up), f.out, ...(f.then ?? []).filter((k) => !k.wrong).map((k) => k.up), f.high]) { if (q - from > 150) bad.push(`${at}: a step of ${q - from}`); from = q; }
    return bad;
  });
}
test('every flight: up by its stone alone, and no step over 150', () => {
  for (const easy of [false, true]) assert.deepEqual(flightFaults(FLIGHTS, easy), []);
  assert.ok([LAST, ...STAIR.map((q) => LAST + q.up), TOP].every((h, i, a) => !i || h - a[i - 1] <= 105), 'the last stair asks nothing');
});
test('planted: a floor laid 25 lower, as storey 6 had it, and a step too high are both named', () => {
  const low = FLIGHTS.map((f, i) => (i === 9 ? { ...f, high: 350 } : f)), high = FLIGHTS.map((f, i) => (i === 2 ? { ...f, ledges: [{ ...f.ledges[0], up: 155 }] } : f));
  assert.match(flightFaults(low, true).join(), /flight 10: .* no stone/);
  assert.match(flightFaults(high, false).join(), /flight 3: a step of 155/);
});

test('the knock at a flight\'s foot does not lie under the first ledge: over the gap to a sill nothing hangs within a plain hop (ENG-BOTS2: six hops in ten came down on it)', () => {
  FLIGHTS.forEach((f, i) => {
    const before = FLIGHTS[i - 1]?.floor[0];
    if (!f.sill || f.spot || !before || CROSSINGS.includes(i)) return;
    for (const q of f.ledges) if (q.at[1] > before[1] + 10 && q.at[0] < f.sill[0]) assert.ok(q.up > 100, `flight ${i + 1}: a ledge ${q.up} over the gap`);
  });
});

test('they change sides four times, and behind every window that shuts the floor is closed from wall to wall on Pokey\'s new side', () => {
  assert.deepEqual(CROSSINGS.map((i) => FLIGHTS[i].storey), [5, 7, 7, 8]);
  for (const s of SETTINGS) {
    const L = layout78(s), r = towerRow(s);
    for (const i of CROSSINGS) {
      const [a, b] = FLIGHTS[i].inside ? [340, 640] : [0, 300], h = footOf(i);
      // (his lift stays there: it is a floor)
      const at = [...L.beats[0].floors!.filter((f) => f.y === Y(h)).map((f) => [f.x0, f.x1]), ...r.lifts.filter((l) => r.stands.find((q) => q.id === l.through.at(-1))!.floor === Y(h)).map((l) => [l.x0, l.x1])].sort((p, q) => p[0] - q[0]);
      let to = X(a); for (const [p, q] of at) if (p <= to + 1) to = Math.max(to, q);
      assert.ok(to >= X(b), `${s}: under the window at h ${h} the floor is open at x ${to - X(0)}`);
    }
  }
});

test('and one floor lower, where his friend stands before he is called up to a window, it is closed too, with his lift gone: whoever goes through early comes down there and gets back up by a step', () => {
  for (const s of SETTINGS) {
    const L = layout78(s), r = towerRow(s);
    for (const i of CROSSINGS) {
      const [a, b] = FLIGHTS[i].inside ? [340, 640] : [0, 300], stand = r.stands.find((q) => q.id === `s${i - 1}`)!, h = TOWER78.foot - stand.floor;
      assert.ok(L.beats[0].floors!.some((f) => f.y === stand.floor && f.x0 <= X(a) && f.x1 >= X(b)), `${s}: his friend's floor at h ${h} has a hole where the lift was`);
      // (the step, and from it the window's floor: plain hops)
      const step = L.beats[0].floors!.find((f) => f.thin && f.x0 >= X(a) && f.x1 <= X(b) && f.y < stand.floor && f.y > Y(footOf(i)))!;
      assert.ok(stand.floor - step.y <= 98 && step.y - Y(footOf(i)) <= 98, `${s}: the step under the window at h ${footOf(i)}`);
    }
  }
});

test('Meeca\'s album, one on each setting: on its shelf in the room of the ten friends, clear of the flag and of the stone; up to it with plain leaps on the real engine, and the shelf is no way past the stone', () => {
  const b = footOf(ALBUM.flight), F = FLIGHTS[ALBUM.flight];
  assert.equal(ALBUM.flight, ROOM);
  assert.ok(over(F) - ALBUM.up >= OUT_OF_REACH);
  for (const s of SETTINGS) {
    const L = layout78(s).beats[0], f = L.finds!;
    assert.deepEqual(f.map((q) => q.id), ['w7_book']);
    assert.ok(L.flags!.every((q) => Math.hypot(q.x - f[0].x, q.floor - f[0].floor) > 200));
    play(s === 'easy', (sim) => {
      const p = sim.p;
      Object.assign(p, { x: X(545), y: Y(b), vx: 0, vy: 0, grounded: true });
      for (let k = 0; k < 60; k++) { const d = f[0].x - p.x; sim.frame({ left: d < -6, right: d > 6, press: k === 0 || k === 11, jump: k < 9 || (k >= 11 && k < 22) }); if (k > 12 && p.grounded) break; }
      assert.ok(Math.abs(p.y - f[0].floor) < 3, `${s}: on the shelf, h ${Math.round(TOWER78.foot - p.y - b)}`);
      for (let k = 0; k < 60; k++) sim.frame({ down: true });
      assert.ok(sim.stage.collectibles.some((c) => c.findId === 'w7_book' && c.collected), `${s}: he has it`);
    });
  }
});

test('the fern\'s first words come as he first stands on the floor of its room, and go once he has climbed out of it (the lead, 12-24: they came as he was on his way out, and stayed nine seconds)', () => {
  const b = footOf(ALBUM.flight), F = FLIGHTS[ALBUM.flight], tip = (q: { text: string }) => q.text.startsWith('That fern looks different!');
  for (const s of SETTINGS) play(s === 'easy', (sim) => {
    const at = (x: number, y: number, frames: number) => { sim.stand(x, y); for (let k = 0; k < frames; k++) sim.frame({}); };
    const under = sim.platforms.filter((q) => !q.broken && Math.abs(q.y - Y(b)) < 1).sort((m, n) => m.x - n.x), f = layout78(s).beats[0].finds![0];
    assert.ok(under.length && !sim.said.some(tip));
    at(f.x - 200, Y(b), 4);
    assert.ok(sim.said.some(tip), `${s}: said on the room's floor`);
    at(f.x - 200, Y(b), 60); assert.ok(!sim.passed.some(tip), `${s}: and it stays while he is there`);
    const next = sim.platforms.filter((q) => !q.broken && q.type === 'solid' && q.y < f.floor - 210 && q.y >= Y(b + F.high + 200) && q.width >= 60).sort((m, n) => n.y - m.y)[0];
    at(next.x + next.width / 2, next.y, 6);
    assert.ok(sim.passed.some(tip), `${s}: gone at h ${Math.round(TOWER78.foot - next.y)}`);
    assert.equal(sim.said.filter(tip).length, 1, 'once');
  });
});

test('two locks on the last shaft: nobody stands on the last floor without touching the face, and nobody gets from the stone on to the stair past it; and out of the shaft he climbs by plain hops', () => {
  const F = FLIGHTS[HARD], [a, b] = F.floor[0];
  // (a foot within 14 of a face is on it: twoWays.ts)
  assert.ok(F.face![0] - 14 <= a + 1 && F.face![1] + 14 >= b - 1, 'the face is as wide as the floor');
  for (const easy of [false, true]) play(easy, (sim, w) => {
    const p = sim.p, stone = footOf(HARD) + F.out;
    for (let g = 0; g < 160; g++) {
      Object.assign(w.runs[0].stones[HARD], { out: 1, good: true });
      Object.assign(p, { x: X(206 + (g % 5) * 21), y: Y(stone), vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, hp: 5 });
      sim.frame({});
      const second = 7 + (g % 8) * 3, turn = 5 + (g % 7) * 5, first = g % 2 ? 1 : -1;
      for (let k = 0; k < 60; k++) { const d = k < turn ? first : -1; sim.frame({ left: d < 0, right: d > 0, press: k === 0 || k === second, jump: k < 9 || k >= second }); assert.ok(!(p.grounded && p.y <= Y(LAST + STAIR[0].up) + 2 && !w.runs[0].treads.at(-1)!.on && Number.isNaN(w.runs[0].treads.at(-1)!.heard)), `${easy ? 'easy' : 'normal'}: past the face, try ${g}`); if (k > 8 && p.grounded) break; }
      Object.assign(w.runs[0].treads.at(-1)!, { heard: NaN, done: false });
    }
  });
  for (const easy of [false, true]) play(easy, (sim) => {
    const p = sim.p;
    Object.assign(p, { x: X(612), y: Y(SHAFT), vx: 0, vy: 0, grounded: true });
    for (let n = 0; n < 12 && p.y > Y(TOP) + 2; n++) for (let k = 0; k < 40; k++) { sim.frame({ press: k === 0, jump: k < 9 }); if (k > 6 && p.grounded) break; }
    assert.ok(Math.abs(p.y - Y(TOP)) < 3, `out of the shaft: h ${Math.round(TOWER78.foot - p.y)} of ${TOP}`);
  });
});

test('up the last stair without having called his friend: over the wall he stands on a floor, not in the shaft (ENG-BOTS2: shut in for good behind the last window)', () => {
  for (const easy of [false, true]) play(easy, (sim) => {
    const p = sim.p;
    Object.assign(p, { x: X(290), y: Y(TOP), vx: 0, vy: 0, grounded: true });
    for (let k = 0; k < 40; k++) { sim.frame({ right: true }); assert.ok(p.y < Y(TOP) + 4, `he fell at x ${Math.round(p.x - X(0))}`); }
    for (let k = 0; k < 60 && p.x > X(140); k++) sim.frame({ left: true });
    for (let k = 0; k < 60; k++) sim.frame({});
    assert.ok(p.x < X(300) && p.y > Y(TOP) + 40, 'and he can go down again to the face');
  });
});

test('one line in the whole level, Pokey\'s, as his friend is in at his own door, whether he was thanked in 7-5 or not, and it is in the line list', () => {
  for (const s of SETTINGS) assert.deepEqual(layout78(s).beats[0].says!.map((q) => [q.text, q.story, q.on]), [[LINE_78, 'Pokey', 'ways:tower:there:door']]);
  assert.ok(DOT_LINES.some((q) => q[1] === '7-8' && q[5] === LINE_78));
  for (const thanked of [false, true]) {
    const mem = memStorage(); if (thanked) keepThanks(mem as never);
    withLocalStorage(mem, () => play(false, (sim, w) => {
      const p = sim.p, said = () => sim.said.filter((q) => q.text === LINE_78).length;
      for (let k = 0; k < 200 && p.x < X(268); k++) sim.frame({ right: true });
      for (let k = 0; k < 14; k++) sim.frame({ right: true });
      let before = 0;
      for (let k = 0; k < 400 && !w.log.some((q) => q.what === 'there' && q.id === 'door'); k++) { before = said(); sim.frame({}); }
      assert.equal(before, 0, 'not a word before he is in');
      for (let k = 0; k < 90; k++) sim.frame({});
      assert.equal(said(), 1, `${thanked ? 'thanked' : 'not thanked'}: he says it, once`);
    }));
  }
});

test('Easy: nothing cracks but the last tile of the hard place, every stone waits while he is on its climb, and the wind is weaker and carries nobody over an edge (the hand that thinks 2 to 5 s before every move)', () => {
  const [n, e] = [towerRow('normal'), towerRow('easy')];
  assert.equal(e.cracks.length, 1);
  assert.ok(n.cracks.length >= 8);
  assert.ok(e.stones.every((q) => q.climb && !q.ahead));
  assert.deepEqual(n.stones.filter((q) => q.ahead).map((q) => q.id), [`S${HARD}`], 'on Normal the hard place alone keeps its four seconds');
  assert.ok(e.winds!.every((w) => w.dir === -1));
  assert.ok(e.winds!.every((w) => w.speed < Math.min(...n.winds!.map((q) => q.speed))));
});

test('on the engine: from the last ledge of every flight no thumb gets past the stone that did not come', () => {
  for (const easy of [false, true]) play(easy, (sim, w) => {
    const p = sim.p;
    FLIGHTS.forEach((f, i) => {
      const q = ledges(f, easy).at(-1)!, need = footOf(i) + over(f);
      for (let g = 0; g < 48; g++) {
        const u = q.at[0] + 6 + ((q.at[1] - q.at[0] - 12) * (g % 6)) / 5, first = g % 2 ? 1 : -1, second = 8 + (g % 4) * 5, turn = 4 + (g % 8) * 4;
        w.runs[0].cracks.forEach((c) => { c.t = NaN; c.gone = 0; });
        Object.assign(p, { x: X(f.inside ? 640 - u : u), y: Y(footOf(i) + q.up), vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, hp: 5 });
        sim.frame({});
        for (let k = 0; k < 60; k++) {
          for (const z of w.runs[0].stones) Object.assign(z, { heard: NaN, out: 0, pushed: false, good: false });
          const d = k < turn ? first : -first;
          sim.frame({ left: d < 0, right: d > 0, press: k === 0 || k === second, jump: k < 7 || k >= second, punch: k === second + 6 });
          assert.ok(!(p.grounded && p.y <= Y(need) + 2), `${easy ? 'easy' : 'normal'}: flight ${i + 1} without its stone, try ${g}`);
        }
      }
    });
  });
});

test('a life lost: back at the last flag his friend stands where he belongs, and the way up is as he left it', () => {
  for (const i of [CROSSINGS[0], ROOM, HARD]) play(false, (sim, w) => {
    const flag = layout78('normal').beats[0].flags!.find((q) => q.floor === Y(footOf(i)))!, p = sim.p;
    Object.assign(p, { x: flag.x, y: flag.floor, vx: 0, vy: 0, grounded: true });
    for (let k = 0; k < 20; k++) sim.frame({});
    (sim.e as unknown as { respawnAtCheckpoint(why: string): void }).respawnAtCheckpoint('hurt');
    for (let k = 0; k < 60; k++) sim.frame({});
    assert.ok(Math.abs(p.y - flag.floor) < 4, `he is back at the flag of flight ${i + 1}`);
    const r = towerRow('normal'), rank = (id: string) => r.stands.findIndex((q) => q.id === id), s = w.runs[0];
    assert.ok(rank(s.at) >= rank(r.rests!.find((q) => q.floor === flag.floor)!.at), `flight ${i + 1}: his friend is at ${s.at}`);
    r.stones.forEach((q, k) => assert.equal(s.stones[k].good, rank(q.by) < rank(r.rests!.find((z) => z.floor === flag.floor)!.at), `flight ${i + 1}: the stone of flight ${k + 1}`));
  });
});
