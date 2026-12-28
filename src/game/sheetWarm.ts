/**
 * sheetWarm — the picture sheets a stage will draw, asked for as it starts, and each handed to the graphics the frame it arrives.
 *
 * QA's control-test logs (2026-10-26, 27): a `blank` "wait <sheet>" at almost every new stretch, on every phone (goldsnake, turtle, boa,
 * eagle, hero-vine, props2), and 45 freezes over 100 ms on a 320-wide phone, the worst at River logs. Two causes:
 *   - the stage start only asked for its animals' clip sheets by their own names, and a snake's sheet is the golden snake's
 *     ('goldsnake-anim'), so it never started; the snakes a ring drops in and the eagle over a watched stretch are not in the stage's
 *     animals at all. Each of those started loading the moment the thing came on screen, and drew its still frames until it arrived;
 *   - a sheet that arrives during play was handed to the graphics (the real decode and upload of 3 to 20 MB) on its first draw, which
 *     is the moment Pokey meets the thing: the freeze landed in the middle of the meeting.
 * So every sheet the stage can draw starts loading as it starts (`stageAnims`, `stageExtras`), and the first frame after one arrives
 * draws it once into a corner (`ArrivalWarm`, as the stage preload does behind the menu: atlasLoader.ts warmSheets), one a frame.
 */
import { sheetWarm, warmSheets } from './atlasLoader.ts';
import { creatureAnimUrl, warmCreatureAnims } from './creatureAnim.ts';
import { HERO_VINE_URL, warmHeroVine } from './heroVine.ts';
import { HERO_ROPE_URL, warmHeroRope } from './heroRope.ts';
import { ROPE_KIT_URL, warmRopeKit } from './ropeArt.ts';
import { warmTrapArt } from './castArt.ts';
import { W1_TRAPS_URL } from './w1TrapsData.ts';
import { PROTO2_URL, warmProto2 } from './protoArt.ts';
import { warmSprites } from './spriteSheets.ts';
import { giantArtReady } from './giantArt.ts';
import { GIANT_URLS } from './giantArtData.ts';
import { railArtReady, thornUrls } from './railArt.ts';
import { W39_BODIES, W39_URLS, warm39All } from './w39Art.ts';
import { friendsArtUrls, warmFriendsArt } from './friendsArt.ts';

/** a creature's clip sheet name: a snake draws the golden snake's clips, a royal turtle the guard's */
export function animOf(type: string, royal?: boolean): string {
  if (type === 'snake') return 'goldsnake';
  if (type === 'turtle' && royal) return 'guard';
  return type;
}

/** the parts of a stage that say what it draws */
export interface StageDraws {
  /** its animals; one laid on a roof rail (`kitRail`, predators/rail.ts) is drawn by railArt.ts from its own painted pieces, not a sheet */
  enemies: ReadonlyArray<{ type: string; royal?: boolean; kitRail?: unknown }>;
  /** walking giants (gait.ts): the painted giant, its prints, its ring and the wall it breaks (giantArt.ts) */
  gaits?: readonly unknown[];
  vines?: ReadonlyArray<{ vineType?: string; rope?: boolean }>;
  /** a friends' chimney (friends.ts): a root its bats hang later; and its pieces' pictures (friendsArt.ts: the preload's 'friends') */
  friends?: ReadonlyArray<{ pieces: ReadonlyArray<{ kind: string }> }>;
  /** shimmy ropes (Pokey's rope sheet and the painted rope; a vine's trees and vine are on World 1's trap sheet: Rope.look) */
  ropes?: ReadonlyArray<{ look?: string }>;
  /** a parade of runners and a hall mouth (parade.ts), painted from friendsArt.ts's pictures */
  parades?: readonly unknown[];
  halls?: readonly unknown[];
  /** the kit's rooms (puzzleKit.ts): an item laid in one is drawn by its variant's art (a pup: pangolinArt.ts, from w39Art.ts) */
  kit?: unknown;
  proto?: {
    /** the little ones he leads home (lead.ts), and their homes: salamanderArt.ts, from w39Art.ts */
    leads?: readonly unknown[];
    /** the animals a ring drops in (a snake ring, 3-9's prowlers) */
    ring?: { waves: ReadonlyArray<ReadonlyArray<{ kind: string }>> };
    /** the stretches the eagle watches (on a stage whose little ones follow him, `follow`, herons read them instead: no eagle) */
    watch?: readonly unknown[];
    /** the little ones follow him home (followPlay.ts): its watched stretches are herons' (followArt.ts), never the eagle's */
    follow?: unknown;
    /** a bush (World 1's second sheet), or World 2's reed clump (kind 'reeds': riverArt.ts drawReedClump, w2-props) */
    bushes?: ReadonlyArray<{ kind?: string }>;
    /** hollows in climb trunks (1-4) */
    hollows?: readonly unknown[];
  } | null;
}

/** every creature clip sheet name the stage can draw (with a sheet or not: the caller keeps the ones that have one) */
export function stageAnims(st: StageDraws): string[] {
  const out = new Set<string>();
  // (a roof-rail hunter has no clip or sprite sheet: its painted pieces are the stage's 'rail' key, stageRails; nor a creature whose body
  //  w39Art.ts paints (W39_BODIES): its pictures are the stage's 'w39' key, stagePainted39)
  for (const e of st.enemies) if (!e.kitRail && !W39_BODIES.has(e.type)) out.add(animOf(e.type, e.royal));
  for (const w of st.proto?.ring?.waves ?? []) for (const d of w) out.add(animOf(d.kind));
  // (engine.ts: a follow stage steps and draws its herons in the watcher's place, updateFollow / drawHerons; no eagle, BUILD-23b)
  if (st.proto?.watch?.length && !st.proto.follow) out.add('eagle');
  return [...out];
}

/** does the stage draw w39Art.ts's pictures (the preload's 'w39' key)? A creature whose body they paint (W39_BODIES), a little one he leads
 *  home and its crack (salamanderArt.ts), or a pup laid in a kit room (pangolinArt.ts drawPupStandIn) */
export const stagePainted39 = (st: StageDraws): boolean =>
  st.enemies.some((e) => W39_BODIES.has(e.type)) || !!st.proto?.leads?.length ||
  !!(st.kit as { rooms?: ReadonlyArray<{ pieces?: ReadonlyArray<{ kind: string; variant?: string }> }> } | undefined)?.rooms?.some((r) => r.pieces?.some((p) => p.kind === 'item' && p.variant === 'pup'));

/** does the stage draw friendsArt.ts's pictures (the preload's 'friends' key)? A parade, a hall mouth or a friends' chimney */
export const stageFriends = (st: StageDraws): boolean => !!st.parades?.length || !!st.halls?.length || !!st.friends?.length;

/** does the stage hold a roof-rail hunter (predators/rail.ts)? Its painted pieces (railArt.ts) are then drawn: the preload's 'rail' key */
export const stageRails = (st: StageDraws): boolean => st.enemies.some((e) => !!e.kitRail);

/**
 * the other sheets drawn only in some stages: Pokey hanging from a liana (any swing vine), the second World 1 sheet (bushes, hollows),
 * Pokey on a shimmy rope and the painted rope (any rope)
 */
export function stageExtras(st: StageDraws): { vine: boolean; props2: boolean; rope: boolean; vineRope: boolean } {
  const vine = (st.vines ?? []).some((v) => !v.rope && v.vineType !== 'tree_climb');
  // (a reed clump is World 2's painting, engine.ts drawBushes -> drawReedClump: not this sheet, BUILD-23b)
  const props2 = !!st.proto?.bushes?.some((b) => b.kind !== 'reeds') || !!st.proto?.hollows?.length;
  // (a friends' chimney's root is hung later, as its bats land: its look is warmed with the stage's, friends.ts)
  const late = !!st.friends?.some((f) => f.pieces.some((p) => p.kind === 'root'));
  const rope = !!st.ropes?.length || late;
  // (and a draped pair of climbing strands, pairArt.ts, or a vine field, vineFieldArt.ts, or a creeper over a ledge's end, hungVine.ts: the same painted vine)
  const vineRope = late || !!st.ropes?.some((r) => r.look === 'vine' || r.look === 'root') || (st.vines ?? []).some((v) => !!(v as { pair?: number; field?: unknown }).pair || !!(v as { field?: unknown }).field || (v as { hung?: number }).hung !== undefined);
  return { vine, props2, rope, vineRope };
}

/** start every sheet the stage can draw loading (its creatures' clips and painted poses, and the extras it needs); their addresses */
export function warmStageSheets(st: StageDraws): string[] {
  const all = stageAnims(st);
  const names = all.filter((n) => !!creatureAnimUrl(n));
  warmCreatureAnims(names);
  const urls = names.map((n) => creatureAnimUrl(n)!);
  // (and each creature's painted poses: the golden snake's heads, the eagle's sheet, which a sprite needs before it draws at all; they
  // were asked for only when each first came on screen, QA 2026-10-29: 'blank wait' at 80 s, 179 s and 201 s)
  urls.push(...warmSprites(all));
  const x = stageExtras(st);
  if (x.vine) {
    warmHeroVine();
    urls.push(HERO_VINE_URL);
  }
  if (x.props2) {
    warmProto2();
    urls.push(PROTO2_URL);
  }
  if (x.rope) {
    warmHeroRope();
    warmRopeKit();
    urls.push(HERO_ROPE_URL, ROPE_KIT_URL);
  }
  // (a walking giant: its painted body, legs, prints, ring and wall, whatever stage or toy row lays one)
  if (st.gaits?.length) {
    giantArtReady();
    urls.push(...GIANT_URLS);
  }
  // (a roof-rail hunter: its painted head, eyes, tip and body, railArt.ts)
  if (stageRails(st)) {
    railArtReady();
    urls.push(...thornUrls());
  }
  // (3-9's painted creatures, and the parade's, chimney's and hall's pictures: stagePainted39, stageFriends)
  if (stagePainted39(st)) {
    warm39All();
    urls.push(...W39_URLS);
  }
  if (stageFriends(st)) {
    warmFriendsArt();
    urls.push(...friendsArtUrls());
  }
  // (a rope drawn as a vine between living trees: World 1's trap sheet holds both)
  if (x.vineRope) {
    warmTrapArt();
    urls.push(W1_TRAPS_URL);
  }
  return urls;
}

/**
 * The sheets asked for as a stage starts, each drawn once the first frame after it has arrived (one a frame, so two arriving together do
 * not land in the same frame). Nothing to do once all are drawn.
 */
export class ArrivalWarm {
  private left: string[];
  constructor(urls: readonly string[]) {
    this.left = [...new Set(urls)];
  }
  /** at the start of a frame, before anything is drawn */
  frame(ctx: CanvasRenderingContext2D | null): void {
    if (!this.left.length || !ctx) return;
    if (warmSheets(this.left, ctx, 1)) this.left = this.left.filter((u) => !sheetWarm(u));
  }
  /** sheets not yet drawn once (for the tests) */
  get waiting(): number {
    return this.left.length;
  }
}
