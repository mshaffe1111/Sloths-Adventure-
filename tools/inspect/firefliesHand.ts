/**
 * A HUMAN HAND ON THE FIREFLIES' MOVES (ENG-W6LIGHTS; toys 6-79, 6-80): the shared hand (tools/difficulty/hand.ts, version 1.1) hops and leaps; these are
 * the moves it cannot do. Its three thumbs, their lateness and slips copied from it (HANDS). ROUGH: the habits are guesses; read two rows side by side.
 *   stop    he runs up, sees the pod that hangs back from the lip and lets go beside it, late: is Flicker in it before he goes on?
 *   drop    off the high shelf into the one circle of light, looking where he goes only now and then
 *   dive    under a bunch low on the water, his thumb down late, held a while
 *   boat    the whole wide pool in Flicker's circle: he sees where it is as it was a moment ago, dives under the low bunch, and now and then flicks up
 *   npx tsx tools/inspect/firefliesHand.ts [--n 100] [--move stop,drop,dive,boat] [--setting both]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { GLOW_ROW, GLOW_TOYS, GLOW_TOY, REST_ROW, REST_TOY } from '../../src/game/direct/firefliesHarness.ts';
import type { FirefliesPiece } from '../../src/game/pieces/firefliesPiece.ts';

/** tools/difficulty/hand.ts HANDS, version 1.1, to the digit */
const HANDS = { sure: { late: 0.15, early: 40 }, ordinary: { late: 0.35, early: 20 }, child: { late: 0.6, early: 12 } } as const;
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--n') ?? 100), moves = (arg('--move') ?? 'stop,drop,dive,boat').split(','), set = arg('--setting') ?? 'both', DT = 1 / 30;
for (const [id, lay] of GLOW_TOYS) DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
const TOP = 784;

interface Try { miss: string | null; secs: number; bumps: number }
function one(move: string, r: RealPlay, late: number, early: number, u: () => number): Try {
  const p = r.p, w = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'fireflies') as FirefliesPiece;
  const e = r.e as unknown as { pricedFall: (...a: unknown[]) => boolean; lives: number };
  let back = 0, bumps = 0, t = 0;
  const was = e.pricedFall.bind(e);
  e.pricedFall = (...a) => { back++; p.hp = 5; return was(...a); };
  const away = w.bunches.map(() => false);
  const step = (pad: Pad) => { r.frame(pad); t += DT; w.bunches.forEach((b, i) => { if (!b.home && !away[i]) bumps++; away[i] = !b.home; }); };
  const at = (x: number, y: number) => { p.x = x; p.y = y; p.vx = p.vy = 0; p.grounded = false; p.swim = undefined; };
  const end = (miss: string | null): Try => ({ miss, secs: t, bumps });
  if (move === 'stop') {
    const l = w.lanterns[2], [, z] = GLOW_ROW.three.stand;
    at(l.x - 420, 765);
    // (he lets go as he comes to it, as late as he is; and stands as long as it takes him to wonder)
    const let0 = l.x - 90 + u() * 40, slip = u() * late, stay = 0.5 + u() * 1.4;
    let gone = -1, stood = 0;
    while (t < 12) {
      if (gone < 0 && p.x > let0) gone = t;
      const run = gone < 0 || t < gone + slip;
      step(run ? { right: true } : {});
      if (!run) stood += DT;
      if (w.seat === 2) return end(null);
      if (stood > stay + 0.35) return end(p.x > z ? 'ran past it' : 'left too soon');
    }
    return end('lost');
  }
  if (move === 'drop') {
    // (he called Flicker before he climbed)
    const s = GLOW_ROW.four;
    at(s.stand[0] + 50, 765);
    while (w.seat !== 3 || w.mode !== 'sit' || w.lanterns[3].k < 1) { step({}); if (t > 8) return end('lost'); }
    at(s.shelf[0] + 60, s.high - 2);
    // (now and then he jumps off it, and holds on to the way he goes, late)
    const leap = u() < 3 / early, off = 0.1 + u() * late;
    let air = -1;
    for (let k = 0; k < 300 && !back; k++) {
      if (!p.grounded && p.x > s.shelf[1] - 30 && air < 0) air = t;
      step({ right: air < 0 || t < air + off, ...(leap && p.x > s.shelf[1] - 50 && p.grounded ? { press: true, jump: true } : {}) });
      if (p.swim && p.y > TOP + 20 && t > 1 && air > 0 && t > air + 1.4) return end(null);
      if (air > 0 && p.grounded && p.y > TOP - 20) return end(null);
    }
    return end(back ? 'into the gray' : 'lost');
  }
  if (move === 'dive') {
    const b = w.bunches[1];
    at(b.x - 330, TOP + 10);
    for (let k = 0; k < 14; k++) step({});
    bumps = 0;
    const from = b.x - 230 + u() * 40, slip = u() * late, deep = 0.55 + u() * 0.4;
    let down = -1;
    while (t < 8 && p.x < b.x + 120 && !back) { if (down < 0 && p.x > from) down = t; const on = down >= 0 && t > down + slip && t < down + slip + deep; step({ right: true, ...(on ? { down: true } : {}) }); }
    return end(bumps ? 'touched them' : back ? 'into the gray' : null);
  }
  // the boat
  const T = REST_ROW.wide, l = w.lanterns[0], b = w.bunches.find((q) => q.x === T.low)!;
  at(T.stand[1] - 60, 765);
  while (w.mode !== 'sit' || l.k < 1) { step({}); if (t > 8) return end('lost'); }
  t = 0; bumps = 0;
  // (what he sees is as old as he is late, and he looks again every now and then)
  const seen: number[] = [], lag = Math.round((0.1 + late * 0.5) / DT);
  let push = true, pull = false, next = 0, dive = -1, flick = 0;
  while (t < 60) {
    seen.push(p.x - l.x);
    const off = seen[Math.max(0, seen.length - 1 - lag)];
    if (t >= next) { push = off < l.r * 0.3; pull = off > l.r * 0.6; next = t + 0.15 + u() * late; flick = p.swim && u() < 1 / (early * 4) ? 2 : 0; }
    if (dive < 0 && p.x > b.x - 200 + u() * 20) dive = t + u() * late;
    const under = dive >= 0 && t > dive && p.x < b.x + 90;
    const press = flick-- > 0;
    step({ ...(push || under || l.x > T.to - 4 ? { right: true } : pull ? { left: true } : {}), ...(under && p.y < b.y + 52 + 100 ? { down: true } : {}), ...(press && !under ? { press: true, jump: true } : {}) });
    if (back) return end(bumps >= 3 ? 'three bumps' : 'swam out of the light');
    if (p.x > T.x1 && p.grounded) return end(null);
  }
  return end('lost');
}

for (const setting of ['normal', 'easy'] as const) {
  if (set !== 'both' && set !== setting) continue;
  for (const move of moves) {
    const id = move === 'stop' || move === 'drop' ? GLOW_TOY : REST_TOY;
    withFixtureConfig(threadFixtureLevel(id), () => {
      for (const [who, h] of Object.entries(HANDS)) {
        setDifficulty(setting);
        let r32 = 58;
        const u = () => (r32 = (Math.imul(r32, 1664525) + 1013904223) >>> 0) / 4294967296, why: Record<string, number> = {};
        let miss = 0, secs = 0, bumps = 0;
        for (let k = 0; k < N; k++) {
          const r = new RealPlay(id, 1);
          r.safe = false;
          const q = one(move, r, h.late, h.early, u);
          secs += q.secs / N; bumps += q.bumps / N;
          if (q.miss) { miss++; why[q.miss] = (why[q.miss] ?? 0) + 1; }
        }
        console.log(`${move.padEnd(5)} ${setting.padEnd(6)} ${who.padEnd(8)} about ${String(Math.round((100 * miss) / N)).padStart(2)} in 100 miss (${miss} of ${N})${miss ? `: ${Object.entries(why).map(([a, n]) => `${a} ${n}`).join(', ')}` : ''}; ${secs.toFixed(1)} s, ${bumps.toFixed(2)} bumps`);
      }
    });
  }
}
