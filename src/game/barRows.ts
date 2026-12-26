/**
 * barRows — a DIRECT level's rows on the stage bar (ENG-34A; reference/plans/3-4-PIECES.md, THE RULING: ONE CLOCK). A direct level
 * (direct/lay.ts) that names a TEMPO may lay, beat by beat:
 *
 *   lianas  a liana that swings the bar (tempo.ts layTempo: its swing is the bar, its phase the tempo's lock, so its ONE is the stage's)
 *           and is fitted to its neighbours HERE, at lay time, as the engine does at the stage's start (physics.ts swingSetup), so the
 *           swing a check or a bot judges is the swing that is played;
 *   drips   a drip down a column onto the floor, on a stage beat (podfall.ts: a pod with no vine, its beat's warning the tell; a drip's
 *           look is the pod's stand-in until its painting);
 *   caps    a LIT CAP: a beat pad (ride.ts Pad, by 'beat', 'gone' while its clock is on) that KEEPS THE STAGE BAR (Pad.bar): never turned
 *           at a put-back (breathAim.ts), held to the bar by tempoFaults (a breathing pad, which every put-back turns, is still refused);
 *           drawn by the pad piece's stand-in (riverArt.ts drawPad) until its painting;
 *   ledges  a LISTENING LEDGE (phrase.ts): where a phrase starts from, on the first ONE after he steps off it.
 *
 * Each row has its own check, in lay.ts's style: what is wrong, in words, and the level is not laid (lay.ts throws). Pure (no canvas, no
 * engine, no stage ids).
 */
import { swingSetup } from './physics.ts';
import { layTempo, type TempoSpec } from './tempo.ts';
import { POD, podFaults, type PodColumn, type PodCost } from './podfall.ts';
import { brickFair } from './beatBrick.ts';
import { ledgeFaults, type ListeningLedge } from './phrase.ts';
import { PAD_FAIR, PAD_LAY } from './gen2/rideLay.ts';
import type { ClockDef } from './stageKit.types.ts';
import type { Platform, Vine } from './types.ts';

/** a liana: where it hangs from (x, the y of its top) and the y of its foot */
export interface LianaRow { x: number; top: number; bottom: number; /** a soldiers' hanging line (Vine.line): drawn as a rope from a pulley */ line?: true; /** [ENG-W6TIDE] it swings by itself, as a wild one does (vines.ts swingSetup): a level with no tempo may hang it */ free?: true }
/** what is wrong with a level's free lianas, in words */
export const freeFaults = (rows: readonly LianaRow[], tempo: boolean): string[] => rows.filter((l) => l.free).flatMap((l) => [
  ...(tempo ? [`the free liana at x ${Math.round(l.x)}: this level has a tempo, and every liana in it swings the bar`] : []),
  ...(l.bottom - l.top < LIANA_MIN ? [`the liana at x ${Math.round(l.x)}: ${Math.round(l.bottom - l.top)} px long, under the ${LIANA_MIN} px of a swing`] : []),
]);
/** a drip: its column (x), where it hangs (`top`) and the floor it bursts on (`land`, a floor's top), its beat and what it costs */
export interface DripRow { x: number; top: number; land: number; clock: string; shift?: number; cost: PodCost }
/** a lit cap: its left end, the y of its top and its width (CAP_ROW.w when unsaid), on a stage beat (its clock, its stagger) */
export interface CapRow { x: number; y: number; w?: number; clock: string; shift?: number }

export const CAP_ROW = {
  /** a lit cap's width (px): the giant glow-cap's (lay.ts CAP), room for his feet and a landing */
  w: 110,
  /** its thickness (px): a pad's */
  h: PAD_LAY.h,
  /** the look slot the painter fills (its painting: Hugging Face, the lead's call); today the pad piece's stand-in draws it */
  look: 'cap',
} as const;
/** a liana is never shorter than this (px): a hold he can swing from (physics.ts SWING.minLen is 60; a swing that carries him needs more) */
export const LIANA_MIN = 200;

/** the engine's record of a liana row (a swinging liana; its swing set by layBar) */
export const lianaVine = (l: LianaRow, id: number): Vine =>
  ({ id, x: l.x, topY: l.top, bottomY: l.bottom, swaySpeed: 1.1, swayPhase: (l.x * 0.013) % 6.28, vineType: 'swing_liana', isSwingingVine: true, ...(l.line ? { line: true } : {}) } as Vine);
/** the engine's record of a drip row (a pod with no vine) */
export const dripPod = (d: DripRow, id: number): PodColumn => ({ id, x: d.x, top: d.top, land: d.land, clock: d.clock, ...(d.shift ? { shift: d.shift } : {}), cost: d.cost });
/** the engine's record of a lit cap row */
export const capPlatform = (c: CapRow, id: number): Platform =>
  ({ id, x: c.x, y: c.y, width: c.w ?? CAP_ROW.w, height: CAP_ROW.h, type: 'moving', lily: true, pad: { by: 'beat', on: 'gone', bar: true, clock: c.clock, ...(c.shift ? { shift: c.shift } : {}), look: CAP_ROW.look } } as Platform);

const still = (q: Platform) => !q.pad && !q.ride && !q.drift && !q.wheel && !q.lift && q.type !== 'fragile' && q.type !== 'moving' && !q.lily;

/**
 * Lay the stage bar on a laid direct stage and say what is wrong (none: it may be played). With a tempo: every liana's swing is fitted to
 * its neighbours (swingSetup, the engine's own, which then keeps it), then locked to the bar (layTempo), then every clock is held to the
 * bar (tempoFaults). Then each row's own check: a row on the bar with no tempo; a liana too short; a drip's beat unfair, its floor not
 * there; a cap's beat with no shiver or too quick to cross; a ledge (phrase.ts ledgeFaults).
 */
export function layBar(st: { platforms: Platform[]; vines: Vine[]; clocks?: readonly ClockDef[] }, tempo: TempoSpec | undefined, easy: boolean, rows: { lianas: readonly Vine[]; pods: readonly PodColumn[]; caps: readonly Platform[]; ledges: readonly ListeningLedge[] }): string[] {
  const out: string[] = [];
  const clocks = st.clocks ?? [];
  if (!tempo) {
    if (rows.lianas.length) out.push(`a liana on the bar needs the stage's tempo: the level names none (at x ${rows.lianas.map((v) => Math.round(v.x)).join(', ')})`);
    if (rows.pods.length) out.push(`a drip on the bar needs the stage's tempo: the level names none (at x ${rows.pods.map((p) => Math.round(p.x)).join(', ')})`);
    if (rows.caps.length) out.push(`a lit cap on the bar needs the stage's tempo: the level names none (at x ${rows.caps.map((p) => Math.round(p.x)).join(', ')})`);
  } else {
    // (fitted first, as the engine does at the stage's start: its size by its neighbours; its phase is then the lock, never the chain's)
    swingSetup(st.vines);
    out.push(...layTempo(st, tempo, easy).problems);
  }
  for (const v of rows.lianas) if (v.bottomY - v.topY < LIANA_MIN) out.push(`the liana at x ${Math.round(v.x)}: ${Math.round(v.bottomY - v.topY)} px long, under the ${LIANA_MIN} px of a swing`);
  // (drips: their beats fair, podfall.ts podFaults (a tell he can read, two he can see never telling together, time to fall and burst);
  //  each bursts on a floor that stays, at the drip's x)
  out.push(...podFaults(rows.pods, clocks, st.vines, st.platforms, 0, easy));
  for (const p of rows.pods) {
    if (!clocks.some((c) => c.id === p.clock)) out.push(`the drip at x ${Math.round(p.x)}: no clock named '${p.clock}' in this level`);
    if (!(p.land - p.top >= POD.radius * 2)) out.push(`the drip at x ${Math.round(p.x)}: it hangs at y ${Math.round(p.top)}, not over its floor at y ${Math.round(p.land)}`);
    if (!st.platforms.some((q) => still(q) && Math.abs(q.y - p.land) <= 0.5 && p.x >= q.x && p.x <= q.x + q.width)) out.push(`the drip at x ${Math.round(p.x)}: no floor that stays at y ${Math.round(p.land)} under it to burst on`);
  }
  // (caps: each clock with a shiver he can read before it goes, and a safe spell long enough to cross its caps at a pond's pace, from the
  //  first cap's near end to the last's far end: rideLay.ts's rule for a beat row, PAD_FAIR)
  const byClock = new Map<string, Platform[]>();
  for (const c of rows.caps) byClock.set(c.pad!.clock, [...(byClock.get(c.pad!.clock) ?? []), c]);
  for (const [id, caps] of byClock) {
    const def = clocks.find((c) => c.id === id);
    const at = `the lit cap${caps.length > 1 ? 's' : ''} at x ${caps.map((c) => Math.round(c.x)).join(', ')}`;
    if (!def) { out.push(`${at}: no clock named '${id}' in this level`); continue; }
    const span = Math.max(...caps.map((c) => c.x + c.width)) - Math.min(...caps.map((c) => c.x));
    const need = Math.round((span / PAD_FAIR.pace + PAD_FAIR.react) * 100) / 100;
    for (const e of brickFair(def, { warn: PAD_FAIR.shiver, safe: need })) out.push(`${at}: ${e}`);
  }
  out.push(...ledgeFaults(rows.ledges, st.platforms, tempo));
  return out;
}
