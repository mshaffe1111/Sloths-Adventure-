/**
 * WHO RIDES THE HEAD HOW WELL (ENG-W7HEAD; headRoll.ts, toy 7-89): plain riders on the real engine, by the pad. Everybody must get down, and nobody's feet leave it by themselves.
 *   sure   reads the next floor's lamps as it lands and leans for it
 *   late   leans for it only in the last half second before the drop
 *   child  leans the way of the floor he is ON, a moment after he sees it (what a first-time hand does), and for the next one now and then
 *   never  leans once to wake it, and then no more
 *   npx tsx tools/inspect/headPlay.ts [--setting normal,easy] [--seeds 5] [--say]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HEAD_TOY, headToyLayout } from '../../src/game/direct/headHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { HEAD } from '../../src/game/headRoll.ts';
import type { HeadPiece } from '../../src/game/pieces/headPiece.ts';

export type Rider = 'sure' | 'late' | 'child' | 'never';
export interface Ride { down: boolean; t: number; bumps: number; bars: number; over: number; waits: number; /** the furthest his feet were from its top while he stood on it, and he from its middle (px) */ feet: number; aside: number; /** hops, and the longest of them (s) */ hops: number; air: number; log: HeadPiece['log'] }
/** `bars`: how often he sees to a bar (0..1) */
export function ride(who: Rider, setting: 'normal' | 'easy', o: { bars?: number; seed?: number; roll?: number } = {}): Ride {
  let s = (o.seed ?? 1) * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  setDifficulty(setting); DIRECT_LEVELS[HEAD_TOY] = { id: HEAD_TOY, layouts: [{ normal: headToyLayout('normal', o.roll), easy: headToyLayout('easy', o.roll) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(HEAD_TOY), () => {
      const r = new RealPlay(HEAD_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece, path = k.row.path;
      r.safe = false; let n = 0, t0 = 0, feet = 0, aside = 0, hops = 0, air = 0, long = 0, was = k.on, pressed = 0, floor = -1, since = 0, plan = 0, see = true;
      for (; n < 30 * 240 && !k.ball.ended; n++) {
        const b = k.ball, f = path[Math.min(b.k, path.length - 1)], next = path[Math.min(b.k + 1, path.length - 1)];
        if (k.on === 'waits') { r.frame({ right: true }); t0 = n; continue; }
        if (b.k !== floor) { floor = b.k; since = 0; see = rnd() < (o.bars ?? 1); plan = rnd() < 0.35 ? next.way : f.way; } since++;
        const left = (HEAD.open - (b.x - f.x) * f.way) / b.roll;
        let to = b.look as number;
        if (b.asleep) to = f.way; else if (!b.air) { if (who === 'sure' && since > 8) to = next.way; if (who === 'late' && left < 0.5) to = next.way; if (who === 'child' && since > 18) to = plan; }
        const near = f.bar && !b.air && b.dir === f.way && b.stun <= 0 ? (f.bar - (b.x - f.x) * f.way) : 1e9, hop = see && near > 0 && near < Math.abs(b.vx) * 0.3 && Math.abs(b.vx) > 60;
        r.frame({ right: to > 0, left: to < 0, ...(hop ? { jump: true, press: pressed === 0 } : {}) }); pressed = hop ? pressed + 1 : 0;
        if (k.on === 'on' && was === 'on' && r.p.vy > -60) { feet = Math.max(feet, Math.abs(r.p.y - k.ball.top)); aside = Math.max(aside, Math.abs(r.p.x - k.ball.x)); }
        if (k.on === 'hop') { if (was !== 'hop') hops++; air++; long = Math.max(long, air); } else air = 0;
        was = k.on;
      }
      const c = (w: string) => k.log.filter((q) => q.what === w).length;
      return { down: k.ball.ended, t: (n - t0) / 30, bumps: c('bump'), bars: c('bar'), over: c('over'), waits: c('waits'), feet, aside, hops, air: long / 30, log: k.log };
    });
  } finally { delete DIRECT_LEVELS[HEAD_TOY]; setDifficulty('normal'); }
}
if (process.argv[1]?.endsWith('headPlay.ts')) {
  const arg = (q: string, d: string) => { const i = process.argv.indexOf(`--${q}`); return i > 0 ? process.argv[i + 1] : d; };
  for (const s of arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>) for (const who of ['sure', 'late', 'child', 'never'] as const) for (const bars of [1, 0]) for (let i = 1; i <= Number(arg('seeds', '1')); i++) {
    const q = ride(who, s, { bars, seed: i, roll: Number(arg('roll', '150')) }); console.log(`${s} ${who}${bars ? '' : ', sees no bar'}: ${q.down ? 'down' : 'NOT DOWN'} in ${q.t.toFixed(1)} s, wrong ends ${q.bumps}, waited ${q.waits}, over ${q.over}, off ${q.bars}; feet ${q.feet.toFixed(1)} px, aside ${q.aside.toFixed(1)}, longest hop ${q.air.toFixed(2)} s`);
    if (process.argv.includes('--say')) console.log('   ' + q.log.map((e) => `${e.t.toFixed(1)} ${e.what}`).join(' | '));
  }
}
