/**
 * THE BOTS AND LIGHT ON GRAY WATER (ENG-W6A; waterLight.ts, pieces/openWaterPiece.ts): what a player who has watched the light go round once does,
 * on any stage's rows by its data, with the thumb alone. LIGHT_SKILL.on off is the control: he swims on as if all of it were clear.
 *   from the dry   (or from clear water that runs into gray) he sets off only when he can swim to the next root or bank, or the next light, without
 *                  being out of the light longer than half its second; else he waits at the edge
 *   in the light   he swims to its far edge and goes with it, or waits there; it shuts, and he makes for the nearer way out
 * Hooks: firsttimer.ts pad() (lightBotStep), swimSkill.ts SwimThumb.step (lightSwim).
 */
import { SWIM } from '../../src/game/swim.ts';
import { waysOut, type OpenWaterRow } from '../../src/game/openWater.ts';
import { meets, swimsGray } from '../../src/game/waterLight.ts';
import type { OpenWaterPiece } from '../../src/game/pieces/openWaterPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const LIGHT_SKILL = { on: true };
/** his swim as he counts on it (px/s), the share of the second he dares, the step he thinks in (s) and how long he thinks ahead (s) */
const V = 245, DARE = 0.62, DT = 0.1, FAR = 26;

type Dir = -1 | 1;
/** is the water at x good to swim in `s` s from now: lit, or clear water */
const good = (w: OpenWaterPiece, x: number, s: number): boolean => w.litAt(x, s) || w.rows.some((r) => r.kind === 'clear' && x >= r.x0 && x < r.x1);
/** the first place `dir` of x he is safe for good: a root's or the bank's near side, or clear water */
function safeAt(r: OpenWaterRow, rows: readonly OpenWaterRow[], outs: readonly Platform[], x: number, dir: Dir): number {
  let best = dir > 0 ? r.x1 : r.x0;
  for (const p of outs) { const e = dir > 0 ? p.x - SWIM.half : p.x + p.width + SWIM.half; if ((e - x) * dir > -30 && (best - e) * dir > 0) best = e; }
  for (const q of rows) if (q.kind === 'clear' && meets(q, r)) { const e = dir > 0 ? q.x0 : q.x1; if ((e - x) * dir > 0 && (best - e) * dir > 0) best = e; }
  return best;
}
/** what he does at x, `s` s from now: on (1), wait (0) or back into the light (-1), as seen with the light as it will be */
function move(w: OpenWaterPiece, x: number, dir: Dir, s: number, goal: number): -1 | 0 | 1 {
  const dare = w.grace * DARE * V;
  for (let d = 24; d <= dare; d += 12) {
    if ((x + dir * d - goal) * dir >= 0) return 1;
    // (lit when he gets there, and a moment after: not one going out)
    if (good(w, x + dir * d, s + d / V) && good(w, x + dir * d, s + d / V + 0.35)) return 1;
  }
  if (good(w, x, s) && good(w, x - dir * 34, s + 0.3)) return 0;
  return -1;
}
/** can he get from x to the goal, setting off `s0` s from now, never too long out of the light: his own rule, played through in his head */
function through(w: OpenWaterPiece, x: number, dir: Dir, goal: number, s0 = 0): boolean {
  let dark = 0;
  for (let s = s0; s < s0 + FAR; s += DT) {
    if ((x - goal) * dir >= 0) return true;
    x += move(w, x, dir, s, goal) * dir * V * DT;
    dark = good(w, x, s + DT) ? 0 : dark + DT;
    if (dark > w.grace * 0.8) return false;
  }
  return false;
}

/** in the water: null where this is none of its business (clear water, nothing gray ahead) */
export function lightSwim(p: PlayerState, dir: Dir, rows: readonly OpenWaterRow[], platforms: readonly Platform[], w: OpenWaterPiece | null | undefined): Pad | null {
  if (!LIGHT_SKILL.on || !w) return null;
  const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });
  const r = rows.find((q) => p.x >= q.x0 && p.x < q.x1);
  if (!r) return null;
  if (r.kind === 'clear') {
    // (clear water that runs into gray: at the join he looks first)
    const next = rows.find((q) => swimsGray(q, rows) && Math.abs((dir > 0 ? q.x0 : q.x1) - (dir > 0 ? r.x1 : r.x0)) < 1);
    const left = next ? ((dir > 0 ? r.x1 : r.x0) - p.x) * dir : Infinity;
    if (!next || left > 90) return null;
    if (through(w, p.x, dir, safeAt(next, rows, waysOut(next, platforms), dir > 0 ? next.x0 : next.x1, dir))) return on(dir);
    return left < 50 ? on(-dir) : {};
  }
  if (!swimsGray(r, rows)) return null;
  const outs = waysOut(r, platforms), ahead = safeAt(r, rows, outs, p.x, dir), back = safeAt(r, rows, outs, p.x, -dir as Dir);
  if (through(w, p.x, dir, ahead)) { const m = move(w, p.x, dir, 0, ahead); return m ? on(m * dir) : Math.abs(p.vx) > 60 ? on(-Math.sign(p.vx)) : {}; }
  if (through(w, p.x, -dir as Dir, back)) return on(-dir);
  return on(Math.abs(ahead - p.x) <= Math.abs(back - p.x) ? dir : -dir);
}

interface Bot {
  e: { openW?: OpenWaterPiece | null; standingOnId: number };
  sim: { p: PlayerState; platforms: Platform[]; stage: unknown };
  way: number;
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null };
}
/** the widest dark gap he hops (px), and how long a light may take to come round again (half seconds) */
const HOP = 165, ROUND = 120;
/** on the dry, at the edge of gray he would swim: off into it when he can get across, else he waits there */
export function lightBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, rows = (b.sim.stage as { openWater?: OpenWaterRow[] }).openWater;
  if (!LIGHT_SKILL.on || !rows?.some((r) => r.lights?.length)) return null;
  const p = b.sim.p, w = b.e.openW;
  if (!w || !p.grounded || p.climbing || p.swim) return null;
  const here = b.sim.platforms.find((q) => q.id === b.e.standingOnId);
  if (!here) return null;
  const to = b.prog.target(p, 200), dir: Dir = to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : b.way < 0 ? -1 : 1;
  const lip = dir > 0 ? here.x + here.width : here.x, left = (lip - p.x) * dir, x = lip + dir * 12;
  if (left > 150) return null;
  const r = rows.find((q) => x >= q.x0 && x < q.x1);
  if (!r || !swimsGray(r, rows) || here.y > r.y) return null;
  const goal = safeAt(r, rows, waysOut(r, b.sim.platforms).filter((q) => q !== here && (q.x - here.x) * dir > 0), x, dir);
  // (a gap one hop clears is a hop, as anywhere)
  if ((goal - lip) * dir < 120) return null;
  // (and so is one a jump clears where no light falls, in all of a round, on the two places he would come down at: he waits for a light that comes,
  //  never for one that does not; SCOUT-W6, 6-9's dark gaps of 158 and 160)
  if ((goal - lip) * dir <= HOP && !Array.from({ length: ROUND }, (_, s) => s).some((s) => w.litAt(lip + dir * 26, s / 2) && w.litAt(lip + dir * 62, s / 2))) return null;
  // (lit where he comes down, as he does and a moment after: a fall into the dark gives no second)
  const at = Math.max(0, left) / 285 + 0.2;
  if ([0, 0.2, 0.5].every((s) => w.litAt(lip + dir * 26, at + s) && w.litAt(lip + dir * 62, at + s)) && through(w, lip + dir * 40, dir, goal, at)) return { pad: dir > 0 ? { right: true } : { left: true } };
  return { pad: left > 46 ? (dir > 0 ? { right: true } : { left: true }) : {}, wait: true };
}
