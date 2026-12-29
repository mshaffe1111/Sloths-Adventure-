/**
 * WHAT THE STICK REACHES, for the level check (levelCheck.ts, flowerReach.test.ts; ENG-W6LEAF): where a stick (stick.ts) throws him, how high, how far, all from the level's own rows and the rule's own numbers:
 *   a push     from any ground he can stand on, as high as what is still left of his stick: a whole one at a stand or at soft earth (it grows him a tree), a landing less for each stretch of hot ground from there on
 *              (stick.ts REACH: a half worn one has gone so far), none where it is gone
 *   a belly    from each who lies there, wherever he can lie (rolled on, come to who waits, rolled out of the way): a full one's throw. Who breathes against another has him go higher each time
 *              His throw is the longer the longer the fall was: off the top of a plain bounce from the ground before him, or of the last one's throw, one after the other
 *              A push on one who lies there throws him BELLY.pulled higher
 *   a low rock (StickRow.roofs low) lets nobody be thrown higher than LOW says: a push there is no way on, on either setting
 *   a crown    from the tree a whole stick makes in each soft earth, and up off its roots
 * How far across is climbView.ts throwReach's: the same throw off the ground, by the same pull.
 * What it does not judge: how hard it is, and whether he comes with what he needs (stick.ts stickFaults; the hands: tools/difficulty/pepperHand.ts, stick.test.ts).
 */
import { throwReach } from './climbView.ts';
import { PHYS } from './physics.ts';
import { BELLY, FULL, LOW, REACH, STICK, TREE, bellyRise, riseOf, type StickLaid } from './stick.ts';
import type { Platform } from './types.ts';

export interface Throw { /** from anywhere between these, at this height */ x0: number; x1: number; y: number; /** so high */ rise: number; /** laughed off sideways (BellyRow.kicks): faster than he runs (px/s) */ fast?: number }
interface Stage { stick?: StickLaid; hotGround?: ReadonlyArray<{ x0: number; x1: number; y: number }>; platforms: readonly Platform[] }

/** the share of a stick that is left at x, on the ground at y, walked right from the last place he had a whole one (null: it is gone) */
function leftAt(stage: Stage, x: number, easy: boolean): number | null {
  const s = stage.stick!, hots = easy ? STICK.easyHots : STICK.hots, from = Math.max(-Infinity, ...(s.stands ?? []).filter((q) => q.x <= x).map((q) => q.x), ...s.soft.filter((q) => q.x0 <= x).map((q) => Math.min(x, q.x1)));
  if (from === -Infinity) return s.stands?.length ? null : 1;
  const burnt = (stage.hotGround ?? []).reduce((n, h) => n + Math.max(0, Math.min(x, h.x1) - Math.max(from, h.x0)), 0), left = hots - Math.ceil((burnt / REACH[easy ? 'easy' : 'normal']) * (hots / 2));
  return left >= 1 ? (left - 1) / (hots - 1) : null;
}
/** a low rock over this ground */
const lowOver = (s: StickLaid, x0: number, x1: number, y: number): boolean => !!s.roofs?.some((q) => q.low && x1 > q.x0 - 19 && x0 < q.x1 + 19 && y > q.y && y < q.y + 700);
const MEMO = new WeakMap<object, Throw[]>();
/** every throw this level has for him */
export function stickThrows(stage: Stage, easy: boolean): Throw[] {
  const s = stage.stick; if (!s) return [];
  const had = MEMO.get(s); if (had) return had;
  const out: Throw[] = [], /** what he falls from onto the next who lies there: each throw as he only holds on (from the ground, a plain bounce) */ tops: Throw[] = [], own = new Set([...s.bellyIds, ...s.spares]);
  // (the ground, 60 px by 60 px: a stick wears as he goes)
  for (const p of stage.platforms) if (!own.has(p.id) && !p.broken && p.width > 0) for (let x = p.x; x < p.x + p.width; x += 60) { const x1 = Math.min(p.x + p.width, x + 60), k = leftAt(stage, x1, easy); if (k !== null && lowOver(s, x, x1, p.y)) { out.push({ x0: x, x1, y: p.y, rise: LOW.hop }); continue; } if (k !== null) { out.push({ x0: x, x1, y: p.y, rise: riseOf(k, true) }); tops.push({ x0: x, x1, y: p.y, rise: riseOf(k, false) }); } }
  for (const q of [...(s.bellies ?? [])].sort((a, b) => a.x - b.x)) {
    if (q.helped !== undefined) continue;
    const size = q.size ?? 1, half = (BELLY.w / 2) * size, y = q.y - BELLY.h * size * (q.breath ? FULL.high : 1);
    // (one who breathes beside another: from full one to full one, each fall given back and more)
    const two = q.breath && s.bellies!.some((o) => o !== q && o.breath && o.y === q.y && Math.abs(o.x - q.x) < 420 && o.breath.at !== q.breath!.at), rise = bellyRise(two ? BELLY.most : Math.max(0, ...tops.filter((t) => t.x1 < q.x && q.x - half - t.x1 <= throwReach(t.rise, t.y - y)).map((t) => y - t.y + t.rise)), size, q.breath?.gives ?? (q.breath ? BELLY.breathes : BELLY.gives));
    for (const x of new Set([q.x, q.comes, q.rolls?.[1], q.yields, ...(q.rides ? Array.from({ length: Math.ceil((q.rides[1] - q.rides[0]) / 60) + 1 }, (_, i) => Math.min(q.rides![1], q.rides![0] + 60 * i)) : [])])) if (x !== undefined) { const t = { x0: x - half, x1: x + half, y, ...(q.kicks ? { fast: q.kicks } : {}), rise: q.flings ?? (lowOver(s, x, x, q.y) ? LOW.off : q.rolls && x === q.rolls[1] && size >= 1 ? Math.max(rise, BELLY.tight) : rise) }; tops.push(t); out.push(lowOver(s, x, x, q.y) ? t : { ...t, rise: t.rise + BELLY.pulled }); }
  }
  for (const q of s.soft) out.push({ x0: q.x0 - 20, x1: q.x1 + 20, y: q.y - TREE.high, rise: riseOf(1, true) + TREE.springs });
  MEMO.set(s, out); return out;
}
/** from the floor at (x, y) up: does it hold this throw? (its own ground, or the one a belly or a tree stands on) */
const over = (p: Platform, t: Throw): boolean => t.x1 > p.x && t.x0 < p.x + p.width && p.y >= t.y - 1 && p.y - t.y <= TREE.high + 1;
/** the floors a throw brings him to that a jump does not: each from the floor he is thrown from. Nothing higher than the throw lies between them */
export function stickLinks(stage: Stage, floors: readonly Platform[], easy: boolean): Array<[Platform, Platform]> {
  const s = stage.stick; if (!s) return [];
  const own = new Set([...s.bellyIds, ...s.spares]), seen = new Set<string>(), out: Array<[Platform, Platform]> = [];
  for (const t of stickThrows(stage, easy)) {
    const from = floors.filter((p) => !p.broken && over(p, t)), near = floors.filter((b) => !b.broken && b.width > 0 && b.y > t.y - t.rise && b.x < t.x1 + 700 && b.x + b.width > t.x0 - 700);
    for (const b of near) {
      const gap = Math.max(0, b.x - t.x1, t.x0 - (b.x + b.width)), far = throwReach(t.rise, t.y - b.y); if (far < 0 || gap > far) continue;
      if (gap > 0) { const l = b.x > t.x1 ? t.x1 : b.x + b.width, r = b.x > t.x1 ? b.x : t.x0; if (floors.some((c) => c !== b && !own.has(c.id) && !c.broken && c.x < r - 1 && c.x + c.width > l + 1 && c.y <= t.y - t.rise)) continue; }
      for (const a of from) if (a !== b && !seen.has(`${a.id}>${b.id}`)) { seen.add(`${a.id}>${b.id}`); out.push([a, b]); }
    }
  }
  return out;
}
/** how near a pickup comes to him to be his (engine.ts: 34 px from a point 20 px over his feet) */
const PICK = 34, BODY = 20;
/** a petal here is his in one of those throws. (Not one straight over the top of the highest, or beside the longest) */
export function stickTakes(stage: Stage, x: number, y: number, easy: boolean): boolean {
  const feet = y + BODY;
  return stickThrows(stage, easy).some((t) => { const dy = t.y - feet - PICK / 2; if (dy > t.rise) return false; const far = throwReach(t.rise, Math.min(dy, t.rise - 8)) * ((t.fast ?? PHYS.maxRun) / PHYS.maxRun); return far >= 0 && Math.max(0, t.x0 - x, x - t.x1) <= far; });
}
