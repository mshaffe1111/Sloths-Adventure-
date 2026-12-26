/**
 * 8-6 BY A CHILD'S THUMB (childThumb.ts), over its builder's own people (swoopPeople.ts). One finger, down or not. What has him: a crown he is down on (`crown`), a swoop that carries him up (`swung`), somebody's belly
 * or breath that throws him (`carried`). What he is taught: "Fall long, then hold: up you go!": from the third valley on he lets go the moment he is over the edge, whether the next crown
 * asks it or not, and opens as his own hand does; and once told "Land softly: leaf open!", he comes down on every bed with the leaf open early.
 *   npx tsx tools/inspect/child86.ts [--runs 6] [--setting normal,easy] [--habit plain,taught,...] [--often 0.2]
 */
import '../../src/game/headlessDom.ts';
import { chairToy, inPlace } from '../../src/game/direct/chairsToy.ts';
import { SWOOP_PAINT_TOY, swoopToyLayout } from '../../src/game/direct/swoopHarness.ts';
import type { SwoopPiece } from '../../src/game/pieces/swoopPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { childPlays, childRun, type Level, type Sight } from './childThumb.ts';
import { neverLearns } from './swoopPeople.ts';

/** told how to land, he opens so high over a bed (px) */
const SOFT = 250;
export function level86(setting: 'normal' | 'easy', seed: number): Level {
  let r!: RealPlay; inPlace('8-6', 1, (q) => { q.useRealInput(undefined, true); q.safe = false; }, () => { r = chairToy(SWOOP_PAINT_TOY, (z) => swoopToyLayout(z, 'painted'), setting); });
  const q = (r.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'swoop') as unknown as SwoopPiece, e = r.e as unknown as { gameTime: number; exitTotemReached: boolean }, hand = neverLearns(0.2, 0.45, seed);
  let afoot = 0, down = false, told = false, held: string | null = null, swung = 0, n = 0, /** the valley he has let go over */ fell = -1;
  const flies = () => q.part === 'flies' && !q.done;
  return {
    plan: () => (flies() ? (hand(q, e.gameTime) ? { jump: true } : {}) : { right: true }),
    frame: (pad) => { const on = flies() && !!pad.jump; if (on !== down) { down = on; if (on) q.thumb.down(1); else q.thumb.up(1); } afoot = q.part === 'foot' || q.done ? afoot + 1 : 0; r.frame(flies() || q.part === 'lays' || (afoot && afoot < 15) ? {} : pad); },
    through: () => e.exitTotemReached, at: () => `${q.part}, crown ${q.crest} of ${q.crests.length - 1}, x ${Math.round(r.p.x)}`,
    see(): Sight {
      const f = q.f, c = q.crests; if (!flies()) return { held: null, lost: q.sentBack, taught: null };
      told ||= q.words()?.startsWith('Land') === true;
      for (; n < q.log.length; n++) { const w = q.log[n].what; if (w === 'open') { swung++; held = `swung ${q.crest}.${swung}`; } else if (w === 'float' || w === 'boing') held = `carried ${q.crest}.${n}`; }
      if (f.mode === 'perch') held = `crown ${q.crest}`; else if (held?.startsWith('crown') || f.mode === 'dive') held = null;
      // (taught) over the edge: let go at once, and his own hand opens; over a bed: open early
      if (f.mode === 'perch' || f.mode === 'down') fell = -1;
      let taught: Sight['taught'] = null, j = 0; c.forEach((k, z) => { if (k.x + k.flat[1] <= f.x) j = z; });
      const next = c[j + 1], bed = !!next && (next.land || j + 1 === c.length - 1), over = f.x - c[j].x - c[j].flat[1];
      if (swung >= 2 && next && f.mode !== 'perch' && f.mode !== 'down') {
        if (f.mode === 'dive') { if (told && bed && f.x > next.x - next.flat[0] - 60 && next.y - f.y < SOFT) taught = { jump: true }; }
        else if (!bed && over > 0 && over < 200 && fell < j) { taught = {}; fell = j; }
        else if (!bed && over > 0 && over < 330 && fell === j && f.mode === 'glide') taught = {};
      }
      return { held, lost: q.sentBack, taught };
    },
    notes: () => q.log.filter((k) => ['thump', 'flank', 'gust', 'woke'].includes(k.what)).map((k) => `${k.what} before crown ${q.crests.findIndex((c) => c.x + c.flat[1] + 26 > k.x)}`),
    place: (h) => { const [k, i] = h.split(' '); return `${k === 'crown' ? 'down on' : k === 'swung' ? 'swung up after' : 'thrown up from'} crown ${i.split('.')[0]}`; },
  };
}
if (process.argv[1]?.endsWith('child86.ts')) childPlays('8-6', (s, seed, thumb) => childRun(level86(s, seed), thumb), true);
