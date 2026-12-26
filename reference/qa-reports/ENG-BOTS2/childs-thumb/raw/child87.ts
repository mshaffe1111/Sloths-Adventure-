/**
 * 8-7 BY A CHILD'S THUMB (childThumb.ts), over its builder's own hand (sleepWalkHand.ts). What has him: the gap he hangs in. What he is taught: "Hang in there. They walk across.": once he hangs he hangs on, while anybody
 * walks and at most HOLDS s, whoever needs him elsewhere. Lost: one of them falls.
 *   npx tsx tools/inspect/child87.ts [--runs 6] [--setting normal,easy] [--habit plain,taught,...] [--often 0.2]
 */
import type { Sleepwalk } from '../../src/game/sleepwalk.ts';
import { playSleep } from '../difficulty/sleepWalkHand.ts';
import { childInside } from './childInside.ts';
import { childPlays } from './childThumb.ts';

/** (s; guess) */
const HOLDS = 6;
if (process.argv[1]?.endsWith('child87.ts')) childPlays('8-7', (s, seed, thumb) => childInside('8-7', seed, thumb, (r, notes) => {
  const run = () => (r.e as unknown as { pieces: Array<{ kind: string; run: Sleepwalk }> }).pieces.find((q) => q.kind === 'sleepwalk')!.run; let last = run(), n = 0, lost = 0, k = 0, was = false, since = 0;
  return {
    see: () => {
      const q = run(); if (q !== last) { last = q; n = 0; }
      for (; n < q.log.length; n++) { const e = q.log[n]; if (e.what === 'falls') lost++; if (e.what === 'leaves' && (e.n ?? 0) > 0) notes.push(`left with somebody on him${since < 0.75 ? ', at once' : ''}`); }
      since = q.hangs ? since + 1 / 30 : 0; if (q.hangs && !was) k++; was = !!q.hangs;
      return { held: q.hangs ? `gap ${q.hangs.gap}.${k}.${q.row.gaps[q.hangs.gap].y}` : null, lost, taught: q.hangs && since < HOLDS && q.walkers.some((w) => w.how === 'walks' || w.how === 'climbs') ? {} : null };
    },
    place: (h) => `gap ${h.split(' ')[1].split('.')[0]} at y ${h.split('.')[2]}`,
  };
}, () => playSleep(s, 'typical', seed)));
