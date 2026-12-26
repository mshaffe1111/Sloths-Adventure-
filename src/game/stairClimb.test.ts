/** THE WINDOW HE IS TAKEN UP BEHIND, AND THE LAST STAIR SIDE BY SIDE (twoWays.ts ChangeRow.up, WaysRow.ends.abreast; DIRECT-56's wishes for 7-8, ENG-W78, 12-23), the rule and the real engine (toy 7-44). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { newWays, restWays, stepWays, WAYS, waysFaults, type Him, type WaysEvent, type WaysRow } from './twoWays.ts';
import { STAIR, stairRow } from './direct/stairHarness.ts';
import { TOWER_PARTS } from './towerStone.ts';
import { readFileSync } from 'node:fs';
import { climbStair, onStair, onStep } from '../../tools/inspect/stairPlay.ts';

const DT = 1 / 30, { x, y } = STAIR, BOTH = [false, true];
function play(easy = false, change: Partial<WaysRow> = {}) {
  const row = { ...stairRow(easy ? 'easy' : 'normal'), ...change }, s = newWays(row), log: Array<{ t: number; what: WaysEvent; id: string }> = [], him: Him = { x: x(-60), y: y(0), grounded: true, facing: 1, pushes: false, taps: false, stone: -1, crack: -1 };
  const run = (secs: number, more: Partial<Him> = {}, each?: () => void) => { Object.assign(him, { pushes: false, grounded: true }, more); for (let k = 0; k < Math.round(secs / DT); k++) { stepWays(row, s, DT, him, easy, (what, id) => log.push({ t: s.t, what, id })); him.pushes = false; each?.(); } };
  return { row, s, log, run, at: (w: WaysEvent, id?: string) => log.find((q) => q.what === w && (id === undefined || q.id === id))?.t ?? NaN, n: (w: WaysEvent) => log.filter((q) => q.what === w).length };
}
const KNOCK = { x: x(STAIR.spot), y: y(0), facing: -1, pushes: true }, THROUGH = { x: x(400), y: y(0), facing: 1 };

test('BEHIND THE WINDOW HIS FLOOR TAKES HIM UP BY ITSELF: no face is trodden on; it shuts behind him all the same, and a knock while he is on his way is kept and answered', () => {
  for (const easy of BOTH) {
    const p = play(easy); p.run(4); assert.ok(p.s.at === 'in0' && p.s.doing === 'waits', 'he waits till Pokey is through'); p.run(0.2, THROUGH); p.run(DT, KNOCK); assert.equal(p.n('kept'), 1); p.run(3, THROUGH);
    assert.ok((p.s.at as string) === 'out1' && p.s.y === y(STAIR.his) && p.n('tread') === 0, `${p.s.at} ${p.s.doing}`); assert.ok(p.at('lifts') === p.at('there', 'out0') && p.at('there', 'out1') - p.at('there', 'out0') < STAIR.his / WAYS.lift + 0.1, 'at once'); assert.ok(p.s.shut[0] === 1 && p.at('pushes', 'S') >= p.at('there', 'out1') && p.at('pushes', 'S') < p.at('there', 'out1') + 0.1);
  }
  // (where the row does not say so he waits for a face, as ever)
  const r = stairRow('normal'), q = play(false, { changes: r.changes.map((c) => ({ ...c, up: undefined })), treads: [{ id: 'in', x0: x(565), x1: x(625), floor: y(0), by: 'out0' }, ...r.treads] }); q.run(9, THROUGH); assert.ok(q.s.at === 'out0' && q.s.doing === 'waits'); q.run(5, { x: x(590) }); assert.equal(q.s.at, 'out1');
});

test('PUT BACK AT A FLAG BEHIND SUCH A WINDOW, he is taken up too: he is not left at its foot, where no face is', () => {
  const r = { ...stairRow('normal'), rests: [{ floor: y(0), at: 'out0' }] }, s = restWays(r, y(0)); assert.ok(s.at === 'out0' && s.shut[0] === 1); const him: Him = { x: x(540), y: y(0), grounded: true, facing: 1, pushes: false, taps: false, stone: -1, crack: -1 }; for (let k = 0; k < 30; k++) stepWays(r, s, DT, him, false, () => {}); assert.ok((s.at as string) === 'out1' && s.doing === 'waits' && s.y === y(STAIR.his));
});

test('SIDE BY SIDE: his floor is never higher than Pokey has stood; it waits for him, however long; it does not go up for a hop, nor down when he falls; and as he is up, so is his friend', () => {
  for (const easy of BOTH) {
    const p = play(easy), F = STAIR.floor[2]; Object.assign(p.s, { at: 'out1', x: x(STAIR.friend), y: y(STAIR.his) }); p.s.liftY[0] = y(STAIR.his); p.s.shut[0] = 1; let was = p.s.y, last = 0; const each = () => { assert.ok(p.s.y <= was, 'never down'); last = Math.max(last, (was - p.s.y) / DT); was = p.s.y; };
    p.run(3.5, { x: x(595), y: y(F) }, each); assert.ok(p.s.doing === 'rides' && p.s.y === y(F), `beside him on the first floor: ${STAIR.foot - p.s.y}`); assert.ok(last <= WAYS.lift + 0.1);
    p.run(5, {}, each); assert.equal(p.s.y, y(F), 'and there it waits'); p.run(0.6, { y: y(F + 160), grounded: false }, each); assert.equal(p.s.y, y(F), 'a hop does not bring it');
    p.run(1.2, { x: x(425), y: y(480) }, each); assert.ok(p.s.y === y(480) && p.s.face === 1, `${STAIR.foot - p.s.y}: beside him, his eyes on him`); p.run(2, { x: x(595), y: y(F) }, each); assert.equal(p.s.y, y(480), 'he fell: it stays'); assert.equal(p.n('there'), 0);
    p.run(1.5, { x: x(540), y: y(720) }, each); assert.ok(p.s.y === y(720) && p.s.doing === 'rides'); p.run(1.4, { x: x(400), y: y(STAIR.top) }, each); assert.ok(p.s.at === 'out2' && p.s.y === y(STAIR.top), 'and as he is up, so is he');
  }
  // (hopped down to him on his floor before it is up: it takes them both)
  const q = play(); Object.assign(q.s, { at: 'out1', doing: 'rides', x: x(STAIR.friend), y: y(720) }); q.s.liftY[0] = y(720); q.run(DT, { x: x(270), y: y(720) }); q.run(2, { grounded: false }); assert.equal(q.s.at, 'out2');
  // (without the word he goes up at once, as on every storey)
  const w = play(false, { ends: { ...stairRow('normal').ends, abreast: undefined } }); Object.assign(w.s, { at: 'out1', x: x(STAIR.friend), y: y(STAIR.his) }); w.s.liftY[0] = y(STAIR.his); w.s.shut[0] = 1; w.run(5, { x: x(595), y: y(400) }); assert.equal(w.s.at, 'out2');
});

test('ON THE ENGINE every hand goes in at the window, up, and up the stair with its friend beside it, to the last door, both settings', () => {
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) for (const seed of [1, 2, 3, 4]) {
    const r = climbStair(who, s, seed); assert.ok(r.done && r.over <= 0.5 && r.middle < 60 && r.waited < 1.2 && r.taken < 0.8, `${s} ${who} ${seed}: ${JSON.stringify(r)}`);
  }
});

test('ON THE ENGINE, whoever jumps in to him over the wall before his floor is up is caught by it and brought up', () => {
  onStair('normal', () => {
    const q = onStep(); Object.assign(q.p, { x: x(540), y: y(STAIR.floor[2]), vx: 0, vy: 0, grounded: true }); q.k.respawn(q.e.pieceHost); let n = 0; while (q.s().doing !== 'rides' && n++ < 300) q.frame(q.X() < 590 ? { right: true } : {}); assert.equal(q.s().doing, 'rides');
    q.s().liftY[0] = q.s().y = y(640); q.s().stood = y(640); Object.assign(q.p, { x: x(262), y: y(700), vx: 0, vy: 0, grounded: false }); n = 0; while (q.s().at !== 'out2' && n++ < 200) q.frame(); assert.ok(q.s().at === 'out2' && q.p.grounded && Math.abs(q.h() - STAIR.top) < 2, `${q.s().at}, he at ${q.h()}`);
  });
});

test('rows laid wrong say so', () => {
  const r = stairRow('normal'); assert.deepEqual(waysFaults(r), []);
  assert.match(waysFaults({ ...r, treads: [{ id: 'in', x0: 0, x1: 60, floor: y(0), by: 'out0' }, ...r.treads] }).join(), /face 'in' sends nobody up: he leaves 'out0' by himself/);
  assert.match(waysFaults({ ...r, changes: r.changes.map((c) => ({ ...c, up: undefined })) }).join(), /he would stay at 'out0' for good/); assert.match(waysFaults({ ...r, lifts: [{ ...r.lifts[0], through: ['out1', 'out2'] }] }).join(), /his floor is to take him up by itself: no lift goes up from 'out0'/);
  assert.match(waysFaults({ ...r, lifts: [{ ...r.lifts[0], through: ['out0', 'out1'] }] }).join(), /side by side to the top: no lift goes up to 'out2'/); assert.match(waysFaults({ ...r, stones: [{ ...r.stones[0], by: 'out2' }] }).join(), /he pushes it from the top, and is not up there before Pokey is/);
});

test('THE TOWER\'S PAINT: every part towerStone.ts draws is in its picture, whole, and each is in the catalog', () => {
  const src = readFileSync(new URL('./towerStone.ts', import.meta.url), 'utf8'), cat = readFileSync(new URL('../../reference/art/CATALOG-MASTER.csv', import.meta.url), 'utf8'), used = new Set([...src.matchAll(/put\(g, ([^)]*?), /g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((q) => q[1])));
  for (const n of used) assert.ok(TOWER_PARTS[n], `'${n}' is in no picture`); assert.ok(used.size >= 15, `${used.size}`);
  for (const [n, [px, py, w, h, , , bw, bh]] of Object.entries(TOWER_PARTS)) { assert.ok(px >= 0 && py >= 0 && px + w <= 1024 && py + h <= 330 && bw > 0 && bh > 0 && Math.abs(w / bw - h / bh) < 0.15, n); assert.ok(cat.includes(`game/w7/ways#${n},`), `${n} is not in the catalog`); }
});
