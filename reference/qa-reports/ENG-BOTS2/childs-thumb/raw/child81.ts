/**
 * 8-1 BY A CHILD'S THUMB (childThumb.ts), over its builder's own hand (sunHand.ts). What has him: a leaf, a vine, the leaf that threw him. What he is taught: "Stay on the leaf. When it shakes, jump!" (Dot, at the throw's
 * lesson): from then on he stays on every leaf till it shakes, and jumps. And "Wait for the lights. They open the leaves.": the hand waits for them anyway.
 *   npx tsx tools/inspect/child81.ts [--runs 6] [--setting normal,easy] [--habit plain,taught,...] [--often 0.2] [--grown]
 */
import '../../src/game/headlessDom.ts';
import { chairToy, inPlace } from '../../src/game/direct/chairsToy.ts';
import { SUN_PAINT_TOY, sunPaintLayout } from '../../src/game/direct/sunHarness.ts';
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { SunHand } from './sunHand.ts';
import { childPlays, childRun, type Level, type Sight } from './childThumb.ts';

export function level81(setting: 'normal' | 'easy', seed: number, /** the hand under it: a child's (late, clumsy, looks), or an ordinary grown-up's */ child = true): Level {
  let r!: RealPlay; inPlace('8-1', 1, (q) => { q.useRealInput(undefined, true); q.safe = false; }, () => { r = chairToy(SUN_PAINT_TOY, sunPaintLayout, setting); });
  const e = r.e as unknown as { exitOn: boolean; pieces: Array<{ kind: string }> }, P = e.pieces.find((q) => q.kind === 'sun') as unknown as SunPiece, S = P.sun, L = S.row.leaves, T = S.row.trees, p = r.p;
  const h = new SunHand(P, child ? 12 : 9, 'read', seed, child, child ? 6 : 0), told = T.findIndex((t) => t.throws), door = S.row.last?.out?.door.x ?? Infinity;
  /** he waits for it to shake so long, and then goes on by himself (s; guess) */ const PATIENT = Number(process.env.PATIENT ?? 5), vain: string[] = [];
  let shook = 0, on = -1, stood = 0;
  const leafAt = () => (p.grounded && !p.climbing ? L.findIndex((l) => Math.abs(l.x - p.x) < (l.w ?? 112) / 2 + 20 && Math.abs(l.y - p.y) < 6) : -1);
  let thrown = 0;
  return {
    plan: () => h.pad(p as never), frame: (pad) => r.frame(pad), through: () => e.exitOn || (p.grounded && p.x > door - 30),
    notes: () => vain,
    at: () => `x ${Math.round(p.x)}, tree ${S.tree}`,
    see(): Sight {
      const i = leafAt(), n = (w: string) => P.log.filter((q) => q.what === w).length; thrown = n('leaps');
      const held = p.climbing ? `vine ${S.tree}` : i >= 0 ? `leaf ${i}` : !p.grounded && p.vy < -700 ? `thrown ${S.tree}.${thrown}` : null, l = L[i];
      // (taught: he stays till it shakes, sees that 0.3 s late, and jumps, his thumb toward the next leaf over him or before him)
      let taught: Sight['taught'] = null;
      if (i !== on) { on = i; stood = 0; } else stood += 1 / 30; const told_ = l && l.of !== undefined && !l.kept && !l.lamp && S.tree > told && l.of > told;
      if (told_ && S.leaves[i].is !== 'folds' && Math.abs(stood - PATIENT) < 0.02) vain.push(`never shook: leaf ${i} (tree ${l.of}, ${l.way ?? 'both'}, x ${l.x})`);
      if (stood < PATIENT && l && l.of !== undefined && !l.kept && !l.lamp && S.tree > told && l.of > told) {
        if (S.leaves[i].is !== 'folds') { shook = 0; taught = {}; } else if (++shook >= 9) { const to = L.filter((q) => q.of === l.of && q.way === l.way && (T[l.of! + 1]?.y ?? 0) < T[l.of!].y - 500 ? q.y < l.y - 40 : q.of === l.of && q.way === l.way && q.x > l.x + 20).sort((a, b) => Math.hypot(a.x - l.x, a.y - l.y) - Math.hypot(b.x - l.x, b.y - l.y))[0] ?? T[l.of + 1]; taught = { ...(to.x > p.x + 20 ? { right: true } : to.x < p.x - 20 ? { left: true } : {}), ...(shook === 9 ? { press: true } : {}), jump: true }; } else taught = {};
      } else shook = 0;
      return { held, lost: n('falls') + n('drops'), taught };
    },
    place: (held) => { const [k, i] = held.split(' '), t = k === 'leaf' ? L[Number(i)].of ?? -1 : Math.floor(Number(i)); const l = k === 'leaf' ? L[Number(i)] : null; return `${k}${l ? (l.lamp ? ' of the way out' : l.kept ? ' held for him' : ` at tree ${t}${T[t]?.lean ? ' (climb)' : ''}, ${l.way ?? 'both'}`) : ` at tree ${t}`}`; },
  };
}
if (process.argv[1]?.endsWith('child81.ts')) childPlays('8-1', (s, seed, thumb) => childRun(level81(s, seed, !process.argv.includes('--grown')), thumb));
