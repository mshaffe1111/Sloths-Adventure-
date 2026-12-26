/**
 * 8-2 BY A CHILD'S THUMB (childThumb.ts), over its builder's own hand (dreamPlays.ts dreamWalk, which runs its own loop: the thumb sits inside it). What has him: a flower, and the tapir's back. What he is taught: hang in
 * a flower, let go, and there is a branch where there was none. So he does it at every flower he comes by, whether his way asks it or not: once in each, in each of the two worlds.
 *   npx tsx tools/inspect/child82.ts [--runs 6] [--setting normal,easy] [--habit plain,taught,...] [--often 0.2]
 */
import '../../src/game/headlessDom.ts';
import { inPlace } from '../../src/game/direct/chairsToy.ts';
import { dreamWalk } from '../../src/game/dreamPlays.ts';
import type { DreamPiece } from '../../src/game/pieces/dreamPiece.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { ChildSeat, childPlays, type ChildRun, type ChildThumb, type Sight } from './childThumb.ts';

export function play82(setting: 'normal' | 'easy', seed: number, thumb: ChildThumb): ChildRun {
  let seat!: ChildSeat; const notes: string[] = [];
  const q = inPlace('8-2', 1, (r: RealPlay) => {
    (globalThis as { __p?: () => string }).__p = () => `${Math.round(r.p.x)},${Math.round(r.p.y)} ${H.world} tapir ${Math.round(H.tapir?.x ?? 0)},${Math.round(H.tapir?.y ?? 0)}`; r.safe = false; const e = r.e as unknown as { pieces: Array<{ kind: string }>; standingOnId: number; input: { touchesDown: number } }, H = e.pieces.find((k) => k.kind === 'dream') as unknown as DreamPiece, p = r.p, frame = r.frame.bind(r), seen = new Set<string>(); let n = 0, flick = 0, foot = p.y, idle = 0, x = p.x, back_ = -1, stuck = 0, over: Pad | null = null, spot = { x: p.x, y: p.y, n: 0 }, tries = 0; const vain = new Set<number>();
    const see = (): Sight => {
      for (; n < H.log.length; n++) if (H.log[n].what === 'hops off') notes.push(`hops off flower ${H.log[n].at}`);
      if (p.grounded && !H.hangs) foot = p.y;
      if (H.hangs) { seen.add(`${H.world}:${H.hangs.i}`); flick = 0; }
      const back = !H.hangs && p.grounded && H.row.tapirId !== null && e.standingOnId === H.row.tapirId, held = H.hangs ? `flower ${H.hangs.i}.${H.doors}` : back ? `back ${H.doors}` : null;
      // (taught) a flower over him or a few steps on, that he has not hung in in this world: under it, and up
      let taught: Sight['taught'] = null;
      if (!H.hangs && H.lid < 0 && !H.fresh.holds() && H.world !== 'hill' && H.doors > 0) {
        const i = H.row.blooms.findIndex((f, k) => !f.beetle && !f.low && !seen.has(`${H.world}:${k}`) && Math.abs(f.x - p.x) < 150 && foot - f.y > 60 && foot - f.y < 330), f = H.row.blooms[i];
        if (f && p.grounded) { const d = f.x - p.x; if (Math.abs(d) > 26) taught = d > 0 ? { right: true } : { left: true }; else { flick = 1; seen.add(`${H.world}:${i}`); taught = { press: true, jump: true, up: true }; } }
      }
      // (the hand under him knows no way on: he goes back to the flower that is nearest, and hangs in it, as anybody does who is lost: LOST, "No way on? Sleep on it.")
      idle = p.grounded && !H.hangs && H.lid < 0 && Math.abs(p.x - x) < 1 && back_ < 0 ? idle + 1 : 0; stuck = Math.abs(p.x - x) < 1 ? stuck + 1 : 0; x = p.x; if (H.hangs) back_ = -1;
      // (or it runs to and fro on one spot, between two of its rules)
      if (H.hangs || H.lid >= 0 || back_ >= 0 || Math.abs(p.x - spot.x) > 170 || Math.abs(foot - spot.y) > 200) spot = { x: p.x, y: foot, n: 0 }; else spot.n++;
      if ((idle > 90 || spot.n > 180) && H.world !== 'hill') { idle = 0; spot.n = 0; back_ = H.row.blooms.map((f, k) => ({ f, k })).filter(({ f, k }) => !vain.has(k) && !f.beetle && foot - f.y > 60 && foot - f.y < 330).sort((a, b) => Math.abs(a.f.x - p.x) - Math.abs(b.f.x - p.x))[0]?.k ?? -1; tries = 0; if (back_ < 0) vain.clear(); if (back_ >= 0) notes.push(`lost at x ${Math.round(p.x)}, ${H.world}: back to flower ${back_}`); }
      // (8 s, and he is not in it: he lets the hand play on, and next time it is another one)
      if (back_ >= 0 && ++tries > 240) { vain.add(back_); back_ = -1; flick = 0; } if (H.hangs) vain.clear();
      if (back_ >= 0 && !taught) { const d = H.row.blooms[back_].x - p.x; if (p.grounded && (Math.abs(d) < 26 || stuck > 8)) { flick = 1; stuck = 0; taught = { press: true, jump: true, up: true, ...(Math.abs(d) < 26 ? {} : d > 0 ? { right: true } : { left: true }) }; } else taught = { ...(Math.abs(d) < 12 ? {} : d > 0 ? { right: true } : { left: true }), ...(flick && flick < 9 ? { jump: true } : {}) }; }
      else if (!taught && flick && !p.grounded) { flick++; taught = flick === 11 ? { press: true, jump: true, up: true } : { jump: flick < 9 || flick > 11 }; if (flick > 24) flick = 0; }
      if (back_ >= 0 && taught) { over = taught; taught = null; } else over = null; return { held, lost: H.falls, taught };
    };
    seat = new ChildSeat({ see, place: (h) => { const [k, i] = h.split(' '); return k === 'flower' ? `flower ${i.split('.')[0]}` : `the tapir's back`; } }, thumb);
    // (the hand's thumb rests on the glass or is off it; what the child's does instead is on it if it does anything)
    r.frame = (pad: Pad) => { let out = seat.step(pad); if (over) out = over; if (out !== pad) e.input.touchesDown = out.left || out.right || out.jump || out.press ? 1 : 0; frame(out); };
  }, () => dreamWalk({ late: 0.3, off: 15, loose: true, seed: seed * 71 + 6, fork: seed % 2 ? 'waits' : 'find', past: seed % 3 ? 'high' : 'low' }, setting, 420, 'level'));
  return { through: q.won, t: q.t, lost: q.falls, caught: seat.caught, at: q.log.slice(-2).map((o) => `${o.what} ${o.at}`).join(', '), notes };
}
if (process.argv[1]?.endsWith('child82.ts')) childPlays('8-2', play82);
