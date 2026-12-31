/**
 * 9-6 PLAYED WITHOUT A PAGE (ENG-W9HEAT): a thumb of tools/testlink/coathand.mjs on the real engine, from the start to the door, or from any state of any place. Asked by coatThumbs.test.ts and, for how
 * long the level is, by tools/inspect/wayHands.ts
 */
import { DT, type Pad } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { COAT_TOY, COAT_TOY_ROW as T, coatToyLayout } from '../../src/game/direct/coatHarness.ts';
import type { CoatPiece } from '../../src/game/pieces/coatPiece.ts';
// @ts-ignore (a plain .mjs tool: the page's own player uses it too)
import { coatHand } from '../testlink/coathand.mjs';

const seeded = (n: number) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
type Coat = CoatPiece;
/** one thumb, one play: from the start, or from what `set` makes of it, to the door, or (`upTo`) to that floor */
export function play(s: 'normal' | 'easy', who: string, seed: number, o: { set?: (sim: ReturnType<typeof chairToy>, coat: Coat) => void; upTo?: number; secs?: number; lag?: number } = {}) {
  const sim = chairToy(COAT_TOY, coatToyLayout, s); sim.safe = false; sim.p.invincibleTimer = 0; // (a RealPlay cannot be hurt unless told)
  const coat = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'coat') as unknown as Coat, hand = coatHand(who, seeded(seed * 7919));
  if (o.set) { sim.frame({}); o.set(sim, coat); }
  const t0 = sim.t, up: number[] = [], late = Math.round((o.lag ?? 0) / DT), queue: Move[] = [];
  /** where each heart went, and by what */
  const hurts: string[] = [];
  let held = 0, second = -1, high = false, lost = 0, hp = sim.p.hp, still = 0, most = 0, was = 0, quiet = 0, longest = 0, seen = coat.log.length;
  const there = () => (o.upTo !== undefined ? sim.p.grounded && T.floors.findIndex((f) => f.y === sim.p.y) >= o.upTo : sim.p.x >= T.exit.x - 40);
  while (!there() && sim.t - t0 < (o.secs ?? 300)) {
    queue.push(hand({ still: Math.abs(sim.p.vx) < 60, t: sim.t, x: sim.p.x, y: sim.p.y, g: sim.p.grounded, c: sim.p.climbing, on: coat.run.on, floors: T.floors, shelves: T.shelves, puddles: T.coat.puddles, hunters: T.coat.hunters.slice(0, coat.run.hunters.length).map((h, i) => ({ ...h, x: coat.run.hunters[i].x, phase: coat.run.hunters[i].phase, given: coat.run.hunters[i].given })) }) as Move);
    // (a finger that is felt later: what it wanted then)
    const m = queue.length > late ? queue.shift()! : { d: 0 as const };
    const pad: Pad = m.d > 0 ? { right: true } : m.d < 0 ? { left: true } : {};
    if (m.hop && sim.p.grounded) { held = Math.round((m.tap ?? 0.6) / DT); second = Math.round(0.3 / DT); high = !m.once && !m.tap; pad.press = true; }
    if (m.climb) { pad.up = true; held = 0; }
    if (held > 0) { pad.jump = true; pad.press ||= high && --second === 0; held--; }
    sim.frame(pad);
    if (sim.p.hp < hp) { lost += hp - sim.p.hp; const n = T.floors.findIndex((q) => sim.p.x >= q.x0 && sim.p.x <= q.x1 && Math.abs(q.y - sim.p.y) < 60); hurts.push(`${T.floors[n]?.name ?? '?'} ${Math.round(sim.p.x - (T.floors[n]?.x0 ?? 0))} ${coat.log.at(-1)?.what === 'bump' ? 'bump' : 'burnt'} at ${Math.round(sim.t - t0)} s, ${sim.p.hp} left`); } hp = sim.p.hp;
    still = Math.abs(sim.p.x - was) < 0.5 && sim.p.grounded ? still + DT : 0; most = Math.max(most, still); was = sim.p.x;
    quiet = coat.log.length === seen ? quiet + DT : 0; seen = coat.log.length; longest = Math.max(longest, quiet);
    const k = T.floors.findIndex((f) => f.y === sim.p.y && sim.p.grounded); if (k > up.length) up.push(Math.round(sim.t - t0));
  }
  return { ok: there(), t: sim.t - t0, x: sim.p.x, lost, hurts, up, coats: coat.log.filter((e) => e.what === 'mud').length, takes: coat.log.filter((e) => e.what === 'takes' || e.what === 'given').length, robbed: coat.log.filter((e) => e.what === 'takes' && T.coat.hunters[e.who].who === 'small').length, most, longest };
}
type Move = { d: number; hop?: true; high?: true; up?: true; once?: true; climb?: true; /** a tap, down for so long (s) */ tap?: number };
/** for the length of the level (wayHands.ts): the one who has understood, and the ordinary one */
export const playAsh = (s: 'normal' | 'easy', w: 'quick' | 'typical', seed: number): { out: boolean; at: string } => { const q = play(s, w === 'quick' ? 'knows' : 'late', seed); return { out: q.ok, at: `x ${Math.round(q.x)}` }; };
