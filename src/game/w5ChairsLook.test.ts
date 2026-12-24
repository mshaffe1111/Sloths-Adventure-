/**
 * THE DINING ROOM'S LOOK (ENG-W5D): wood is safe, so the wood's drawn top is exactly where he stands, at all three heights and on a polite armchair; and a
 * cushion with no floor under it hangs on silk that touches nothing. Planted: a back drawn at the wrong height, a cushion on the ground.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawFollower, cushionHung, HUNG_UP } from './w5ChairsLook.ts';
import { paintWood, type WoodPiece } from './w5ChairsWood.ts';
import { CHAIRS, DINING, newStretch, type ChairStretch, type Cushion } from './w5Chairs.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { generateAllLevels } from './worldsData.ts';
import type { Platform, PlayerState } from './types.ts';
import { ChairsPlay, type ChairsHost } from './w5ChairsPlay.ts';

/** a canvas that keeps the highest painted edge (y, its line's half width in) and every translate */
function recorder() {
  let ys: number[] = [];
  const out = { top: Infinity, moved: [] as number[], bent: 0, tall: 1 };
  const at = (...v: number[]) => { for (const y of v) ys.push(y); };
  const own: Record<string, unknown> = {
    lineWidth: 1, globalAlpha: 1,
    beginPath: () => { ys = []; }, moveTo: (_x: number, y: number) => at(y), lineTo: (_x: number, y: number) => at(y),
    bezierCurveTo: (_a: number, b: number, _c: number, d: number, _e: number, f: number) => at(b, d, f), quadraticCurveTo: (_a: number, b: number, _c: number, d: number) => at(b, d),
    roundRect: (_x: number, y: number, _w: number, h: number) => at(y, y + h), arc: (_x: number, y: number, r: number) => at(y - r, y + r), ellipse: (_x: number, y: number, _a: number, r: number) => at(y - r, y + r),
    stroke: () => { out.top = Math.min(out.top, Math.min(...ys) - (own.lineWidth as number) / 2); }, fill: () => { out.top = Math.min(out.top, ...ys); },
    translate: (_x: number, y: number) => { out.moved.push(y); },
    // (a tilt, or a squash that is no plain turn about)
    rotate: (a: number) => { if (Math.abs(a) > 1e-6) out.bent++; }, scale: (x: number, y: number) => { out.tall *= y; if (Math.abs(Math.abs(x) - 1) > 1e-6 || Math.abs(y - 1) > 1e-6) out.bent++; },
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
  };
  const g = new Proxy(own, { get: (o, k) => o[k as string] ?? (() => undefined), set: (o, k, v) => { o[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  return { g, out };
}
const topOf = (n: WoodPiece, h = 0) => { const r = recorder(); paintWood(r.g, n, h); return -r.out.top; };

test("the wood's drawn top is where he stands: a dining back at each of its three heights, and a polite armchair's; planted (another height's back): RED", () => {
  for (const up of DINING.tops) assert.ok(Math.abs(topOf('back', up) - up) < 0.05, `the back at ${up} is drawn ${topOf('back', up).toFixed(2)} tall`);
  // (the armchair's: its own picture, and how far down in the grass its foot is laid)
  const row = { x0: 0, x1: 600, y: 900, at: [300] } as unknown as ChairStretch, c = newStretch(row).chairs[0], r = recorder();
  Object.assign(c, { x: 300, phase: 'stand', t: 5, bow: 0, pose: 1, away: 0 });
  drawFollower(r.g, c, 900, 0);
  const foot = r.out.moved[r.out.moved.length - 1];
  assert.ok(Math.abs(foot - topOf('politeBack') - (900 - CHAIRS.backUp)) < 0.05, `the armchair's wood is drawn at ${(foot - topOf('politeBack')).toFixed(2)}, he stands at ${900 - CHAIRS.backUp}`);
  assert.ok(Math.abs(topOf('back', DINING.tops[0]) - DINING.tops[1]) > 20, 'planted');
});

test('a cushion over a drop hangs on silk, one on the ground does not; no thread crosses anything he can stand on or hold', () => {
  let hung = 0, stood = 0;
  const levels = generateAllLevels();
  for (const l of Object.values(DIRECT_LEVELS)) for (const o of l.layouts) for (const s of ['normal', 'easy'] as const) {
    if (!o[s].beats.some((b) => b.cushions?.length)) continue;
    const own = levels.find((q) => q.id === l.id);
    if (!own) continue;
    const st = layDirect({ ...own, unlocked: true }, o[s], s) as unknown as { platforms: Platform[]; vines: Array<{ x: number; topY: number; length?: number }>; proto: { w5: { cushions: Cushion[] } } };
    for (const c of st.proto.w5.cushions) {
      if (!cushionHung(c, st.platforms)) { stood++; continue; }
      hung++;
      for (const x of [c.x - 33, c.x + 33]) {
        const p = st.platforms.find((q) => q.type !== 'bouncy' && q.x < x + 2 && q.x + q.width > x - 2 && q.y < c.y - 4 && q.y + q.height > c.y - HUNG_UP);
        assert.equal(p, undefined, `${l.id} ${s}: a thread of the cushion at ${c.x} crosses the floor at ${p?.x}, ${p?.y}`);
        assert.ok(!st.vines.some((v) => Math.abs(v.x - x) < 24 && v.topY < c.y), `${l.id} ${s}: a thread of the cushion at ${c.x} by a vine`);
      }
    }
  }
  assert.ok(hung >= 2 && stood >= 2, `${hung} hung, ${stood} on the ground`);
  assert.ok(!cushionHung({ x: 100, y: 960, w: 84 }, [{ type: 'solid', x: 0, y: 1000, width: 300 }]), 'planted: on the ground');
});

test("while he stands on an armchair's wooden back it stands straight and still, on every beat, whatever pose it was in; planted (he is beside it): it bobs", () => {
  const Y = 900, row = { x0: 0, x1: 900, y: Y, at: [400], lane: 'left', ids: [{ seat: 1, back: 2 }] } as unknown as ChairStretch;
  const bent = (on: boolean, facing: 1 | -1, pose: number, bow: number) => {
    const pl = [1, 2].map((id) => ({ id, x: 0, y: Y - (id === 1 ? CHAIRS.seatUp : CHAIRS.backUp), width: 30, height: 20, type: 'solid' })) as Platform[];
    const play = new ChairsPlay({ followers: [row] }, [{ id: 9, x: -400, y: Y, width: 2000, height: 80, type: 'solid' } as Platform, ...pl]), back = pl[1];
    const p = { x: 0, y: 0, vx: 0, vy: 0, width: 44, height: 48, facing, grounded: true } as unknown as PlayerState;
    const c = play.view[0].st.chairs[0] as { pose: number; bow: number };
    Object.assign(c, { pose, bow });
    let out = 0;
    for (let k = 0; k < 80; k++) {
      Object.assign(p, on ? { x: back.x + back.width / 2, y: back.y } : { x: 700, y: Y }, { vx: 0, vy: 0, grounded: true });
      play.step(1 / 30, { t: k / 30, player: p, steer: 0, tip() {}, sfx() {} } as ChairsHost, false);
      const r = recorder();
      play.drawBack(r.g, () => true);
      out += r.out.bent;
      if (on) assert.ok(Math.abs(p.y - (Y - CHAIRS.backUp)) < 0.01, 'he is still on it');
    }
    return out;
  };
  for (const f of [1, -1] as const) for (const pose of [0, 1, 2, 3]) for (const bow of [0, 1]) assert.equal(bent(true, f, pose, bow), 0, `facing ${f}, pose ${pose}, bow ${bow}`);
  assert.ok(bent(false, 1, 0, 0) > 10, 'planted: beside it, his back turned');
});

test("an armchair on the floor bobs and crouches in its cushions only: its wood is never squashed, so its top is where he lands; planted (in its hop): it stretches", () => {
  const row = { x0: 0, x1: 600, y: 900, at: [300] } as unknown as ChairStretch, c = newStretch(row).chairs[0];
  let gave = 0;
  for (const pose of [0, 1, 2, 3]) for (const bow of [0, 1]) for (const age of [0.05, 0.2, 5]) for (let k = 0; k < 40; k++) {
    Object.assign(c, { x: 300, phase: 'stand', t: age, bow, pose, away: 1 });
    const r = recorder();
    drawFollower(r.g, c, 900, (k / 40) * CHAIRS.beat, { hops: true });
    gave += r.out.bent;
    assert.ok(Math.abs(r.out.tall - 1) < 1e-6, `pose ${pose}, bow ${bow}, ${age} s, beat ${k}/40: the wood is drawn ${r.out.tall.toFixed(3)} of its height`);
  }
  assert.ok(gave > 100, 'the cushions do give');
  const r = recorder();
  Object.assign(c, { phase: 'hop', hop: 'creep', t: CHAIRS.hopT / 2, bow: 0, pose: 0, from: 300, to: 244 });
  drawFollower(r.g, c, 900, 0);
  assert.ok(Math.abs(r.out.tall - 1) > 0.02, 'planted');
});
