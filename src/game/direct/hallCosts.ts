/**
 * CAN A HALL HE DIGS COST HIM ANYTHING (the lead's ruling, 12-24: a hall's own width may lie between two flags, but by proof and never by name; ENG-W7DIG)? In the real engine he stands on its sill, digs its
 * carving, it falls, and then his thumb goes wild in it: runs, turns, leaps, climbs, lets go. A fault, in words: he lost a heart, fell under its foot, was put back, or never dug it open. None: a lost life
 * is not to be had there. Whatever is laid into such a hall one day and hurts makes it red by itself. A test HARNESS: no game code imports it.
 */
import { dugCols, leftOf, topOf } from '../dugHall.ts';
import type { DugHallPiece } from '../pieces/dugHallPiece.ts';
import type { RealPlay } from '../realPlay.ts';
import { pictureHand } from '../../../tools/difficulty/pictureHand.ts';
import type { Kind } from '../../../tools/difficulty/digHand.ts';
import type { Who } from '../../../tools/difficulty/hand.ts';

/** who digs it, how, and how long he goes wild in it after (s) */
export interface HallPlay { who: Who; way: Kind; seed: number; wild: number }
/** short: for a test that asks it of every hall of every stage */
export const HALL_PLAYS: readonly HallPlay[] = [{ who: 'ordinary', way: 'short', seed: 1, wild: 20 }, { who: 'child', way: 'greedy', seed: 3, wild: 20 }];
/** a set-back: this far in one frame, but for the one time the hall sets him down beside his shaft (px) */
const SET_BACK = 120;

export const hallsOf = (r: RealPlay): DugHallPiece[] => (r.e.pieces as Array<{ kind: string }>).filter((q) => q.kind === 'dugHall') as unknown as DugHallPiece[];

export function hallCosts(r: RealPlay, k: number, { who, way, seed, wild }: HallPlay, /** a plant: once a frame, before it */ spoil?: (r: RealPlay, H: DugHallPiece) => void): string[] {
  const H = hallsOf(r)[k], h = H.hall, hand = pictureHand(r, who, seed, { dig: way }), foot = topOf(h, h.rows.length), end = leftOf(h, dugCols(h)), say = `hall ${k + 1}, dug by ${who} (${way})`;
  r.stand(h.x0 - 80, h.y); r.useRealInput(); r.safe = false; r.p.invincibleTimer = 0; r.frame({});
  const e = r.e as unknown as { statHeartsLost: number }, hp = r.p.hp, lost = e.statHeartsLost;
  let f0 = 0, n = seed * 7919 + 11, pad = {}, left = 0, was = { x: r.p.x, y: r.p.y };
  const roll = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  /** what the last frame cost him */
  const cost = (t: string) => {
    const p = r.p, far = Math.hypot(p.x - was.x, p.y - was.y); was = { x: p.x, y: p.y };
    if (p.hp < hp || e.statHeartsLost > lost) return `${say}: he lost a heart at ${p.x.toFixed(0)}, ${p.y.toFixed(0)}, ${t}`;
    if (p.y > foot + 2) return `${say}: he fell under its foot at ${p.x.toFixed(0)}, ${t}`;
    return open() && f0 > 0 && far > SET_BACK ? `${say}: he was put back ${far.toFixed(0)} px, ${t}` : '';
  };
  const open = () => H.mode === 'open';
  for (let f = 0; f < 240 * 30 && !open(); f++) { spoil?.(r, H); r.frame(hand.pad() ?? { right: true }); const bad = cost('digging'); if (bad) return [bad]; }
  if (!open()) return [`${say}: never dug open`];
  was = { x: r.p.x, y: r.p.y };
  for (let f = 0; f < wild * 30 && r.p.x < end; f++) {
    if (left-- <= 0) { left = 3 + Math.floor(roll() * 25); const q = roll(); pad = { right: q < 0.4, left: q >= 0.4 && q < 0.65, up: roll() < 0.2, down: roll() < 0.2, press: roll() < 0.5, jump: roll() < 0.5 }; }
    f0 = f + 1; spoil?.(r, H); r.frame(pad); pad = { ...pad, press: false };
    // (back over the sill he is out of it)
    if (r.p.x < h.x0 - 60) r.stand(h.x0 + 200, h.y), was = { x: r.p.x, y: r.p.y };
    const bad = cost(`${(f / 30).toFixed(1)} s in`); if (bad) return [bad];
  }
  return [];
}
