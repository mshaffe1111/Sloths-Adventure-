/**
 * 9-2 PLAYED WHOLE BY ITS OWNER'S HAND, without a page (ENG-W5G): the very hand that plays the built page by touch (tools/engine/risePilot.mjs), on the bare engine, off the shield, at the engine's own clock.
 *   npx tsx tools/difficulty/riseHand.ts [--who sure|child|slow|never] [--setting easy] [--runs 8]
 * `quick` is the sure hand, who knows every answer. `typical` is the child's: 0.26 s late, it strays now and then, and in the room where the ocelot keeps the hole open it does the wrong thing first. READ IT AS ROUGH:
 * nobody has measured a thumb, and it knows the answers of all the other rooms, which a new player has to find.
 */
import { pathToFileURL } from 'node:url';
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { RISE_TOY, riseLayout } from '../../src/game/direct/riseHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { riseHand, riseState } from '../engine/risePilot.mjs';

export type Who92 = 'sure' | 'child' | 'slow' | 'never';
export interface Play92 { out: boolean; at: string; seconds: number; hearts: number; /** flicks in an open shaft that did not lift him: none may there be */ flat: string[]; /** the longest he stood where he was (s), and where */ still: number; stillAt: string; /** each room: the floor it begins on, and its seconds */ rooms: Array<[number, number]> }
export function play92(s: Setting, who: Who92 = 'sure', seed = 1, cap = 420, onFrame?: (r: RealPlay) => void): Play92 {
  const r = chairToy(RISE_TOY, (q) => riseLayout('level', q), s), e = r.e as unknown as { statHeartsLost: number; gameTime: number };
  let z = (seed * 7919) | 0; const rnd = () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.useRealInput(undefined, true); r.safe = false;
  let fresh = '', freshAt = 0; let dir = 0, frames = 0, longest = 0, since = 0, lx = r.p.x, ly = r.p.y, stillAt = '';
  const step = (pad: Pad) => { r.frame(pad); frames++; onFrame?.(r); if (Math.abs(r.p.x - lx) > 6 || Math.abs(r.p.y - ly) > 6) { lx = r.p.x; ly = r.p.y; since = frames; } else if ((frames - since) / 30 > longest) { longest = (frames - since) / 30; const q = riseState(r.e)!; stillAt = `floor ${q.at}, x ${Math.round(q.x)}, after ${q.log.slice(-3).join(' ')}`; } };
  const held = (): Pad => ({ left: dir < 0, right: dir > 0 }), run = (ms: number) => { for (let i = 0; i < Math.max(1, Math.round(ms / 33.3)); i++) step(held()); };
  // (a touch takes the time it takes on the glass: a new way 0.03 s, a flick 0.02 and 0.12)
  const io = { lift: () => { dir = 0; }, slide: (d: number) => { if (d !== dir) { dir = 0; if (d) step({}); dir = d; } }, flick: (d = 0) => { dir = 0; step({}); for (let i = 0; i < 4; i++) step({ press: i === 0, jump: true, left: d < 0, right: d > 0 }); step({}); }, wait: run, S: () => riseState(r.e), now: () => frames * 33.3, once: () => {} };
  while (!r.p.grounded || frames < 12) step({});
  const hand = riseHand(riseState(r.e), io, { hand: who, rnd }), rooms: Array<[number, number]> = []; let from = frames, base = 0, q = riseState(r.e)!;
  const there = () => q.g && Math.abs(q.y - q.ys[hand.top]) < 4;
  for (; frames < cap * 30 && !there(); step(held())) {
    q = riseState(r.e)!; if (there()) break;
    // (20 s without a new floor or hole: stuck, not slow)
    { const now = `${q.at} ${q.log.filter((k) => k === 'hole' || k === 'copy' || k === 'kind').length}`; if (now !== fresh) { fresh = now; freshAt = frames; } else if (frames - freshAt > 20 * 30) break; }
    if (q.g && q.at > base && (q.at === hand.top || hand.ends(q.at))) { rooms.push([base, Math.round((frames - from) / 3) / 10]); from = frames; base = q.at; }
    const g = hand.look(q); for (let v = g.next(); !v.done; ) v = g.next(v.value);
  }
  rooms.push([base, Math.round((frames - from) / 3) / 10]);
  return { out: there(), at: `floor ${q.at}, x ${Math.round(q.x)}`, seconds: frames / 30, hearts: e.statHeartsLost, flat: hand.flat, still: longest, stillAt, rooms };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; }, n = Number(arg('--runs') ?? 8);
  for (const w of (arg('--who') ? [arg('--who')] : ['sure', 'child', 'slow']) as Who92[]) for (const s of (arg('--setting') ? [arg('--setting')] : ['normal', 'easy']) as Setting[]) {
    const all = Array.from({ length: n }, (_, i) => play92(s, w, i + 1)), t = all.map((q) => q.seconds).sort((a, b) => a - b), last = [...all].sort((a, b) => b.still - a.still)[0];
    console.log(`${w} ${s}: out ${all.filter((q) => q.out).length} of ${n}, ${t[0].toFixed(0)} to ${t[n - 1].toFixed(0)} s, the middle one ${t[n >> 1].toFixed(0)}; hearts ${all.reduce((a, q) => a + q.hearts, 0)}; stood longest ${last.still.toFixed(1)} s (${last.stillAt})`);
    for (const q of all) for (const k of q.flat) console.log(`  A FLICK THAT DID NOT LIFT: ${k}`);
    for (const q of all) if (!q.out) console.log(`  NOT out: ${q.at}`);
    console.log('  rooms, the middle one: ' + all[0].rooms.map(([f], k) => `${f}: ${all.map((q) => q.rooms[k]?.[1] ?? NaN).sort((a, b) => a - b)[n >> 1]}`).join(', '));
  }
}
