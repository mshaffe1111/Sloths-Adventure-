import test from 'node:test';
import assert from 'node:assert/strict';
import { ALONG_TOY, alongRoomsLayout, ROOMS } from './direct/alongHarness.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import { StonePrintsPiece } from './pieces/stonePrintsPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { SENTRY, Sentries, type SentryRow } from './sentryMan.ts';
import { feetAtWindow, feetOf, STONE_PRINT, stonePrintFaults, type StonePrints } from './stonePrints.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const F = 800, FLOOR = [{ x0: 0, x1: 2000, y: F }], WAKES: SentryRow = { x: 860, floor: F, comes: true }, SWEPT: SentryRow = { x: 300, floor: F, dust: 1, swept: true, gift: 1 };
const GOOD: StonePrints = { floor: F, window: 100, stretches: [[140, 440], [600, 800]] };
const bad = (p: Partial<StonePrints>, rows: SentryRow[] = [WAKES, SWEPT], floors = FLOOR) => stonePrintFaults([{ ...GOOD, ...p }], rows, floors);

test('his feet go the way he went, left and right by turns, a stride apart, every one whole in its stretch', () => {
  for (const s of [[140, 440], [440, 140]] as const) {
    const f = feetOf(s), way = Math.sign(s[1] - s[0]), a = Math.min(...s), b = Math.max(...s); assert.ok(f.length >= 5);
    f.forEach((q, i) => { assert.equal(q.way, way); assert.equal(q.near, i % 2 === 0); assert.ok(q.x - STONE_PRINT.long / 2 >= a && q.x + STONE_PRINT.long / 2 <= b, `${q.x} in ${s}`); if (i) assert.equal((q.x - f[i - 1].x) * way, STONE_PRINT.step); });
    assert.ok(Math.abs(f[f.length - 1].x - s[1]) < STONE_PRINT.long / 2 + STONE_PRINT.step, 'they go on to its end');
  }
  assert.ok(feetOf([0, STONE_PRINT.least]).length >= 3, 'the shortest stretch shows three');
});
test('under the window he stood, toes to the wall, and turned round the way he went; no window, no such pair', () => {
  const right = feetAtWindow(GOOD), left = feetAtWindow({ ...GOOD, window: 900, stretches: [[860, 500]] });
  for (const [f, w, way] of [[right, 100, 1], [left, 900, -1]] as const) { assert.deepEqual(f.map((q) => q.way), [0, 0, way]); assert.ok(f.every((q) => Math.abs(q.x - w) < 30)); }
  assert.ok(right[2].x + STONE_PRINT.long / 2 < feetOf(GOOD.stretches[0])[0].x + 1, 'and none stands on the next'); assert.deepEqual(feetAtWindow({ ...GOOD, window: undefined }), []);
});
test('laid wrong they throw, in words', () => {
  assert.deepEqual(bad({}), []); assert.deepEqual(stonePrintFaults([{ floor: F, stretches: [[800, 440]] }], [{ ...WAKES, x: 400 }], FLOOR), [], 'to the left as well');
  const says = (p: Partial<StonePrints>, re: RegExp, rows?: SentryRow[], floors?: typeof FLOOR) => { const l = bad(p, rows, floors); assert.equal(l.length, 1, l.join('; ')); assert.match(l[0], re); };
  says({ stretches: [] }, /no stretch/); says({ stretches: [[140, 440], [700, 800]] }, /100 px long: 140 or more/); says({ stretches: [[140, 440], [800, 600]] }, /he turned back/, [{ ...WAKES, x: 640 }, SWEPT]); says({ stretches: [[140, 440], [400, 800]] }, /he turned back/);
  says({}, /no floor under them at x 700/, undefined, [{ x0: 0, x1: 695, y: F }, { x0: 720, x1: 2000, y: F }]); says({ window: 40 }, /not where they begin/); says({ window: 160 }, /not where they begin/);
  says({}, /through the dust of the sentry at x 300/, [WAKES, { x: 300, floor: F, dust: 1 }]);
  for (const rows of [[SWEPT], [SWEPT, { ...WAKES, x: 780 }], [SWEPT, { ...WAKES, x: 920 }], [SWEPT, { ...WAKES, floor: F - 200 }], [SWEPT, { ...WAKES, comes: undefined }]]) says({}, /nobody who wakes stands at their end/, rows as SentryRow[]);
});
test('a level lays them, and its piece runs, under everybody\'s feet; without them there is none, and a bad trail throws', () => {
  const lay = (f: (L: DirectLayout) => void) => { const L = structuredClone(alongRoomsLayout('normal')); f(L); return layDirect(threadFixtureLevel(ALONG_TOY), L, 'normal'); }, kind = PIECE_KINDS.find((q) => q.id === 'stone prints')!, host = { easy: false } as unknown as PieceHost;
  assert.equal(kind.start(lay(() => {}), host), null);
  const free = (L: DirectLayout) => { const s = L.beats[0].sentries!; return s.find((q) => q.comes && !q.dust)!; };
  const trail = (L: DirectLayout, end = 50): StonePrints => { const w = free(L); return { floor: ROOMS.floor, stretches: [[w.x - end - 150, w.x - end]] }; };
  const clean = (L: DirectLayout) => { for (const q of L.beats[0].sentries!) if (q.dust) q.swept = true; };
  const st = lay((L) => { clean(L); L.beats[0].stonePrints = [trail(L)]; }); assert.equal(st.stonePrints!.length, 1); assert.ok(kind.start(st, host) instanceof StonePrintsPiece);
  assert.throws(() => lay((L) => { clean(L); L.beats[0].stonePrints = [trail(L, 140)]; }), /nobody who wakes stands at their end/);
  const at = (id: string) => PIECE_KINDS.findIndex((q) => q.id === id); assert.ok(at('stone prints') >= 0 && at('stone prints') < at('sentry'));
});
test('CLEAN FEET: one whom the wind has swept answers a knock like any dusty one, to the frame; blown clean without dust he throws', () => {
  const said = (swept: boolean) => { const m = new Sentries([{ x: 200, floor: F, dust: 1, gift: 1, ...(swept ? { swept: true as const } : {}) }], false), L: string[] = []; m.knock(0); for (let i = 0; i < 200; i++) for (const e of m.step(1 / 30, { x: 150, y: F }, [])) L.push(`${i} ${e.what}`); return [...L, m.men[0].phase]; };
  const w = said(true); assert.ok(w.some((l) => l.endsWith('gift')) && !w.some((l) => l.endsWith('opens')) && w[w.length - 1] === 'asleep', w.join()); assert.deepEqual(w, said(false));
  assert.throws(() => { const L = structuredClone(alongRoomsLayout('normal')); L.beats[0].sentries!.find((q) => q.comes && !q.dust)!.swept = true; layDirect(threadFixtureLevel(ALONG_TOY), L, 'normal'); }, /blown clean, and he has no dust/);
});
test('HE SNORES, AND ONLY FROM NEAR: one blown clean, while Pokey is within 240 px of him on his floor; from further off nothing tells him from the one who wakes, and that one never snores, nor does one in his dust', () => {
  const rows: SentryRow[] = [{ x: 1000, floor: F, dust: 1, swept: true, gift: 1 }, { x: 1010, floor: F, comes: true }, { x: 1020, floor: F, dust: 2 }], m = new Sentries(rows, false), at = (x: number, y = F, n = 15) => { for (let i = 0; i < n; i++) m.step(1 / 30, { x, y }, []); return m.men.map((q) => +(q.naps ?? 0).toFixed(2)); };
  assert.deepEqual(at(700), [0, 0, 0]); assert.deepEqual(at(1000 - SENTRY.naps - 5), [0, 0, 0]); assert.deepEqual(at(1000 - SENTRY.naps + 5), [1, 0, 0]); assert.deepEqual(at(1230), [1, 0, 0]); assert.deepEqual(at(1000, F - 252), [0, 0, 0], 'not from a ledge high over him'); assert.deepEqual(at(700), [0, 0, 0]);
  const one = at(900, F, 3)[0]; assert.ok(one > 0.2 && one < 0.6, `it comes softly: ${one}`);
  // (knocked on he hears, shivers, and snores on)
  at(950); m.knock(0); assert.equal(at(950)[0], 0); at(950, F, 90); assert.equal(m.men[0].phase, 'asleep'); assert.equal(at(950)[0], 1);
});
