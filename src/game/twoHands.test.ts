/** A THING IN EACH HAND (twoHands.ts; World 9; ENG-W5D). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { hoardFaults, TwoHands, type HandsEvent, type HandsHim, type HoardRow } from './twoHands.ts';

const DT = 1 / 30, F = 1000, LOW = 1300;
const ROW: HoardRow = {
  things: [{ kind: 'lid', x: 100, floor: F }, { kind: 'stick', x: 200, floor: F }, { kind: 'sock', x: 300, floor: F }],
  shapes: [{ kind: 'stick', x: 500, floor: F }], doors: [{ x: 600, top: F - 150, floor: F, by: [0] }], cracks: [{ x0: 700, x1: 728, floor: F }],
};
/** the floor, with a shaft at 800-880 down to a lower one */
const floor = (x: number, y: number) => (y < F && !(x > 800 && x < 880) ? F : y < LOW ? LOW : Infinity);
const him = (x: number, y = F, o: Partial<HandsHim> = {}): HandsHim => ({ x, y, facing: 1, climbing: false, ...o });
const play = () => {
  const h = new TwoHands(ROW, floor), all: HandsEvent['what'][] = [];
  const at = (q: HandsHim, s = DT) => { for (let k = 0; k < Math.round(s / DT); k++) for (const e of h.step(DT, q)) all.push(e.what); };
  return { h, all, at, walk: (a: number, z: number) => { for (let x = a; x !== z; x += Math.sign(z - a) * Math.min(10, Math.abs(z - x))) at(him(x)); at(him(z)); }, tap: (q: HandsHim) => { const e = h.tap(q); for (const w of e ?? []) all.push(w.what); return e; } };
};
const kinds = (h: TwoHands) => h.held.map((i) => h.things[i].kind);

test('he takes up what he walks over, one in each hand; for a third he has none', () => {
  const p = play();
  p.walk(50, 400);
  assert.deepEqual(kinds(p.h), ['lid', 'stick']);
  assert.equal(p.h.things[2].is, 'lies');
});

test('a tap puts down what he took last, and he does not take it up again before he has gone off it; with empty hands a tap is not ours', () => {
  const p = play();
  p.walk(50, 400);
  p.tap(him(400)); p.at(him(400), 1);
  assert.deepEqual(kinds(p.h), ['lid']);
  assert.equal(p.h.things[1].is, 'lies');
  p.walk(400, 300); p.walk(300, 430);
  assert.deepEqual(kinds(p.h), ['lid', 'sock'], 'the sock lay on the way');
  p.tap(him(430)); p.tap(him(430));
  assert.equal(p.tap(him(430)), null);
});

test('THE SHAPE IS THE LOCK: it takes only its own thing; the door is open as long as it is in, and he can always take it out again', () => {
  const p = play();
  p.walk(50, 400); p.walk(400, 500);
  p.tap(him(500)); p.at(him(500));
  assert.deepEqual(kinds(p.h), ['lid'], 'the stick went in');
  assert.equal(p.h.open(0), true);
  p.walk(500, 650); p.walk(650, 500);
  assert.equal(p.h.things[1].is, 'in', 'he walks by, and it stays in');
  p.tap(him(500)); p.at(him(500));
  assert.deepEqual(kinds(p.h), ['lid', 'stick']);
  assert.equal(p.h.open(0), false);
  // (another thing does not go in: it is only put down)
  p.tap(him(400)); p.at(him(400), 1); assert.deepEqual(kinds(p.h), ['lid']);
  p.tap(him(500)); p.at(him(500), 1); assert.equal(p.h.open(0), false);
});

test('both full, he takes the vine: one goes down the shaft, and it is not lost; with one he climbs', () => {
  const p = play();
  p.walk(50, 400);
  p.at(him(840, F + 20, { climbing: true }), 1);
  assert.deepEqual(kinds(p.h), ['stick'], 'he keeps what he took last');
  assert.equal(p.h.things[0].is, 'lies');
  assert.equal(p.h.things[0].y, LOW);
  assert.equal(p.all.filter((w) => w === 'throws').length, 1);
});

test('what is lost comes home: down a crack he walks over, it lies again where it lay', () => {
  const p = play();
  p.walk(50, 150);
  p.tap(him(680)); p.at(him(680), 0.7);
  assert.ok(p.all.includes('lost'));
  p.at(him(680), 1.2);
  assert.deepEqual([p.h.things[0].is, p.h.things[0].x], ['lies', 100]);
});

test('a row that cannot be played is said', () => {
  assert.deepEqual(hoardFaults(ROW), []);
  assert.equal(hoardFaults({ ...ROW, doors: [{ x: 600, top: 0, floor: F, by: [4] }] }).length, 1);
  assert.equal(hoardFaults({ ...ROW, things: ROW.things.slice(0, 1) }).length, 1);
});

test('NOBODY IS LOCKED OUT: from everything he can bring about in the two rooms, there is a way to the end', () => {
  // (the two rooms of direct/hoardHarness.ts, as places: a thing is in his hand, above, below, in the closet, or in a shape; he is above, below or in the closet)
  type P = 'hand' | 'up' | 'low' | 'closet' | 0 | 1 | 2 | 3;
  const WANTS = ['sock', 'lid', 'stick', 'lid'], T = ['lid', 'stick', 'sock'] as const, UP = [0, 1];
  interface St { him: 'up' | 'low' | 'closet'; at: P[] }
  const key = (s: St) => `${s.him}|${s.at.join()}`, open = (s: St, by: number[]) => by.every((k) => s.at.includes(k as P)), done = (s: St) => s.him === 'up' && open(s, UP);
  const next = (s: St): St[] => {
    const out: St[] = [], hands = s.at.filter((p) => p === 'hand').length, set = (i: number, p: P): St => ({ him: s.him, at: s.at.map((q, k) => (k === i ? p : q)) });
    s.at.forEach((p, i) => {
      if (p === s.him && hands < 2) out.push(set(i, 'hand'));
      if (p === 'hand') { out.push(set(i, s.him)); if (s.him === 'up') out.push(set(i, 'low')); if (s.him === 'low') out.push(set(i, T[i] === 'sock' ? 'closet' : 'up')); }
      WANTS.forEach((w, k) => { if (s.him !== (UP.includes(k) ? 'up' : 'low')) return; if (p === 'hand' && w === T[i] && !s.at.includes(k as P)) out.push(set(i, k as P)); if (p === k && hands < 2) out.push(set(i, 'hand')); });
    });
    if (s.him !== 'closet' && hands < 2) out.push({ ...s, him: s.him === 'up' ? 'low' : 'up' });
    if (s.him === 'closet' || (s.him === 'low' && open(s, [2, 3]))) out.push({ ...s, him: s.him === 'low' ? 'closet' : 'low' });
    return out;
  };
  const start: St = { him: 'up', at: ['up', 'up', 'closet'] }, seen = new Map([[key(start), start]]), from = new Map<string, string[]>(), todo = [start];
  while (todo.length) { const s = todo.pop()!; for (const q of next(s)) { const k = key(q); from.set(k, [...(from.get(k) ?? []), key(s)]); if (!seen.has(k)) { seen.set(k, q); todo.push(q); } } }
  const good = new Set([...seen].filter(([, s]) => done(s)).map(([k]) => k)), back = [...good];
  while (back.length) for (const k of from.get(back.pop()!) ?? []) if (!good.has(k)) { good.add(k); back.push(k); }
  assert.ok(seen.size > 60, `${seen.size} states`);
  assert.deepEqual([...seen.keys()].filter((k) => !good.has(k)), []);
});
