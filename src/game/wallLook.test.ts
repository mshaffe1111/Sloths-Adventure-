/** HOLDING ON IS ALWAYS SAFE (the lead, 12-23; dugHall.ts DugHold.look, ENG-W7DIG): a thumb that pushes at the wall he holds moves him nowhere, and after a second of it he looks down over his shoulder (heroClips.ts LOOK, ART-W6's frame). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DUG, dugStep, type DugHall, type DugHold } from './dugHall.ts';
import { HERO_CLIPS } from './heroClipsData.ts';
import { LOOK, lookCell } from './heroClips.ts';

const hall = { x0: 0, y: 0, rows: ['.........', '####.####', '####.####', '####.####', '####.####', '####.####', '#########'] } as unknown as DugHall;
const none = { x: 0, y: 0, jump: false, lean: 0 } as const;

test('pushed at for ten seconds the wall keeps him where he is; he looks down after one, and back up when the thumb comes off, or as soon as he climbs', () => {
  for (const d of [-1, 1] as const) {
    const s = { on: 'wall', d, hx: d < 0 ? 4 * 320 : 5 * 320, hy: 350, fresh: true } as DugHold, hy = s.hy;
    let seen = NaN;
    for (let k = 1; k <= 300; k++) {
      const q = dugStep(hall, s, { ...none, x: d }, 1 / 30);
      assert.deepEqual([q.off, q.vx, q.vy, s.on, s.hy], [null, 0, 0, 'wall', hy], `${k / 30} s`);
      if (Number.isNaN(seen) && lookCell(s.look ?? 0) === 1) seen = k / 30;
    }
    assert.ok(seen > DUG.look && seen < DUG.look + 0.4, `he looks down at ${seen} s`);
    for (let k = 0; k < 9; k++) dugStep(hall, s, none, 1 / 30);
    assert.equal(lookCell(s.look!), null, 'and up again');
    for (let k = 0; k < 45; k++) dugStep(hall, s, { ...none, x: d }, 1 / 30);
    assert.equal(lookCell(s.look!), 1); dugStep(hall, s, { ...none, y: -1 }, 1 / 30); assert.equal(lookCell(s.look!), null, 'he climbs: his head is front again'); assert.ok(s.hy < hy);
  }
});

test('the new cells are his climb\'s own frame with a wider left edge: his hands and feet stay where they are', () => {
  const c = HERO_CLIPS['move-climb'];
  assert.deepEqual([LOOK.w - c.w, LOOK.ax - c.ax, LOOK.h, LOOK.ay], [12, 12, c.h, c.ay]); assert.ok(LOOK.body < c.n);
  assert.deepEqual([0, 0.1, 0.5, 1].map(lookCell), [null, -1, 0, 1]);
});

test('hanging under the roof of a pocket he dug, up held takes him to the end of it that leads up, round the corner and on up; where neither end does he stays (ENG-W6MUD, 12 s)', () => {
  // a shaft at 4, a pocket to its right two bays deep on row 3; and one with no shaft over either end
  const h = { x0: 0, y: 0, rows: ['.........', '####.####', '####.####', '####...##', '####.####', '#########'] } as unknown as DugHall, s = { on: 'roof', d: 1, hx: 5.6 * 320, hy: 2 * 140, fresh: true } as DugHold;
  let k = 0, top = Infinity; for (; k < 400 && s.on === 'roof'; k++) dugStep(h, s, { ...none, y: -1 }, 1 / 30);
  for (let i = 0; i < 60; i++) { dugStep(h, s, { ...none, y: -1 }, 1 / 30); top = Math.min(top, s.hy); }
  assert.ok(s.on === 'wall' && s.hx > 4 * 320 && s.hx <= 5 * 320 + 1 && top < 2 * 140 - 60, `up the shaft (${s.on} ${s.hx.toFixed(0)}, ${top.toFixed(0)}) after ${(k / 30).toFixed(1)} s`);
  const shut = { x0: 0, y: 0, rows: ['.........', '####.####', '####.####', '#########', '###...###', '#########'] } as unknown as DugHall, q = { on: 'roof', d: 1, hx: 4.5 * 320, hy: 3 * 140, fresh: true } as DugHold;
  for (let i = 0; i < 60; i++) assert.equal(dugStep(shut, q, { ...none, y: -1 }, 1 / 30).off, null);
  assert.deepEqual([q.on, q.hx], ['roof', 4.5 * 320]);
});
