/**
 * RIGHT HELD THE WHOLE WAY (the lead, 12-23: a thumb must always do something): the three carvings dug on the engine by digHand.ts, each hand, each way of playing, both settings; the hall falls;
 * then a child who knows one thing: right, held, and never let go. Red: he stops for good at a place from which neither up nor right nor the two together (a lump of what fell, ENG-W7DIG) takes him on, unless it is the right end of a tunnel he dug no further, with a road
 * back out of it; or he is hurt, or he falls out of the world.
 *   npx tsx tools/inspect/dugRight.ts [--seeds 1-7]
 */
import '../../src/game/headlessDom.ts';
import { DT } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { DUG_ROW } from '../../src/game/direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from '../../src/game/direct/digHarness.ts';
import type { DigGame } from '../../src/game/pictures/dig.ts';
import type { PicturePiece } from '../../src/game/pieces/picturePiece.ts';
import type { DugHallPiece } from '../../src/game/pieces/dugHallPiece.ts';
import { BAY, nodeKey, rockAt } from '../../src/game/dugHall.ts';
import { digHand, type Kind } from '../difficulty/digHand.ts';
import { playStep, roadTo, whereNow } from './dugPlay.ts';

const HAND = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } } as const, i0 = process.argv.indexOf('--seeds'), [a, b] = (i0 > 0 ? process.argv[i0 + 1] : '1-7').split('-').map(Number);
const T = { halls: 0, out: 0, up: 0, hop: 0, right: 0, back: 0, red: 0, hangs: 0, longest: 0 }, ends = new Map<string, number>();
for (const [kind, way] of [['dig', 'short'], ['dig-second', 'short'], ['dig-deep', 'short'], ['dig-deep', 'neat'], ['dig-deep', 'greedy']] as Array<[string, Kind]>) for (const who of ['sure', 'ordinary', 'child'] as const) for (const set of ['normal', 'easy'] as const) for (let seed = a; seed <= (b ?? a); seed++) {
  const r = chairToy(DIG_TOY, (s) => digHallLayout(s, kind, seed), set), find = <X,>(k: string) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k) as unknown as X, W = find<PicturePiece>('picture'), H = find<DugHallPiece>('dugHall');
  for (let i = 0; i < 300 && r.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) r.frame({ right: true });
  for (let i = 0; i < 150 && !W.run?.full; i++) r.frame({});
  const g = (W.run as unknown as { game: { game: DigGame } }).game.game, hand = digHand(g, who, seed, way);
  for (let i = 0; i < 240 * 30 && !g.done; i++) { const w = hand(DT); r.frame(w ? HAND[w] : {}); }
  for (let i = 0; i < 500 && (H.mode as string) !== 'open'; i++) r.frame({});
  if ((H.mode as string) !== 'open') continue;
  T.halls++;
  r.useRealInput(); r.safe = false; r.p.invincibleTimer = 0; r.frame({});
  const hp = r.p.hp, e = r.e as unknown as { exitOn: boolean; dugHold: object | null }, name = `${kind} ${way} ${who} ${set} ${seed}`;
  // (stopped for good: not a step in 4 s)
  let still = 0, x = r.p.x, y = r.p.y, was: object | null = null, f = 0;
  for (; f < 60 * 30 && !e.exitOn && still < 4 * 30; f++) { r.frame({ right: true }); if (e.dugHold && !was) T.hangs++; was = e.dugHold; if (Math.hypot(r.p.x - x, r.p.y - y) > 6) { x = r.p.x; y = r.p.y; still = 0; } else still++; }
  T.longest = Math.max(T.longest, f / 30);
  const say = (why: string) => { T.red++; if (T.red < 9) console.log(`RED ${name}: ${why} at ${Math.round(r.p.x - DUG_ROW.x0)}, ${Math.round(r.p.y - DUG_ROW.y)}\n${H.hall.rows.join('\n')}`); };
  if (r.p.hp < hp) { say('hurt'); continue; }
  if (e.exitOn) { T.out++; continue; }
  if (still < 4 * 30) { say('goes round and round'); continue; }
  // (from there: up, held; else right, pressed anew)
  const go = (pad: object) => { const x0 = r.p.x, y0 = r.p.y; for (let i = 0; i < 75; i++) { r.frame(pad); if (Math.hypot(r.p.x - x0, r.p.y - y0) > 60) return true; } return false; };
  r.frame({});
  if (go({ up: true })) { T.up++; continue; }
  r.frame({}); if (go({ right: true })) { T.right++; continue; }
  // (what fell lies before him, dugLumps.ts: right, and a flick up)
  { r.frame({}); const x0 = r.p.x; for (let i = 0; i < 60; i++) r.frame({ right: true, press: i === 20, jump: i >= 20 && i < 23 }); if (r.p.x > x0 + 60) { T.hop++; continue; } }
  // (a dead end of his own digging, rock on its right: he has to turn back. There must be a road out from it, and the first of it must go by thumb)
  for (let i = 0; i < 90 && !whereNow(H.hall, r); i++) r.frame({});
  const at = whereNow(H.hall, r), road = at && roadTo(H.hall, at, (q) => q.c === 9 && q.r === H.hall.falls!.door.r);
  let ok = !!road && road.some((s) => s.to.c < at!.c) && !!at && rockAt(H.hall, at.c + 1, at.r);
  for (const s of (road ?? []).slice(0, 3)) if (ok && !s.drop) ok = playStep(H.hall, r, s.to).ok;
  if (ok) { T.back++; ends.set(kind, (ends.get(kind) ?? 0) + 1); } else say(`nothing takes him on (${at ? nodeKey(at) : 'nowhere'}, ${road ? road.length : 'no'} steps out)`);
}
console.log(`dugRight ${a}-${b ?? a}: ${T.halls} halls, right held the whole way: ${T.out} out by the door, ${T.up} stopped where up takes him on, ${T.right} where right does, ${T.hop} at a lump a flick up takes him over, ${T.back} in a dead end of his own, where turning back does (${[...ends].map(([k, n]) => `${k} ${n}`).join(', ')}); ${T.hangs} times he hung and went on; longest ${T.longest.toFixed(0)} s; ${T.red} RED`);
process.exit(T.red ? 1 : 0);
