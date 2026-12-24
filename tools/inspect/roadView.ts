/**
 * THE ROAD AS HE WILL HAVE MADE IT (ENG-W6LIGHTS), for the bots' route alone (route.ts): some of World 7's ways are not there till he has opened them, and some of what stands there is no road.
 *   a wall over a doorway (beam.ts)   its top is no road: it stops his head, and what lies over it is the back of another room
 *   the stair behind a shaft of stones (climbStones.ts): beams from side to side, up round their ends; the bots take the stones in front (climbSkill.ts)
 *   a beam from wall to wall          the low roof of such a doorway: nobody gets up on it
 *   the rock beside a cracked ceiling the floor under it ends at that rock: the way on is up through the stones he knocks down (knockSkill.ts)
 *   a hall he digs (dugHall.ts)       fallen: from its sill down to its way out. How he comes through it is the hand's that dug it (pictureSkill.ts)
 *   the palm (faceStone.ts `hand`)    up: from the floor over it to where it lets him off (palmSkill.ts)
 * The level check does not read this: whether a level can be played is proved there, and by the hands
 */
import type { Platform } from '../../src/game/types.ts';
import { thickOf } from '../../src/game/beam.ts';
import type { BeamLaid } from '../../src/game/pieces/beamPiece.ts';
import { CEIL, type CeilingRow } from '../../src/game/ceilingStone.ts';
import type { CeilingLaid } from '../../src/game/pieces/ceilingPiece.ts';
import { dugCols, leftOf, topOf, type DugHall } from '../../src/game/dugHall.ts';
import type { FaceLaid } from '../../src/game/faceStone.ts';

/** a beam this deep is a wall (px) */
const WALL = 100;
/** the rock beside a ceiling's end that shuts the way under it: from the ceiling down, as wide as a wall. Where there is none he goes on under it, and has no business up there */
export const rockBeside = <P extends Pick<Platform, 'x' | 'y' | 'height' | 'type'>>(platforms: readonly P[], r: CeilingRow): P | undefined => platforms.find((q) => q.type === 'solid' && q.height >= WALL && Math.abs(r.x + r.stones.length * CEIL.w - q.x) < 3 && q.y <= r.y + 1);
export interface RoadStage { platforms: Platform[]; beams?: BeamLaid[]; dug?: DugHall[]; faces?: FaceLaid[]; ceilings?: CeilingLaid[]; climbStones?: ReadonlyArray<object> }
export function roadView<S extends RoadStage>(stage: S): S {
  const deep = (stage.beams ?? []).filter((q) => thickOf(q.row) >= WALL), meets = (x: number) => deep.some((q) => Math.abs(q.row.x0 - x) < 3 || Math.abs(q.row.x1 - x) < 3);
  const walls = (stage.beams ?? []).filter((q) => deep.includes(q) || (meets(q.row.x0) && meets(q.row.x1)) || stage.climbStones?.length).map((q) => q.id), halls = (stage.dug ?? []).filter((h) => h.falls), palms = (stage.faces ?? []).filter((f) => f.hand);
  const cracked = (stage.ceilings ?? []).map((q) => q.row).filter((r) => r.stones.includes('c'));
  if (!walls.length && !halls.length && !palms.length && !cracked.length) return stage;
  const gone = new Set([...walls, ...halls.flatMap((h) => h.blocks ?? [])]);
  let id = -7600;
  const floor = (x: number, y: number, width: number, height = 20): Platform => ({ id: id--, type: 'solid', x, y, width, height } as Platform);
  const more = [
    ...halls.map((h) => { const x = leftOf(h, 0); return floor(x, topOf(h, h.falls!.door.r + 1), leftOf(h, dugCols(h)) - x, 40); }),
    // (as steps, no higher than a hop: he stands on it all the way up)
    ...palms.flatMap((f) => { const q = stage.platforms.find((p) => p.id === f.stone)!, foot = stage.platforms.find((p) => p.id === f.ask)!.y, top = f.baseY - f.rise, n = Math.max(1, Math.ceil((foot - top) / 100)); return Array.from({ length: n + 1 }, (_, i) => floor(q.x, foot - ((foot - top) * i) / n, q.width)); }),
  ];
  // (rock from the ceiling's end down to the floor, as wide as it is: that floor in two)
  const solid = stage.platforms.filter((q) => !gone.has(q.id)), rocks = cracked.flatMap((r) => rockBeside(solid, r) ?? []);
  const cut = stage.platforms.filter((q) => !gone.has(q.id)).flatMap((q) => {
    const k = rocks.find((r) => r !== q && r.x > q.x + 20 && r.x + r.width < q.x + q.width - 20 && q.y > r.y && Math.abs(r.y + r.height - q.y) < 4);
    return k ? [{ ...q, width: k.x - q.x }, floor(k.x + k.width, q.y, q.x + q.width - k.x - k.width, q.height)] : [q];
  });
  return { ...stage, platforms: [...cut, ...more] };
}
