/**
 * THE BOTS AND A CARVING HE GOES INTO (ENG-W6LIGHTS; pieces/picturePiece.ts): from the moment one would take him in till it lets him out, the thumb is that picture's own player's, ENG-W7DIG's
 * tools/difficulty/pictureHand.ts, on any stage, by what the stage holds: digs and crossings. Put out of it, he goes in again. Then the run is the bot's. One hook in firsttimer.ts pad().
 */
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import type { PicturePiece } from '../../src/game/pieces/picturePiece.ts';
import { pictureHand, type PictureHand, type PicturePlay } from '../difficulty/pictureHand.ts';

export const PICTURE_SKILL = { on: true, /** longer than this in one carving, and the run is thrown out, in words (s) */ most: 300 };
interface Bot { sim: RealPlay; seed: number; who: { name: string }; e: { pieces?: ReadonlyArray<{ kind: string }> }; prog: { relocate(p: { x: number; y: number }, level?: boolean): void } }
/** which of the picture's players each bot is */
export const handOf = (name: string): 'sure' | 'ordinary' | 'child' => (name === 'EXPERT' ? 'sure' : name === 'KID' || name === 'CHILD' ? 'child' : 'ordinary');
/** an order of the five chairs of his own, by his seed: every player seats them as he likes; one that keeps its back to him till the others are filled (`last`) comes last */
export function orderFor(seed: number, last?: number): number[] { const left = [0, 2, 4, 6, 8].filter((x) => x !== last), out: number[] = []; let r = (seed * 48271 + 11) % 2147483647; while (left.length) { r = (r * 48271) % 2147483647; out.push(left.splice(r % left.length, 1)[0]); } return last === undefined ? out : [...out, last]; }
const hands = new WeakMap<object, PictureHand | null>();
const had = new WeakSet<object>();
let last: readonly PicturePlay[] = [];
/** what came of the last run's pictures (for a runner's row) */
export const picturesOf = (): readonly PicturePlay[] => last;
export function pictureBotStep(bot: unknown): { pad: Pad; wait: true } | null {
  const b = bot as Bot;
  if (!PICTURE_SKILL.on) return null;
  if (!hands.has(b)) {
    const has = b.e.pieces?.some((q) => q.kind === 'picture'), of = has ? (b.e.pieces!.find((q) => q.kind === 'picture') as unknown as PicturePiece) : null;
    // (asked as he goes into each: another order for each carving)
    const h = of ? pictureHand(b.sim, handOf(b.who.name), b.seed, { get order() { const g = (of.run?.game as unknown as { game?: { spec?: { last?: number } } } | undefined)?.game; return orderFor(b.seed * 7 + (of.runs.at(-1)?.wall ?? 0), g?.spec?.last); }, through: true }) : null;
    hands.set(b, h); last = h?.plays ?? [];
  }
  const h = hands.get(b), W = h ? (b.e.pieces!.find((q) => q.kind === 'picture') as unknown as PicturePiece) : null, p = b.sim.p;
  // (put out of one at the very edge of its reach, a small step back is out of it and not yet `away`, and it never took him again: he steps back till it would)
  const back = W && !W.run && p.grounded ? W.walls.find((q) => !q.done && q.stood !== null && Math.abs(p.y - q.row.floor) < 4) : undefined;
  if (back) return { pad: p.x < back.row.x ? { left: true } : { right: true }, wait: true };
  const pad = h?.pad();
  // (the stage's clock stands while he is in one, so no run ends by itself there)
  const now = h?.plays.at(-1);
  if (now && now.seconds > PICTURE_SKILL.most) throw new Error(`${b.who.name}, seed ${b.seed}: ${PICTURE_SKILL.most} s in picture ${now.wall}, and neither done nor put out`);
  if (pad) { had.add(b); return { pad, wait: true }; }
  // (the thumb is the run's again: he is where the carving, or the hall that fell, let him out)
  if (had.has(b) && p.grounded) { had.delete(b); b.prog.relocate(p, true); }
  // (he sees one before him on his floor: he goes up to it)
  const to = W && p.grounded ? W.walls.find((q) => !q.done && q.stood === null && Math.abs(p.y - q.row.floor) < 4 && q.row.x > p.x && q.row.x - p.x < 300) : undefined;
  return to ? { pad: { right: true }, wait: true } : null;
}
