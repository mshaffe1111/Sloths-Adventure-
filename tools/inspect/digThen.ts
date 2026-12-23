/** HE DIGS IT, ON THE REAL ENGINE (ENG-W6LIGHTS; src/game/dugFrom.ts): onto the sill, still a moment, into the carving, and the dig by letters (L R U D a square each, `.` a quarter second's
 *  wait, `~` till a beast is close, `*` till it is done; pictureDig.test.ts), each corner `late` s late, by the thumb the engine reads. Then the hall falls by what he dug. */
import type { RealPlay } from '../../src/game/realPlay.ts';
import type { DigGame } from '../../src/game/pictures/dig.ts';
import type { DugHallPiece } from '../../src/game/pieces/dugHallPiece.ts';
import type { PicturePiece } from '../../src/game/pieces/picturePiece.ts';

const F = 'RRRDDDLR', M = 'DDDDDDRD', L = 'RRUUUR', OUT = '....LUU', PAIR = 'DDDDDDDRUU....RUUUUU', ONE = 'RRRDDDDDDLUU...LUUUU';
/** the roads ENG-W7DIG's tests play (pictureDig.test.ts): the first, the second, and the deep one's short, neat and greedy */
export const DIG_PLANS: ReadonlyArray<{ name: string; kind: string; plan: string }> = [
  { name: 'the first', kind: 'dig', plan: 'RRRDDDDDDDRRULUU~R*' },
  { name: 'the second', kind: 'dig-second', plan: `${ONE}RRR${PAIR}LLDDDDDDDRRR` },
  { name: 'the deep one, short', kind: 'dig-deep', plan: `RRRR${M}${L}${OUT}` },
  { name: 'the deep one, neat', kind: 'dig-deep', plan: `${F}UUUR${M}${L}${OUT}` },
  { name: 'the deep one, greedy', kind: 'dig-deep', plan: `${F}UUURRRDULLLLLDDDDDDDLRUURRURDDRD${L}${OUT}` },
];
export const pieceOf = <T>(r: RealPlay, kind: string): T => (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === kind) as unknown as T;
/** '' and it is dug and has fallen, `held` s from his last square till his hands are his; or what went wrong */
export function digThen(r: RealPlay, plan: string, late = 0.1): { why: string; held: number; game: DigGame } {
  const w = pieceOf<DugHallPiece>(r, 'dugHall'), pic = pieceOf<PicturePiece>(r, 'picture'), game = (pic.walls[0].game as unknown as { game: DigGame }).game, mode = (): string => w.mode;
  const end = (why: string, held = 0) => ({ why, held, game }), wait = (n: number) => { for (let i = 0; i < n; i++) r.frame({}); };
  Object.assign(r.p, { x: w.hall.x0 - 60, y: w.hall.y - 4, vx: 0, vy: 0, grounded: false });
  for (let i = 0; i < 90 && r.p.x < w.hall.x0 + 130; i++) r.frame({ right: true });
  for (let i = 0; i < 120 && pic.run?.phase !== 'play'; i++) r.frame({});
  if (pic.run?.phase !== 'play') return end('he is not in the picture');
  let was = '';
  for (const c of plan) {
    if (c === '.') { wait(7); continue; }
    if (c === '~') { for (let i = 0; i < 300 && !game.beasts.some((b) => b.state === 'walk' && Math.hypot(b.x - game.him.x, b.y - game.him.y) < 2.4); i++) r.frame({}); continue; }
    if (c === '*') { for (let i = 0; i < 6000 && !game.done; i++) r.frame({}); continue; }
    if (c !== was) wait(Math.round(late * 30));
    was = c;
    const x = Math.round(game.him.x), y = Math.round(game.him.y), gone = () => Math.hypot(game.him.x - x, game.him.y - y), go = c === 'L' ? { left: true } : c === 'R' ? { right: true } : c === 'U' ? { up: true } : { down: true };
    for (let i = 0; i < 20 && !game.done && !(game.him.way === null && gone() > 0.5); i++) r.frame(gone() > 0.5 ? {} : go);
  }
  let f = 0;
  for (; f < 600 && mode() !== 'open'; f++) { if (!game.done && f > 90) return end('the picture is not done'); r.frame({}); }
  return end(mode() === 'open' ? '' : `the hall is ${mode()}`, f / 30);
}
