/**
 * stagePreload — load, decode and draw once the sheets a stage needs (stageSheets.ts) before it starts: while the world map shows the
 * stage picked, behind the stage-cleared card for the next stage in the same world, behind a world's story or a boss intro, and (for
 * what is still on its way) for a moment before the engine is made (App.tsx launchEngine).
 *
 * QA's control-test logs (2026-10-26) had a 472 ms freeze entering a World 3 stage ('after w3-props') and 376 ms entering 4-2 ('after
 * w4-props'), right as play began: the sheet arrived, and its first draw was the browser's real decode and upload of 10 to 20 MB.
 *
 * Memory (atlasLoader.ts): preloading a stage in another world counts as entering that world, so the last world's sheets are let go
 * first and two worlds' sheets are never held at once; only the one stage's sheets are asked for.
 */
import { W6_DECK_URL, w6DeckReady } from './w6Deck.ts';
import { w3CapsReady } from './w3CapsArt.ts';
import { W3CAPS_URL } from './w3CapsData.ts';
import { W17_URLS, w17Ready } from './w17Art.ts';
import { W19_URLS, w19Ready } from './w19Art.ts';
import { BUD_URLS, budArtLoad } from './budArt.ts';
import { KEEP_URLS, keepArtLoad } from './keepArt.ts';
import { VIEW_URLS, viewArtLoad } from './pieces/viewPiece.ts';
import { CRUMBLE_ART_URL, crumbleArtReady } from './crumbleArt.ts';
import { DRY_BOUGH_URL, dryBoughReady } from './dryBough.ts';
import { W7_FACE_URLS, w7FaceReady } from './w7FaceArt.ts';
import { w810FaceReady } from './w810FaceArt.ts';
import { FACE810_URL } from './w810FaceData.ts';
import { w8FungusReady } from './w8FungusArt.ts';
import { W8_FUNGUS_URL } from './w8FungusData.ts';
import { loadW8Decor } from './w8DecorArt.ts';
import { W8B_URL, W8C_A_URL, W8C_B_URL, W8GLOW_URL, W8VAR_URL } from './w8DecorData.ts';
import { W7_PUZZLE_URLS, w7PuzzleReady } from './w7PuzzleArt.ts';
import { SENTRY_URLS, sentryReady } from './sentrySprite.ts';
import { W7_CHAIRS_URL, w7ChairsReady } from './w7ChairsArt.ts';
import { W7_TEMPLE_URLS, w7TempleReady } from './w7TempleArt.ts';
import { enterWorld, pendingSheets, releaseSheets, warmSheets, whenSheetsReady } from './atlasLoader.ts';
import { wearSkin } from './sheetSkin.ts';
import { creatureAnimUrl, askedAnims, idleAnimUrls, warmCreatureAnims } from './creatureAnim.ts';
import { BACK_URL, DOT_BRIDGES_URL, DOT_PROPS_URL, dotPropsReady, warmDotSheets } from './dotFlightArt.ts';
import { DOT_ATLAS_URL } from './dotSprite.ts';
import { kitUrl, paintedKitEnabled, PROTO2_URL, PROTO3_URL, rockSheetReady, warmKit, warmProto2, warmProto3 } from './protoArt.ts';
import { rockSheetUrls } from './rockLooks.ts';
import { protoStageEnabled } from './protoStage.ts';
import { RIVER_LOOK, W2_PROPS_URL, riverArtReady, safeRiverArtReady } from './riverArt.ts';
import { W2_NEXT_URL, w2NextReady } from './w2NextArt.ts';
import { W3_PROPS_URL, w3ArtReady } from './w3Art.ts';
import { giantArtReady } from './giantArt.ts';
import { W39_URLS, warm39All } from './w39Art.ts';
import { friendsArtUrls, warmFriendsArt } from './friendsArt.ts';
import { GIANT_URLS } from './giantArtData.ts';
import { railArtReady, thornUrls } from './railArt.ts';
import { W2_MEND_URL, w2MendReady } from './w2Mend.ts';
import { W4_BELLIES_URL, W4_PROPS_URL, w4ArtReady, w4BelliesReady } from './w4Art.ts';
import { W4_GRIT_URL, w4GritReady } from './w4Grit.ts';
import { PETAL_SET_IDS, PETAL_SETS, petalsReady } from './petalSprites.ts';
import { W5_PROPS_URL, W5B_PROPS_URL, w5ArtReady, w5bArtReady } from './w5Art.ts';
import { KIT_ART_URL, kitArtReady } from './puzzleArt.ts';
import { NIGHT_ART_URL, nightArtReady } from './meecaNightArt.ts';
import { dropMoonflower, MOONFLOWER_URL, moonflowerReady } from './w5MoonArt.ts';
import { jennifurSpriteReady, MEECA_STANDARD_URL } from './jennifurSprite.ts';
import { MEECA_CARVE_URL } from './meecaCarveData.ts';
import { MEECA_BLANKET_URL } from './meecaBlanketData.ts';
import { warmMeecaArt } from './meecaArt.ts';
import { BACKDROP_WAIT_MS, backdropReady, stageUsesCanopy } from './paintedBackdrops.ts';
import { stageSheets } from './stageSheets.ts';
import { ALWAYS } from './stageManifest.ts';
import { loadPlain, plainUrls, warmPlain } from './plainSheets.ts';
import { SPRITES, warmSprites, idleSpriteUrls } from './spriteSheets.ts';
import { DOT_PERCH_URL, HUD_ATLAS_URL, hudArtReady, perchArtReady } from '../components/hud/painted.tsx';
import { warmBounce } from './bounceArt.ts';
import { BOUNCE_URL } from './bounceAtlasData.ts';
import { warmWaterSigns } from './waterSign.ts';
import { WATER_SIGN_URL } from './waterSignData.ts';
import { badWaterReady, currentBadWaterUrl, setBadWaterWorld } from './badWaterArt.ts';
import { W4_FALLS_URL, fallsArtReady } from './w4FallsArt.ts';
import { STILT_ART_URLS, stiltArtReady } from './w6StiltArt.ts';
import { W6_WHEEL_URLS, w6WheelsReady } from './w6WheelArt.ts';
import { w2WheelReady } from './wheelDraw.ts';
import { W2_WHEEL_URL } from './w2WheelData.ts';
import { CALM_WATER_URL, calmWaterReady } from './calmWaterArt.ts';
import { SWIM_ATLAS_URL, swimAtlasReady } from './heroSwim.ts';
import { DOT_STAGE_ID } from './extraStages.ts';
import { LEAVES_URL, warmLeaves } from './leafSprites.ts';
import { HERO_VINE_URL, warmHeroVine } from './heroVine.ts';
import { HERO_ROPE_URL, warmHeroRope } from './heroRope.ts';
import { ROPE_KIT_URL, warmRopeKit } from './ropeArt.ts';
import { BOSS_FX_URL, TOUCH_FX_URL, warmBossFx, warmTouchFx } from './bossFx.ts';
import { BOSS_ATK_URL, bossAtkReady } from './bossAtk.ts';
import { perfNote } from './perfLog.ts';
import { groundUrl, hasGround, warmGround } from './groundPaint.ts';
import { DRESS_URL, dressNewReady, dressNewUrl, dressReady } from './dressArt.ts';
import { DRESS_UNDER_URL, dressUnderReady } from './dressUnder.ts';
import { gateArtReady, gateUrl, pitWaterReady, pitWaterUrl, STAGE_ART_URL, stageArtReady } from './stageArt.ts';
import { W1_PIT_URLS, w1PitsReady } from './w1Pits.ts';
import { W1_CLUE_URL, W1_NEW_URL, w1ClueReady, w1NewReady } from './w1NewArt.ts';
import { W2_NEW_URL, w2NewReady } from './w2NewArt.ts';
import { W1_CUT_URL, w1CutReady } from './w1CutArt.ts';
import { VINE_SNAKE_URLS, vineSnakeArtReady } from './vineSnakeArt.ts';
import { LIVE_POST_URL, livePostReady } from './livePostArt.ts';
import { W1_CREEK_URL, W1_MUD_SPLASH_URL, w1CreekReady } from './w1Creek.ts';
import type { LevelConfig } from './types.ts';
import { humArtReady, humUrls, type HumPart } from './humArt.ts';

type Cfg = Pick<LevelConfig, 'id' | 'worldIndex' | 'objectiveType' | 'secret'>;

/** start the loads for these sheet keys; the addresses to wait for */
export function start(keys: readonly string[]): string[] {
  const urls: string[] = [];
  // (the painted ground goes with the stage's own kit: the highest kit asked for, World 1's only when it is the only one)
  const kits = keys.filter((k) => k.startsWith('kit:')).map((k) => Number(k.slice(4)));
  if (kits.length) {
    const gw = Math.max(...kits);
    if (hasGround(gw)) {
      warmGround(gw);
      urls.push(groundUrl(gw));
    }
  }
  for (const k of keys) {
    if (k.startsWith('kit:')) {
      const w = Number(k.slice(4));
      warmKit(w);
      urls.push(kitUrl(w));
      if (w === 6) { w6DeckReady(); urls.push(W6_DECK_URL); } // (its thin floors, w6Deck.ts)
    } else if (k === 'w2-props') {
      riverArtReady();
      urls.push(W2_PROPS_URL);
      w2MendReady(); // [ENG-W6MUD]
      urls.push(W2_MEND_URL);
      // (and the safe river's shallow strip: asked for only at its first draw, that frame drew the DEEP sheet, a dark-teal slab, the look
      // of a river that costs a life, at the first safe river of every stage; BUILD-24d, safeRiverPreload.test.ts)
      safeRiverArtReady();
      urls.push(RIVER_LOOK.safe.url);
    } else if (k === 'w3-props') {
      w3ArtReady();
      urls.push(W3_PROPS_URL);
    } else if (k === 'w4-props') {
      w4ArtReady();
      urls.push(W4_PROPS_URL);
      w4BelliesReady(); // [ENG-W6MUD]
      urls.push(W4_BELLIES_URL);
    } else if (k === 'w5-props') {
      w5ArtReady();
      urls.push(W5_PROPS_URL);
      // (and World 5's second sheet: the trolley, the soft beds, the hop props, the bare stumps; ART-W5PROPS, ENG-W5B)
      w5bArtReady();
      urls.push(W5B_PROPS_URL);
    } else if (k === 'kit-pieces') {
      kitArtReady();
      urls.push(KIT_ART_URL);
    } else if (k === 'dress') {
      dressReady();
      urls.push(DRESS_URL);
    } else if (k.startsWith('dress:')) {
      const w = Number(k.slice(6));
      const url = dressNewUrl(w);
      if (url) {
        dressNewReady(w);
        urls.push(url);
        if (w === 1) { dressUnderReady(); urls.push(DRESS_UNDER_URL); } // [ENG-W6MUD]
      }
    } else if (k === 'faces810') {
      w810FaceReady();
      urls.push(FACE810_URL);
    } else if (k.startsWith('hum-')) {
      const part = k.slice(4) as HumPart;
      humArtReady([part]);
      urls.push(...humUrls([part]));
    } else if (k === 'giant') {
      giantArtReady();
      urls.push(...GIANT_URLS);
    } else if (k === 'rail') {
      // (a roof-rail hunter's painted head, eyes, tip and body, railArt.ts: baked as they come in, no sprite sheet)
      railArtReady();
      urls.push(...thornUrls());
    } else if (k === 'w39') {
      // (3-9's painted creatures, w39Art.ts: the pangolin mum and her ball and pup, the salamander and its crack; baked as they come in)
      warm39All();
      urls.push(...W39_URLS);
    } else if (k === 'friends') {
      // (the parade's runners, the friends' chimney and the hall mouth, friendsArt.ts: on screen at the spawn, so loaded before it)
      warmFriendsArt();
      urls.push(...friendsArtUrls());
    } else if (k === 'w3-caps') {
      w3CapsReady();
      urls.push(W3CAPS_URL);
    } else if (k === 'w8-fungus') {
      w8FungusReady();
      urls.push(W8_FUNGUS_URL);
    } else if (k === 'w8-decor') {
      loadW8Decor();
      urls.push(W8B_URL, W8C_A_URL, W8C_B_URL, W8VAR_URL, W8GLOW_URL);
    } else if (k === 'water-signs') {
      warmWaterSigns();
      urls.push(WATER_SIGN_URL);
    } else if (k === 'bad-water') {
      badWaterReady();
      urls.push(currentBadWaterUrl());
    } else if (k === 'sentry') {
      sentryReady();
      urls.push(...SENTRY_URLS);
    } else if (k === 'chairs') {
      w7ChairsReady();
      urls.push(W7_CHAIRS_URL);
    } else if (k === 'crumble') {
      crumbleArtReady();
      w7FaceReady();
      w7PuzzleReady();
      w7TempleReady();
      urls.push(CRUMBLE_ART_URL, ...W7_FACE_URLS, ...W7_PUZZLE_URLS, ...W7_TEMPLE_URLS);
    } else if (k === 'w2-wheel') {
      w2WheelReady();
      urls.push(W2_WHEEL_URL);
    } else if (k === 'w6-wheels') {
      w6WheelsReady();
      urls.push(...W6_WHEEL_URLS);
    } else if (k === 'w6-stilt') {
      stiltArtReady();
      urls.push(...STILT_ART_URLS);
    } else if (k === 'swim') {
      calmWaterReady();
      swimAtlasReady();
      urls.push(CALM_WATER_URL, SWIM_ATLAS_URL);
    } else if (k === 'moonflower') {
      moonflowerReady();
      urls.push(MOONFLOWER_URL);
    } else if (k === 'meeca-night') {
      nightArtReady();
      urls.push(NIGHT_ART_URL);
    } else if (k === 'meeca') {
      jennifurSpriteReady();
      warmMeecaArt();
      urls.push(MEECA_STANDARD_URL, MEECA_CARVE_URL, MEECA_BLANKET_URL);
    } else if (k === 'w4-falls') {
      fallsArtReady();
      urls.push(W4_FALLS_URL);
    } else if (k === 'dot-props') {
      dotPropsReady();
      urls.push(DOT_PROPS_URL);
    } else if (k === 'dot') {
      warmDotSheets();
      urls.push(DOT_PROPS_URL, DOT_ATLAS_URL, DOT_BRIDGES_URL, ...Object.values(BACK_URL));
    } else if (k.startsWith('foe:')) {
      // a creature: its clip sheet (if it has one) and its painted poses (spriteSheets.ts)
      const n = k.slice(4);
      warmCreatureAnims([n]);
      const u = creatureAnimUrl(n);
      if (u) urls.push(u);
      urls.push(...warmSprites([n]));
    } else if (k === 'props2') {
      warmProto2();
      urls.push(PROTO2_URL);
    } else if (k === 'w2-next') {
      w2NextReady();
      urls.push(W2_NEXT_URL);
    } else if (k === 'props3') {
      warmProto3();
      urls.push(PROTO3_URL);
    } else if (k === 'perch') {
      perchArtReady();
      urls.push(DOT_PERCH_URL);
    } else if (k === 'stage-art') {
      stageArtReady();
      urls.push(STAGE_ART_URL);
    } else if (k.startsWith('gate:')) {
      const w = Number(k.slice(5));
      gateArtReady(w);
      urls.push(gateUrl(w));
    } else if (k.startsWith('pit-water:')) {
      const w = Number(k.slice(10));
      const u = pitWaterUrl(w);
      if (u) {
        pitWaterReady(w);
        urls.push(u);
      }
    } else if (k === 'pit-art:1') {
      w1PitsReady();
      urls.push(...W1_PIT_URLS);
    } else if (k === 'creek:1') {
      w1CreekReady();
      urls.push(W1_CREEK_URL, W1_MUD_SPLASH_URL);
    } else if (k === 'calm-water') {
      calmWaterReady();
      urls.push(CALM_WATER_URL);
    } else if (k === 'w1-cut') {
      w1CutReady();
      urls.push(W1_CUT_URL);
    } else if (k === 'live-post') {
      livePostReady();
      urls.push(LIVE_POST_URL);
    } else if (k === 'vine-snake') {
      vineSnakeArtReady();
      urls.push(...VINE_SNAKE_URLS);
    } else if (k === 'w17') {
      w17Ready();
      urls.push(...W17_URLS);
    } else if (k === 'w19') {
      w19Ready();
      urls.push(...W19_URLS);
    } else if (k === 'w4-43') {
      budArtLoad();
      urls.push(...BUD_URLS);
    } else if (k === 'w4-views') {
      viewArtLoad();
      urls.push(...VIEW_URLS);
    } else if (k === 'w4-48') {
      keepArtLoad();
      urls.push(...KEEP_URLS);
    } else if (k.startsWith('rocks:')) {
      const u = rockSheetUrls(Number(k.slice(6)));
      for (const url of u) rockSheetReady(url);
      urls.push(...u);
    } else if (k === 'w1-new') {
      w1NewReady();
      w1ClueReady();
      urls.push(W1_NEW_URL, W1_CLUE_URL);
    } else if (k === 'w2-new') {
      w2NewReady();
      urls.push(W2_NEW_URL);
    } else if (k === 'hud') {
      hudArtReady();
      urls.push(HUD_ATLAS_URL);
    } else if (k === 'boss-fx') {
      warmBossFx();
      urls.push(BOSS_FX_URL);
    } else if (k === 'boss-atk') {
      bossAtkReady();
      urls.push(BOSS_ATK_URL);
    } else if (k === 'dry-bough') {
      dryBoughReady();
      urls.push(DRY_BOUGH_URL);
    } else if (k === 'crumble-tile') {
      crumbleArtReady();
      urls.push(CRUMBLE_ART_URL);
    } else if (k === 'meeca-standard') {
      jennifurSpriteReady();
      urls.push(MEECA_STANDARD_URL);
    } else if (k === 'bounce') {
      warmBounce();
      urls.push(BOUNCE_URL);
    } else if (k === 'vine') {
      warmHeroVine();
      urls.push(HERO_VINE_URL);
    } else if (k === 'rope') {
      warmHeroRope();
      warmRopeKit();
      urls.push(HERO_ROPE_URL, ROPE_KIT_URL);
    } else if (k.startsWith('anim:')) {
      const n = k.slice(5);
      warmCreatureAnims([n]);
      const u = creatureAnimUrl(n);
      if (u) urls.push(u);
    }
  }
  return urls;
}

/** on for everyone; `?preload=0` in the address turns it off (to compare a stage's first seconds with and without it) */
export function preloadEnabled(): boolean {
  try {
    return !(typeof location !== 'undefined' && /[?&]preload=0\b/.test(location.search));
  } catch {
    return true;
  }
}

let pending: { id: string; done: Promise<void> } | null = null;

/**
 * Get the stage's sheets loaded and decoded, and draw each once on `canvas` (the game's own, which a menu covers) when it is ready.
 * Starting again for the same stage joins the one under way. Resolves when they are all in, or after `ms`. `live`: a stage is being
 * played now (a sheet that comes in after play began is left to play's own first draw, as before: nothing is drawn under live play).
 */
export function preloadStage(cfg: Cfg, canvas: HTMLCanvasElement | null, live: () => boolean = () => false, ms = 8000): Promise<void> {
  if (typeof Image === 'undefined' || !preloadEnabled()) return Promise.resolve();
  const id = cfg.id;
  if (pending?.id === id) return pending.done;
  // (a stage in another world: the last world's sheets go first, as starting the stage would do)
  enterWorld(cfg.worldIndex);
  if (!live()) wearSkin(cfg.id); // (sheetSkin.ts; under live play the ground he stands on keeps its own)
  // (the dirty water's sheet is the world's own from World 8 on: badWaterArt.ts)
  if (cfg.worldIndex >= 6) setBadWaterWorld(cfg.worldIndex);
  // (and what every stage shows: stageManifest.ts; the rest of a stage's built contents are got in once it is built, stageReady.ts)
  const keys = [...new Set([...stageSheets(cfg, { hand: protoStageEnabled(), paint: paintedKitEnabled() }), ...(cfg.id === DOT_STAGE_ID ? [] : ALWAYS)])];
  const urls = start(keys);
  const plains = plainUrls(keys);
  const plainDone = loadPlain(plains);
  // (and two small sheets nearly every stage draws: the falling leaves, and Pokey hanging from a liana; QA's 'blank wait leaves-atlas'
  // a second into a stage, 'wait hero-vine' at the first swing)
  if (cfg.id !== DOT_STAGE_ID) {
    if (warmLeaves()) urls.push(LEAVES_URL);
    warmHeroVine();
    urls.push(HERO_VINE_URL);
    // (and Pokey on a shimmy rope with the painted rope: two small sheets, asked for like the liana one, since which stages hang a
    // rope is only known once the stage is built)
    warmHeroRope();
    warmRopeKit();
    urls.push(HERO_ROPE_URL, ROPE_KIT_URL);
    // (and the painted grit every stage's crumbling ledges and breaking pillars throw: small, and asked for everywhere)
    w4GritReady();
    urls.push(W4_GRIT_URL);
  }
  // (the painted touches: every stage's dust puffs, hit sparks, splashes and feathers, and the wind. The bosses' own two sheets, 750 KB, are asked for
  //  once the stage is built and holds what draws them: stageManifest.ts 'boss-fx', 'boss-atk')
  warmTouchFx();
  urls.push(TOUCH_FX_URL);
  // (the painted petals, every set: Worlds 2 and 5's weather and petals, and the petals blown about in Dot's flight too; a world's look
  //  may name its own set, scenery.ts Look.petals, and the sets are small)
  for (const set of PETAL_SET_IDS) {
    petalsReady(set);
    urls.push(PETAL_SETS[set].url);
  }
  // (the stage's painted backdrop too: World 5's light changes stage to stage, so its strips are a fresh set to decode; and the canopy
  // strips of a stage played up in the trees, which used to load on first use and pop in a second time)
  void backdropReady(cfg.worldIndex, cfg.id, stageUsesCanopy(cfg));
  const t0 = performance.now();
  const ctx = canvas?.getContext('2d', { alpha: false }) ?? null;
  const done = Promise.all([whenSheetsReady(urls, ms), Promise.race([plainDone, new Promise<void>((r) => setTimeout(r, ms))])]).then(([n]) => {
    const drawn = live() || !ctx ? 0 : warmSheets(urls, ctx) + warmPlain(plains, ctx);
    perfNote(`preloaded ${cfg.id}: ${n}/${urls.length} sheets ready, ${drawn} drawn once, ${Math.round(performance.now() - t0)} ms`);
  });
  const mine = { id, done };
  pending = mine;
  void done.then(() => {
    if (pending === mine) pending = null;
  });
  return done;
}

/** the stage whose animals are held, and the last one's (its own, by name) */
let animalsOf = '';
let animalsHere: ReadonlySet<string> = new Set();
/**
 * A stage is up (stageReady.ts, its first frame drawn under the card): the sheets of animals neither it nor the stage before it uses go. They used to stay until the
 * world changed: by the ninth stage of World 5 about 190 MB of animals that stage never shows. Kept: those its plan or its built contents
 * name (`keys`), and any asked for since it was made. The last stage's stay one stage longer: going back and forth between two neighbours
 * loads nothing (World 5's took twice as long to open without it). The same stage started again lets nothing go, so a retry loads nothing.
 */
export function letAnimalsGo(cfg: Cfg, keys: readonly string[]): number {
  if (cfg.id === animalsOf) return 0;
  animalsOf = cfg.id;
  // (and the moonflower's sheet, once a stage has none: 4.6 MB)
  if (!keys.includes('moonflower')) dropMoonflower();
  const plan = stageSheets(cfg, { hand: protoStageEnabled(), paint: paintedKitEnabled() });
  const keep = new Set([...plan, ...keys].filter((k) => k.startsWith('foe:')).map((k) => k.slice(4)));
  const here = new Set([...keep, ...askedAnims()]), both = new Set([...here, ...animalsHere, ...askedAnims(1)]);
  animalsHere = here;
  // (and one that only the last stage, or the story after it, asked for and that never came: nothing here waits for it. 7-5's story asks for Flicker, 1.6 MB, and 7-6's title card stood for him: DIRECT-63, 12-24)
  const coming = new Set(pendingSheets());
  return releaseSheets([...idleAnimUrls(both), ...idleSpriteUrls(both), ...idleAnimUrls(here).filter((u) => coming.has(u))]);
}

/**
 * The engine is about to be made for this stage: whatever of its sheets is still on its way gets up to `ms` more (behind the stage's
 * name card, before the first frame), then each is drawn once. Most of the time they arrived behind the menu and this is at once.
 * The stage's painted backdrop (and canopy) gets up to `backMs`: a stage that opened on the stand-in sky and had its painting pop in a
 * moment later was the first thing a player saw (polish report VI-3). Whatever is still later than that fades in (scenery.ts).
 */
export function readyToStart(cfg: Cfg, canvas: HTMLCanvasElement | null, live: () => boolean, ms = 900, backMs = BACKDROP_WAIT_MS): Promise<void> {
  if (typeof Image === 'undefined' || !preloadEnabled()) return Promise.resolve();
  let started = false;
  const wait = (p: Promise<void>, t: number) => Promise.race([p, new Promise<void>((r) => setTimeout(r, t))]);
  return Promise.all([
    wait(preloadStage(cfg, canvas, () => started || live()), ms),
    wait(backdropReady(cfg.worldIndex, cfg.id, stageUsesCanopy(cfg)), backMs),
  ]).then(() => {
    started = true;
  });
}
