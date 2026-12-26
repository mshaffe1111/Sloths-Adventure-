/**
 * 8-7: HOW SOON DOES HE LET GO WHEN HE MEANS IT (ENG-BOTS2, judging the cure of the second flick). The builder's own hand plays till he hangs for the n-th time; there the thumb is taken over: he waits so long, and then
 * he means it: a flick up, or a push to the side. If nothing comes of a flick he flicks again every 0.4 s, as anybody does. How long till he is out of the gap (s), told apart by how he came in: he ran in (or fell in), or
 * his flick brought him.   npx tsx tools/inspect/letGo87.ts [--catches 24]
 */
import '../../src/game/headlessDom.ts';
import { inPlace } from '../../src/game/direct/chairsToy.ts';
import type { Sleepwalk } from '../../src/game/sleepwalk.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { playSleep } from '../difficulty/sleepWalkHand.ts';

class There extends Error {}
type Got = { flick: number; left: number | null; first: boolean };
function once(s: 'normal' | 'easy', n: number, waits: number, then: 'up' | 'side'): Got | null {
  let r!: RealPlay, frame!: (p: Pad) => void, k = 0, hung = 0, was = false, flickAt = -99;
  const run = () => (r.e as unknown as { pieces: Array<{ kind: string; run: Sleepwalk }> }).pieces.find((q) => q.kind === 'sleepwalk')!.run;
  try {
    inPlace('8-7', 1, (q) => { q.useRealInput(undefined, true); q.safe = false; r = q; frame = q.frame.bind(q); q.frame = (pad) => { if (pad.press || (pad.jump && !held)) flickAt = k / 30; held = !!pad.jump; frame(pad); k++; const h = !!run().hangs; if (h && !was && ++hung === n) throw new There(); was = h; }; }, () => playSleep(s, 'quick', 1));
    return null;
  } catch (e) { if (!(e instanceof There)) throw e; }
  const flick = k / 30 - flickAt, tick = (pad: Pad = {}) => { frame(pad); k++; };
  for (let i = 0; i < Math.round(waits * 30); i++) tick(); const g = run().hangs?.gap; if (g === undefined) return null;
  for (let i = 0; i < 75; i++) { const on = i % 12; tick(then === 'up' ? (on === 0 ? { press: true, jump: true, up: true } : on < 4 ? { jump: true } : {}) : { right: true }); if (!run().hangs || run().hangs!.gap !== g) return { flick, left: (i + 1) / 30, first: i < 12 }; }
  return { flick, left: null, first: false };
}
let held = false;
const arg = process.argv.indexOf('--catches'), N = arg > 0 ? Number(process.argv[arg + 1]) : 24, mid = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const s of ['normal', 'easy'] as const) for (const then of ['up', 'side'] as const) for (const waits of [0.15, 0.3, 0.5, 0.8, 1.2]) {
  const all = Array.from({ length: N }, (_, i) => once(s, i + 1, waits, then)).filter((q): q is Got => !!q);
  const say = (name: string, q: Got[]) => (q.length ? `${name} ${q.length}: ${then === 'up' ? `the first flick does it ${q.filter((z) => z.first && z.left !== null).length}, ` : ''}out after ${mid(q.map((z) => z.left ?? 9)).toFixed(2)} s (longest ${Math.max(...q.map((z) => z.left ?? 9)).toFixed(2)})` : `${name} 0`);
  console.log(`${s}, he hangs ${waits} s, then ${then === 'up' ? 'flicks up' : 'pushes to the side'} | ${say('ran in', all.filter((q) => q.flick > 1.6))} | ${say('flicked in', all.filter((q) => q.flick <= 1.6))}`);
}
