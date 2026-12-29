/**
 * stageManifest — every picture sheet a BUILT stage can draw, read off what the stage holds, so all of them are loaded, decoded and drawn
 * once before its first frame (stageReady.ts). Pure: no pictures here, so the tests can check it for every stage.
 *
 * stageSheets.ts lists a stage's sheets from its config alone, before it is built (behind the world map, a story, the stage-cleared
 * card). That list has to guess at what a roll will hold. Once the engine has built the stage, this reads the real contents instead, in
 * the same keys (stagePreload.ts start):
 *   foe:<name>    every creature it holds, the animals a ring drops in, the eagle over a watched stretch (sheetWarm.ts stageAnims)
 *   props2        bushes, trunk hollows, or a liana (it hangs from a painted bush): World 1's second sheet
 *   w2-next       a laid pacer, post or column dress (2-7's mail boat, the open door, the letters and replies, the weir: w2NextArt.ts)
 *   vine, rope    Pokey on a liana, on a shimmy rope (and the painted rope)
 *   boss:<w>      the world's guardian, or World 4's watcher (asked for by drawing a still of it off screen: stageReady.ts), and
 *                 for a guardian World 4's sheet (its rocks and stone debris)
 *   boss-fx       the bosses' effects sheet, for a stage that draws any of it (drawsBossPieces); boss-atk, their attacks: a guardian's alone
 *   kit-pieces    the puzzle kit's sheet, for a stage that draws any of it (drawsPuzzleKit)
 *   meeca-standard Meeca waiting to be rescued (the boss lairs and the rescue stages)
 *   meeca-night   her night poses, in a World 5 stage with puzzle rooms
 *   moonflower    a stage with a moonflower (World 5's light and shade steps)
 *   w2-props      a river (World 2's logs and pads, wherever a river runs)
 *   bad-water     Worlds 6-10's dirty water, when the stage has water
 *   bounce        the bounce mushrooms
 *   crumble-tile  the painted crumbling tiles, when it has any
 *   first-kit     World 1's sheet, for the few pictures only it has (firstKit.ts); Worlds 1 and 5 ask for it anyway
 *   dry-bough     the dry, cracked bough (dryBough.ts), when it has a bough that breaks in a world that borrows World 1's painted log
 *   crumble       World 7's set (stageSheets.ts), every World 7 stage but the lair
 *   w4-43         4-3's painted buds, the great bud and Meeca's leaf, when the stage holds a bud (budArt.ts)
 *   w4-views      a laid far view's painting (pieces/viewPiece.ts: 4-8's spire), when the stage lays one
 *   w4-48         4-8's painted capuchin poses, collar, horn and winch-gate, when the stage holds a collared capuchin or a winch-gate (keepArt.ts)
 * plus what every stage shows (ALWAYS): the HUD sheet and Dot's perch, Pokey's moving clips and the keepsake pickups.
 *
 * QA's control-test runs (2026-10-30): a freeze right after 'hud-atlas' and 'crumble' finished loading on every run (127-761 ms), and
 * 279-730 ms freezes as 'props2', the eagle's, the turtle's and the golden snake's sheets arrived mid-run.
 */
import { stageAnims, stageExtras, type StageDraws } from './sheetWarm.ts';
import { SHOWS_BREAK, breaks } from './dryBough.ts';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { narrowPosts } from './narrowBank.ts';
import { holdsFirstKit } from './firstKit.ts'; // (ENG-W6LEAF)
import type { Platform } from './types.ts';
import { findNooks } from './pieces/nookPiece.ts';

/** the sheets every stage draws or may draw from its first frame, whatever it holds */
export const ALWAYS: readonly string[] = ['hud', 'perch', 'hero-clips', 'pickups'];

/** the backdrop strips a stage reveals at its top (paintedBackdrops.ts revealSet: 6-8's crown) */
export interface RevealStrips {
  far: string;
  mid: string;
  near: string;
}

/** the parts of a built stage (stageGenerator.ts GeneratedStage) that say what it draws */
export interface BuiltStage extends StageDraws {
  spawnX?: number;
  config: { worldIndex: number; id: string; secret?: string };
  platforms: ReadonlyArray<{ type?: string; crumbleAfter?: number; drift?: { look?: string } }>;
  boss?: unknown;
  /** a room its piece paints whole: no sky, no strips and no kit of the world's is seen in it */
  ownLight?: true;
  proto?: (NonNullable<StageDraws['proto']> & { reveal?: { strips: RevealStrips }; w4?: { patience?: ReadonlyArray<{ kind: string }>; monkeys?: ReadonlyArray<{ collar?: true }> } }) | null;
  /** 4-8's winch-gates (pieces/gatePiece.ts) */
  winchGates?: readonly unknown[];
  /** laid far views (pieces/viewPiece.ts) */
  views?: readonly unknown[];
  daisyX?: number;
  kit?: unknown;
  rivers?: readonly unknown[];
  waterY?: number;
  /** climbable nets (net.ts): the painted net set (netArt.ts) */
  nets?: readonly unknown[];
  /** a laid pacer and a laid post (stageGenerator.ts GeneratedStage.pacer, .post): World 2's next sheet */
  pacer?: unknown;
  post?: unknown;
  /** a laid column dress (GeneratedStage.columnDress): its pieces' inventory ids */
  columnDress?: ReadonlyArray<{ art: string }>;
  /** a laid chase (stageGenerator.ts GeneratedStage.chase): its sections draw off the long-branch sheet */
  chase?: unknown;
}

/** the strips this stage reveals at its top, if any (got in by stageReady.ts with the stage's own backdrop) */
export const revealOf = (st: BuiltStage): RevealStrips | null => st.proto?.reveal?.strips ?? null;

/** the zones whose painting borrows a boss's piece: the vents and the rods with their bolt (zoneArt.ts; the wind's streak and arrow are everyday touches) */
const BIG_ZONES = new Set(['geyser', 'bolt']);
/** the puzzle pieces that do: the bell's wave, the silk round whoever sits in the chair, the teapot's tea (puzzlePlay.ts) */
const BIG_KIT = new Set(['bell', 'chair', 'teapot']);
/**
 * whether a built stage draws anything off the bosses' sheet (bossFx.ts): a guardian, World 10's storm (scenery.ts), a wall for his two hands (its thunder,
 * pieces/handsPiece.ts), and the zones and puzzle pieces above. (bossFxUse.test.ts reads the source for a drawing none of these covers)
 */
export function drawsBossPieces(st: { config: { worldIndex: number }; boss?: unknown; hands?: unknown; zones?: ReadonlyArray<{ kind: string }>; kit?: unknown }): boolean {
  const rooms = (st.kit as { rooms?: ReadonlyArray<{ pieces: ReadonlyArray<{ kind: string }> }> } | null | undefined)?.rooms;
  return !!st.boss || st.config.worldIndex === 10 || !!st.hands || !!st.zones?.some((z) => BIG_ZONES.has(z.kind)) || !!rooms?.some((r) => r.pieces.some((p) => BIG_KIT.has(p.kind)));
}

/**
 * whether a built stage draws anything off the puzzle kit's sheet (puzzleArt.ts, 547 KB): its puzzle rooms (and the vine that hears their noise; a fern door alone draws none: the fern before it is its picture, puzzlePlay.ts drawFernPassage), pieces of it set in as dressing, World 3's fern of it,
 * an animal that wants something (its fruit), the runners of a parade and the friends (the beetle). (kitUse.test.ts reads the source for a drawing none of these covers)
 */
export function drawsPuzzleKit(st: { kit?: unknown; parades?: readonly unknown[]; friends?: readonly unknown[]; proto?: unknown }): boolean {
  const p = st.proto as { kitDecor?: readonly unknown[]; wants?: readonly unknown[]; w3decor?: ReadonlyArray<{ kit?: string }> } | null | undefined, some = (a?: readonly unknown[]) => !!a?.length;
  const rooms = (st.kit as { rooms?: ReadonlyArray<{ pieces: ReadonlyArray<{ kind: string; look?: string }> }> } | null | undefined)?.rooms;
  return !!rooms?.some((r) => r.pieces.some((q) => q.kind !== 'fern' && !(q.kind === 'gate' && q.look === 'fern'))) || some(p?.kitDecor) || some(p?.wants) || some(st.parades) || some(st.friends) || !!p?.w3decor?.some((d) => d.kit);
}

export function builtStageKeys(st: BuiltStage): string[] {
  const out = new Set<string>(ALWAYS);
  for (const n of stageAnims(st)) out.add(`foe:${n}`);
  const x = stageExtras(st);
  // (a liana hangs from a painted bush off the same sheet: protoArt.ts, the control test's mix 99 at 50 s)
  if (x.props2 || x.vine) out.add('props2');
  if (x.vine) out.add('vine');
  if (holdsFirstKit(st as unknown as Parameters<typeof holdsFirstKit>[0])) out.add('first-kit');
  if (x.rope) out.add('rope');
  // (climbable nets: the painted net set, loaded as plain pictures, netArt.ts; plainSheets.ts)
  if (st.nets?.length) out.add('nets');
  // (a vine snake on a liana: its hanging and hissing poses, vineSnakeArt.ts)
  if ((st.vines ?? []).some((v) => !!(v as { snake?: unknown }).snake)) out.add('vine-snake');
  // (a bank narrower than Pokey standing alone, drawn as the live post: narrowBank.ts, livePostArt.ts, R-165.440)
  if (narrowPosts(st.platforms as unknown as readonly Platform[]).length) out.add('live-post');
  // (the art director's cut World 1 pieces, gen2 1-1's stones, stumps and planks: w1CutArt.ts)
  if (st.platforms.some((p) => (p as { cut?: string }).cut)) out.add('w1-cut');
  // (World 1's moss cover, the Spanish moss on a mossy liana and the perched eagle on its snag: w17Art.ts, 1-7)
  const MOSS = ['moss', 'mossPatch', 'mossHang'];
  if (st.proto?.bushes?.some((b) => MOSS.includes((b as { kind?: string }).kind ?? '')) || st.vines?.some((v) => (v as { mossy?: boolean }).mossy) ||
    st.enemies?.some((e) => (e as { kitPerch?: boolean }).kitPerch)) out.add('w17');
  // (4-6's dive pass: her paintings, diveArt.ts, loaded as plain pictures, plainSheets.ts)
  if (((st as { dives?: unknown[] }).dives?.length ?? 0) > 0) out.add('dive-art');
  // (a roof over a story panel: the painted rest nook, nookArt.ts, pieces/nookPiece.ts; a plain picture, plainSheets.ts)
  if (findNooks((st as { panels?: Array<{ x: number; y: number }> }).panels, st.platforms as unknown as readonly Platform[]).length) out.add('nook-art');
  // (World 1's eagle roosts, the lure posts a boa fears: w19Art.ts, 1-9)
  if (((st.proto as { gen2?: { roosts?: unknown[] } } | undefined)?.gen2?.roosts?.length ?? 0) > 0) out.add('w19');
  const w = st.config.worldIndex;
  if (drawsBossPieces(st)) out.add('boss-fx');
  if (drawsPuzzleKit(st)) out.add('kit-pieces');
  if (st.boss) {
    out.add('boss-atk');
    out.add(`boss:${w}`);
    // (a boss's thrown rocks and the stone bursting off a pillar are World 4's painted pieces: bossArt.ts, 7-10 at 6 s)
    out.add('w4-props');
  }
  // (World 7's crumbling tiles, bank faces, temple walls and puzzle pieces: every stage but the guardian's lair, 7-4's slide too, whose
  // hall's temple walls came in 6 s into it)
  // (nor a room its piece paints whole, 7-10: none of them shows there)
  if (!st.boss && w === 7 && !st.config.secret && !st.ownLight) out.add('crumble');
  // (World 4's watcher over a watched stretch is the Sky Sovereign herself, in her painted boss frames: engine.ts, 4-5 at 6 s)
  if (w === 4 && st.proto?.watch?.length) out.add('boss:4');
  if (st.daisyX !== undefined) out.add('meeca-standard');
  // (a World 5 stage with puzzle rooms shows Meeca in her night poses: meecaArt.ts, 5-9 at 15 s)
  if (w === 5 && st.kit) out.add('meeca-night');
  if ((st.proto as { w5?: { moons?: unknown[] } } | null | undefined)?.w5?.moons?.length) out.add('moonflower'); // ENG-W5H (its own sheet, ENG-W5T: w5MoonArt.ts)
  if (st.rivers?.length) out.add('w2-props');
  if (w >= 6 && (st.waterY !== undefined || !!st.rivers?.length)) out.add('bad-water');
  if (st.platforms.some((p) => p.type === 'bouncy')) out.add('bounce');
  if (st.platforms.some((p) => p.crumbleAfter !== undefined)) out.add('crumble-tile');
  if (SHOWS_BREAK.has(w) && !KIT_FRAMES[w]?.branchCreak && st.platforms.some(breaks)) out.add('dry-bough');
  // (a laid chase draws its sections off the long-branch sheet, which loaded on the first section drawn: flat brown bars for the first
  // frames a chase came on screen, B2 11-14)
  if (st.chase) out.add('props3');
  // (a bud, a great bud or Meeca's leaf, patience.ts kind 'bud': 4-3's paintings, budArt.ts; they stand on screen from the first frame)
  if (st.proto?.w4?.patience?.some((q) => q.kind === 'bud')) out.add('w4-43');
  // (a collared capuchin or a winch-gate: 4-8's paintings, keepArt.ts; they stand on screen from the first frame)
  if (st.proto?.w4?.monkeys?.some((m) => m.collar) || st.winchGates?.length) out.add('w4-48');
  // (a far view: its painting, pieces/viewPiece.ts; it stands on screen from the first frame at the top of 4-8)
  if (st.views?.length) out.add('w4-views');
  // (a laid pacer or post draws World 2's next sheet: the mail boat, the open door, the letters: w2NextArt.ts)
  if (st.pacer || st.post) out.add('w2-next');
  // (a laid column dress draws its piece off its own sheet: 2-7's weir on World 2's next sheet)
  if (st.columnDress?.some((d) => d.art.startsWith('w2-next#'))) out.add('w2-next');
  // (a river row of barges draws the King's Barge off the same sheet: riverArt.ts drawRiverLog, ENG-29-e)
  if (st.platforms.some((p) => p.drift?.look === 'barge')) out.add('w2-next');
  return [...out];
}
