/**
 * THE BOTS' SKILLS AT 5-5'S PIECES (ENG-W5F; src/game/w5Dare.ts, run by src/game/pieces/darePiece.ts), any stage's by its data: the
 * first-timer (firsttimer.ts) asks here first each frame (one hook line in its pad()) and takes the pad when one comes back.
 *   - THE ORCHID (`take`): 'none' he never crouches at a golden post on purpose (the accident proof: any orchid gone then went by
 *     accident); 'all' he turns back to a post that has just saved him, stands, and holds the crouch till the orchid is his; 'seed' (a
 *     level's own casts) seeds with seed % 4 of 2 or 3 take them all and the others none.
 *   - THE WILTED POST (`plant`): with an orchid to give, an even seed stops and plants, an odd one walks by.
 *   - THE STEAM (`ride`): a column past his ledge's lip that he cannot jump over: he waits short of the lip while the pot rests or its steam
 *     runs out, runs and jumps in as it pours (a beat late by his seed), rides the leaf up over the middle, then drifts on, the leaf held.
 *     Down on the pot's own bark he waits for the next pour under it and rides from there.
 * The basket row needs no skill of its own: a basket is a small ledge.
 */
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import type { DarePiece } from '../../src/game/pieces/darePiece.ts';
import type { Platform } from '../../src/game/types.ts';
import { wayOn } from './wayOn.ts'; // ENG-BOTS2
import { GLIDE } from '../../src/game/glide.ts';
import { POST, steamAt, steamPeriod, type Steam } from '../../src/game/w5Dare.ts';
import { eyeOf, type EyeHost, type TimingEye } from './timingEye.ts'; // ENG-BOTS2

export const DARE_SKILL: { take: 'none' | 'all' | 'seed'; plant: boolean; ride: boolean } = { take: 'seed', plant: true, ride: true };
export interface DareBotHost { sim: RealPlay; seed?: number }
export interface DareBotPad { pad: Pad; wait: boolean }

/** he stands this near a post's foot to hold (px), gives one post up after this long (s), looks for a column this far past a lip (px), waits
 *  this far short of the lip, and jumps this near it; and in a hollow shut by a wall he makes for its pot from this far (px) */
const BOT = { at: 12, give: 8, past: 340, wait: 120, lip: 20, hollow: 900 } as const;
interface Mem { post: number; since: number; done: Set<number>; ride: { s: Steam; i: number; dir: -1 | 1; from: number; topped: boolean } | null; late: number; ready: number }
const mem = new WeakMap<RealPlay, Mem>();

export const dareOf = (sim: RealPlay): DarePiece | undefined => (sim.e as unknown as { pieces?: Array<{ kind: string }> }).pieces?.find((q) => q.kind === 'dare') as DarePiece | undefined;
/** he is in steam that lifts now (firsttimer.ts inLift) */
export const inSteamLift = (sim: RealPlay): boolean => !!dareOf(sim)?.lifts(sim.p.x, sim.p.y - 32);

export function dareBotStep(ft: DareBotHost): DareBotPad | null {
  const sim = ft.sim, d = dareOf(sim), p = sim.p;
  if (!d || p.climbing || p.hanging || p.isVineSwinging) return null;
  const seed = ft.seed ?? 1;
  let m = mem.get(sim);
  if (!m) mem.set(sim, (m = { post: -1, since: 0, done: new Set(), ride: null, late: ((seed * 37) % 10) / 14, ready: -1 }));
  const go = (x: number): Pad => (x > 0 ? { right: true } : { left: true });
  return posts(d, sim, m, seed, go) ?? (DARE_SKILL.ride ? steam(d, sim, m, go, 'harms' in ft ? eyeOf(ft as unknown as EyeHost) : null) : null);
}

function posts(d: DarePiece, sim: RealPlay, m: Mem, seed: number, go: (x: number) => Pad): DareBotPad | null {
  const p = sim.p, takes = DARE_SKILL.take === 'all' || (DARE_SKILL.take === 'seed' && seed % 4 >= 2);
  if (!p.grounded) return null;
  const i = d.laid.posts.findIndex((q, k) => !m.done.has(k) && d.offers(k) && (q.wilted ? DARE_SKILL.plant && seed % 2 === 0 : takes) && Math.abs(q.y - p.y) < 4 && Math.abs(q.x - p.x) < 260);
  if (i < 0) { m.post = -1; return null; }
  if (m.post !== i) { m.post = i; m.since = sim.t; }
  if (sim.t - m.since > BOT.give) { m.done.add(i); return null; }
  const dx = d.laid.posts[i].x - p.x;
  // (holding: he shuffles beside the post by himself, POST.beside, and the thumb stays down)
  if (d.posts[i].hold > 0 && d.posts[i].armed) return { pad: { down: true }, wait: true };
  if (Math.abs(dx) > BOT.at) return { pad: go(dx), wait: true };
  // (stand a moment, then the crouch, held till it is done)
  return { pad: d.posts[i].armed && d.posts[i].stood > POST.settle + 0.1 ? { down: true } : {}, wait: true };
}

function steam(d: DarePiece, sim: RealPlay, m: Mem, go: (x: number) => Pad, eye: TimingEye | null): DareBotPad | null {
  const p = sim.p;
  const e = sim.e as unknown as { skills?: { has: (k: string) => boolean } };
  if (!e.skills?.has('glide')) return null;
  const at = (i: number) => steamAt(d.laid.steams[i], d.steams[i].t);
  if (m.ride) {
    const r = m.ride, s = r.s;
    if (p.grounded && sim.t - r.from > 0.25) m.ride = null;
    else {
      const inside = d.lifts(p.x, p.y - 32), mid = s.x - p.x;
      // (carried to where its lift ends; while the lid still rattles or the pour is still rising, the steam's top is under him and has carried him nowhere
      //  (a human eye goes a little early: DIRECT-55). Or it is over. Then on toward the way on, the leaf held till he is down)
      if (!r.topped && ((at(r.i).top <= s.top + 4 && p.y - 32 < at(r.i).top + 26) || (!inside && p.y < s.top + 160 && sim.t - r.from > 0.8 && p.vy > 0))) r.topped = true;
      if (r.topped) return { pad: { ...go(r.dir), jump: true }, wait: false };
      const steer: Pad = Math.abs(mid) > 24 ? go(mid) : {};
      return { pad: { ...steer, jump: true }, wait: false };
    }
  }
  if (!p.grounded) return null;
  const dir = wayOn(sim);
  const here = sim.platforms.find((q: Platform) => !q.broken && Math.abs(q.y - p.y) < 3 && p.x >= q.x - 6 && p.x <= q.x + q.width + 6);
  if (!here) return null;
  const lip = dir > 0 ? here.x + here.width : here.x;
  // (his floor ends at a wall no jump gets up: the pot on it is the way, and he walks to it from as far as BOT.hollow. Else only near its foot:
  //  a pot standing on open ground is a treat, never a stop)
  const wall = sim.platforms.some((q: Platform) => !q.broken && q !== here && q.y < p.y - 170 && q.y + q.height > p.y - 10 && Math.abs((dir > 0 ? q.x : q.x + q.width) - lip) < 30);
  const reach = wall ? BOT.hollow : 160;
  const i = d.laid.steams.findIndex((s) => {
    const foot = Math.abs(p.y - s.floor) < 4 && p.x >= s.x0 - reach && p.x <= s.x1 + reach;
    const near = dir > 0 ? s.x0 - lip : lip - s.x1;
    return s.top < p.y - 60 && (foot || (near >= -4 && near < BOT.past && Math.abs(lip - p.x) < BOT.wait + 160 && s.floor > p.y));
  });
  if (i < 0) { m.ready = -1; return null; }
  // (A HUMAN EYE, timingEye.ts, ENG-BOTS2: World 5's own levels. A pot that breathes he watches round once, then goes on his own count of it)
  const s = d.laid.steams[i], count = s.breath ? eye : null, pot = `pot ${s.x}`;
  const a = count ? steamAt(s, d.steams[i].t + count.err(pot)) : at(i), foot = Math.abs(p.y - s.floor) < 4;
  // (time to ride from here to its low top, and to get in)
  const need = Math.max(0, p.y - s.top) / GLIDE.liftMax + 0.2, left = a.left === Infinity ? 99 : a.left + (s.breath?.thin ?? 0);
  const on = (a.phase === 'steady' || a.phase === 'pour') && left > need && a.top < p.y - 40;
  if (!on) m.ready = -1;
  else if (m.ready < 0) m.ready = sim.t + (s.breath && !count ? m.late : 0);
  const free = (!count || count.watched('pot', pot, steamPeriod(s))) && on && sim.t >= m.ready;
  if (foot) {
    if (Math.abs(s.x - p.x) > 60) return { pad: go(s.x - p.x), wait: true };
    if (!free) return { pad: {}, wait: true };
    m.ride = { s, i, dir, from: sim.t, topped: false };
    count?.went(pot);
    return { pad: { press: true, jump: true }, wait: false };
  }
  const gap = Math.abs(lip - p.x);
  if (!free) return gap > BOT.wait ? { pad: go(dir), wait: false } : { pad: {}, wait: true };
  if (gap > BOT.lip) return { pad: go(dir), wait: false };
  m.ride = { s, i, dir, from: sim.t, topped: false };
  count?.went(pot);
  return { pad: { ...go(dir), press: true, jump: true }, wait: false };
}
