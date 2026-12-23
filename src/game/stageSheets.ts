/**
 * stageSheets — which picture sheets a stage draws from its first moments, so they can be loaded, decoded and drawn once before it
 * starts (stagePreload.ts), behind the world map, the stage-cleared card, a story or a boss intro. Pure: no pictures here, so the tests
 * can check the list for every stage.
 *
 * Only what that one stage needs (atlasLoader.ts: a decoded sheet is 10 to 46 MB, and a world's sheets are let go when play moves on):
 *   kit:<w>        the painted platforms: World 1's atlas (every piece) and the world's own kit (engine.ts paintKit)
 *   w2/w3/w4/w5-props a hand-built World 2, 3, 4 or 5 stage's dressing (riverArt.ts, w3Art.ts, w4Art.ts, w5Art.ts), and a generated
 *                  World 3 or 5 stage's spore mushrooms and webs (zoneArt.ts)
 *   dot            Dot's flight (4-D): her pieces, her frames and the four paintings behind the netting (dotFlightArt.ts)
 *   w4-falls       World 4's painted waterfall set (w4FallsArt.ts), for the stages with falls (W4_FALL_STAGES)
 *   dot-props      her pieces alone, for a generated World 5 stage's web patches (zoneArt.ts strings them with her silk)
 *   Meeca's stage (5-M): World 5's kit and dressing, the puzzle kit's pieces, her own sheets (meeca-standard, her carving and the
 *                  blanket, and the night sheet of her new poses and the stage's props, meecaNightArt.ts), and Pell's and the soldiers'
 *                  clip sheets, and Flicker's (meecaArt.ts)
 *   kit-pieces     the puzzle kit's pieces and Pokey's carry poses (puzzleArt.ts), for a stage with puzzle rooms (the test room, 'kit',
 *                  World 1's rooms, World 2's W2_PUZZLES, World 3's W3_PUZZLES), every World 3 and 4 stage (its dressing,
 *                  artDress.ts)
 *   foe:<name>     a creature's sheets: its clip sheet if it has one (creatureAnim.ts) and its painted poses (spriteSheets.ts), by the
 *                  name sheetWarm.ts animOf gives it (a snake is 'goldsnake', a royal turtle 'guard'). A hand-built stage's are listed in
 *                  STAGE_DRAWS (the same in every roll: its animals, a ring's drop-ins and the eagle over a watched stretch); a generated
 *                  stage's are rolled with it, so it gets every creature its world's generator can place (GEN_FOES), and a boss lair
 *                  the minions its boss calls in (BOSS_MINIONS)
 *   dress          Worlds 1, 2 and 5's dressing sets (dressArt.ts, artDress.ts dressSets), for a built stage
 *   dress:N        World N's (1-7) new dressing sheet (hf-props: dressNewData.ts), for a built stage
 *   water-signs    the painted warning signs at the water's edge (waterSign.ts), for a gen2 stage with water and every other stage's first water
 *   bad-water      Worlds 6-10's dirty, fast water (badWaterArt.ts), for a gen2 stage with water, and 6-8's rising tide
 *   w6-stilt       World 6's ledge set, hides and arches and props (w6StiltArt.ts), for 6-8 Stilt Climb's ledges and shelves
 *   w2-wheel       World 2's painted noria: its rim and spokes, its buckets dry and spilling, the millrace wall (wheelDraw.ts), for a gen2
 *                  stage that lays a water wheel (and the wheel's dev fixture)
 *   w6-wheels      World 6's painted sluice wheels (w6WheelArt.ts), for a gen2 stage whose required room has a lever with its own `looks`
 *   sentry         World 7's Stone Sentry (sentrySprite.ts), for 7-5 Stone Sentries
 *   chairs         7-3 Ten Chairs' ring of stone chairs (w7ChairsArt.ts)
 *   crumble        World 7's painted crumbling tiles (crumbleArt.ts), bank-face dressing (w7FaceArt.ts), temple walls and lianas (w7TempleArt.ts) and puzzle pieces
 *                  (w7PuzzleArt.ts), every World 7 stage but the
 *                  guardian's lair
 *   swim           the calm water Pokey swims in and his swim sheets (calmWaterArt.ts, heroSwim.ts), for a stage with calm water
 *   anim:<name>    a clip sheet on its own (Meeca's stage: Pell and the soldiers)
 *   props2         World 1's second sheet (bushes, trunk hollows: protoArt.ts PROTO2_URL), for the stages that have them (STAGE_DRAWS)
 *   perch          Dot's perched poses (components/hud/painted.tsx), in every stage she flies in
 *   stage-art      the painted checkpoint post, hearts, power-ups, Thorn Gate, story finds and 4-8's netting (stageArt.ts): every stage
 *   gate:<w>       the world's painted exit gate, shut and open (stageArt.ts): every stage
 *   pit-water:<w>  Worlds 1, 3, 4 and 5's painted pit water (stageArt.ts): every stage in those worlds
 *   rocks:<w>      the sheets beyond the kit a world's painted hop rocks are cut from (rockLooks.ts: World 2's river stones), with its kit
 *   hum-<part>     World 3's painted hum pieces (humArt.ts: 'thread' the glowworm thread and its knot, 'drip' the drip hanging, falling and
 *                  splashing, 'grotto' the fall home's backdrop), for a stage that lays them (STAGE_DRAWS; their pieces also ask for them
 *                  as a stage starts: the thread, the pods' field, the backdrop piece)
 *   giant          the painted walking giant (giantArt.ts): its body frames and legs, lying asleep, its prints, its ring and the mud
 *                  wall its stamp breaks, for a stage that lays one (STAGE_DRAWS; the engine also asks for them for any built stage with
 *                  a giant, sheetWarm.ts)
 *   w39            3-9's painted creatures (w39Art.ts): the pangolin mum, her ball and pup, the blind salamander and its crack, for a
 *                  stage that lays one (sheetWarm.ts stagePainted39; her body has no sprite sheet, so no foe: key)
 *   friends        the parade's runners, the friends' chimney and the hall mouth (friendsArt.ts), for a stage that lays a parade, a hall
 *                  or a chimney (sheetWarm.ts stageFriends): the crowd is on screen at the spawn
 *   w1-new         World 1's new painted pieces, the squirrels and hollow logs (w1NewArt.ts): 1-1
 *   w2-new         World 2's new painted pieces, the mooring post and the reed isles (w2NewArt.ts): 2-3
 *   pit-art:1      World 1's painted drops (w1Pits.ts): a stage the mixer builds (it marks its drops, pit: 'drop')
 *   creek:1        World 1's painted deadly creek body and its muddy splash (w1Creek.ts), for a stage's drawn water zones: a spec with water (1-5)
 *
 * (QA 2026-10-29, Android Chrome: 'blank wait' at 80 s and 179 s for the golden snake's heads and the snake sheet, at 201 s for the
 * eagle, at 650 s for Dot's perch: those sheets were asked for only when each first came on screen. stageSheets.test.ts builds every
 * stage on rolls 1-3 and fails when a sheet it draws is not in its list.) The engine still asks for the built stage's own creatures
 * as it starts (sheetWarm.ts warmStageSheets), for a roll that holds something these lists did not foresee.
 */
import { DRESS_NEW_URLS } from './dressNewData.ts';
import { HAND_STAGES, W3_PUZZLES } from './protoStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { W2_PUZZLES, W2_STAGES } from './w2Stages.ts';
import { DOT_STAGE_ID, MEECA_STAGE_ID } from './extraStages.ts';
import { SLIDE_STAGE_ID } from './w7Slide.ts';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { rockSheetUrls } from './rockLooks.ts';
import { KIT_STAGE_ID } from './kitStage.ts';
import { FEEL_PAIR_ID } from './feelPairStage.ts';
import { CHASE_FIXTURE_ID } from './chaseFixtureStage.ts';
import { WHEEL_FIXTURE_IDS } from './wheelFixtureStage.ts';
import { gen2Creatures, gen2Rafts, gen2Water, GEN2_STAGES, isGen2Stage, laysRafts } from './gen2/game.ts';
import { listedStage } from './gen2/listed.ts';
import { W5_ROOM_STAGES } from './gen2/worlds/w5.ts';
import { W6_ROOM_STAGES } from './gen2/worlds/w6.ts';
import { W7_ROOM_STAGES, W7_SENTRY_STAGE } from './gen2/worlds/w7.ts';
import { W6_SWIM_STAGES } from './gen2/worlds/w6Rooms.ts';
import { W8_ROOM_STAGES } from './gen2/worlds/w8Rooms.ts';
import { specFor } from './mixer/stages.ts';
import type { LevelConfig } from './types.ts';
import type { Difficulty } from './difficulty.ts';
import type { WorldKit } from './gen2/types.ts';

/**
 * What each hand-built stage draws beyond its kit and dressing, the same in every roll of it: its creatures (foe:, sheetWarm.ts
 * stageAnims names: its animals, a ring's drop-ins, the eagle over a watched stretch) and the second World 1 sheet where it has bushes
 * or hollows (props2, sheetWarm.ts stageExtras). stageSheets.test.ts builds each stage on rolls 1-3 and fails when this does not cover it.
 */
export const STAGE_DRAWS: Record<string, readonly string[]> = {
  '1-3': ['foe:goldsnake'],
  '1-5': ['foe:goldsnake'], // (1-5 Where She Walked, gen2: 1-3's shy snake, w1Arc15.ts)
  '1-7': ['foe:eagle', 'props2'],
  '1-8': ['foe:eagle', 'props2'], // (the still fork's eagle and its moss cover's bushes; no gold snake since the hand-built 1-8 went, INT-10c)
  '1-9': ['foe:boa', 'foe:eagle', 'props2'], // (the kit's boas, the eagle over the hunters and the Old Boa, its moss cover's bushes; no gold snake since the hand-built 1-9 went, BUILD-19)
  '2-3': ['w2-new'], // (the mooring post and the pond's reed isle, w2NewArt.ts; BUILD-23b)
  '2-5': ['foe:turtle'],
  '2-8': ['foe:goldsnake'],
  '2-9': ['foe:guard', 'foe:turtle'],
  // (3-2 the direct level, direct/level32.ts: its ocelots and its ferns (props2); the old hand-built 3-2's eagle is no longer drawn)
  '3-2': ['foe:ocelot', 'props2'],
  // (3-3 is the direct level direct/level33.ts: its walking giant, its prints, its ring and the mud wall are painted (giantArt.ts), and its
  //  glowworm threads (humArt.ts, ENG-34P); its frogs are drawn in code)
  '3-3': ['giant', 'hum-thread'],
  // (3-4 is the direct level direct/level34.ts: its hum threads, its drips and its grotto backdrop are painted (humArt.ts, ENG-34P), and
  //  its lit caps are World 3's caps sheet (w3CapsArt.ts; W3_CAP_STAGES); the old hand-built 3-4's props2 sheet is no longer drawn)
  '3-4': ['hum-thread', 'hum-drip', 'hum-grotto', 'w3-caps'],
  // (3-5 the direct level, direct/level35.ts: its moss curtains (props2: the hush's bushes), and the Old Thorn on its roof rail, drawn from
  //  its own painted pieces by railArt.ts ('rail': no sprite sheet, so sheetWarm.ts stageAnims does not name it as a creature))
  '3-5': ['props2', 'rail'],
  // (3-6 the direct level, direct/level36.ts: its moss curtains (props2: the hush's bushes); its shelves' caps are World 3's caps sheet,
  //  W3_CAP_STAGES; ENG-36R: the row was missing, and the registration check now walks the direct levels)
  '3-6': ['props2'],
  // (3-7 the direct level, direct/level37.ts: its dark threads (humArt.ts's thread sheet); the painted knot (its rootKnot backdrop) and the
  //  river door are their own pictures, baked when their pieces start (rootArt.ts warmRootArt, doorArt.ts): no sheet, and no grotto sheet
  //  since a backdrop keys hum-grotto only for a 'grotto' (stageDrawKeys.ts, ENG-38B; REL-1211's merge, the lead's ruling 5:15 PM 12-11); its
  //  roots' caps are World 3's caps sheet, asked for by W3_CAP_STAGES (not listed here: stageSheets.test); the old hand-built 3-7's eagle and
  //  ferns are no longer drawn)
  '3-7': ['hum-thread'],
  // (3-8 the direct level, direct/level38.ts: the fern its book hides by (props2: a fern is a bush); its bead, cradles, light-only ledges
  //  and shaft wall draw from their own baked pictures, beadArt.ts and beadRoomArt.ts)
  '3-8': ['props2'],
  // (3-9 the direct level, direct/level39.ts: the cub's body (the jaguar); its pangolins (the mum and the stranger's lane roller in beat
  //  5), the pup and the salamanders draw from w39Art.ts's pictures ('w39': no sprite sheet), and its parades, chimney and hall mouth
  //  from friendsArt.ts's ('friends'); ENG-CAM39 job 11e: neither was preloaded, so the code stand-ins could show at the spawn)
  '3-9': ['foe:jaguar', 'w39', 'friends'],
  // (5-8 the direct level, direct/level58.ts: the fern its album hides by (props2: a fern is a bush); no animal, its flowers, leaves, chair and pot
  //  draw from World 5's own sheets)
  '5-8': ['props2'],
  // (4-1 the direct level, direct/level41.ts: no animal, no bush; its gorge, lips, caps, mist, rocks, claw and panels draw from their own
  //  pictures, asked for by their pieces (gorgeArt.ts, w4Grit.ts, clawPiece.ts, StagePanel). The old 4-1's snake and bushes are gone)
  // (4-5 the direct level, direct/level45.ts: no animal, no prop sheet; its nets, knots and slit draw from their own pictures (netArt.ts,
  //  plainSheets 'nets'). The old 4-5's eagle and props are gone; REL-45)
  // (4-6 the direct level, direct/level46.ts: no animal, no prop sheet; her dives, wakes and tall falls draw from their own pictures
  //  (stageManifest 'dive-art'), its falls and gusts from World 4's kit. The old 4-6's snakes, eaglets and props are gone)
  // (5-1 the direct level, direct/level51.ts: no animal; its pieces draw from World 5's own sheets. The old 5-1's spiders are gone)
  // (5-2 the direct level, direct/level52.ts: no animal. The old 5-2's spiders are gone)
  // (5-3 the direct level, direct/level53.ts: no animal that hurts; the feast draws from its own pictures. The old 5-3's spiders are gone)
  // (5-4 the direct level, direct/level54.ts: no animal that hurts; its web draws from World 5's own sheets)
  // (5-5 the direct level, direct/level55.ts: no animal; its pieces draw from World 5's own sheets. The old 5-5's spiders are gone)
  // (6-1 the direct level, direct/level61.ts: no animal that hurts but what comes up through rings (ringsArt.ts). The old 6-1's frogs are gone)
  '6-8': ['foe:frog', 'foe:tayra'], // Stilt Climb (w6Stages.ts): its animals
  // (5-7 the direct level, direct/level57.ts: no animal; its pieces draw from World 5's own sheets. The old 5-7's spiders are gone)
  // (5-9 the direct level, direct/level59.ts: no animal; its pieces draw from World 5's own sheets)
};

/**
 * Every creature the old generator can place in a world (stageGenerator.ts: a snake or, from World 4, a tayra in a plain slot; the
 * world's hard kinds, hardKind, an ocelot where a jaguar or caiman has no room; a harpy from World 6; the eagle). A generated stage's are
 * rolled with it, so all of them are asked for: the world's sheets are held while play stays in it anyway, and let go as it leaves.
 */
const HARD_KINDS: Record<number, readonly string[]> = {
  2: ['ocelot', 'caiman', 'frog'],
  3: ['ocelot', 'boa', 'frog'],
  4: ['ocelot', 'tayra'],
  5: ['tayra', 'boa', 'ocelot'],
  6: ['caiman', 'boa', 'ocelot', 'jaguar', 'frog'],
  7: ['jaguar', 'ocelot', 'boa', 'caiman'],
  8: ['jaguar', 'tayra', 'ocelot', 'boa'],
  9: ['jaguar', 'boa', 'tayra', 'caiman', 'ocelot'],
  10: ['jaguar', 'boa', 'tayra', 'caiman', 'ocelot'],
};
export function genFoes(world: number): string[] {
  const out = new Set<string>(['goldsnake', 'eagle']);
  if (world >= 2) for (const k of HARD_KINDS[Math.min(10, world)] ?? []) out.add(k);
  if (world >= 4) out.add('tayra');
  if (world >= 6) out.add('harpy');
  return [...out];
}

/** the minions a world's boss calls into its lair mid-fight (bossDefs.ts spawnMinion / dropMinion) */
const BOSS_MINIONS: Record<number, readonly string[]> = { 1: ['goldsnake'], 5: ['spider'], 6: ['tayra'], 10: ['ocelot'] };

/** the gen2 stages that hold puzzle rooms (6-3, 6-6 and 6-7's rooms; 7-3 and 7-7's; 8-1,
 *  8-2 and 8-5's) */
const GEN2_ROOMS: ReadonlySet<string> = new Set<string>([...W5_ROOM_STAGES, ...W6_ROOM_STAGES, ...W7_ROOM_STAGES, ...W8_ROOM_STAGES]);

/** World 4's stages with waterfalls (w4Play.ts: the painted waterfall set, w4FallsArt.ts) */
export const W4_FALL_STAGES: ReadonlySet<string> = new Set(['4-8', '4-9']);
/** World 3's stages that draw from its caps sheet (w3CapsArt.ts: a glowing cap over a 'fungus_shelf' piece, the snapped trunk top where a
 *  down tower's trunk goes through a floor). The sheet was asked for by every built World 3 stage, so the seven hand-built stages with
 *  neither loaded it for nothing (ENG-REDS 12-04; stageSheets.test.ts holds this set to exactly the stages that draw from it) */
export const W3_CAP_STAGES: ReadonlySet<string> = new Set(['3-1', '3-2', '3-4', '3-6', '3-7']);

/** World 1's stages with puzzle rooms or kit decor: 1-4's nest door (gen2 w1Arc14.ts); 1-6's seesaws and 1-7's acorn meadow left with
 *  their hand-built stages (R-165.238, BUILD-17): stageSheets.test holds this to the stages that build rooms */
export const W1_ROOMS: ReadonlySet<string> = new Set(['1-4']);

export interface SheetSwitches {
  /** the hand-built stages are on (protoStage.ts protoStageEnabled: everyone) */
  hand: boolean;
  /** the painted platforms are on (protoArt.ts paintedKitEnabled: everyone, unless ?paint=0) */
  paint: boolean;
}

export function stageSheets(cfg: Pick<LevelConfig, 'id' | 'worldIndex' | 'objectiveType' | 'secret'>, sw: SheetSwitches): string[] {
  // the puzzle kit's test room: World 1's painted ground, the kit's pieces, and World 4's sheet for the trade room's capuchin
  if (cfg.id === KIT_STAGE_ID) return ['kit:1', 'kit-pieces', 'w4-props', 'perch', ...everyStage(1)];
  // the vine field's feel test (feelPairStage.ts): World 1's painted ground, the kit's signpost for its speed sign
  if (cfg.id === FEEL_PAIR_ID) return ['kit:1', 'kit-pieces', 'perch', ...everyStage(1)];
  // the laid chase's dev fixture (chaseFixtureStage.ts): a gen2 World 1 stage, 1-1's sheets
  if (cfg.id === CHASE_FIXTURE_ID) return stageSheets({ ...cfg, id: '1-1' }, sw);
  // the water wheel's dev fixture (wheelFixtureStage.ts): a gen2 World 2 toy, 2-1's sheets (World 2's gen2 ground and river)
  if (WHEEL_FIXTURE_IDS.includes(cfg.id)) return [...stageSheets({ ...cfg, id: '2-1' }, sw), 'w2-wheel'];
  if (cfg.id === DOT_STAGE_ID) return ['dot'];
  // 7-4's slide (w7Slide.ts): World 7's kit for the hall and the chamber (the slide's own pictures load as it starts: w7SlideArt.ts
  // warmSlide), and Dot's perch as on every stage (her guide is still the engine's, though World 7 gives her no lines)
  if (cfg.id === SLIDE_STAGE_ID && sw.hand && !cfg.secret) return ['kit:1', 'kit:7', 'perch', ...everyStage(7)];
  if (cfg.id === MEECA_STAGE_ID) return ['kit:1', 'kit:5', 'w5-props', 'kit-pieces', 'meeca', 'meeca-night', 'anim:pell', 'anim:soldier', 'anim:flicker', ...everyStage(5)];
  const w = cfg.worldIndex;
  // (a gen2 stage is built like a hand-built one, with World 5's dressing, whatever the switch: gen2/game.ts; and so is a LISTED stage
  // with no hand-built plan left, rolled from its world's kit whatever the switch (stageGenerator.ts listedRoll, the same test): it
  // draws its STAGE_DRAWS row, never the old generator's whole set (1-7's bushes, props2, were never asked for, BUILD-17))
  const listed = !cfg.secret && !HAND_STAGES[cfg.id] && !!listedStage(cfg.id);
  // (a DIRECT level is one because the registry the game builds it from holds it, and needs no second list to be known here: 5-7 was in the
  //  registry and not in HAND_STAGES, and got every animal the old generator could roll in World 5, sheets it can never show, about 100 MB
  //  with their copies, and its own world's props late; ENG-LIGHT, 12-22)
  const made = !!HAND_STAGES[cfg.id] || !!W2_STAGES[cfg.id] || !!DIRECT_LEVELS[cfg.id];
  const built = !cfg.secret && ((sw.hand && made) || isGen2Stage(cfg) || listed);
  const hasKit = w === 1 || !!KIT_FRAMES[w];
  const out: string[] = [];
  // (as engine.ts decides paintKit: a hand-built stage always, any other with a kit of its own when painting is on, never a boss lair)
  if (built || (hasKit && sw.paint && cfg.objectiveType !== 'boss_lair')) {
    out.push('kit:1');
    if (w !== 1 && hasKit) out.push(`kit:${w}`);
    // (and the sheets its painted rocks are cut from beyond the kit: World 2's river stones, rockLooks.ts)
    if (rockSheetUrls(w).length) out.push(`rocks:${w}`);
  }
  if (built && w >= 2 && w <= 5) out.push(`w${w}-props`);
  // (Worlds 1, 2 and 5 on their built stages, and Worlds 8-10 on every stage: the dressing sets' sheet, artDress.ts dressSets)
  if (((built && (w === 1 || w === 2 || w === 5)) || w >= 8) && cfg.objectiveType !== 'boss_lair') out.push('dress');
  // (Worlds 8-10: the pieces set into their banks' faces, w810FaceArt.ts)
  if (w >= 8 && cfg.objectiveType !== 'boss_lair') out.push('faces810');
  // (World 8's fungus steps and knot perches: 8-2's and 8-5's steps, 8-3's perches)
  if (w === 8 && isGen2Stage(cfg) && ['8-2', '8-3', '8-5'].includes(cfg.id)) out.push('w8-fungus');
  // (World 3's built stages that draw them: its glowing caps over the shelf hops and the climb-down trunk tops of a down tower,
  //  w3CapsArt.ts; W3_CAP_STAGES)
  if (built && W3_CAP_STAGES.has(cfg.id)) out.push('w3-caps');
  // (World 8's generated stages: their set dressing, w8DecorArt.ts)
  if (w === 8 && isGen2Stage(cfg)) out.push('w8-decor');
  if (built && W4_FALL_STAGES.has(cfg.id)) out.push('w4-falls');
  // (the mixer's stages: World 1's painted drops, which they mark (w1Pits.ts); a spec that asks for dressing (1-1's squirrels) also World
  // 1's new pieces, w1NewArt.ts: the sheet is 1996x925, about 7 MB decoded, so only where laid; a spec with water (1-5's creek, profile
  // water) its deadly creek (w1Creek.ts) and the lily pads on it, drawn with World 2's painted pad (engine.ts paintedRivers, 738 KB).
  // No spec lays calm swim water yet: calm-water joins when one does)
  const spec = built ? specFor(cfg.id) : undefined;
  if (spec) out.push('pit-art:1');
  if (spec?.dress) out.push('w1-new');
  if (spec?.profile.water) out.push('creek:1', 'w2-props');
  // the creatures it can draw, and their sheets (see foe: above)
  if (cfg.objectiveType === 'boss_lair') for (const f of BOSS_MINIONS[w] ?? []) out.push(`foe:${f}`);
  else if (!built) for (const f of genFoes(w)) out.push(`foe:${f}`);
  // (World 6 on gen2 on: a stage's animals, the eagle and the bushes change from roll to roll, so it asks for the world's whole set:
  // the old generator's, and every animal the gen2 world's manifest can lay, World 7's frog among them)
  else if (isGen2Stage(cfg) && w >= 6) out.push(...[...new Set([...genFoes(w), ...gen2Creatures(cfg.id)])].map((f) => `foe:${f}`), 'props2');
  else out.push(...(STAGE_DRAWS[cfg.id] ?? []));
  // (a generated World 3 or 5 stage's zones: its spore mushrooms and its webs are Matt's painted pieces, zoneArt.ts; as
  // stageGenerator.ts decides which stages get zones)
  // (a web patch is strung with Dot's silk, from her prop sheet alone)
  if (!built && (w === 3 || w === 5) && !cfg.secret && cfg.objectiveType !== 'boss_lair' && cfg.objectiveType !== 'ascent') out.push(`w${w}-props`, ...(w === 5 ? ['dot-props'] : []));
  // (World 2's puzzle rooms: the reed cages on their pulleys, the ferry's sluice, the court's bell)
  // (World 1's rooms: 1-4's nest door; every World 3 and 4 stage: their puzzle rooms, and Matt's puzzle sheets set
  // in as their dressing, artDress.ts)
  // (and a gen2 or LISTED stage that lays a river of rafts: World 2's painted raft is the kit's, riverArt.ts drawRiverLog, R-165.288;
  // a listed stage (2-4) is rolled from its stageTable kit, which GEN2_STAGES does not hold: BUILD-24c found 2-4 asking for no raft sheet)
  const rafts = isGen2Stage(cfg) ? gen2Rafts(cfg.id) : listed && laysRafts(listedStage(cfg.id)!.kit);
  if (built && (W2_PUZZLES.has(cfg.id) || W3_PUZZLES.has(cfg.id) || W1_ROOMS.has(cfg.id) || GEN2_ROOMS.has(cfg.id) || ((w === 3 || w === 4) && cfg.objectiveType !== 'boss_lair') || rafts)) out.push('kit-pieces');
  // (and every other stage of Worlds 1-3 and 5, whose floors run over water: its first water has the sign, waterTeach.ts, LV-8)
  if (isGen2Stage(cfg) ? gen2Water(cfg.id) : cfg.objectiveType !== 'boss_lair' && [1, 2, 3, 5].includes(w)) out.push('water-signs');
  // (World 6 on: its creeks and its tide are the dirty, fast water; Worlds 9-10's every stage, whose pits are their own painted water;
  // World 8 on gen2 is treetops with no water at all, soft falls)
  if ((isGen2Stage(cfg) && w >= 6 && (w !== 8 || gen2Water(cfg.id))) || (w >= 8 && !(w === 8 && isGen2Stage(cfg)) && cfg.objectiveType !== 'boss_lair')) out.push('bad-water');
  if (w === 7 && cfg.objectiveType !== 'boss_lair' && !cfg.secret) out.push('crumble');
  if (isGen2Stage(cfg) && cfg.id === `7-${W7_SENTRY_STAGE}`) out.push('sentry');
  if (isGen2Stage(cfg) && cfg.id === '7-3') out.push('chairs');
  // 6-8 Stilt Climb: its rising tide is the painted dirty water, and its ledges and shelves are World 6's pieces (w6StiltArt.ts)
  if (built && cfg.id === '6-8') out.push('bad-water', 'w6-stilt');
  // (6-1 the direct level, direct/level61.ts: open water he swims in, its roots and the stilts under its boughs)
  if (built && cfg.id === '6-1') out.push('swim', 'w6-stilt');
  // (a required room's lever drawn in its world's pictures, World 6's sluice wheel: its sheets with the stage, never a pop-in)
  if (isGen2Stage(cfg) && wheelRoom(cfg.id)) out.push('w6-wheels');
  // (a gen2 stage whose sections lay a water wheel, place 'wheel': World 2's painted noria, its buckets and the millrace wall, wheelDraw.ts)
  // (a LISTED stage too, rolled from its stageTable kit, which GEN2_STAGES does not hold, as R-165.288's rafts: ENG-26f found 2-6's draft
  // row, once listed, asking for no wheel sheet, so its painted noria would pop in on the first frames)
  if (isGen2Stage(cfg) ? laysWheel(GEN2_STAGES[cfg.id].kit) : listed && laysWheel(listedStage(cfg.id)!.kit)) out.push('w2-wheel');
  // (and the calm, clean water he swims in, with his swim sheets: swim.ts)
  if (isGen2Stage(cfg) && W6_SWIM_STAGES.includes(cfg.id)) out.push('swim');
  // (hf-props, 2026-10-31: Worlds 1-7 on every stage but a lair or a secret: the world's new dressing sheet, and on an old-generator
  // stage of World 1, 2 or 5 the first dressing sheet too, artDress.ts dressSets)
  if (w <= 7 && DRESS_NEW_URLS[w] !== undefined && cfg.objectiveType !== 'boss_lair' && !cfg.secret) {
    if (!built && (w === 1 || w === 2 || w === 5)) out.push('dress');
    out.push(`dress:${w}`);
  }
  // Dot's perched poses: she perches in every stage (not her own flight, nor Meeca's stage, which has no Dot)
  out.push('perch');
  out.push(...everyStage(w));
  return out;
}

/** the painted pieces every stage shows (stageArt.ts): the shared sheet, the world's exit gate and, in Worlds 1, 3, 4 and 5, its pit water */
export function everyStage(w: number): string[] {
  const out = ['stage-art', `gate:${Math.max(1, Math.min(10, w))}`];
  if (PIT_WATER_WORLDS.includes(w)) out.push(`pit-water:${w}`);
  return out;
}
/** the worlds with painted pit water of their own (World 2 has its rivers, Worlds 6-10 the dirty water) */
export const PIT_WATER_WORLDS: readonly number[] = [1, 3, 4, 5];

/** a kit any of whose sections lays a water wheel (a piece placed `{ kind: 'wheel' }`: gen2/wheelLay.ts), in its pieces or a sub-block's
 *  versions, on either setting (as laysRafts reads a kit) */
function laysWheel(kit: (difficulty?: Difficulty) => WorldKit): boolean {
  return (['normal', 'easy'] as const).some((d) => kit(d).manifest.sections.some((s) =>
    [...s.pieces, ...(s.subBlocks ?? []).flatMap((b) => b.versions.flatMap((v) => v.pieces))].some((pc) => pc.place?.kind === 'wheel')));
}

/** a gen2 stage whose required room (its manifest's `required`) has a lever drawn in its world's own pictures (a lever spec's `looks`) */
function wheelRoom(id: string): boolean {
  const M = GEN2_STAGES[id]?.kit('normal').manifest;
  return (M?.required?.[id] ?? []).some((r) => !!M!.sections.find((s) => s.id === r.section)?.room?.pieces.some((pc) => pc.kind === 'lever' && !!pc.looks?.length));
}
