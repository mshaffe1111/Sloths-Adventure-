/**
 * IS THIS PIECE BEFORE HIM ON HIS OWN ROAD (ENG-W5T; DIRECT-57, 12-22). World 5's first-time lines come as their piece comes into view. On
 * a tree the road folds back over the same x, storey over storey, so a piece a storey up was "in view" by x alone and Dot spoke of leaves
 * nine storeys over his head. One rule, for every World 5 line:
 *   - its floor is at his feet's level (LEVEL, over a plain hop: the trolley's rule since 12-22), a storey being 200 px or more;
 *   - a piece he JUMPS UP to (a silk line, an orchid ledge, a bloom, a stump on a shelf over the path: 5-3's, 198 px up) may be a double
 *     jump over his feet as well (REACH);
 *   - a piece one DROP below him counts (DROP: he is down there in a second, and its line must come before it: the cookies under a hill);
 *   - a piece over his feet is judged only from what he stands, climbs or swings on: a hop under the next storey is not on it;
 *   - it is before him THE WAY HE FACES, so a road that runs left is met as one that runs right, or he is just past it (BACK).
 */
export const SIGHT = { level: 120, reach: 200, drop: 260, back: 40, far: 560 } as const;

/** at his feet's level (or, `up`, over them within his reach) */
export const onHisLevel = (feet: number, y: number, up = false): boolean => feet - y < (up ? SIGHT.reach : SIGHT.level) && y - feet < SIGHT.drop;

export interface Sighted { x: number; y: number; facing?: number; grounded?: boolean; climbing?: boolean; hanging?: boolean; isVineSwinging?: boolean }

/** coming into view on his road: at most `far` px before him */
export function inSight(p: Sighted, x: number, y: number, far: number = SIGHT.far, up = false): boolean {
  if (y < p.y && p.grounded === false && !p.climbing && !p.hanging && !p.isVineSwinging) return false;
  const before = (x - p.x) * ((p.facing ?? 1) < 0 ? -1 : 1);
  return before > -SIGHT.back && before < far && onHisLevel(p.y, y, up);
}
