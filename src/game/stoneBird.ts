/**
 * THE SMALL STONE BIRD (ENG-W6LEAF, for 7-2; DIRECT-52's plan, ART-W6's drawing stoneBirdArt.ts): it sleeps on a petal at a ledge's end. He lands on that ledge: one eye
 * opens, its head comes up; one breath later (the breath of World 7's stones, faceStone.ts) it flies up and off with the petal in its feet. Who touches the petal first has it, and
 * then the bird only looks at him. It never hurts, never blocks, and is no floor.
 *   ITS PETAL is a bonus (Collectible.arc): never counted by the door's share, for it can be gone. Whoever loses a life finds the bird asleep on it again, if he had not got it.
 *   `sits`: where it comes down afterwards and looks at him, without the petal. Unset: it is gone.
 */
export interface BirdRow { /** the middle of its feet, on its ledge */ x: number; y: number; /** the stretch of ledge that wakes it, he standing on it */ on: { x0: number; x1: number; y: number }; sits?: { x: number; y: number } }
export interface BirdLaid extends BirdRow { petal: number }
export type BirdPhase = 'asleep' | 'wakes' | 'flies' | 'gone' | 'sits';
export const BIRD = {
  /** its petal lies this far over the ledge, and hangs this far under its feet as it flies (px) */ petalUp: 14, petalHangs: 16,
  /** off: up and away, slow at first, then this fast (px a second), for this long (s) at most */ vx: 210, vy: 330, start: 0.45, for: 3.2,
  /** to its place on the wall: this long (s) */ over: 1.7, /** how near the ledge's top his feet are (px) */ near: 4, /** half its width (px) */ half: 31,
} as const;

/** `t`: seconds in this phase; `dir`: the way it looks; `took`: he has its petal; `heard`: seconds since he woke it */
export interface BirdRun { phase: BirdPhase; t: number; heard: number; x: number; y: number; dir: 1 | -1; took: boolean }
export const newBirdRun = (b: BirdRow): BirdRun => ({ phase: 'asleep', t: 0, heard: 0, x: b.x, y: b.y, dir: b.x >= (b.on.x0 + b.on.x1) / 2 ? -1 : 1, took: false });
export type BirdEvent = 'wakes' | 'flies' | null;
export const onLedge = (b: BirdRow, him: { x: number; y: number; grounded: boolean }): boolean => him.grounded && Math.abs(him.y - b.on.y) <= BIRD.near && him.x >= b.on.x0 - 10 && him.x <= b.on.x1 + 10;

export function stepBird(b: BirdRow, r: BirdRun, dt: number, him: { x: number; y: number; grounded: boolean }, took: boolean, breath: number): BirdEvent {
  r.t += dt;
  r.took = took;
  if (r.phase === 'asleep') {
    if (!onLedge(b, him) && !took) return null;
    r.phase = 'wakes'; r.t = r.heard = 0;
    return 'wakes';
  }
  if (r.phase === 'wakes') {
    r.heard += dt;
    // (it looks at him; one whose petal he has stays, and goes on looking)
    if (Math.abs(him.x - r.x) > 12) r.dir = him.x > r.x ? 1 : -1;
    if (took || r.heard < breath) return null;
    r.phase = 'flies'; r.t = 0;
    r.dir = b.sits ? (b.sits.x >= b.x ? 1 : -1) : him.x > r.x ? -1 : 1; // (away from him)
    return 'flies';
  }
  if (r.phase === 'flies') {
    if (b.sits) {
      const u = Math.min(1, r.t / BIRD.over), k = u * u * (3 - 2 * u);
      r.x = b.x + (b.sits.x - b.x) * k; r.y = b.y + (b.sits.y - b.y) * k - Math.sin(u * Math.PI) * 60;
      if (u >= 1) { r.phase = 'sits'; r.t = 0; }
      return null;
    }
    const k = Math.min(1, r.t / BIRD.start);
    r.x += r.dir * BIRD.vx * k * dt; r.y -= BIRD.vy * k * dt;
    if (r.t > BIRD.for) { r.phase = 'gone'; r.t = 0; }
    return null;
  }
  if (r.phase === 'sits' && Math.abs(him.x - r.x) > 12) r.dir = him.x > r.x ? 1 : -1;
  return null;
}
/** it still has its petal, or lies on it */
export const hasPetal = (r: BirdRun): boolean => !r.took && (r.phase === 'asleep' || r.phase === 'wakes' || r.phase === 'flies');
/** where its petal is now */
export const petalAt = (r: BirdRun): { x: number; y: number } => (r.phase === 'flies' ? { x: r.x, y: r.y + BIRD.petalHangs } : { x: r.x + r.dir * 7, y: r.y - BIRD.petalUp });

/** what is wrong with a row, in words */
export function birdFaults(b: BirdRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, L: { width: number; height: number }): string[] {
  const out: string[] = [], at = `the stone bird at ${b.x}`;
  if (!(b.on.x1 > b.on.x0)) out.push(`${at}: the ledge that wakes it has no width`);
  if (b.x < BIRD.half || b.x > L.width - BIRD.half || b.y < 60 || b.y > L.height) out.push(`${at}: it lies outside the world`);
  if (!floors.some((f) => Math.abs(f.y - b.y) < 1 && b.x >= f.x0 && b.x <= f.x1)) out.push(`${at}: it sleeps on no floor of the level (y ${b.y})`);
  if (!floors.some((f) => Math.abs(f.y - b.on.y) < 1 && f.x0 < b.on.x1 && f.x1 > b.on.x0)) out.push(`${at}: no floor lies where he is to wake it (y ${b.on.y})`);
  return out;
}
