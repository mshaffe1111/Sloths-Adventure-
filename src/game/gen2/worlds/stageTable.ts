/**
 * The stages gen2 rolls from data (packet E12 items 1 and 3, D43; the lead's ruling at the integration, INT-E 11-12): ONE table, a row a
 * stage, every fact that is that stage's alone. WORLD DATA (tools/engine/generalitycheck.ts EXEMPT: src/game/gen2/worlds/): the code
 * reads a row by the stage id it was handed and never names a stage. Its readers:
 *  - listed.ts: the listed stages (rolled from a proven seed list), each with its kit and its flags;
 *  - reach.ts JUDGED: the stages judged on the flown arcs, each with its Normal scope (Easy is easy-any);
 *  - seedList.ts standIn: the one listed seed with its plan, played when the stage's list cannot be had.
 * No world kit is imported here (reach.ts and seedList.ts load before any world's file): a row names its kit, listed.ts holds the kits.
 * Moving a stage onto gen2 is a row here, its world's rows and its seed list (tools/engine/seedlist.ts); judging the next stage is flying
 * it, entering its rows in reach.ts and giving its row `judged`.
 */
import type { BuildRequest } from '../types.ts';
import type { W3Piece } from '../../w3Art.ts';
import type { Travel } from '../../stageKit.types.ts';
import type { ReachScope } from '../verdicts.types.ts';
import { FIRST_RUN_11 } from '../firstRun11.ts';
import { STAND_IN_31 } from './standIn31.ts';

export interface StageRow {
  /** the world kit the stage is rolled from, by name (listed.ts KITS): a world's own, or a world's kit with one stage's rows over it
   *  where they are manifest-wide (1-2's corridor room, thorn row and lessons: w1Arc12.ts kitLib12) */
  kit: 'w1' | 'w1-12' | 'w1-14' | 'w1-15' | 'w1-16' | 'w1-17' | 'w1-18' | 'w1-19' | 'w2' | 'w2-21' | 'w2-22' | 'w2-23' | 'w2-24' | 'w2-25' | 'w2-26' | 'w2-27' | 'w2-29' | 'w3' | 'w3-31' | 'w3-32';
  /** its finish dresses squirrels (a roll where too few find a spot is never listed) */
  squirrels?: true;
  /** it has a fixed first run, held to its lock */
  firstRun?: true;
  /** the test link's A, B, C picker runs on it */
  pick?: true;
  /** judged on the flown arcs: its Normal scope (reach.ts JUDGED; Easy's rows are easy-any) */
  judged?: ReachScope;
  /** played when its list cannot be had: one listed seed with its proven plan (seedList.ts standIn) */
  standIn?: NonNullable<BuildRequest['replay']>;
  /** World 3 pictures laid about his start (listed.ts withStartDecor fills proto.w3decor from them; engine.ts drawW3Decor draws them):
   *  DRESSING ONLY, no footing, collider or random draw, so no roll moves. Each: the piece, its centre `dx` px from his spawn, its bottom
   *  `db` px below the top of the piece he spawns on, its width; `front` draws it over him */
  w3decor?: ReadonlyArray<{ n: W3Piece; dx: number; db: number; w: number; front?: true }>;
}

export const STAGE_TABLE: Readonly<Record<string, StageRow>> = {
  // (1-1's stand-in is its fixed first run, firstRun11.ts, locked by `seedlist 1-1 --check`; seedList.test.ts holds it to the list's entry)
  '1-1': { kit: 'w1', squirrels: true, firstRun: true, pick: true, judged: 'normal-1-1', standIn: { seed: FIRST_RUN_11.seed, rerolls: FIRST_RUN_11.rerolls, plan: FIRST_RUN_11.plan, foes: FIRST_RUN_11.foes ?? [] } },
  // (1-2 The Petal Trail: the piece library's roll F12 judged, w1Arc12.ts; the game rolls it, the hand-built 1-2 is deleted)
  '1-2': { kit: 'w1-12', judged: 'normal-1-2' },
  // (1-3 Branch Snakes: the designed arc, w1Arc13.ts; judged on its own flown rows, flownArcs.ts normal-1-3, P13 11-12. Its seed list is owed)
  '1-3': { kit: 'w1', judged: 'normal-1-3' },
  // (1-4 Up the Kapok: the designed arc laid UP (w1Arc14.ts, the ascent lay); its fields, figs, gates and pods by its own finish. Judged on
  // its own flown rows, flownArcs.ts normal-1-4, INT-3 11-13)
  '1-4': { kit: 'w1-14', judged: 'normal-1-4' },
  // (1-5 Where She Walked: the designed arc, w1Arc15.ts, on World 1's kit with its own rows (kitLib15); the mixer's 1-5 is deleted. Judged
  // on its own flown rows, flownArcs.ts normal-1-5, B15 11-13)
  '1-5': { kit: 'w1-15', judged: 'normal-1-5' },
  // (1-6 First Lianas: the designed arc, w1Arc16.ts, on World 1's kit with the swing and its own rows (kitLib16), its snakes by its finish
  // (finish16); the hand-built seesaw 1-6 is deleted. Judged on its own flown rows, flownArcs.ts normal-1-6, BUILD-16 11-14)
  '1-6': { kit: 'w1-16', judged: 'normal-1-6' },
  // (1-7 A Very Good Bush: the designed arc, w1Arc17.ts, on World 1's kit with its own rows (kitLib17) and its finish (finish17: the mossy
  //  lianas, one eye a beat, the perched eagle); the old hand-built 1-7 (protoStage.ts) is deleted. BUILD-17 11-14)
  // (1-7 A Very Good Bush: judged on its own flown rows, flownArcs.ts normal-1-7, INT-9 11-14)
  '1-7': { kit: 'w1-17', judged: 'normal-1-7' },
  // (1-8 The Long Branch: the designed arc, w1Arc18.ts, on World 1's kit with its own rows (kitLib18) and its finish (finish18: the nuts
  //  and fruit by data, the still fork, the tip, the hearts); the hand-built 1-8's routing is gone (protoStage HAND_STAGES). BUILD-18 11-14.
  //  Judged on its own flown rows, flownArcs.ts normal-1-8 (BUILD-18c), since FIX-GATES' bounce-reuse kind judges its plain bounces)
  '1-8': { kit: 'w1-18', judged: 'normal-1-8' },
  // (1-9 The Boa's Branches: the designed arc, w1Arc19.ts, on World 1's kit with its own rows (kitLib19) and its finish (finish19: one kit
  //  eagle a watched stretch, the Old Boa under the eye's pass); the hand-built 1-9 is deleted. BUILD-19 11-18)
  //  Judged on its own flown rows, flownArcs.ts normal-1-9 (BUILD-19's flight)
  '1-9': { kit: 'w1-19', judged: 'normal-1-9' },
  // (2-1 Down to the River and 2-2 Petals for the Crown: World 2's kit (w2.ts, ENG-W2 11-14) on their placeholder arcs, until each
  //  level's designed arc replaces its bricks (reference/design/2-1.md, 2-2.md); the hand-built 2-1 and 2-2 are deleted. Judged on their
  //  own flown rows (flownArcs.ts normal-2-1 / normal-2-2) since ENG-W2b taught floor.unmarked and drop.unwarned World 2's water (the
  //  lead's ruling 11-14: painted water is its own mark; Dot warns at the first water))
  '2-1': { kit: 'w2-21', judged: 'normal-2-1' },
  // (2-2 Petals for the Crown: the designed arc, w2Arc22.ts, its own kit 'w2-22' (kitLib22), BUILD-22 11-15; its placeholder arc is gone)
  '2-2': { kit: 'w2-22', judged: 'normal-2-2' },
  // (2-3 Stuck in the Reeds: the designed arc, w2Arc23.ts, its own kit 'w2-23' (kitLib23, finish23), BUILD-23 11-20: the little ones
  //  follow him home (ENG-23's follow.ts) past the heron (World 2's watcher through stillLay.ts); the hand-built 2-3 (w2Stages.ts) is deleted)
  // (judged on its own flown rows, flownArcs.ts normal-2-3, BUILD-23d 11-21)
  '2-3': { kit: 'w2-23', judged: 'normal-2-3' },
  // (2-4 Never Touch the Bank: the designed arc, w2Arc24.ts, its own kit 'w2-24' (kitLib24), BUILD-24 11-18: lianas over log rivers
  //  (ENG-24's place `river` after a liana); the hand-built 2-4 (w2Stages.ts) is deleted. Judged on its own flown rows, flownArcs.ts normal-2-4)
  '2-4': { kit: 'w2-24', judged: 'normal-2-4' },
  // (2-5 River Snappers: the designed arc, w2Arc25.ts, its own kit 'w2-25' (kitLib25), BUILD-25 11-20: snap stones (ENG-25's row, level
  //  with the banks, ENG-25c) and World 2's snappers on their clock (w2Cast.ts); the hand-built 2-5 (w2Stages.ts) is deleted. Judged on its own
  //  flown rows, flownArcs.ts normal-2-5, BUILD-25c 11-20)
  '2-5': { kit: 'w2-25', judged: 'normal-2-5' },
  // (2-6 Up the Bank Houses, The Water Wheels: the designed arc, w2Arc26.ts, its own kit 'w2-26' (kitLib26), BUILD-26 11-21: World 2's water
  //  wheels (ENG-26..26f, wheel.ts, wheelLay.ts) up a 1700 px tower; the hand-built 2-6 (w2Stages.ts, protoStage.ts's village climb) is deleted)
  //  Judged on its own flown rows, flownArcs.ts normal-2-6, ENG-26s 11-23)
  '2-6': { kit: 'w2-26', judged: 'normal-2-6' },
  // (2-7 The Mailman's Route: the designed arc, w2Arc27.ts, its own kit 'w2-27' (kitLib27), BUILD-27 11-23: out up the mill-race against
  //  the current, down the weir, home LEFT racing the mail boat (pacer.ts); the hand-built 2-7 (w2Stages.ts) is deleted)
  '2-7': { kit: 'w2-27', judged: 'normal-2-7' },
  // (2-9 The River King's Court: the designed arc, w2Arc29.ts, its own kit 'w2-29' (kitLib29), BUILD-29 11-26: the court's drum, the
  //  stones and lianas on the beat, the barge's posted guard, the twist's doubled drum; the hand-built 2-9 (w2Stages.ts) is deleted)
  '2-9': { kit: 'w2-29', judged: 'normal-2-9' },
  // (3-1 Into the Grotto: World 3's first stage, laid DOWN (stagePlan.ts travel 'down') on its own kit 'w3-31' (w3.ts kitLib31: 3-1.md's
  //  node string and brief, every roll lays it; level.md rule 23); the hand-built 3-1 (protoStage.ts HAND_STAGES) is lifted. Listed for
  //  Matt's test link as a playable draft (the lead's order 12-01, KIT-W3a box ah); its seed list holds R1-clean rolls only)
  // (its stand-in, R-165.661: a listed seed by its proven plan, played while its list is away; standIn31.ts, held to the list by
  //  standIn31.test.ts)
  // (its start: the grotto mouth behind him on the start ledge, as the hand-built 3-1 began (its beat 'Start: the grotto mouth', deleted
  //  with it in bc132b13a); the lead's ruling 12-03 (REL-0106, artUse: the mouth is World 3 art nothing else draws))
  // (judged on World 3's one flown scope, flownArcs.ts 'normal-w3' (REL-0106, the lead's ruling 12-03: every World 3 row takes it))
  '3-1': { kit: 'w3-31', judged: 'normal-w3', standIn: STAND_IN_31, w3decor: [{ n: 'grottoMouth', dx: 20, db: 8, w: 320 }] },
};

/**
 * A DRAFT row (ENG-W3a, the lead's ruling 11-23: "make the draft state general: any world's next stage can be readied this way"): a
 * stage's next build readied on gen2 while its live stage (hand-built, or the old section maker) stays what the game plays. No game path
 * reads this table: LISTED, the registry gate and the game see only STAGE_TABLE. The tools take a draft by GEN2_DRAFT=<id> (tools/engine/
 * draft.ts: its row installed, its hand-built shadow lifted and its config given the row's travel, in that tool's process only), so
 * addlevel, castBots and libstage roll it and play it as the game would once it is listed. `travel` is the draft's (LevelConfig.travel,
 * stagePlan.ts) until its build lists it: the live stage keeps its own. A draft leaves this table in the commit that lists it.
 */
export interface DraftRow extends Pick<StageRow, 'kit' | 'squirrels'> {
  /** which way the drafted stage travels (stagePlan.ts gets it with the build that replaces the live stage) */
  travel?: Travel;
}
export const DRAFT_TABLE: Readonly<Record<string, DraftRow>> = {
  // (3-2: World 3's first stage laid ALONG on World 3's kit (ENG-DROP, R-165.562; KIT-W3a's PUSHBACK option 1): the row the drop toys
  //  play on, a designed drop past the run's corridor (SectionTemplate.drop). The live 3-2 is the hand-built stage until 3-2's build
  //  lists it). Its kit 'w3-32' (w3.ts kitLib32) carries 3-2.md's node string, brief and length by count, so every roll of the draft
  //  lays that string (gen2.codeString; level.md rule 23, KIT-W3b box 4; carried from t-kit-w3b-row32 by READY-32)
  '3-2': { kit: 'w3-32' },
};

/** a stage's draft row; undefined when it has none */
export const draftRow = (stageId: string): DraftRow | undefined => (Object.hasOwn(DRAFT_TABLE, stageId) ? DRAFT_TABLE[stageId] : undefined);

/** a stage's row; undefined when the table has none (an inherited name is no row) */
export const stageRow = (stageId: string): StageRow | undefined => (Object.hasOwn(STAGE_TABLE, stageId) ? STAGE_TABLE[stageId] : undefined);
