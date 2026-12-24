/**
 * 7-5's gray hall played on the bare engine by d75pilot.mjs (DIRECT-63): how long, hearts lost, the longest time his thumb is still or he walks with nothing to do, and what was said.
 *   npx tsx tools/engine/d75play.ts [--setting normal|easy] [--seeds 5] [--sloppy 0.3] [--miss 0.2] [--input keys|gesture|pad] [--runs] [--trace x0:x1]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { Doing, quietOf } from '../inspect/wayPace.ts';
import { pilot } from './d75pilot.mjs';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const s = arg('--setting', 'normal') as 'normal' | 'easy', seeds = Number(arg('--seeds', '1')), sloppy = Number(arg('--sloppy', '0')), miss = Number(arg('--miss', '0')), [t0, t1] = arg('--trace', '0:0').split(':').map(Number);
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
const M = MARKS_75[s], beatAt = (x: number) => M.beats.filter((b) => b.x0 <= x).pop()!.name.split(' ')[0];
/* eslint-disable @typescript-eslint/no-explicit-any */
for (let seed = 1; seed <= seeds; seed++) {
  setDifficulty(s);
  withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    const r: any = new RealPlay(HALL75_TOY, seed), e = r.e, k = e.pieces.find((q: any) => q.kind === 'sentry'), src = arg('--input', 'keys'), men = () => k.men.men; r.safe = false; r.input.source = src;
    let z = seed * 7919; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, go = pilot(M as any, { sloppy, rnd, miss, looks: Number(arg('--looks', '0')), runs: process.argv.includes('--runs') }), d = new Doing(), steps: any[] = [], said: string[] = [], falls: string[] = [], waits: Record<string, number> = {}; let T = 0, hp = r.p.hp, out = false, fell = 0;
    const old = e.callbacks.onGuide; e.callbacks.onGuide = (text: string, ...a: any[]) => { if (a[1] === undefined || a[1] === false) said.push(`${T.toFixed(0)}s "${text.slice(0, 22)}"`); return old?.(text, ...a); };
    const priced = e.pricedFall?.bind(e); if (priced) e.pricedFall = (...a: any[]) => { fell++; falls.push(`${T.toFixed(0)}s x${Math.round(r.p.x)}(${beatAt(r.p.x)})`); return priced(...a); };
    for (; T < 420 && !out && r.p.y < 1700 + 900; T += 1 / 30) {
      const p = r.p, pad: any = go({ x: p.x, y: p.y, vy: p.vy, g: p.grounded, heavy: !!k.halls?.length || !!k.hall, doors: k.halls ?? (k.hall ? [k.hall] : []), men: men().map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) });
      if (p.x > t0 && p.x < t1 && T > Number(arg('--from', '0')) && T < Number(arg('--to', '999')) && Math.round(T * 30) % 6 === 0) console.log(T.toFixed(1), men().filter((m: any) => m.row.comes && m.phase !== 'asleep').map((m: any) => `${m.row.id}:${Math.round(m.x)}${m.phase === 'inside' ? `(in ${m.way?.dir})` : ''}`).join(' '), 'x', Math.round(p.x), 'up', Math.round(1000 - p.y), 'v', Math.round(p.vx), Math.round(p.vy), p.grounded ? 'on' : 'air', Object.keys(pad).join('+'));
      r.frame(pad); steps.push({ t: T, x: p.x, y: p.y, on: d.step(r.p, e) });
      if (Math.abs(r.p.x - M.exit.x) < 60 && Math.abs(r.p.y - M.exit.floor) < 8) out = true;
      hp = Math.min(hp, r.p.hp);
    }
    if (!out) console.log('   his friends:', men().filter((m: any) => m.row.comes).map((m: any) => `${m.row.id} x${Math.round(m.x)} ${m.phase}${m.way ? ` in way ${m.way.i} (${Math.round(k.men.ways[m.way.i].x0)}..${Math.round(k.men.ways[m.way.i].x1)}) dir ${m.way.dir}` : ''}${m.pit ? ' in the sand' : ''}${m.blocked ? ' blocked' : ''}${m.goes ? ' walks' : ' stands'}`).join(' | '));
    if (process.argv.includes('--log')) console.log('   log:', k.log.map((q: any) => `${q.what}${q.who >= 0 ? '#' + q.who : ''}`).join(' ').slice(-900));
    const quiet = quietOf(steps, 2).slice(0, 5).map((q: any) => `${q.s.toFixed(1)}s at ${Math.round(q.x0)}(${beatAt(q.x0)})`).join(' '), at = M.beats.map((b) => `${b.name.split(' ')[0]}:${(steps.find((q) => q.x >= b.x0)?.t ?? NaN).toFixed(0)}`).join(' ');
    console.log(`${s} ${src} seed ${seed}: ${out ? 'OUT' : r.p.y > 2000 ? 'A LIFE LOST, at x ' + Math.round(r.p.x) : 'NOT OUT, at x ' + Math.round(r.p.x) + ' up ' + Math.round(1000 - r.p.y)} ${T.toFixed(1)} s, falls ${fell} ${falls.join(' ')} | beats begin ${at}\n   longest nothing: ${quiet}\n   said: ${said.join(' | ')}`); void waits;
  });
}
