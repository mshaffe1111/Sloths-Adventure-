/**
 * fernPiece — THE FERNS (ENG-36F; the board's 3-6 page, reference/design/v2/3-6.md s5 rows 1, 6, 7, 10, 12 and s6; Matt's ruling 12-04:
 * the right fern GLINTS IN DOT'S LIGHT, not a rustle while he stands still). Every piece here is for any stage: the level's data lays it
 * (direct/lay.ts Beat.searchFerns and Beat.hollows), the engine steps and draws it. Pure: no canvas in the step, no stage ids.
 *
 *   a. THE GLINT: a search fern that holds one of the stage's things shows a steady warm glint while it is inside a light (the LightQuery,
 *      0..1: what the dark veil shows at that point; at or over FERN.litAt it is lit). Right and wrong ferns are the SAME picture: only the
 *      glint tells. Help: after FERN.passes walk-pasts (Easy 1, Normal 2) Dot says "Hmm, that fern..." perched ON the right fern.
 *   b. THE DECOY: a wrong (or rude) fern's dew flashes once, white and brief, each time a light first comes over it; the right fern's glint
 *      is gold and stays while the light does.
 *   c. THE FERN DOOR: a right fern on the path, once found, parts, and the kit gate behind it (puzzleKit.ts gate, look 'fern', latched,
 *      wired to the kit's fern piece) opens a low passage into a HOLLOW. A hollow's cover (drawn in front of it) fades as he enters it, so
 *      the room is a surprise; the same cover can stand behind a moss curtain (a second kind of secret door: walk through).
 *   d. WRONG AND RUDE FERNS: a crouch at a wrong fern gives a leaf puff, at a rude one a harmless sneeze puff; either may queue the row's
 *      line (its words are the level's). Never a cost.
 *   e. THE COUNT: the stage's own words for what it counts (`count`, "Grandma's things") on the counter and the end card; N is the stage's
 *      right ferns (the relic_hunt goal, unchanged).
 */

/** Grandma's things that have a painted icon (reference/art/hf36/cut/thing-*.webp): a level names its things by these ids; their words
 *  are the level's own (Matt's), never these ids */
export const THINGS = ['thimble', 'spectacles', 'buttontin', 'brooch', 'locket', 'yarn', 'hairpin'] as const;
export type ThingId = (typeof THINGS)[number];
/** each thing's words where its name shows as text (the find's pop-up, the chip, the plaque, the end card): Matt's (lines-3.md: "button
 *  tin"); an id is never shown (ENG-36R: 3-6's find read "GRANDMA'S BUTTONTIN!") */
export const THING_WORDS: Readonly<Record<ThingId, string>> = { thimble: 'thimble', spectacles: 'spectacles', buttontin: 'button tin', brooch: 'brooch', locket: 'locket', yarn: 'yarn', hairpin: 'hairpin' };
/** a thing's name as text: an id becomes its words (THING_WORDS); a level's own words pass through */
export const thingWords = (name: string): string => ((THINGS as readonly string[]).includes(name) ? THING_WORDS[name as ThingId] : name);

/** what a search fern holds: one of the stage's things (a hidden relic, counted), nothing, or nothing and a sneeze */
export type FernHolds = 'thing' | 'wrong' | 'rude';

/** a search fern as the stage holds it (GeneratedStage.searchFerns): where it stands (its floor's y), what it holds */
export interface SearchFern {
  x: number;
  /** the y of the floor it stands on */
  y: number;
  holds: FernHolds;
  /** 'thing': the hidden relic's collectible id (the search, the find and the count are the relic's own: engine.ts) */
  relic?: number;
  /** a 'thing' fern: which of Grandma's things (its painted icon, THINGS) and its name (the level's words) */
  thing?: ThingId;
  name?: string;
  /** a wrong or rude fern: the line Dot says the first time he crouches at it (the level's words) */
  say?: string;
  /** a fern door: the kit room whose gate it opens (puzzleKit.ts, laid by direct/lay.ts) */
  door?: string;
}

/** a hollow (a pocket room) as the stage holds it: its box, and what covers it from outside */
export interface Hollow {
  x0: number;
  x1: number;
  /** its ceiling's y and its floor's y */
  top: number;
  floor: number;
  /** the cover's look: the rock face of a fern door's hollow, or the dark behind a moss curtain */
  cover: 'rock' | 'curtain';
  /** which end he goes in by (a fern door's is its left, x0) */
  mouth: 'left' | 'right';
  /** its painted back wall (ENG-36G): 'grotto' the glowworm grotto (the last, biggest hollow: glowworm lights over a dark pool);
   *  unset, the small hollow */
  back?: 'grotto';
}

/**
 * GLOWING MUSHROOMS (ENG-36G; direct/lay.ts Dark.mushrooms, the trail that leads off the path to a secret): each stands on its dark's
 * floor, painted ~0.4 Pokey tall (fernArt.ts), and adds a small light to its dark (a zone light like a floor pool, no id: never a
 * glowworm). The light is centred `up` px over the floor with ring `r`: it hugs the mushroom (its top 22 px over the light's middle)
 * and only a lip of the ground under it (a bigger ring centred lower lit the earth under the floor in lumps: ENG-36G's first stills),
 * and never reaches his middle (zones.ts litRing reads LIT_MID, 50 px over his feet: 50 - 14 > 34): a trail never lights him.
 */
export const MUSHROOM = { h: 36, r: 34, up: 14 } as const;
/** a soft light's hole drifts this far about its place as it breathes (lightField.ts placeHole: 8 px across, 6 up and down) */
const DRIFT = 10;
/** the light a mushroom adds to its dark (world px) */
export const mushroomLight = (x: number, floor: number): { x: number; y: number; r: number } => ({ x, y: floor - MUSHROOM.up, r: MUSHROOM.r });
/**
 * the lead's rule (12-10): a mushroom's light must never give a search fern away (the ferns glint by the veil's light, FERN.litAt), so no
 * mushroom's ring, at the farthest its hole drifts, may reach a search fern's heart at all (stricter than FERN.litAt: added to any other
 * dim light, a part of one could tip a glint). Returns each fault in words (empty: none)
 */
export function mushroomFernFaults(mushrooms: ReadonlyArray<{ x: number; floor: number }>, ferns: ReadonlyArray<Pick<SearchFern, 'x' | 'y'>>): string[] {
  const out: string[] = [];
  for (const m of mushrooms) {
    const l = mushroomLight(m.x, m.floor);
    for (const f of ferns) {
      const h = fernHeart(f);
      const d = Math.hypot(h.x - l.x, h.y - l.y);
      if (d < l.r + DRIFT) out.push(`the mushroom at x ${m.x} lights the search fern at x ${f.x} (its ring reaches ${Math.round(l.r + DRIFT - d)} px past the fern's heart: no secret is given away by a mushroom)`);
    }
  }
  return out;
}

/** what the light shows at a world point, 0..1 (1: no dark or fully lit, 1 - the veil's strength at its darkest). THE JOIN (ENG-36Z):
 *  the engine plugs ENG-36L's PieceHost.lightAt in here (engine.ts fernLight: the veil as last drawn, lightField.ts) */
export type LightQuery = (x: number, y: number) => number;

export const FERN = {
  /**
   * LIT at or over this much of the light query (0..1): the one threshold of the join (ENG-36Z). Why 0.5: in Dot's stretch the veil
   * reads 0.15 at its darkest (LAMP.ambient) and 1.0 inside her shape (her hole is clear there); her edge falls from 1.0 to 0.15 across
   * the hole's outer fifth (her shape x1 to x1.25: 43 px upright, 65 sideways on Normal), and 0.5 is crossed at x1.15, the middle of that
   * soft edge, so the fern glints where the screen shows her light's edge (any value from 0.3 to 0.9 moves it a few px; 0.5 is the
   * middle). A sleeping glowworm's glimmer (r 12) adds nothing at a fern's heart; a woken one reads about 0.8 there, so its glowworm
   * shows a fern too. His own small glow (r 125) reads 0.5 about 95 px from his middle, inside her light wherever she carries it (her
   * least reach, behind him upright, is 120 px from her): in her stretch, on his floor, it never shows a fern her light does not
   * (fernLamp.test.ts)
   */
  litAt: 0.5,
  /** the light is read at the fern's heart: this far over its floor (px; the painted fern is about 1.3 Pokey tall) */
  mid: 40,
  /** the glint comes up and goes down over this long (s): steady, never a flicker */
  glintFade: 0.3,
  /** the dew's flash (s) */
  dew: 0.35,
  /** a puff's shake of the fern (s) */
  puff: 0.6,
  /** the door's fern parts over this long (s) */
  part: 0.5,
  /** he is AT a fern (his feet): within this far across (the relic's own search reach, engine.ts) and this far up or down */
  reach: 64,
  band: 26,
  /** a bot (or a careful player) stops this close to search it: inside the reach, short of a door's fern (px) */
  stand: 50,
  /** he is walking BY one: within this far across, standing, not at it (engine.ts's Hush Fern rule) */
  by: 150,
  /** walk-pasts before Dot's help, by setting (the board's 3-6 s4 f: Easy 1, Normal 2) */
  passes: { easy: 1, normal: 2 } as const,
  /** a hollow's cover fades over this long once he is inside its box (s), and comes back the same way */
  cover: 0.45,
} as const;

/** one fern's run state (made once at the stage's start; nothing allocated a frame) */
export interface FernRun {
  /** 0..1 the glint shown */
  glint: number;
  /** lit last frame */
  lit: boolean;
  /** game time of the last dew flash, the last puff (-9: none) */
  dewAt: number;
  puffAt: number;
  /** crouched at it last frame, walking by it last frame, walk-pasts so far, the help given */
  crouched: boolean;
  by: boolean;
  passes: number;
  helped: boolean;
  /** 0..1 parted (a found fern door) */
  part: number;
  /** game time its thing was found (-9: not yet): the thing's icon rises out of it */
  foundAt: number;
}
export const newFernRun = (): FernRun => ({ glint: 0, lit: false, dewAt: -9, puffAt: -9, crouched: false, by: false, passes: 0, helped: false, part: 0, foundAt: -9 });

/** what he is doing, as the step reads it (his feet) */
export interface FernView {
  x: number;
  feet: number;
  grounded: boolean;
  ducking: boolean;
}

/** something a step asks the engine to show or say this frame */
export type FernBeat = null | 'dew' | 'puff' | 'rudePuff' | 'help';

/** is he at it (close enough to search) */
export const atFern = (f: Pick<SearchFern, 'x' | 'y'>, p: FernView): boolean => Math.abs(p.x - f.x) < FERN.reach && Math.abs(p.feet - f.y) < FERN.band && p.grounded;

/**
 * One fern, one frame. `light`: the LightQuery at its heart; `found`: its thing has been found (a 'thing' fern); `setting`: the help's
 * count. Returns what to show or say (at most one), and keeps the run state. Allocates nothing.
 */
export function stepFern(f: SearchFern, r: FernRun, light: number, found: boolean, p: FernView, t: number, dt: number, setting: 'easy' | 'normal'): FernBeat {
  const lit = light >= FERN.litAt;
  const edge = lit && !r.lit;
  r.lit = lit;
  const k = dt / FERN.glintFade;
  const right = f.holds === 'thing';
  // a: the right fern's glint, while it is lit and its thing is still in it
  const want = right && lit && !found ? 1 : 0;
  r.glint = want > r.glint ? Math.min(want, r.glint + k) : Math.max(want, r.glint - k);
  // c: a found fern door parts
  if (right && found && r.foundAt < 0) r.foundAt = t;
  if (right && found && f.door) r.part = Math.min(1, r.part + dt / FERN.part);
  const at = atFern(f, p);
  const crouch = at && p.ducking;
  const start = crouch && !r.crouched;
  r.crouched = crouch;
  if (!right) {
    // d: a crouch at a wrong or rude fern: a puff (never a cost)
    if (start) {
      r.puffAt = t;
      return f.holds === 'rude' ? 'rudePuff' : 'puff';
    }
    // b: the dew's one flash as a light comes over it
    if (edge) {
      r.dewAt = t;
      return 'dew';
    }
    return null;
  }
  if (found) return null;
  // a (help): walk-pasts of the unfound right fern; after the setting's count, Dot's help once
  const by = !at && !p.ducking && p.grounded && Math.abs(p.x - f.x) < FERN.by && Math.abs(p.feet - f.y) < FERN.band;
  if (!by && r.by) r.passes++;
  r.by = by;
  if (!r.helped && r.passes >= FERN.passes[setting]) {
    r.helped = true;
    return 'help';
  }
  return null;
}

/** the found thing's icon, how far through its rise (0..1), or -1 when it is not showing */
export const FOUND_RISE = 1.8;
export const foundShow = (r: FernRun, t: number): number => (r.foundAt >= 0 && t - r.foundAt < FOUND_RISE ? (t - r.foundAt) / FOUND_RISE : -1);

/** the dew's flash now, 0..1 (1 the moment it starts) */
export const dewShow = (r: FernRun, t: number): number => (t - r.dewAt >= 0 && t - r.dewAt < FERN.dew ? 1 - (t - r.dewAt) / FERN.dew : 0);
/** a puff's shake now, 0..1 */
export const puffShow = (r: FernRun, t: number): number => (t - r.puffAt >= 0 && t - r.puffAt < FERN.puff ? 1 - (t - r.puffAt) / FERN.puff : 0);

/** is he inside a hollow's box (his middle) */
export const inHollow = (h: Hollow, x: number, feet: number): boolean => x >= h.x0 && x <= h.x1 && feet <= h.floor + 4 && feet - 30 >= h.top;

/** a hollow's cover, one frame: 1 shown, 0 gone (fades out while he is inside, back while he is out) */
export function stepCover(shown: number, inside: boolean, dt: number): number {
  const k = dt / FERN.cover;
  return inside ? Math.max(0, shown - k) : Math.min(1, shown + k);
}

/** the fern's heart (world px): where its light is read */
export const fernHeart = (f: Pick<SearchFern, 'x' | 'y'>): { x: number; y: number } => ({ x: f.x, y: f.y - FERN.mid });
