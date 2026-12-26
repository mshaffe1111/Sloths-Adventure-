/**
 * 9-1 BY A CHILD'S THUMB (ENG-BOTS2; READ-1 lost the stick five times by flicking every half second over soft earth), over the builder's two hands (pepperHand.ts): `child`, who was told nothing, and `knows`, who knows the
 * way. On top of either, while he is on the stick:
 *   flick N   he flicks up again every N s, the thumb down all the while: on the stick that is a pull
 *   taught    "Pull down. Higher!": from the high step on he pulls down at every landing
 *   double    a second flick 0.3 to 0.7 s (Easy 1.25) after a flick, on 23 (Easy 30) of 100 (childThumb.ts), and after every taking of a stick
 *   lies, looks   (childThumb.ts) as he takes a stick, is thrown by a belly or comes under a tree
 * Counted: sticks left in the earth of the wide field, where nobody needs a tree; all left in the earth; burnt up; seconds without one; red and put back.
 *   npx tsx tools/inspect/child91.ts [--runs 24] [--hand child|knows] [--setting normal,easy] [--as plain,flick0.5,...]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { PEPPER as T } from '../../src/game/direct/stickHarness.ts';
import type { StickPiece } from '../../src/game/pieces/stickPiece.ts';
import { childPepper, playPepper } from '../difficulty/pepperHand.ts';
import { ChildThumb, type Habit } from './childThumb.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
interface Got { won: boolean; t: number; field: number; plants: number; gone: number; bare: number; red: number; back: number; deepHot: number; x: number; where: string[] }
export function play91(setting: 'normal' | 'easy', seed: number, hand: 'child' | 'knows', as: string): Got {
  const proto = RealPlay.prototype as unknown as { frame(p: Pad): void }, frame = proto.frame, habits = (['double', 'lies', 'looks'] as string[]).includes(as) ? [as as Habit] : [], thumb = new ChildThumb(new Set(habits), seed, setting, 0.3), every = as.startsWith('flick') ? Number(as.slice(5)) : 0;
  /** `late N`: whatever his hand means to do, the glass has it N s later */ const late = as.startsWith('late') ? Math.round(Number(as.slice(4)) * 30) : 0, line: Pad[] = [];
  let k: StickPiece | undefined, t = 0, bare = 0, next = 0, n = 0, held = '', c = 0, had = false; const where: string[] = []; let deepHot = 0, lastX = 0, lastLeft = 0;
  proto.frame = function (this: RealPlay, pad: Pad) {
    k ??= (this.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'stick') as unknown as StickPiece; const p = this.p, r = k.run; t += 1 / 30; let out = pad;
    if (had && !r.has && k.splash < 0) bare += 1 / 30; had ||= r.has;
    for (; n < k.log.length; n++) { const l = k.log[n]; if (['takes', 'belly', 'shade'].includes(l.what)) held = `${l.what} ${++c}`; if (l.what === 'plants') where.push(`${Math.round(l.x)}`); if (l.what === 'lands') { if (lastLeft - (l.n ?? 0) >= 2) deepHot++; } lastLeft = l.n ?? lastLeft; } lastX = p.x;
    if (r.on && every) { if (t >= next) { next = t + every * (0.85 + 0.3 * ((seed * 7 + n * 13) % 10) / 10); out = { ...pad, press: true, jump: true }; } else out = { ...pad, press: false, down: false }; }
    else if (as === 'taught' && r.on && p.x > T.step[1]) out = { ...pad, down: p.vy > 0 };
    if (habits.length) out = thumb.pad(out, { held: held || null, lost: 0, taught: null });
    if (late) { line.push(out); out = line.length > late ? line.shift()! : {}; }
    if (process.env.TRACE && Math.floor(t * 30) % Number(process.env.TRACE) === 0 && t > Number(process.env.FROM ?? 0) && t < Number(process.env.TO ?? 999)) console.log(`${t.toFixed(1)} x ${Math.round(p.x)} up ${Math.round(T.y - p.y)} ${r.on ? 'on' : r.has ? 'has' : 'bare'} left ${r.left} trees ${k.trees.slice(-3).map((q) => `${Math.round(q.x)}h${Math.round(q.h)}`)} ${JSON.stringify(out)} ${k.log.slice(-1).map((l) => l.what + Math.round(l.x))}`);
    frame.call(this, out);
  };
  try {
    const q = hand === 'child' ? childPepper(setting, seed, 'child', 300) : playPepper(setting, [0, 1, 2], 300), log = q.k.log, x = hand === 'child' ? (q as { x: number }).x : lastX;
    return { won: q.won, t: q.t, field: log.filter((l) => l.what === 'plants' && l.x > T.hot3[0] && l.x < T.beds[2][0]).length, plants: log.filter((l) => l.what === 'plants').length, gone: log.filter((l) => l.what === 'gone').length, bare, red: log.filter((l) => l.what === 'red' || l.what === 'hiss').length, back: q.k.misses, deepHot, x: Math.round(x), where };
  } finally { proto.frame = frame; }
}
if (process.argv[1]?.endsWith('child91.ts')) {
  const N = Number(arg('runs', '24')), hand = arg('hand', 'child') as 'child', kinds = arg('as', 'plain,flick0.35,flick0.5,flick0.7,flick1,taught,double,lies,looks').split(',');
  for (const s of arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>) for (const as of kinds) {
    const q = Array.from({ length: N }, (_, i) => play91(s, i + 1, hand, as)), avg = (f: (g: Got) => number) => (q.reduce((a, g) => a + f(g), 0) / N).toFixed(1), mid = [...q].sort((a, b) => a.t - b.t)[N >> 1].t, stuck = q.filter((g) => !g.won), at = new Map<string, number>(); for (const g of stuck) { const z = String(Math.round(g.x / 100) * 100); at.set(z, (at.get(z) ?? 0) + 1); }
    console.log(`9-1 ${s}, ${hand}, ${as.padEnd(8)}: through ${N - stuck.length}/${N}, ${mid.toFixed(0)} s; left in the earth ${avg((g) => g.plants)} (in the wide field ${avg((g) => g.field)}), burnt up ${avg((g) => g.gone)}, ${avg((g) => g.bare)} s without a stick, burnt double ${avg((g) => g.deepHot)}, red ${avg((g) => g.red)}, put back ${avg((g) => g.back)}${stuck.length ? `; not through at x ${[...at].map(([z, m]) => `${z} (${m})`).join(', ')}` : ''}`);
  }
}
