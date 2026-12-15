/**
 * wants/types — THE WANT KIT's one interface (ENG-39A; 3-9 "Everyone Who Hurried", the board's page reference/design/v2/3-9.md §6): a
 * creature that wants something, and Pokey gives it with one of his own moves. Nothing is beaten, only helped.
 *
 * Every creature runs the same loop, so a player learns any of them by its tell:
 *
 *   want (its tell loop: it shows what it wants)  ->  his kind act, measured by its CALM TEST  ->  calm (the one calmed sign: the bloom)
 *
 * A wrong kind of try (walking into it, a punch, a stomp) is a cheap NOT THAT: a soft push back and a flinch, never a heart, never a
 * stun. After `dotAfter` wrong tries Dot points at the want (the level's own words: WantRow.say.point; no line lives in code).
 *
 * How a creature registers: one WantDef row in wants/kinds.ts; a creature whose body can hurt (the jaguar cub) also has a PredatorDef row
 * (predators/world3.ts) named by `body`, beaten only by the new way 'want' into the new outcome { ends: 'calmed' } (predators/types.ts).
 * How a level lays one: one WantRow in a beat (direct/lay.ts Beat.wants). Calmed, a want's output `want:<id>` is true for good: any
 * puzzle-kit Wire reads it (puzzlePlay.ts output), and the want's own `opens` wall lifts.
 *
 * Pure types: the step is wants/core.ts, the runner wantPlay.ts, the stand-in look wantArt.ts.
 */
import type { ItemVariant } from '../puzzleKit.ts';

/** the calm test: what his kind act is, measured over his state */
export type WantTest =
  /** hang STILL on the row's hook rope (WantRow.hook) for `seconds`; letting go, or creeping along it, starts the count again (the bat) */
  | { kind: 'hangNear'; seconds: number }
  /**
   * the puzzle kit's trader whose id is this want's id has taken `item` (WantFacts.traded: the pangolin mum and her pup). While he
   * carries `item` (WantFacts.carrying) inside its lane (WantRow.lane), its body is HELD: it tells, and never acts (WantState.hold)
   */
  | { kind: 'delivered'; item: ItemVariant }
  /** its follower (the one whose id is this want's id) has reached its home (the salamander led home at its own pace: WantFacts.home) */
  | { kind: 'ledHome' }
  /**
   * `rounds` rounds endured (Easy its own count). A round: its body's act has run since the last round (a drop, dodged or not), AND he
   * has come back within `sit.r` px of its post (WantRow.seat) and held still `sit.seconds` (the jaguar cub: he climbs back to sit
   * beside it). Rounds are kept through a lost heart
   */
  | { kind: 'endured'; rounds: { normal: number; easy: number }; sit: { r: number; seconds: number } };

export type WantTestKind = WantTest['kind'];

/** what counts as a wrong try: walking into its body, a punch on it, a stomp (a landing on it) */
export type WrongTry = 'touch' | 'punch' | 'stomp';

/** one kind of creature that wants something (wants/kinds.ts) */
export interface WantDef {
  /** the creature, by the name the art knows it */
  kind: string;
  test: WantTest;
  /** the tell loop: every `every` s it shows what it wants for `seconds` s (the art's 'tell' pose: it looks at the hook, sniffs up) */
  tell: { every: number; seconds: number };
  /** the cheap "not that": a wrong try pushes him back `push` px (along the ground, away from it) and it flinches. Never a heart */
  notThat: { push: number; on: WrongTry[] };
  /** wrong tries before Dot points at the want (WantRow.say.point), each setting */
  dotAfter: { normal: number; easy: number };
  /** it stands in the way until calmed: a box `w` wide and `h` tall over its floor, centred on it; walking into it is a 'touch' */
  blocks?: { w: number; h: number };
  /** the PredatorDef kind its body plays (it can hurt: its act is the endure's danger). Absent: it never hurts */
  body?: string;
  /**
   * what its body does once calmed. 'walk' (the cub): it lies down, shows its collar, goes down to its `opens` wall, lifts it with its
   * shoulder and walks beside him past it. 'stay' (absent: the default; the pangolin mum, curled with her pup): it keeps its calm where it
   * is, and its wall lifts at once, as a bodyless want's does (ENG-39B's finding 12-12: every bodied want walked to its wall)
   */
  calm?: 'walk' | 'stay';
}

/** where a level puts one (direct/lay.ts Beat.wants): the level's data, never the kit's */
export interface WantRow {
  /** its id: its output is `want:<id>`; a 'delivered' want's trader carries the same id */
  id: string;
  /** its WantDef kind (wants/kinds.ts) */
  kind: string;
  /** its post: x, and the y of the floor (or the bough) it stands on */
  x: number;
  floor: number;
  facing?: 1 | -1;
  /** hangNear: the empty root beside it (laid as a direct/lay.ts Root: its ends, and how far over this want's floor) */
  hook?: { x0: number; x1: number; up: number };
  /** its body's ground (a body that moves: the pangolin's rolling lane), x0..x1; absent, its body stays at its post. A 'delivered'
   *  want holds its body while he carries its item inside this lane */
  lane?: { x0: number; x1: number };
  /** endured: where he sits beside it (x0..x1 on the floor at y), outside its act's reach */
  seat?: { x0: number; x1: number; y: number };
  /** endured: when he first comes past x `at`, its first act aims at the fallen fruit at x `fruit` (its full tell first: the one door) */
  teach?: { at: number; fruit: number };
  /** the gap or the bar that lifts when it is calmed: a wall at x on that floor, `h` tall (default the kit's gate height) */
  opens?: { x: number; floor: number; h?: number };
  /** the level's words: Dot's point after the wrong tries, and her line when it is calmed */
  say?: { point?: string; calmed?: string };
}

/** one want in a running stage */
export interface WantState {
  id: string;
  kind: string;
  /** 'want': its tell loop between tells; 'tell': showing its want; 'calm': calmed, for good */
  phase: 'want' | 'tell' | 'calm';
  /** seconds in the phase */
  t: number;
  /** how far to calm, 0..1 (the roof ring's quarters; a hang's or a sit's count) */
  progress: number;
  /** wrong tries so far */
  wrong: number;
  /** Dot has pointed at it */
  pointed: boolean;
  /** endured: rounds done */
  rounds: number;
  /** (the runner's own) seconds of the kind act held so far (a hang, a sit); its body's acts since the last round; its first act was
   *  the taught one (WantRow.teach); seconds before another wrong try counts (one push, one try) */
  held: number;
  acts: number;
  taught: boolean;
  bump: number;
  /** its body is held this step (a 'delivered' want while he carries its item in its lane): it tells, and never acts. The want step
   *  sets it (wants/core.ts) and the runner hands it to the body (PredatorState.held); nothing else writes it */
  hold: boolean;
}

/**
 * The world as the core step reads it, through facts the engine fills beside its want step (engine.ts stepWants): the core never imports
 * the puzzle kit or the follower. Each reads by the WANT's id (its trader's and its follower's ids are the want's own)
 */
export interface WantFacts {
  /** the kit's trader with this id has taken what it wants (puzzlePlay.ts) */
  traded(id: string): boolean;
  /** the follower with this id is home */
  home(id: string): boolean;
  /** he is carrying this item now (the puzzle kit's carry) */
  carrying(item: ItemVariant): boolean;
}

/** what happened on a step, for the sounds, the art and Dot */
export interface WantEvents {
  /** its tell just began */
  tell?: boolean;
  /** a wrong try just bumped him (the push and the flinch) */
  notThat?: WrongTry;
  /** Dot just points at the want (say.point) */
  point?: boolean;
  /** progress just went up (a round, the hang's count passing a quarter) */
  progress?: boolean;
  /** it was just calmed */
  calmed?: boolean;
}

/** what a want reads of Pokey on a step */
export interface WantHero {
  x: number;
  /** his feet */
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
  /** stillness.ts isStill */
  still: boolean;
  /** hanging from a rope by his hands, and which (Rope id) */
  hanging: boolean;
  rope?: number;
  /** a punch's box this step (a blow), if he threw one */
  punch?: { x: number; y: number; w: number; h: number } | null;
}
