/**
 * THE BOTS AND THE ROOF LEAF (ENG-W6LEAF; roofLeaf.ts, pieces/roofLeafPiece.ts): what a player does who has hung on one once, on any stage's rows by its
 * data, with the thumb alone. ROOF_SKILL.on off is the control: he knows vines, not what hanging on this one does.
 *   on the ground   under or beside a vine whose light he needs: beneath it, and a flick up
 *   on the vine     he hangs till the leaf is open and he has looked; then a flick the way its light lies, his thumb kept on the glass: the leaf under
 *                   his feet carries him to the next vine, or down in the light. The one that sticks: he hangs on, and tugs
 *   in the air      the thumb stays, till he has hold, stands or swims (then lightSkill.ts: out by the light)
 * Hook: firsttimer.ts pad() (roofBotStep).
 */
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';
import type { RoofLeafPiece } from '../../src/game/pieces/roofLeafPiece.ts';

export const ROOF_SKILL = { on: true };
interface Bot { e: { pieces?: Array<{ kind: string }>; standingOnId: number }; sim: { p: PlayerState; platforms: Platform[]; stage: unknown }; t: number; way: number; who: { stopReact: number }; r?: () => number }
/** `flew`: the way he is flying, his thumb up; `at`: up at a vine (its x) */
interface Mind { on: number; look: number; flew: -1 | 0 | 1; at: number; n: number }
const minds = new WeakMap<object, Mind>();
const side = (d: number): Pad => (d > 0 ? { right: true } : { left: true });

export function roofBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot;
  if (!ROOF_SKILL.on || !(b.sim.stage as { roofLeaves?: unknown[] }).roofLeaves?.length) return null;
  const piece = b.e.pieces?.find((q) => q.kind === 'roofLeaf') as RoofLeafPiece | undefined, p = b.sim.p;
  if (!piece) return null;
  let m = minds.get(b);
  if (!m) minds.set(b, (m = { on: -1, look: 0, flew: 0, at: NaN, n: 0 }));
  const { leaves, now } = piece;
  if (p.isVineSwinging) {
    const i = leaves.findIndex((r) => r.vineId === p.swingVineId);
    if (i < 0) return null;
    const r = leaves[i], s = now[i], dir = r.light.x >= r.vine.x ? 1 : -1;
    if (m.on !== i) { m.on = i; m.n++; m.flew = 0; m.at = NaN; m.look = NaN; }
    if (r.kind === 'stuck' && !s.done) return { pad: Math.floor(b.t * 30) % 27 === 0 ? { press: true, jump: true, ...side(dir) } : {}, wait: true };
    if (s.k < 0.98 && r.kind !== 'shut') return { pad: {}, wait: true };
    // (he looks: his own reaction, and a little more or less each time)
    if (Number.isNaN(m.look)) m.look = b.t + b.who.stopReact * (0.7 + 0.6 * ((m.n * 0.618) % 1));
    if (b.t < m.look) return { pad: {}, wait: true };
    m.flew = dir;
    return { pad: { ...side(dir), press: true, jump: true } };
  }
  m.on = -1;
  if (m.flew && !p.grounded && !p.swim && !p.climbing && !p.hanging) return { pad: { ...side(m.flew), jump: true } };
  if (!Number.isNaN(m.at) && !p.grounded && !p.swim && !p.climbing && !p.hanging) return { pad: { up: true, jump: true, ...(Math.abs(m.at - p.x) > 14 ? side(m.at - p.x) : {}) } };
  m.flew = 0;
  m.at = NaN;
  if (!p.grounded || p.climbing || p.swim) return null;
  const here = b.sim.platforms.find((q) => q.id === b.e.standingOnId);
  if (!here) return null;
  const water = (b.sim.stage as { openWater?: Array<{ x0: number; x1: number }> }).openWater ?? [], row = (x: number) => water.find((w) => x > w.x0 && x < w.x1);
  for (let i = 0; i < leaves.length; i++) {
    if (leaves[i].kind === 'shut') continue; // (it opens for nobody)
    const r = leaves[i], s = now[i], dir = r.light.x >= r.vine.x ? 1 : -1, d = (r.vine.x - p.x) * dir;
    // (one within a few steps, its foot a jump over him)
    const past = Math.max(here.x - r.vine.x, r.vine.x - here.x - here.width);
    if (d < -70 || d > 420 || past > 150 || r.vine.foot < here.y - 130 || r.vine.foot > here.y - 20) continue;
    // (open for good, and no other vine of its water still to come: its light is there, he swims)
    const w = row(r.light.x), more = leaves.some((q, k) => k !== i && row(q.light.x) === w && (q.vine.x - r.vine.x) * dir > 0 && !(now[k].k >= 1 && q.kind !== 'heavy'));
    if (r.kind !== 'heavy' && now[i].k >= 1 && (s.done || s.touched) && !more) continue;
    const lip = dir > 0 ? here.x + here.width : here.x, room = (lip - p.x) * dir;
    const at = Math.abs(d) <= 46 || (d > 0 && ((room < 26 && d < 170) || (d < 110 && room < d)));
    if (at) m.at = r.vine.x;
    if (Math.abs(d) <= 46) return { pad: { up: true, press: true, jump: true, ...(Math.abs(d) > 14 ? side(d * dir) : {}) } };
    // (past the edge: a running jump at it)
    if (at) return { pad: { ...side(dir), up: true, press: true, jump: true } };
    return { pad: side(d * dir) };
  }
  return backUp(b, piece, here, m);
}
/** down on a low bank by gray that no light falls on, its vine out of reach over him: back up to the floor he takes it from, a jump a step, as he came */
function backUp(b: Bot, piece: RoofLeafPiece, here: Platform, m: Mind): { pad: Pad } | null {
  const p = b.sim.p;
  const i = piece.leaves.findIndex((r) => r.kind !== 'shut' && Math.abs(r.vine.x - p.x) < 260 && r.vine.foot < here.y - 130 && piece.now[piece.leaves.indexOf(r)].k < 1);
  if (i < 0 || !(b.sim.stage as { openWater?: Array<{ x0: number; x1: number }> }).openWater?.some((w) => Math.abs(here.x + here.width - w.x0) < 6 || Math.abs(here.x - w.x1) < 6 || Math.abs(here.x + here.width + 74 - w.x0) < 6)) return null;
  const L = piece.leaves[i], up = b.sim.platforms.filter((q) => q.type === 'solid' && !q.broken && q.y - L.vine.foot > 20 && q.y - L.vine.foot <= 130 && Math.abs(Math.max(q.x - L.vine.x, L.vine.x - q.x - q.width)) < 260)[0];
  if (!up || up === here) return null;
  const d = up.x + up.width / 2 > p.x ? 1 : -1, step = b.sim.platforms.some((q) => q !== here && q.type === 'solid' && q.y < here.y - 8 && q.y > here.y - 110 && (d > 0 ? q.x - p.x : p.x - q.x - q.width) < 60 && (d > 0 ? q.x + q.width > p.x : q.x < p.x));
  if (step && b.t > m.look + 0.5) { m.look = b.t; m.at = p.x + d * 90; return { pad: { ...side(d), press: true, jump: true } }; }
  return { pad: side(d) };
}
