/**
 * lampCheck — NO BLIND JUMP in Dot's light (ENG-36L; like phrase.ts's phraseFaults, a check a level runs as it is laid: direct/lay.ts).
 * In a stretch where Dot carries the light (GeneratedStage.lamp), everything that hurts either glows on its own or is inside Dot's FULL
 * light (dotLamp.ts, the smaller of the two ways the phone is held) from a stand 200 px before he touches it. This names every one that
 * does neither.
 *
 * What hurts, and which glow on their own (the lamp piece's own draw reads `selfGlows`, so the check and the picture are one rule):
 *   - a PIT (a stretch with no footing under it at any height): its rim moss glows (pieces/lampPiece.ts) -> glows;
 *   - a CRUMBLING shelf ('fragile'): its cracks glow -> glows;
 *   - a SPORE cloud: glows when a clocked light is laid in it (zones.ts sporeClock; ENG-SPORE), else not;
 *   - an ANIMAL: never on its own: Dot's light must reach it.
 * The stand: his front 200 px short of it the way the stage runs (left to right), on the footing there nearest its height (none: at its
 * height), facing it, Dot at her place over his shoulder.
 *
 * Pure: no stage ids, world px only.
 */
import type { Enemy, Platform } from './types.ts';
import type { Zone } from './zones.ts';
import { holeAt } from './lightField.ts';
import { inLampFull, lampPlace, lampShape } from './dotLamp.ts';

/** how far before he touches a hazard it must be in Dot's full light (px) */
export const SEEN_BEFORE = 200;
/** his body as the stand is measured (PlayerState's own: engine.ts) */
const HERO = { width: 44, height: 48 } as const;
/** a lit always-on light (a lantern, a pool, a woken patch) lights a hazard when its hole takes this much of the veil away there */
const LIT_BY = 0.7;
/** a pit narrower than this is a seam between two floors, not a pit (px) */
const PIT_MIN = 24;

export type LampHazardKind = 'pit' | 'crumble' | 'spore' | 'animal';
export interface LampHazard {
  kind: LampHazardKind;
  /** the point he touches first (world px) */
  x: number;
  y: number;
  /** what it is, for the message */
  what: string;
  /** a spore cloud's zone (whether it carries its own clocked light) */
  zone?: Zone;
}

/** does this hazard glow on its own (the lamp piece draws the glow of every pit rim and crumbling shelf in a lamp stretch)? */
export function selfGlows(h: Pick<LampHazard, 'kind' | 'zone'>): boolean {
  if (h.kind === 'pit' || h.kind === 'crumble') return true;
  if (h.kind === 'spore') return !!h.zone?.lights?.some((l) => !!l.clock);
  return false;
}

export interface LampStage {
  lamp?: ReadonlyArray<{ x0: number; x1: number }>;
  platforms: readonly Platform[];
  zones?: readonly Zone[];
  enemies?: readonly Enemy[];
  width: number;
}

const inLamp = (st: LampStage, x: number) => (st.lamp ?? []).some((s) => x >= s.x0 && x <= s.x1);

/**
 * the pits in [x0, x1]: a lip (a footing's right end) with no footing going on at its height or under it, to the next footing he can land
 * on (its left end, at any height). Its near rim is the lip's top, its far rim that footing's top. A shelf high over a gap in the floor
 * does not fill it: walking off the floor there is still a fall
 */
export function pitsIn(platforms: readonly Platform[], x0: number, x1: number): Array<{ x0: number; x1: number; rimY: number; farY: number }> {
  const out: Array<{ x0: number; x1: number; rimY: number; farY: number }> = [];
  for (const p of platforms) {
    const e = p.x + p.width;
    if (e < x0 || e > x1) continue;
    if (platforms.some((q) => q !== p && q.x <= e + 2 && q.x + q.width > e + 2 && q.y >= p.y - 2)) continue;
    let next: Platform | undefined;
    for (const q of platforms) if (q !== p && q.x > e - 2 && (!next || q.x < next.x)) next = q;
    if (!next || next.x - e < PIT_MIN) continue;
    out.push({ x0: e, x1: next.x, rimY: p.y, farY: next.y });
  }
  return out.sort((a, b) => a.x0 - b.x0);
}

/** every hazard inside the stage's lamp stretches */
export function lampHazards(st: LampStage): LampHazard[] {
  const out: LampHazard[] = [];
  for (const s of st.lamp ?? []) for (const pit of pitsIn(st.platforms, s.x0, s.x1)) out.push({ kind: 'pit', x: pit.x0, y: pit.rimY, what: `the pit at x ${Math.round(pit.x0)}..${Math.round(pit.x1)}` });
  for (const p of st.platforms) if (p.type === 'fragile' && inLamp(st, p.x)) out.push({ kind: 'crumble', x: p.x, y: p.y, what: `the crumbling shelf at x ${Math.round(p.x)}` });
  for (const z of st.zones ?? []) if (z.kind === 'spore' && inLamp(st, z.x0)) out.push({ kind: 'spore', x: z.x0, y: z.baseY - 40, what: `the spore cloud at x ${Math.round(z.x0)}`, zone: z });
  for (const e of st.enemies ?? []) if (!e.defeated && inLamp(st, e.x)) out.push({ kind: 'animal', x: Math.min(e.x, e.patrolMinX ?? e.x), y: e.y + e.height / 2, what: `the ${e.type} at x ${Math.round(e.x)}` });
  return out;
}

/** the footing top he stands on at x, nearest height y (undefined: none) */
function footingAt(platforms: readonly Platform[], x: number, y: number): number | undefined {
  let best: number | undefined;
  for (const p of platforms) {
    if (p.type === 'fragile' || x < p.x || x > p.x + p.width) continue;
    if (best === undefined || Math.abs(p.y - y) < Math.abs(best - y)) best = p.y;
  }
  return best;
}

/** is (x, y) lit by an always-on light of the stage's dark (a lantern, a pool, a root's patch: no sleep, no clock)? */
function litByStage(zones: readonly Zone[] | undefined, x: number, y: number): boolean {
  for (const z of zones ?? []) {
    if (z.kind !== 'dark' || !z.lights) continue;
    for (const l of z.lights) if (!l.sleep && !l.clock && holeAt({ x: l.x, y: l.y, r: l.r, still: true }, 0, 0, x, y) >= LIT_BY) return true;
  }
  return false;
}

/** is the hazard in Dot's full light (both ways the phone is held) from his stand SEEN_BEFORE px short of it? */
export function seenBefore(st: LampStage, h: LampHazard, easy: boolean): boolean {
  const front = h.x - SEEN_BEFORE;
  const left = front - HERO.width;
  const feet = footingAt(st.platforms, left + HERO.width / 2, h.y) ?? h.y;
  const spot = lampPlace({ x: left, y: feet, width: HERO.width, height: HERO.height, facing: 1, vy: 0, climbing: false });
  const lamp = [true, false].every((up) => inLampFull(lampShape(up, easy), spot.x, spot.y, 1, h.x, h.y));
  return lamp || litByStage(st.zones, h.x, h.y);
}

/** the faults: one line for each hazard in a lamp stretch that neither glows on its own nor is in Dot's full light 200 px before it */
export function lampFaults(st: LampStage, easy: boolean): string[] {
  const out: string[] = [];
  for (const s of st.lamp ?? []) {
    if (!(s.x1 > s.x0)) out.push(`Dot's light stretch x ${s.x0}..${s.x1} is empty`);
    if (s.x0 < 0 || s.x1 > st.width) out.push(`Dot's light stretch x ${s.x0}..${s.x1} runs out of the world (0..${st.width})`);
  }
  for (const h of lampHazards(st)) {
    if (selfGlows(h) || seenBefore(st, h, easy)) continue;
    out.push(`${h.what} in Dot's light is neither glowing on its own nor in her full light ${SEEN_BEFORE} px before he reaches it (a blind jump)`);
  }
  return out;
}
