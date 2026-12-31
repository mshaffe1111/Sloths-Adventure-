/**
 * CAN A ROOM OF 9-9 COST HIM ANYTHING, AND IS IT WHOLE FOR WHO COMES BACK TO IT (the lead's ruling, 12-30: four of its rooms are longer than the 2,300 px between two flags may be, and are spared by proof and never by name;
 * ENG-W6MUD)? No flag can stand inside such a room: the things lie where they lay at first when the stage is built again, and he would stand beyond the hot floor with the sock on the near side, shut in. So he comes back to the
 * room's own flag, as after closing the game (engine.ts startAtFlag), every thing in its first place, and is played from there to the next flag (from the last: to the way out). A fault, in words: he lost a heart or a life, fell under
 * its ground, was set back, came back to a room that is not as it was laid, or never got out of it. A test HARNESS: no game code imports it.
 */
import type { RealPlay } from '../realPlay.ts';
import type { HoardsPiece } from '../pieces/twoHandsPiece.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand99 } from '../../../tools/testlink/w99hand.mjs';

/** whose hand; `wild`: a thumb that knows nothing plays so long first (s), then somebody slow gets him out */
export interface HoardPlay { who: 'late' | 'sloppy'; seed: number; wild?: number }
/** the lead's three: late, sloppy, wild */
export const HOARD_PLAYS: readonly HoardPlay[] = [{ who: 'late', seed: 1 }, { who: 'sloppy', seed: 2 }, { who: 'late', seed: 3, wild: 45 }];
/** a set-back: this far in one frame (px); under its ground (px); the longest he may take to the next flag (s) */
const SET_BACK = 120, FELL = 60, LONGEST = 150;

type Inside = { startAtFlag(at: { x: number; y: number; run: object }): void; statHeartsLost: number; lives: number; hero?: unknown; pieces: Array<{ kind: string }>; exitOn?: boolean };
/** `from`: the flag he comes back to, by its place along the stage; -1: the start */
export function hoardCosts(r: RealPlay, from: number, { who, seed, wild = 0 }: HoardPlay, /** a plant, once, before he sets out */ spoil?: (r: RealPlay) => void): string[] {
  const e = r.e as unknown as Inside, flags = r.stage.checkpoints ?? [], to = flags[from + 1]?.x ?? r.stage.exitTotemX, say = `from ${from < 0 ? 'the start' : `the flag at ${flags[from].x}`}, ${who}${wild ? ` after ${wild} s of a wild thumb` : ''}`;
  r.safe = false; r.frame({});
  if (from >= 0) { const f = flags[from]; e.startAtFlag({ x: f.x, y: f.y, run: { t: 60, lives: e.lives, score: 0, got: [], beat: [], n: {}, kills: {}, seen: [] } }); r.frame({}); if (Math.abs(r.p.x - f.x) > 120) return [`${say}: he did not come back to it, he is at ${r.p.x.toFixed(0)}`]; }
  // (the sock comes hopping after him to its place, as it does whenever he comes in: it is on its way)
  const q = e.pieces.find((k) => k.kind === 'twoHands') as unknown as HoardsPiece, home = r.stage.hoards!.map((h) => h.row);
  for (const [i, h] of home.entries()) if ((h.from ?? 0) + 1 > (from < 0 ? 0 : flags[from].x - 100)) for (const [k, t] of h.things.entries()) { const at = q.rooms[i].it.things[k]; if ((at.is as string) !== 'comes' && (at.x !== t.x || (at.is === 'in') !== (t.in !== undefined))) return [`${say}: the ${t.kind} of room ${i + 1} is not where it was laid (${at.is} at ${at.x.toFixed(0)}, laid at ${t.x})`]; }
  const hp = r.p.hp, lost = e.statHeartsLost, lives = e.lives, low = Math.max(...r.platforms.filter((p) => p.x < to && p.x + p.width > (flags[from]?.x ?? 0)).map((p) => p.y));
  spoil?.(r);
  let was = r.p.x;
  for (const [h, secs] of [...(wild ? [[hand99(r.e, null, 'blind', seed), wild] as const] : []), [hand99(r.e, null, who, seed), LONGEST] as const]) for (let f = 0; f < secs * 30 && r.p.x < to && !e.exitOn; f++) {
    const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump });
    const at = `at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`;
    if (r.p.hp < hp || e.statHeartsLost > lost || e.lives < lives) return [`${say}: he was hurt ${at}`];
    if (r.p.y > low + FELL) return [`${say}: he fell ${at}`];
    if (Math.abs(r.p.x - was) > SET_BACK) return [`${say}: he was set back from ${was.toFixed(0)} to ${r.p.x.toFixed(0)}`];
    was = r.p.x;
  }
  return r.p.x >= to || e.exitOn ? [] : [`${say}: he never got out, he is at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`];
}
