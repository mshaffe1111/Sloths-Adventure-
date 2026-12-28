/**
 * WORLD 9'S OPEN ROCK, IN EVERY LEVEL LAID NEW (ENG-W6LEAF, for the lead, 12-27): it stands in the sun over deep places. Three things of the shared drawing were made for soil in the woods and showed here as cuts:
 *   a low place between two rocks was shaded as a pit (protoArt.ts pitsOf): a gray box with a ruler line on top
 *   a rock's left side was a wall's picture hung 14 px out of it, its own end a straight cut (protoArt.ts bankOpen): both sides are torn rock now
 *   the painted hills ended over a deep place in a flat brown band: they go down as far as the lowest ground in sight (hillsDown; scenery.ts letBackdropDown)
 * A level has them by being World 9's and laid (stage.direct): it need not know of them. The shipped levels of the old generator are not laid, so nothing of theirs moves (openRock.test.ts).
 */
export const isOpenRock = (world: number, stage: { direct?: true }): boolean => world === 9 && !!stage.direct;

let open = false;
/** as a stage starts (the engine) */
export function setOpenRock(on: boolean): void { open = on; }
export const openRock = (): boolean => open;

/** the hills' foot covers the ground down to here in the view (a share of its height), upright and sideways; let down all the way it covers so much more; and how fast they follow (1/s) */
export const HILLS = { up: 0.7, wide: 0.8, over: 0.15, pace: 3, /** what is thicker than this (px) is ground: no roof, no ledge, no belly */ thick: 340 } as const;
interface Rock { x: number; y: number; width: number; height: number; broken?: boolean }
/** how far down the hills are to go (0: where they always are, 1: whole to the foot of the view), for the ground in sight; ground under the view counts as at its foot */
export function hillsWant(rocks: readonly Rock[], x: number, y: number, w: number, h: number): number {
  let low = 0;
  for (const q of rocks) if (q.height > HILLS.thick && !q.broken && q.x < x + w && q.x + q.width > x) low = Math.max(low, Math.min(q.y, y + h));
  return Math.max(0, Math.min(1, ((low - y) / h - (w > h ? HILLS.wide : HILLS.up)) / HILLS.over));
}
/** a step nearer to it */
export const hillsDown = (was: number, want: number, dt: number): number => was + (want - was) * Math.min(1, dt * HILLS.pace);
