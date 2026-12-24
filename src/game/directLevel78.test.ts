/**
 * 7-8, the tower where you go one way and he goes the other: what must stay true of it, whatever is changed (DIRECT-56). The way up is read off the data on both settings; the engine is asked at the
 * places where a wrong number would hurt somebody: up without the stone, a window that has shut, a life lost.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CROSSINGS, FLIGHTS, footOf, HARD, LAST, layout78, LEVEL_78, ROOM, STAIR, TOP, TOWER78, towerRow, type Flight, type Ledge } from './direct/level78.ts';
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
  assert.ok([LAST, ...STAIR.map((q) => LAST + q.up), TOP].every((h, i, a) => !i || h - a[i - 1] <= 90), 'the last stair asks nothing');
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
