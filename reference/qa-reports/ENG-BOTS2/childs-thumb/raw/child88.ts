/**
 * 8-8 BY A CHILD'S THUMB (childThumb.ts), over its builder's own hand (nightTreeHand.ts). What has him: a hollow he is in, a belly that throws him, the little one on his back. The level says nothing in words, so there is no
 * `taught`. Lost: somebody is woken, or up again.
 *   npx tsx tools/inspect/child88.ts [--runs 6] [--setting normal,easy] [--habit plain,double,...] [--often 0.2]
 */
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { playTree } from '../difficulty/nightTreeHand.ts';
import { childInside } from './childInside.ts';
import { childPlays } from './childThumb.ts';

if (process.argv[1]?.endsWith('child88.ts')) childPlays('8-8', (s, seed, thumb) => childInside('8-8', seed, thumb, (r) => {
  const P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece; let was: string[] = [], lost = 0, k = 0, air = false, on = '';
  return {
    see: () => {
      const m = P.tree.beasts.map((b) => b.mode as string); if (m.length === was.length) m.forEach((q, i) => { if (was[i] === 'over' && q === 'stroll') lost++; }); was = m;
      const p = r.p, toss = !p.grounded && p.vy < -520, held = P.doors && !P.doors.run ? null : P.doors?.run?.babe === 'back' ? 'the little one on his back' : toss ? 'thrown up' : (r.e as unknown as { player: { hidden?: boolean } }).player.hidden ? 'in a hollow' : null;
      if (held && held !== on) k++; on = held ?? ''; air = toss; void air;
      return { held: held && `${held}|${k}`, lost, taught: null };
    },
    place: (h) => h.split('|')[0],
  };
}, () => playTree(s, 'typical', seed)));
