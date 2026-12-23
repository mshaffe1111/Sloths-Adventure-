/**
 * A FLICK STRAIGHT UP BESIDE AN ARM LANDS HIM ON IT, OR BACK, NEVER OVER IT (the lead, 12-23: 5-2's settee, against its far arm at x 8,808, one flick threw him over
 * it into the gap: a heart). World 5's step help pushes a flick with nothing steering onto the step he stands right against (engine.ts takeOff); onto a narrow top
 * the push ends over it (narrowTop, physics.ts pushTo). In the real engine, a thumb's flick, short and long, first and second: every wooden back and arm of
 * World 5's furniture, both settings; a wide step as before; planted, the push with no end: over the arm.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { NARROW, STEP_UP } from './engine.ts';
import { pushTo } from './physics.ts';
import type { DiningPiece } from './w5Chairs.ts';
import type { Platform } from './types.ts';

type Eng = { platforms: Platform[]; narrowTop(q: Platform, dir: 1 | -1): { to?: number }; w5: { w5: { dining?: DiningPiece[] } } };
const eng = (s: RealPlay) => s.e as unknown as Eng;
function sim(id: string): RealPlay { const s = new RealPlay(id, 1); (s.input as unknown as { source: string }).source = 'gesture'; return s; }
/** he stands at (x, y) and flicks straight up (and again after `second` frames): where he comes down */
function flick(s: RealPlay, x: number, y: number, facing: 1 | -1, held: number, second = 0): { x: number; y: number; hurt: number } {
  s.stand(x, y);
  s.p.hp = s.p.maxHp;
  s.p.invincibleTimer = 0;
  s.p.facing = facing;
  s.frame();
  s.p.facing = facing;
  const hp = s.p.hp;
  for (let i = 0; i < 75; i++) {
    const again = second > 0 && i >= second;
    s.frame({ jump: i < held || (again && i < second + 6), press: i === 0 || (second > 0 && i === second) });
    if (i > second + 8 && s.p.grounded) break;
  }
  return { x: s.p.x, y: s.p.y, hurt: hp - s.p.hp };
}

for (const setting of ['normal', 'easy'] as const) test(`5-2 (${setting}): from the seat beside every arm and back, a flick up, short or long: on it or back on the seat, no heart`, (t) => {
  setDifficulty(setting);
  const s = sim('5-2'), D = eng(s).w5.w5.dining!;
  let n = 0, on = 0;
  for (const seat of D.filter((d) => d.kind === 'seat')) for (const dir of [1, -1] as const) {
    const arm = D.find((d) => d.kind === 'back' && d.y === seat.y && Math.abs(dir > 0 ? d.x0 - seat.x1 : d.x1 - seat.x0) < 2);
    if (!arm || arm.up - seat.up < STEP_UP.min || arm.up - seat.up > STEP_UP.max) continue;
    for (const held of [2, 14]) {
      const x = dir > 0 ? arm.x0 - 20 : arm.x1 + 20, got = flick(s, x, seat.y - seat.up, dir, held);
      const what: string = `${dir > 0 ? 'right' : 'left'} arm at ${arm.x0}, held ${held}: down at ${got.x.toFixed(0)}, ${got.y.toFixed(0)}`;
      n++;
      assert.equal(got.hurt, 0, what);
      const armTop = got.y === arm.y - arm.up && got.x > arm.x0 - 24 && got.x < arm.x1 + 24, back = Math.abs(got.y - (seat.y - seat.up)) < 3 && Math.abs(got.x - x) < 30;
      assert.ok(armTop || back, what);
      if (armTop) on++;
    }
  }
  t.diagnostic(`${n} flicks, ${on} onto the arm`);
  assert.ok(n >= 12 && on >= n / 2, `${n} flicks, ${on} onto the arm`);
});

test("5-2's settee (the lead's own place): on the far arm; a second flick does not carry him past it either; planted, the push with no end: over it", () => {
  setDifficulty('normal');
  const s = sim('5-2'), arm = { x0: 8808, x1: 8838, y: 664 };
  assert.ok(eng(s).platforms.some((q) => q.x === arm.x0 && q.y === arm.y), 'the arm is where it was');
  for (const second of [0, 5, 10]) {
    const got = flick(s, arm.x0 - 20, 686, 1, 14, second);
    assert.ok(got.x > arm.x0 - 24 && got.x < arm.x1 + 24 && got.y === arm.y, `second flick after ${second}: ${got.x.toFixed(0)}, ${got.y.toFixed(0)}`);
  }
  eng(s).narrowTop = () => ({});
  const over = flick(s, arm.x0 - 20, 686, 1, 14);
  assert.ok(over.x > arm.x1 + 40, `planted: ${over.x.toFixed(0)}`);
});

test('a wide step is as it was, a narrow one has its end; the push slows as it comes to it and stops there', () => {
  setDifficulty('normal');
  const s = sim('5-2'), e = eng(s), P = (x: number, width: number, y = 500) => ({ id: 1, x, y, width, height: 100, type: 'solid' }) as Platform;
  e.platforms = [P(1000, 30), P(2000, 400), P(3000, 60), P(3060, 200), P(4000, 100), P(5000, 70), P(5070, 300, 440)];
  const [arm, wide, joined, , stump, under] = e.platforms;
  assert.deepEqual([e.narrowTop(arm, 1), e.narrowTop(arm, -1), e.narrowTop(wide, 1), e.narrowTop(joined, 1), e.narrowTop(stump, 1), e.narrowTop(under, 1)], [{ to: 1015 }, { to: 1015 }, {}, {}, { to: 4000 + NARROW.in }, {}]);
  assert.deepEqual([pushTo(200, 900, 1, 1015), pushTo(200, 1010, 1, 1015), pushTo(200, 1015, 1, 1015), pushTo(-200, 1010, -1, 1015)], [200, 45, 0, 0]);
});
