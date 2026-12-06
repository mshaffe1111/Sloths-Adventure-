/**
 * The flown reach and the section bands (R-165.61, ADR-001 decision 3), entered as data from the Designer's specs at
 * t-designer-reach@030a4093: reference/specs/reach.md §2 (the arcs, flown on the real engine at 30 fps) and reference/specs/bands.md
 * §1-§2 (the bands a section may ask for). Every row names its `source` line so the Critic can diff this file against the specs.
 *
 * SCOPE (THE BOUNDARY, packet E0a): these figures gate the stages of the JUDGED table only (`judgedOnArcs`). Every other stage (5-7, 5-9, Worlds 6-8, the old
 * generator) keeps physics.ts's closed-form figures exactly as before and carries the verdicts as `notJudged`.
 */
import type { Difficulty } from '../difficulty.ts';
import type { Band, BandTable, FlownArc, ReachMove, ReachScope, SectionKind } from './verdicts.types.ts';
import { STAGE_TABLE } from './worlds/stageTable.ts';
import { comboGuaranteedAt, missionOf } from '../skills.ts';
import { FLOWN_ROWS } from './worlds/flownArcs.ts';
import { DROP_FLOWN } from './dropArcs.data.ts';

// ───────────────────────── the flown arcs, per scope: world data (worlds/flownArcs.ts) ─────────────────────────

/** every flown row, each scope's (reach.md §2 for 1-1 and Easy, chain.md §1 for 1-2): world data, since a scope names its stage */
export const FLOWN_ARCS: readonly FlownArc[] = FLOWN_ROWS;

/** the apex of his feet over the floor (reach.md §2's first column), for the headroom a move needs */
export const APEX: Readonly<Record<ReachMove, { px: number; source: string }>> = {
  'single-hold': { px: 97.8, source: 'reach.md §2 "Single, hold" apex' },
  'single-flick': { px: 97.2, source: 'reach.md §2 "Single, flick" apex' },
  'single-tap': { px: 61.7, source: 'reach.md §2 "Single, Pad tap" apex' },
  'double-hold': { px: 189.0, source: 'reach.md §2 "Double, hold" apex' },
  'double-flick': { px: 187.0, source: 'reach.md §2 "Double, flick" apex' },
  'double-tap-tap': { px: 124.4, source: 'reach.md §2 "Double, Pad tap,tap" apex' },
  bounce: { px: 197.6, source: 'reach.md §2 "Bounce" apex over the floor' },
  'bounce-air': { px: 289.1, source: 'reach.md §2 "Bounce + air jump" apex over the floor' },
};

/** his standing height, the body the headroom must hold over the apex of his feet (engine.ts:957, the player's `height: 48`) */
export const BODY_H = { px: 48, source: 'engine.ts:957 player height' } as const;
/** a floor mushroom's cap over the floor it stands on (reach.md §2 "Bounce (floor mushroom, cap 30 px up)") */
export const CAP_UP = { px: 30, source: 'reach.md §2 "Bounce (floor mushroom, cap 30 px up)"' } as const;
/** a block is a solid piece this tall or taller; under it, thin (reach.md §1 "block" / "thin") */
export const BLOCK_H = { px: 50, source: 'reach.md §1 "block: a solid piece 50 px or taller"' } as const;

// ───────────────────────── bands.md §1-§2 ─────────────────────────

/** the spare a block keeps over the lesser move (bands.md §1: "at least 5 px to spare"; 25 fps loses about 3 px of apex) */
export const SPARE = { px: 5, source: 'bands.md §1 "A block ... at least 5 px to spare"' } as const;
/** how far before the lip a single-jump section's flick takes off (bands.md §1: 70 px Easy, 55 px Normal) */
export const TAKEOFF = { easy: 70, normal: 55, source: 'bands.md §1 "A single-jump section"' } as const;

const b = (lo: number, hi: number): Band => ({ lo, hi });
/** bands.md §2, every row: what a section of each kind may ask for, per setting ('none': the setting has no such section) */
export const BANDS: BandTable = {
  'single-gap': { easy: b(0, 114), normal: b(0, 143) },
  'single-rise': { easy: b(0, 63), normal: b(0, 80) },
  'double-teach-rise': { easy: b(128, 132), normal: b(136, 140) },
  'double-teach-rise-thin': { easy: b(122, 128), normal: b(128, 134) },
  // (POLISH-8, the lead's ruling 11-14, R-165.228: the teach's own first rise, Easy's band on both settings: comfortably doable)
  'double-teach-first': { easy: b(128, 132), normal: b(128, 132) },
  'double-test-gap': { easy: 'none', normal: b(252, 262) },
  // (POLISH-7, the lead's ruling 2 11-14, bands.md §4 "the other way": a plain bounce is the whole lesson, 144-150 px over the cap)
  'bounce-teach': { easy: b(174, 180), normal: b(174, 180) },
  // (FIX-GATES 11-15: a taught bounce reused on a later stage: up to the flown bounce-alone climb, 223 px on every judged scope
  //  (flownArcs.ts 'bounce' climb.block), less SPARE; from one jump's flown climb, 123 px, plus SPARE, so the bounce is still needed)
  'bounce-reuse': { easy: b(128, 218), normal: b(128, 218) },
  'bounce-air-test': { easy: b(236, 250), normal: b(236, 250) },
  // (its LEVEL row; a stepped hop reads CHAIN_BANDS by its step: chainBand)
  'chain-hop': { easy: b(205, 220), normal: b(205, 220) },
};
/** chain.md §3, cap to cap (S, cap centre to cap centre) by the step between the two caps, px up: the same rows on both settings. A step
 *  in no row is not laid (between the rows; a cap more than 66 px over the last, or more than 36 px under it) */
export const CHAIN_BANDS: ReadonlyArray<{ step: readonly [number, number]; s: { lo: number; hi: number }; source: string }> = [
  { step: [-6, 6], s: { lo: 205, hi: 220 }, source: 'chain.md §3 "Cap to cap, level (±6 px)"' },
  { step: [24, 36], s: { lo: 195, hi: 210 }, source: 'chain.md §3 "Cap to cap, a step up of 24-36 px"' },
  { step: [54, 66], s: { lo: 185, hi: 200 }, source: 'chain.md §3 "Cap to cap, a step up of 54-66 px"' },
  { step: [-36, -24], s: { lo: 215, hi: 225 }, source: 'chain.md §3 "Cap to cap, a step down of 24-36 px"' },
];
/** the band a chain hop of this step may ask for; 'none' for a step in no row */
export const chainBand = (step: number): Band => CHAIN_BANDS.find((r) => step >= r.step[0] && step <= r.step[1])?.s ?? 'none';
export const BAND_SOURCE: Readonly<Record<SectionKind, string>> = {
  'single-gap': 'bands.md §2 "Single jump, gap"',
  'single-rise': 'bands.md §2 "Single jump, rise"',
  'double-teach-rise': 'bands.md §2 "Double teach, rise form (block face)"',
  'double-teach-rise-thin': 'bands.md §2 "Double teach, rise form, thin lip"',
  'double-teach-first': 'bands.md §2 "Double teach, the teach\'s first rise" (the lead\'s ruling 11-14, POLISH-8)',
  'double-test-gap': 'bands.md §2 "Double gap (Normal only; Easy has none)"',
  'bounce-teach': 'bands.md §4 "the other way" (a bounce alone is the whole lesson; POLISH-7)',
  'bounce-reuse': 'flownArcs.ts "bounce" climb 223 less SPARE; "single-hold" climb 123 plus SPARE (a taught bounce reused, FIX-GATES)',
  'bounce-air-test': 'bands.md §2 "Bounce + air jump test (U, V)"',
  'chain-hop': 'chain.md §3 "Cap to cap"',
};

// ───────────────────────── lookups ─────────────────────────

/**
 * THE TABLE (packet E12 item 3, D43): the stages judged on the flown arcs, each with its Normal scope (its own flown rows above). A stage
 * is judged where it has a row, on both settings; Easy's rows are `easy-any`. DATA: read from the one stage table (worlds/stageTable.ts,
 * a row's `judged`; INT-E), so no line here names a stage; judging the next stage is flying it, entering its rows and giving its row
 * `judged`. Mutable: a test fixture adds and removes its own line (listed.ts, tests only).
 */
export const JUDGED: Record<string, ReachScope> = Object.fromEntries(Object.entries(STAGE_TABLE).flatMap(([id, r]) => (r.judged ? [[id, r.judged]] : [])));

/** is this stage judged on the flown arcs (THE BOUNDARY: a stage with a JUDGED row, on both settings) */
export const judgedOnArcs = (stageId: string): boolean => Object.hasOwn(JUDGED, stageId);

/** is this BUILT stage judged on the flown arcs: a stage gen2 built (it carries its gen2 record) whose id has a JUDGED row. A stage
 *  the old builder laid under such an id (an old layout, the testers' control course) is not: every reader of a built stage asks this */
export const builtOnArcs = (st: { config: { id: string }; gen2?: unknown }): boolean => !!st.gen2 && judgedOnArcs(st.config.id);

/** where a stage's setting has flown rows (reach.md "Scope"): Normal by its JUDGED row, Easy anywhere; undefined: unflown (`reach.unflown`) */
export function scopeOf(stageId: string, setting: Difficulty): ReachScope | undefined {
  if (setting === 'easy') return 'easy-any';
  return judgedOnArcs(stageId) ? JUDGED[stageId] : undefined;
}

/** a flown row; throws on an unflown scope (a caller checks scopeOf first) */
export function arc(move: ReachMove, scope: ReachScope): FlownArc {
  const a = FLOWN_ARCS.find((r) => r.move === move && r.scope === scope);
  if (!a) throw new Error(`reach.ts: no flown row for ${move} in ${scope}`);
  return a;
}
/** the judged stage's own scope on a setting; a stage with no flown rows there throws by name (a caller asks judgedOnArcs first) */
export function scopeFor(setting: Difficulty, stageId: string): ReachScope {
  const s = scopeOf(stageId, setting);
  if (!s) throw new Error(`${stageId} ${setting} has no flown rows (reach.ts JUDGED)`);
  return s;
}

/** the band's top, or undefined for 'none' */
export const bandHi = (kind: SectionKind, setting: Difficulty): number | undefined => {
  const x = BANDS[kind][setting];
  return x === 'none' ? undefined : x.hi;
};

/**
 * The gaps and climbs levelCheck may link by on 1-1 (jumpOK, heldMaxGap, validateStage's `arcs`): the move the builder lays to, the
 * flick (bands.md §1), from its take-off rule. Single: Normal the band's 143 (a flick from 55 px, bands.md §2 / reach.md §4), Easy a flick
 * from 70 px (132). Double: a double flick from 70 px (283 / 287); no "from 55" figure was flown for the double, so 70 is used on both.
 */
export interface JumpArcs { single: { gap: number; climb: { block: number; thin: number } }; double: { gap: number; climb: { block: number; thin: number } } }
export function linkArcs(setting: Difficulty, stageId: string): JumpArcs {
  const s = scopeFor(setting, stageId);
  const sf = arc('single-flick', s), df = arc('double-flick', s);
  return {
    single: { gap: setting === 'normal' ? bandHi('single-gap', 'normal')! : sf.gap.from70, climb: sf.climb },
    double: { gap: df.gap.from70, climb: df.climb },
  };
}
/** the lesser moves at their best (any timing, hold): what a block must keep out by SPARE (bands.md §1) */
export function lesserArcs(setting: Difficulty, stageId: string): JumpArcs {
  const s = scopeFor(setting, stageId);
  const sh = arc('single-hold', s), dh = arc('double-hold', s);
  return { single: { gap: sh.gap.any, climb: sh.climb }, double: { gap: dh.gap.any, climb: dh.climb } };
}

/**
 * The builder's envelope on 1-1 (pipeline maxGap / the rise clamps, read here instead of physics.ts): a level gap is laid up to the
 * band's top (Easy's double gap, band 'none': up to the double flick from 70 px, and `band.out` refuses it as a verdict). A raised landing
 * has no flown figure: the caller keeps its closed-form envelope, capped by this.
 */
export function gapEnvelope(dbl: boolean, setting: Difficulty, stageId: string): number {
  const s = scopeFor(setting, stageId);
  if (!dbl) return bandHi('single-gap', setting)!;
  return bandHi('double-test-gap', setting) ?? arc('double-flick', s).gap.from70;
}
/** a landing more than this far BELOW its take-off is a drop: within it either way a gap is level (classify reads more than 20 px up as a
 *  rise; the bands flew level gaps, reach.md §2) */
export const LEVEL_DROP = { px: 20, source: 'verdicts.ts classify: a single more than 20 px up is a rise; bands.md §2 flew level gaps' } as const;
/**
 * A single DOWN a drop on a judged stage (ENG-DROP-a; REL-0106: the level band refused 3-1's 120 px leap down 160-180 px on Easy, though
 * every flick lands 167 there): `flick`, the widest gap a flick lands EVERY TIME down this drop (dropArcs.data.ts, flown on the real engine
 * at 30 and 25 fps from the band's take-off spot, Normal at help 0, the least over the drop's row), and `ask`, the most a section may lay:
 * the level band's top, or SPARE under that flight where the drop's extra air carries him further. The builder's gapPx (pipeline.ts
 * layLocal) and the judge (askVerdicts) both read it, so they never disagree. Undefined for a landing within LEVEL_DROP of level or past
 * the flown rows (a drop is judged as a level gap there, as before).
 */
export function dropArc(setting: Difficulty, drop: number): { flick: number; ask: number; source: string } | undefined {
  if (!(drop > LEVEL_DROP.px)) return undefined;
  const row = DROP_FLOWN[setting].rows.find((r) => drop > r.from && drop <= r.to);
  if (!row) return undefined;
  const hi = bandHi('single-gap', setting)!;
  return { flick: row.flick, ask: Math.max(hi, row.flick - SPARE.px), source: `dropArcs.data.ts ${setting} (${row.from}, ${row.to}]: a flick lands ${row.flick} every time (least at ${row.at} px down)` };
}
/** the highest rise the builder lays on 1-1: the single-rise band's top, or the double teach's rise band's top (its thin-lip row for
 *  a lip under a block's 50 px) */
export function riseEnvelope(dbl: boolean, setting: Difficulty, thin = false): number {
  return bandHi(!dbl ? 'single-rise' : thin ? 'double-teach-rise-thin' : 'double-teach-rise', setting)!;
}
/** the highest a bounce lip may stand over its mushroom's cap on a judged stage: the bounce + air jump test band's top over the floor, less
 *  the cap, where the stage's moves hold the combo (`combo`: budget.moves has 'bounce-air', skills.ts comboGuaranteedAt); before, the
 *  bounce teach's band (a plain bounce lands it) */
export function bounceLipOverCap(setting: Difficulty, combo: boolean): number {
  return bandHi(combo ? 'bounce-air-test' : 'bounce-teach', setting)! - CAP_UP.px;
}
