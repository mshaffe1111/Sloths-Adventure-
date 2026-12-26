/**
 * 8-7: DOES A PETAL TEMPT HIM TO LET GO (the lead, 12-26: "does a petal on his tummy tempt a child to flick and drop somebody?"; ENG-BOTS2). Over the builder's ordinary hand: he hangs, sees a petal by him, and flicks up at
 * it `react` s later, whoever walks over him; once for each petal, each time he sees it from a gap.   npx tsx tools/inspect/tempt87.ts [--runs 8] [--setting normal,easy]
 */
import type { Sleepwalk } from '../../src/game/sleepwalk.ts';
import { playSleep } from '../difficulty/sleepWalkHand.ts';
import { childInside } from './childInside.ts';
import { ChildThumb } from './childThumb.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const SEES = 330, N = Number(arg('runs', '8'));
for (const s of arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>) for (const react of arg('react', '-1,0.1,0.2,0.35,0.5,0.8').split(',').map(Number)) {
  let falls = 0, dropped = 0, flicks = 0, over = 0, got = 0, all = 0, home = 0, time = 0;
  for (let seed = 1; seed <= N; seed++) {
    let petals: Array<{ type: string; hidden?: unknown; collected: boolean; x: number; y: number }> = [];
    const q = childInside('8-7', seed, new ChildThumb(new Set(['taught']), seed, s), (r) => {
      const e = r.e as unknown as { pieces: Array<{ kind: string; run: Sleepwalk }>; currentStage: { collectibles: typeof petals } }, run = () => e.pieces.find((k) => k.kind === 'sleepwalk')!.run; petals = e.currentStage.collectibles.filter((c) => c.type === 'flower');
      const seen = new Set<string>(); let t = 0, at = Infinity, down = 0, n = 0, last = run(), left = -9, had = 0;
      return {
        see: () => {
          const R = run(), h = R.hangs, p = r.p; t += 1 / 30; if (R !== last) { last = R; n = 0; }
          for (; n < R.log.length; n++) if (R.log[n].what === 'falls') { falls++; if (process.env.TRACE) { const w = R.walkers[R.log[n].who!]; console.log(`  t ${t.toFixed(1)} FALLS den ${w.den} x ${Math.round(w.x)} y ${Math.round(w.y)}`); } if (t - left < 2.5 && had) dropped++; }
          if (!h) { at = Infinity; } else if (react >= 0) { const c = petals.find((k) => !k.hidden && !k.collected && Math.abs(k.x - p.x) < SEES / 1.6 && p.y - k.y > -60 && p.y - k.y < SEES && !seen.has(`${h.gap}:${k.x},${k.y}`)); if (c && at === Infinity) { seen.add(`${h.gap}:${c.x},${c.y}`); at = t + react; } }
          let taught = null; if (h && t >= at) { at = Infinity; down = 4; flicks++; had = R.over().filter((w) => w.how === 'walks').length; if (had) over++; left = t; if (process.env.TRACE && had) { const g = R.row.gaps[h.gap]; console.log(`  t ${t.toFixed(1)} flicks at gap ${h.gap} (x ${g.x0}-${g.x1}, y ${g.y}, ${R === e.pieces.find((k) => k.kind === 'sleepwalk')!.run && R.row.ground ? 'ground' : 'tree'}); on him: ${R.over().map((w) => `den ${w.den} ${w.dir > 0 ? 'right' : 'left'} ${(((w.dir > 0 ? w.x - g.x0 : g.x1 - w.x)) / (g.x1 - g.x0)).toFixed(2)} over, turn ${w.turn.toFixed(1)}, back ${w.dir === w.back.dir}`).join(' | ')}`); } taught = { press: true, jump: true, up: true }; } else if (down > 0) { down--; taught = { jump: true }; }
          return { held: h ? `gap ${h.gap}` : null, lost: 0, taught };
        }, place: (h) => h,
      };
    }, () => playSleep(s, 'typical', seed));
    if (q.through) home++; time += q.t; got += petals.filter((c) => c.collected).length; all += petals.length;
  }
  console.log(`8-7 ${s}, ${react < 0 ? 'does not mind the petals' : `flicks up at a petal ${react} s after he sees it`}: home ${home}/${N}, ${(time / N).toFixed(0)} s, petals ${(got / N).toFixed(1)} of ${all / N}; ${react < 0 ? '' : `flicked ${flicks} times, with somebody on him ${over}, dropped by it ${dropped}; `}falls in all ${falls}`);
}
