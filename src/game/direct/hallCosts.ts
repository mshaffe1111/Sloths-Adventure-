/**
 * CAN A HALL HE DIGS COST HIM ANYTHING (the lead's ruling, 12-24: a hall's own width may lie between two flags, but by proof and never by name; ENG-W7DIG)? In the real engine he stands on its sill, digs its
 * carving, it falls, and then he is set down on every floor in it and his thumb goes wild: runs, turns, leaps, climbs, lets go. A fault, in words: he lost a heart, fell under its foot, was put back, or never dug it open. None: a lost life
 * is not to be had there. Whatever is laid into such a hall one day and hurts makes it red by itself. A test HARNESS: no game code imports it.
 */
import { BAY, dugCols, leftOf, rockAt, topOf, type DugHall } from '../dugHall.ts';
import type { DugHallPiece } from '../pieces/dugHallPiece.ts';
import type { RealPlay } from '../realPlay.ts';
import { pictureHand } from '../../../tools/difficulty/pictureHand.ts';
import type { Kind } from '../../../tools/difficulty/digHand.ts';
import type { Who } from '../../../tools/difficulty/hand.ts';

/** who digs it, how, and how long he goes wild from each floor in it after (s) */
export interface HallPlay { who: Who; way: Kind; seed: number; wild: number }
/** short: for a test that asks it of every hall of every stage */
export const HALL_PLAYS: readonly HallPlay[] = [{ who: 'ordinary', way: 'short', seed: 1, wild: 3 }, { who: 'child', way: 'greedy', seed: 3, wild: 3 }];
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
  // (wild from the sill alone he runs about on the hall's roof and comes nowhere: so he is set down on every floor in it, one after the other, and goes wild from each)
  for (const at of floorsIn(h)) {
    r.stand(leftOf(h, at.c) + BAY.w / 2, topOf(h, at.r + 1)); was = { x: r.p.x, y: r.p.y }; left = 0;
    for (let f = 0; f < wild * 30 && r.p.x < end && r.p.x > h.x0 - 60; f++) {
      if (left-- <= 0) { left = 3 + Math.floor(roll() * 25); const q = roll(); pad = { right: q < 0.4, left: q >= 0.4 && q < 0.8, up: roll() < 0.2, down: roll() < 0.25, press: roll() < 0.5, jump: roll() < 0.5 }; }
      f0 = f + 1; spoil?.(r, H); r.frame(pad); pad = { ...pad, press: false };
      const bad = cost(`${(f / 30).toFixed(1)} s from ${at.c},${at.r}`); if (bad) return [bad];
    }
  }
  return [];
}
/** every square of it he can stand in: open, with rock or its foot under it */
export const floorsIn = (h: DugHall): Array<{ c: number; r: number }> => h.rows.flatMap((_, r) => Array.from({ length: dugCols(h) }, (_q, c) => ({ c, r }))).filter((q) => !rockAt(h, q.c, q.r) && rockAt(h, q.c, q.r + 1));
