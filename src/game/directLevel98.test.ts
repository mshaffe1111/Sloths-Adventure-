/**
 * 9-8, Pell's Thread, IN ITS PLACE IN THE GAME (ENG-W5D): the registry's level under its own number, played to its end by a hand; its album; and nobody says a word. The rule and the tower: behindHim.test.ts, behindHimPlay.test.ts.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KNOT_CLEAR, LEVEL_98, level98, route98, S98, TOP } from './direct/level98.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { setDifficulty } from './difficulty.ts';
import { PER_SCREEN } from './petals.ts';
import { RealPlay } from './realPlay.ts';
import { CLIMB_CLEAR } from './vineTop.ts';
import { DOES_SAYS, HOLD_SAYS, KNOT_SAYS, type BehindHimPiece } from './pieces/behindHimPiece.ts';
import { hand98 } from '../../tools/testlink/w98hand.mjs';

const open = (easy = false) => { setDifficulty(easy ? 'easy' : 'normal'); const r = new RealPlay('9-8', 1), q = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'behindHim') as unknown as BehindHimPiece; return { r, q }; };

test('the game plays it under its own number, both settings, to its end, no heart lost', () => {
  assert.equal(DIRECT_LEVELS['9-8'], LEVEL_98);
  for (const easy of [false, true]) {
    const { r, q } = open(easy); let won = false; (r.e as unknown as { callbacks: { onVictory: () => void } }).callbacks.onVictory = () => { won = true; };
    for (let k = 0; k < 25; k++) r.frame({});
    const h = hand98(r.e, route98('whole'), 'child', 2), hp = r.p.hp; let k = 0;
    for (; k < 30 * 200 && !won; k++) r.frame(h.pad());
    assert.ok(won && q.it.stays, `${easy ? 'Easy' : 'Normal'}: at step ${h.n} after ${(k / 30).toFixed(0)} s`);
    assert.equal(r.p.hp, hp);
  }
  setDifficulty('normal');
});

test("World 9's album lies on the floor with the window, before its knot: he comes up, nothing follows him yet, and he may look as long as he likes", () => {
  const { r, q } = open(), at = LEVEL_98.layouts[0].normal.beats[0].finds![0], knot = q.row.knots.find((k) => k.floor === S98.look)!, vine = LEVEL_98.layouts[0].normal.beats[0].climbs!.find((v) => v.top === S98.look + TOP)!;
  assert.equal(at.id, 'w9_book');
  assert.ok(at.floor === S98.look && at.x > vine.x + 50 && at.x < knot.x - 60, 'between the vine and the knot, and it hides neither');
  for (let k = 0; k < 10; k++) r.frame({});
  r.p.x = vine.x + CLIMB_CLEAR + 20; r.p.y = at.floor; r.p.vx = r.p.vy = 0;
  const book = () => (r.e as unknown as { collectibles: Array<{ findId?: string; collected?: boolean }> }).collectibles.find((c) => c.findId === 'w9_book')!;
  assert.ok(book(), 'it is in the level');
  for (let k = 0; k < 60 && r.p.x < at.x - 6; k++) r.frame({ right: true });
  for (let k = 0; k < 30 * 5; k++) r.frame({});
  let k = 0; for (; k < 30 * 8 && !book().collected; k++) r.frame({ down: true });
  assert.ok(book().collected, 'he crouches by it and has it');
  assert.equal(q.it.count.zings, 0);
});

test('nobody says a word in it but his own three: one in its first room, one in its last, and one for who hops under a dead lantern (the lead, 12-27, 12-28, 12-29)', () => { assert.deepEqual(DOT_LINES.filter((l) => l[1] === '9-8').map((l) => l[4]), [DOES_SAYS, KNOT_SAYS, HOLD_SAYS]); for (const s of ['normal', 'easy'] as const) assert.ok(LEVEL_98.layouts[0][s].dotAway); });

test('IN ITS PAINT it wears nothing of the gray look: the flat drawing under it is gone, in the game and on the toy page', () => {
  for (const s of ['normal', 'easy'] as const) { assert.equal(LEVEL_98.layouts[0][s].gray, undefined); assert.ok(level98(s).gray, 'the gray one is gray'); }
});

test('no knot lies by the hole a vine comes up through, nor by its floor\'s end: put back to it, a late finger does not drop him a storey (the lead, 12-30)', () => {
  const b = LEVEL_98.layouts[0].normal.beats[0]; for (const k of b.behind!.knots) { const on = b.floors!.filter((f) => Math.abs(f.y - k.floor) < 1 && k.x > f.x0 && k.x < f.x1); assert.equal(on.length > 0, true, `a floor under the knot at ${k.floor}`);
    // (a floor's end with a step or a wall on it is none he runs off)
    for (const f of on) for (const x of [f.x0, f.x1]) if (x > S98.x0 + 2 && x < S98.x0 + 498 && !b.floors!.some((g) => g !== f && g.x0 <= x + 1 && g.x1 >= x - 1 && g.y <= k.floor && g.y + (g.thin ?? 400) >= k.floor - 1)) assert.ok(Math.abs(k.x - x) >= KNOT_CLEAR, `the knot at ${k.x - S98.x0}, storey ${k.floor}: ${Math.abs(k.x - x)} px from the edge at ${x - S98.x0}`); }
});

test('the tallest phone shows seven of its storeys at once: at most six petals there too (the lead, 12-30: it showed ten)', () => {
  for (const s of ['normal', 'easy'] as const) { const P = LEVEL_98.layouts[0][s].beats[0].petals!.flatMap((q) => Array.from({ length: q.n }, (_, i) => ({ x: q.x + i * (q.apart ?? 170), y: q.floor }))).filter((q) => q.x > S98.x0 - 60);
    // (390 by 844 shows 1212 px of it, 360 by 800 and 412 by 915 1245)
    for (const q of P) { const n = P.filter((z) => z.y >= q.y && z.y < q.y + 1245).length; assert.ok(n <= PER_SCREEN, `${s}: ${n} petals from ${q.y} down`); } assert.ok(P.length >= 20, `${P.length} of them`); }
});
