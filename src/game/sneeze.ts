/**
 * sneeze — THE NOSE THAT SNEEZES (7-2; ENG-W6LEAF, DIRECT-52's list). A great carved face in the wall; its nose is a ledge. He treads on it: its eyes open at
 * once and its nostrils swell for World 7's ONE BREATH (faceStone.ts breathNow), and then it sneezes. Whoever stands on it goes up `rise` px on a puff of
 * water, unhurt; if he has hopped off, it sneezes without him. It can be asked again, for ever. It never pushes him aside. Pure: no canvas, no engine. Run by
 * pieces/sneezePiece.ts, drawn by sneezeArt.ts, laid by direct/lay.ts Beat.noses.
 *
 *   rest    its eyes are lines. Trodden on, it hears him: `breath`, the same step (trodden on again meanwhile, the breath never starts over)
 *   breath  nostrils and cheeks swell, the brow goes up, the eyes screw up tighter and tighter: anybody knows what is coming
 *   puff    the sneeze and its water, NOSE.puff s; one who comes down on it in this time is heard when it is over
 */
export const NOSE = {
  /** the ledge (px): its width unless the row says, and how deep it is (thin: he comes up through it) */
  w: 140, thin: 30,
  /** the water stands this long (s), and is all the way up this soon */
  puff: 0.7, jet: 0.2,
  /** the last of the breath, when it cannot hold it any more (s) */
  tickle: 0.4,
  /** its face is relieved as the last of its water falls, and this long after (s: the lead, 12-23); then the cold runs down again, this slowly */
  glad: 1, runs: 1.2,
  /** the least and the most a sneeze is worth (px): under this his own double jump does as much */
  rise: [220, 640],
  /** the face's size (px), the nose's top this far down it */
  face: { w: 370, h: 270, top: 200 },
} as const;
/** ONE ROW: the nose's middle and its top; how far over it he goes; `small`: the face at this share of its size, where the shaft has no room */
export interface NoseRow { x: number; y: number; rise: number; w?: number; small?: number }
export interface NoseLaid extends NoseRow { id: number }
export interface NoseRun { phase: 'rest' | 'breath' | 'puff'; t: number; breath: number; on: boolean; /** it had him on it as it sneezed */ his: boolean; /** it has sneezed, and not been trodden on since */ eased: boolean }
export const newNoseRun = (): NoseRun => ({ phase: 'rest', t: 0, breath: 0, on: false, his: false, eased: false });
export type NoseEvent = 'heard' | 'sneeze' | 'throws' | null;

/** one fixed step; `throws`: it sneezed with him on it (the piece sends him up at `speedFor`) */
export function stepNose(r: NoseRun, dt: number, on: boolean, breathS: number): NoseEvent {
  const trod = on && !r.on;
  r.on = on;
  r.t += dt;
  if (r.phase === 'rest') { if (!trod) return null; r.phase = 'breath'; r.t = 0; r.breath = breathS; r.eased = false; return 'heard'; }
  if (r.phase === 'breath') { if (r.t < r.breath - dt * 0.01) return null; r.phase = 'puff'; r.t = 0; r.eased = true; r.his = on; r.on = false; return on ? 'throws' : 'sneeze'; }
  if (r.t >= NOSE.puff) { r.phase = 'rest'; r.t = 0; r.on = false; }
  else r.on = false;
  return null;
}
/** how fast he leaves it (px/s) to rise `rise` px under this pull while he rises (px/s²), in steps of dt s: each step pulls first and moves after, so by the
 *  plain sum he fell 21 px short of 490 */
export const speedFor = (rise: number, pull: number, dt: number): number => (pull * dt) / 2 + Math.sqrt(((pull * dt) / 2) ** 2 + 2 * pull * rise);

/** its look: eyes 0 shut .. 1 open; how far it has swelled (0..1); how hard it tickles (0..1); how far up its water stands (0..1) and how much of it is left; it feels better (0 or 1) */
export interface NoseLook { open: number; swell: number; tickle: number; jet: number; wet: number; relief: 0 | 1 }
export function noseLook(r: NoseRun): NoseLook {
  const o: NoseLook = { open: 0, swell: 0, tickle: 0, jet: 0, wet: 0, relief: 0 };
  if (r.phase === 'breath') { const u = r.t / r.breath; o.swell = u * u * (3 - 2 * u); o.tickle = Math.max(0, Math.min(1, (r.t - (r.breath - NOSE.tickle)) / NOSE.tickle)); o.open = u < 0.45 ? 1 : 0.5; if (o.tickle > 0.35) o.open = 0; }
  else if (r.phase === 'puff') { o.jet = Math.min(1, r.t / NOSE.jet); o.wet = Math.max(0, 1 - Math.max(0, r.t - NOSE.jet) / (NOSE.puff - NOSE.jet)); o.relief = o.wet <= 0.45 ? 1 : 0; }
  else if (r.eased && r.t < NOSE.glad) o.relief = 1;
  return o;
}
/** how long what hangs from its nostril is (0..1): sniffed up a little with every breath of its sleep, drawn in with the great one, gone with the sneeze */
export const coldNow = (r: NoseRun): number => (r.phase === 'puff' ? 0 : r.phase === 'breath' ? 1 - 0.75 * noseLook(r).swell : (r.eased ? Math.max(0, Math.min(1, (r.t - NOSE.glad) / NOSE.runs)) : 1) * (0.85 + 0.15 * Math.sin(r.t * 1.7)));

/** what is wrong with a row, in words (none: it may be laid) */
export function noseFaults(n: NoseRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number }>, world: { width: number; height: number }): string[] {
  const out: string[] = [], w = n.w ?? NOSE.w, at = `the nose at x ${n.x}, y ${n.y}`, x0 = n.x - w / 2, x1 = n.x + w / 2;
  if (x0 < 0 || x1 > world.width || n.y < 0 || n.y > world.height) out.push(`${at}: outside the world`);
  if (!(n.rise >= NOSE.rise[0] && n.rise <= NOSE.rise[1])) out.push(`${at}: it throws him ${n.rise} px, not ${NOSE.rise[0]} to ${NOSE.rise[1]}`);
  for (const q of floors) {
    if (!(q.x0 < x1 + 22 && q.x1 > x0 - 22)) continue;
    const foot = q.thin === undefined ? world.height : q.y + q.thin, deep = q.thin === undefined || q.thin >= 50;
    if (deep && q.y < n.y && foot > n.y - n.rise - 90) out.push(`${at}: rock at y ${q.y} stands in his way up`);
    if (Math.abs(q.y - n.y) < 40 && q.x0 < x1 - 1 && q.x1 > x0 + 1) out.push(`${at}: ground at y ${q.y} lies within 40 px of it`);
  }
  if (!floors.some((q) => q.x0 < x1 && q.x1 > x0 && q.y < n.y - 184 && q.y > n.y - n.rise + 20)) out.push(`${at}: no floor on his way up to come down on (over his own double jump, under the top of the throw)`);
  return out;
}
