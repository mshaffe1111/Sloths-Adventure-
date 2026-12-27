/**
 * The top of a climbing vine (a trunk, `tree_climb`): where the wood he vaults onto stands, read the same way by the engine (the vault,
 * engine.ts) and by the generator's verdict (gen2/tower.ts towerVaults), so the check calls the code the screen calls (D19).
 *
 * Every climbing vine the generator lays stands CLIMB_CLEAR px out in front of the end of the bough it leads up to (pipeline.ts
 * clearClimbs): on the bough's face he hung inside its body. Straight up at the top vaults him onto the wood there (STAGE-RULES §1:
 * straight up always climbs), toward the side with more ledge to land on. Until 11-13 the engine looked for that ledge from 10 px out
 * and stopped at the first miss, so it never saw a cleared vine's bough and vaulted the way he faced: right in a run (by luck), wrong at
 * a tower's turn-back, where he walks in facing away from the storey above (1-4, B14c).
 */
import type { Platform, Vine } from './types.ts';
import { airStep, PHYS } from './physics.ts';
import { climbReach } from './vinePair.ts';

/** how far a climbing vine stands out in front of the face of the bough it leads up to (px): Pokey's half-width (21) and a little */
export const CLIMB_CLEAR = 26;

/** where a climbing vine stands once it is moved off the face of the bough it leads up to (pipeline.ts clearClimbs): CLIMB_CLEAR px out
 *  in front of that bough's end; a vine on no face stays where it is */
export function climbX(v: Vine, platforms: readonly Platform[]): number {
  if (v.vineType !== 'tree_climb') return v.x;
  const face = platforms.find((p) => p.type === 'solid' && Math.abs(p.y - v.topY) <= 2 && (Math.abs(p.x - v.x) <= 2 || Math.abs(p.x + p.width - v.x) <= 2));
  return !face ? v.x : v.x + (Math.abs(face.x - v.x) <= 2 ? -CLIMB_CLEAR : CLIMB_CLEAR);
}

/**
 * how far out from a climbing vine the wood at its top may begin and still be a place the straight-up vault lands (px). The vault
 * (engine.ts: up 190 px/s, along 160 px/s from 12 px over the top) lands on wood that begins up to 56 px out (measured on the real
 * engine, vineTop.test.ts); 40 keeps that margin and takes in CLIMB_CLEAR.
 */
export const VAULT_GAP = 40;

/** the vault's own sampling step and the farthest it looks (px) */
const STEP = 10;
const FAR = 200;

/** wood at the height of a vine's top at x (a piece he can stand on there: not broken, not a bounce pad) */
function woodAt(platforms: readonly Platform[], x: number, topY: number): boolean {
  return platforms.some((q) => !q.broken && q.type !== 'bouncy' && x >= q.x && x <= q.x + q.width && q.y >= topY - 16 && q.y <= topY + 30);
}

/**
 * How much ledge to land on there is off the top of `v` toward `dir` (px, in steps of 10, at most 200): the wood at the top's height
 * that begins within VAULT_GAP of the vine, measured from where it begins until it ends. Wood that begins further out is not counted:
 * the vault does not reach it. Where wood begins within 10 px this is exactly the old finder's reach.
 */
export function ledgeOut(v: Vine, platforms: readonly Platform[], dir: 1 | -1): number {
  let d = STEP;
  // (the clear gap first: a cleared vine's bough begins CLIMB_CLEAR out)
  while (d <= VAULT_GAP && !woodAt(platforms, v.x + dir * d, v.topY)) d += STEP;
  if (d > VAULT_GAP) return 0;
  let n = 0;
  while (d <= FAR && woodAt(platforms, v.x + dir * d, v.topY)) {
    n += STEP;
    d += STEP;
  }
  return n;
}

/** the vault off a climb's top, as the engine starts it (engine.ts, Natural Exit A): from `over` px over the top, up and out (px/s) */
export const VAULT = { over: 12, up: 190, out: 160 } as const;
/**
 * [ENG-W6HERD] A LEAP OFF A `step` VINE toward a ledge beside him, his feet at `y` (the one at its top, or one it goes by): just high enough to be over it, and out like the
 * vault, so he comes down on its near end. The full leap (330 px/s, 95 px up) flew on over the stone he came for and off the far side: the lead's thumb, three times in
 * three. null: no ledge that way within a leap's height, and it is a leap. 'up': something stands on the end of that ledge, higher than a leap goes: he flew at it and under
 * the ledge; the flick takes him on up the vine
 */
export function stepOff(v: Vine, platforms: readonly Platform[], dir: 1 | -1, y: number): { vx: number; vy: number } | 'up' | null {
  const most = PHYS.treeLeapV ** 2 / (2 * PHYS.gravUp) - 6, near = v.x + dir * VAULT_GAP;
  const by = platforms.filter((q) => !q.broken && q.type === 'solid' && Math.min(q.x + q.width, Math.max(v.x, near)) > Math.max(q.x, Math.min(v.x, near)));
  let top = Infinity;
  for (const q of by) if (q.y >= y - most && q.y <= y + 16) top = Math.min(top, q.y);
  if (by.some((q) => q.y < y - most && Math.abs(q.y + q.height - top) < 3)) return 'up';
  return top === Infinity ? null : { vx: dir * VAULT.out, vy: -Math.min(PHYS.treeLeapV, Math.max(VAULT.up, Math.sqrt(2 * PHYS.gravUp * (Math.max(0, y - top) + 14)))) };
}
/** how far out the vault carries him, nothing steering, before he is back down at the top's height (px): flown on the engine's own air step */
export function vaultCarry(): number {
  const b = { x: 0, y: -VAULT.over, vx: VAULT.out, vy: -VAULT.up };
  for (let i = 0; i < 60; i++) {
    const x = b.x;
    airStep(b, 1 / 30, 0);
    if (b.y >= 0) return x;
  }
  return b.x;
}
/** something to catch off the top of `v` toward `dir`: another climb whose line the vault brings within the engine's own catch (vinePair.ts
 *  climbReach) while he is still at or over the top's height */
export function catchOff(v: Vine, vines: readonly Vine[], dir: 1 | -1): Vine | undefined {
  const far = vaultCarry();
  return vines.find((w) => {
    const out = (w.x - v.x) * dir;
    return w !== v && !w.off && w.vineType === 'tree_climb' && out > 0 && out < far + climbReach(w, false) && w.topY - 12 <= v.topY && w.bottomY + 25 >= v.topY;
  });
}
/**
 * The BARE side of the top of `v` (ENG-VAULT): the side with no ledge the vault reaches (ledgeOut) and nothing to catch (catchOff), where the
 * other side has a ledge; 0 where both sides or neither have one. A side he already holds as he gets to the top never vaults him there
 */
export function bareTop(v: Vine, platforms: readonly Platform[], vines: readonly Vine[]): -1 | 0 | 1 {
  const l = ledgeOut(v, platforms, -1) > 0, r = ledgeOut(v, platforms, 1) > 0;
  if (l === r) return 0;
  const bare = l ? 1 : -1;
  return catchOff(v, vines, bare) ? 0 : bare;
}

/** which way straight up at the top of `v` vaults him: toward the side with more ledge to land on; a tie keeps `facing` */
export function vaultSide(v: Vine, platforms: readonly Platform[], facing: 1 | -1): 1 | -1 {
  const l = ledgeOut(v, platforms, -1), r = ledgeOut(v, platforms, 1);
  return l === r ? facing : r > l ? 1 : -1;
}

/**
 * The platforms the straight-up vault off the top of `v` can land on toward `dir`: the wood at the top's height (woodAt) that begins within
 * VAULT_GAP of the vine, every platform under that wood's samples from where it begins until it ends (at most FAR): what ledgeOut measures.
 */
export function vaultWood(v: Vine, platforms: readonly Platform[], dir: 1 | -1): Platform[] {
  const under = (x: number) => platforms.filter((q) => !q.broken && q.type !== 'bouncy' && x >= q.x && x <= q.x + q.width && q.y >= v.topY - 16 && q.y <= v.topY + 30);
  let d = STEP;
  while (d <= VAULT_GAP && !under(v.x + dir * d).length) d += STEP;
  const out = new Set<Platform>();
  while (d <= FAR) {
    const here = under(v.x + dir * d);
    if (!here.length) break;
    for (const q of here) out.add(q);
    d += STEP;
  }
  return [...out];
}

/**
 * A CLIMBING VINE'S TOP STANDS ON STILL GROUND (ENG-SPIRE2 job 3; the lead's ruling to DIRECT-49, 12-19: 4-9's back-up vine topped out on
 * a crumbling ledge, which stood him on it each climb, and broke it under him). The kit's check: every climbing vine (`tree_climb`), each
 * way its top's vault can go (vaultWood: the wood the engine's vault lands on), lands on no fragile platform. The faults, each naming the
 * vine and the platform (empty: every top is still ground).
 */
export function vineTopFaults(vines: readonly Vine[], platforms: readonly Platform[]): string[] {
  const out: string[] = [];
  for (const v of vines) {
    if (v.vineType !== 'tree_climb') continue;
    for (const dir of [-1, 1] as const) {
      for (const q of vaultWood(v, platforms, dir)) {
        if (q.type !== 'fragile') continue;
        out.push(`the climbing vine at x ${Math.round(v.x)} (top y ${Math.round(v.topY)}) vaults ${dir < 0 ? 'left' : 'right'} onto a crumbling platform (x ${Math.round(q.x)}..${Math.round(q.x + q.width)}, y ${Math.round(q.y)})`);
      }
    }
  }
  return out;
}
