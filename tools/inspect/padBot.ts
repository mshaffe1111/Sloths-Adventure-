/**
 * THE BOTS' WEB SKILLS (ENG-W5E; World 5's musical web, src/game/w5Pads.ts), any stage's by its data: the first-timer (firsttimer.ts) asks here
 * first each frame (one hook line in its pad()) and takes this pad when one comes back; null hands the frame back.
 *   - `cross` (LEAF PADS): on the bark before a group he stops at the lip and watches; on an odd seed one whole round first, as Dot says.
 *     When the first leaf stands open he hops onto it, and on from each as the next one is open: always his own reaction late (his tier's
 *     stopReact and thumb, and up to 0.15 s more by the run's dice), and aimed a little off the middle. He goes by what the leaf LOOKS
 *     like (padBot reads only the drawn phase, W5Pads.at), never by a sound: this is the crossing with the sound off.
 *   - `swing`: on a liana with a group ahead he hangs on until its first leaf stands open, then lets go as he always does and steers onto it.
 *   - `ring`: a group that sleeps until its silk line is pulled: under the line, a hop straight up into it, hands still until it sets him
 *     down, then across.
 * With a skill off the first-timer plays the leaves as plain floors that come and go (padsRow.test.ts plants each off: RED).
 */
import type { RealPlay, Pad } from '../../src/game/realPlay.ts';
import { PHYS, vineAngle } from '../../src/game/physics.ts';
import { hopTime, padAt, PADS, type PadGroup, type W5Pads } from '../../src/game/w5Pads.ts';
import { eyeOf, type EyeHost } from './timingEye.ts'; // ENG-BOTS2

export const WEB_SKILL = { cross: true, swing: true, ring: true };
export interface PadBotHost { sim: RealPlay; seed: number; who: { stopReact: number; thumb: [number, number] } }
interface Mind {
  /** the hop he is in: the pad (or the bark past the last, n) he is flying to, his aim, and how long he keeps his thumb up */
  hop: { g: number; k: number; x: number; y: number; up: number; t0: number } | null;
  /** since when he has seen (group, pad) stand open, and since when he has stood still on this floor */
  seen: Map<string, number>;
  footing: { key: string; t: number };
  rounds: Map<number, number>;
  dice: number;
}
const minds = new WeakMap<RealPlay, Mind>();
const DT = 1 / 30;
/** his dice for this decision (0..1): the run's seed and a count, never Math.random */
const roll = (m: Mind, seed: number) => { const v = Math.sin((seed * 97 + ++m.dice * 57.3) * 12.9898) * 43758.5453; return v - Math.floor(v); };
const side = (d: number): Pad => (d > 0 ? { right: true } : { left: true });

/** `late`: (the tests' slowest walker) set off for the first pad only as its last still moment runs out, and take this long on every pad */
export function padBotStep(ft: PadBotHost, late?: number): { pad: Pad; wait: boolean } | null {
  const sim = ft.sim, p = sim.p;
  const web = (sim.e.w5 as { web?: W5Pads | null } | null)?.web;
  if (!web?.groups.length) return null;
  let m = minds.get(sim);
  if (!m) minds.set(sim, (m = { hop: null, seen: new Map(), footing: { key: '', t: 0 }, rounds: new Map(), dice: 0 }));
  const t = sim.t;
  // (A HUMAN EYE, timingEye.ts, ENG-BOTS2: World 5's own levels. He goes on his own count, as far wrong as his tier: a leaf is open to him
  //  when it would be on a clock his error off. The silk line he pulls himself starts that round, so it is his count all the same)
  const eye = late === undefined && 'harms' in ft ? eyeOf(ft as unknown as EyeHost) : null;
  const web5 = (i: number) => `web ${web.groups[i].id}`;
  const shows = (i: number, k: number) => {
    const s = web.st[i], T = web.timesOf(i);
    return !eye || !s.on ? web.at(i, k).phase : padAt(T, k, (((s.t + eye.err(web5(i))) % T.round) + T.round) % T.round).phase;
  };
  web.groups.forEach((g, i) => g.pads.forEach((_q, k) => {
    const key = `${i}:${k}`, open = shows(i, k) === 'open';
    if (!open) m!.seen.delete(key);
    else if (!m!.seen.has(key)) m!.seen.set(key, t);
  }));
  const react = late ?? ft.who.stopReact + ft.who.thumb[0] + ft.who.thumb[1];
  // (on his own count there is nothing to react to: only his thumb's own lag)
  const onCue = eye ? ft.who.thumb[0] : react;
  const lands = (g: PadGroup, k: number) => (k < g.pads.length ? g.pads[k] : { x: g.to.x + g.dir * 34, y: g.to.y });

  // IN THE AIR: his thumb kept up as long as the hop asks, then steered to come down on his aim
  if (m.hop && !p.grounded && !p.climbing && !p.isVineSwinging) {
    const h = m.hop;
    if (p.y > h.y + 90 && p.vy > 0) { m.hop = null; return null; }
    const stop = p.x + (Math.sign(p.vx) * p.vx * p.vx) / (2 * PHYS.airStop);
    const pad: Pad = h.x - stop > 5 ? { right: true } : stop - h.x > 5 ? { left: true } : {};
    if (t - h.t0 < h.up) pad.jump = true;
    // (up to the bell line: straight up, his thumb kept up, not toward either side)
    if (h.k < 0) return { pad: t - h.t0 < h.up ? { up: true, jump: true } : {}, wait: false };
    return { pad, wait: false };
  }
  if (m.hop && p.grounded && t - m.hop.t0 > 0.12) m.hop = null;

  // ON A LIANA with a group ahead of it: hang on until the first leaf is open
  if (p.isVineSwinging) {
    m.hop = null;
    const line = web.vines.findIndex((v) => v.id === p.swingVineId);
    if (line >= 0) return { pad: {}, wait: true };
    if (!WEB_SKILL.swing) return null;
    const i = web.groups.findIndex((g) => g.from.by === 'liana' && Math.abs(g.from.x - p.x) < 260 && (g.pads[0].x - p.x) * g.dir > 0);
    if (i < 0) return null;
    const g = web.groups[i], since = m.seen.get(`${i}:0`);
    const off = !!eye?.going(web5(i), 1);
    if (!off && (since === undefined || t - since < onCue || (eye && !eye.watched('web', web5(i), web.timesOf(i).round)))) return { pad: g.dir > 0 ? { right: true } : { left: true }, wait: true };
    if (!off) eye?.went(web5(i), g.pads[0].y);
    m.hop = { g: i, k: 0, x: g.pads[0].x, y: g.pads[0].y, up: 0, t0: t };
    return null;
  }
  if (!p.grounded || !WEB_SKILL.cross) return null;

  const onPad = (g: PadGroup) => g.pads.findIndex((q) => Math.abs(p.y - q.y) < 3 && Math.abs(p.x - q.x) < PADS.w / 2 + 14);
  for (const [i, g] of web.groups.entries()) {
    const s = web.st[i], k = onPad(g);
    const lip = (g.from.x - p.x) * g.dir;
    const before = g.from.by === 'bark' && Math.abs(p.y - g.from.y) < 3 && lip > -14 && lip < 330;
    if (k < 0 && !before) continue;
    const key = `${i}:${k}`;
    if (m.footing.key !== key) m.footing = { key, t };
    if (k < 0 && g.ring && !s.on) {
      if (!WEB_SKILL.ring) return null;
      const v = web.vines[web.silk.findIndex((l) => l.id === g.ring!.line)];
      if (Math.abs(v.x - p.x) > 9) return { pad: side(v.x - p.x), wait: false };
      if (Math.abs(p.vx) > 20 || t - m.footing.t < react) return { pad: {}, wait: true };
      m.footing.t = t;
      m.hop = { g: i, k: -1, x: v.x, y: p.y, up: 0.34, t0: t };
      return { pad: { up: true, jump: true, press: true }, wait: false };
    }
    const n = k + 1, to = lands(g, n), last = n === g.pads.length;
    // (off the last leaf to a liana: from a stand he watches it swing in, and hops so that they meet; his thumb kept toward it)
    if (last && g.to.by === 'liana') {
      const v = sim.vines.find((q) => !q.slip && q.x === g.to.x);
      if (!v) return null;
      const clock = (sim.e as unknown as { vineClock: number }).vineClock;
      const stood = t - m.footing.t >= react && Math.abs(p.vx) < 20;
      const meets = [0.35, 0.45, 0.55].some((s) => {
        const len = Math.min(v.bottomY - v.topY, p.y - 90 - v.topY);
        return Math.abs(v.x + Math.sin(vineAngle(v, clock + s)) * len - (p.x + g.dir * (PHYS.maxRun * s - 24))) < 30;
      });
      if (!stood || !meets) return { pad: {}, wait: true };
      m.hop = { g: i, k: n, x: v.x + g.dir * 200, y: p.y, up: 0.34, t0: t };
      return { pad: { ...side(g.dir), jump: true, press: true }, wait: false };
    }
    // where he sets off from: the middle of his leaf, or as near its lip as the hop asks; the bark's lip
    const here = k < 0 ? g.from.x - g.dir * 14 : g.pads[k].x;
    const from = k < 0 ? g.from.y : g.pads[k].y, up = from - to.y;
    const need = last ? Math.abs(to.x - here) - 34 : Math.abs(to.x - here) - PADS.w / 2;
    let off = here;
    if (k >= 0) for (let w = 0; w <= 40; w += 4) { off = here + g.dir * w; if ((hopTime(need - w, up, 0) ?? -1) > 0) break; }
    const dx = (off - p.x) * g.dir;
    if (Math.abs(dx) > (k < 0 ? 12 : 8)) return { pad: side(dx * g.dir), wait: false };
    // (the last moment the first leaf still stands: the slowest walker's start)
    const T = web.timesOf(i), since = m.seen.get(`${i}:${n}`);
    if (k < 0) {
      if (late !== undefined) { if (!s.on || s.t < T.fold[0] - 1.5 * DT || s.t > T.fold[0]) return { pad: {}, wait: true }; }
      else {
        // (an odd seed watches the tune once through first)
        if (eye ? !g.ring && !eye.watched('web', web5(i), T.round) : ft.seed % 2 && !g.ring && !m.rounds.has(i)) { if (s.on && s.t > Math.max(...T.open)) m.rounds.set(i, t); return { pad: {}, wait: true }; }
        if (since === undefined || t - since < (eye ? onCue : react + 0.15 * (ft.seed % 5) / 4)) return { pad: {}, wait: true };
      }
    } else {
      const wait = react + (late === undefined ? 0.15 * ((ft.seed + k) % 4) / 3 : 0);
      if (t - m.footing.t < wait) return { pad: {}, wait: true };
      if (!last && since === undefined && shows(i, n) !== 'fold') return { pad: {}, wait: true };
      if (!last && since !== undefined && t - since < (eye ? onCue : wait)) return { pad: {}, wait: true };
    }
    const err = late === undefined ? (roll(m, ft.seed) - 0.5) * 28 : 0;
    eye?.went(web5(i), to.y);
    m.hop = { g: i, k: n, x: to.x + err, y: to.y, up: up > 10 || need > 60 ? 0.34 : 0.2, t0: t };
    return { pad: { ...side(g.dir), jump: true, press: true }, wait: false };
  }
  return null;
}
