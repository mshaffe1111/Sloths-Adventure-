/**
 * stageReady — the last step before a stage's first frame: with the engine made (the stage built) and its title card still covering the
 * screen, every sheet the stage can draw is loaded, decoded, handed to the graphics and (a creature's clips) baked, so nothing loads,
 * decodes or bakes in the middle of play (PERFORMANCE-RULES.md §2.12, §3.3).
 *
 * QA's control-test runs (2026-10-30): every run froze right after 'hud-atlas' and 'crumble' finished loading (127-761 ms); 'props2', the
 * eagle's, the turtle's and four golden snake sheets arrived mid-run with freezes of 279-730 ms; and the old OnePlus took 2-2.5 s over
 * its first frame. The sheets came from three places the earlier preloads missed:
 *   - what the built stage holds that its config could not say (stageManifest.ts builtStageKeys);
 *   - what the first frame itself asks for (a module whose sheet loads the first time something draws it): one frame is drawn here,
 *     under the card, and every sheet it asked for is waited for (atlasLoader.ts pendingSheets);
 *   - sheets a module loads as a plain picture, not through atlasLoader (Pokey's moving clips, the keepsake pickups): loaded and drawn
 *     once here by their address, which the browser shares with the module's own copy.
 * Then each is drawn once (a few pixels, 1:1, as atlasLoader.ts warmSheets does), and one more frame is drawn so the creatures on screen
 * bake their clips at the size they are really drawn (creatureAnim.ts).
 */
import { cutW3Ferns } from './w3Art.ts';
import { warmSnail } from './findArt.ts';
import { pendingSheets, unwarmedSheets, warmSheets, whenSheetsReady } from './atlasLoader.ts';
import { drawPaintedCardBoss } from './bossArt.ts';
import { stampSceneryFits, unseenFrame, warmScenery } from './scenery.ts';
import { warmStageArt } from './stageArt.ts';
import { warmBadWater } from './badWaterArt.ts';
import { creatureAnimsReady, settleCreatureBakes } from './creatureAnim.ts';
import { settleSheetBakes, warmSheetMips } from './sheetBake.ts';
import { warmFxCuts } from './bossFx.ts';
import { hourDone } from './skyHours.ts';
import { releaseDecorPics, settleDecorBakes } from './envKit.ts';
import { loadPlain, plainUrls, warmPlain } from './plainSheets.ts';
import { letAsidesGo } from './stripAside.ts';
import { lightByOf, lightPlace, lightStem, newLight, type LightStop } from './w5LightRow.ts';
import { barkAt } from './w5LightLook.ts';
import { warmBoughMoss } from './w5NightWood.ts';
import { warmCarving } from './w5Look.ts';
import type { Carving } from './w5Kit.ts';
import { backdropReady, backdropStem, firstViewStands, setsReady, revealSet, stageUsesCanopy } from './paintedBackdrops.ts';
import { perfNote } from './perfLog.ts';
import { warmGroundKinds } from './terrain.ts';
import { picturesIn } from './pictureHold.ts';
import { warmEnds, warmLooseEnd } from './protoArt.ts';
import { builtStageKeys, revealOf, type BuiltStage, type RevealStrips } from './stageManifest.ts';
import { readyInvDress } from './art/invDress.ts';
import { letAnimalsGo, preloadEnabled, start } from './stagePreload.ts';
import type { LevelConfig, Platform } from './types.ts';

/** what stageReady needs of the engine (GameEngine): its built stage, where it draws, and drawing one frame (never while it plays) */
export interface ReadyEngine {
  render(): void;
  builtStage(): BuiltStage;
  viewNow(): { x: number; y: number; vw: number; vh: number; k: number };
  /** the device scale at each lighter quality step still to come (engine.ts) */
  stepKs(): number[];
  /** its pieces make what they draw from */
  settlePieces?(): void;
  /** ... and what is too much for one go, a piece at a time: true while there is more */
  settleNext?(): boolean;
}

/**
 * how long after a stage is picked its sheets may hold the title card (ms): the card opens by itself only at VEIL_LIMIT_MS (ScreenVeil.tsx), and a
 * first visit on a slow connection is the only time this is reached (the offline cache has every sheet after that)
 */
export const READY_MS = 6500;
/** the most the card waits past that for the files of the first view's painted forest (ms); a phone with no line at all opens on the drawn layers */
export const FOREST_MS = 4000;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, Math.max(0, ms)));
/** `n` animation frames (or `ms`, whichever first: a hidden tab gets none) */
function nextFrames(n: number, ms: number): Promise<void> {
  if (typeof requestAnimationFrame !== 'function') return Promise.resolve();
  return Promise.race([
    new Promise<void>((r) => {
      const step = () => (--n <= 0 ? r() : requestAnimationFrame(step));
      requestAnimationFrame(step);
    }),
    sleep(ms),
  ]);
}

/**
 * Get the built stage's sheets in before its first frame. `engine` has built it; `canvas` is the game's own (the title card
 * covers it); `live` says the stage is already being played (then nothing is drawn); resolves by `deadline` (performance.now()) at the
 * latest, whatever is still on its way then arriving during play as before (sheetWarm.ts ArrivalWarm draws each the frame it lands).
 */
export async function readyBuiltStage(
  cfg: Pick<LevelConfig, 'id' | 'worldIndex' | 'objectiveType' | 'secret'>,
  engine: ReadyEngine,
  canvas: HTMLCanvasElement | null,
  live: () => boolean,
  deadline: number,
): Promise<void> {
  // (the last stage's ground-plant pictures go; this stage's are painted from its frames below)
  releaseDecorPics();
  if (typeof Image === 'undefined' || !preloadEnabled()) return;
  const t0 = performance.now();
  const ctx = canvas?.getContext('2d', { alpha: false }) ?? null;
  const stage = engine.builtStage();
  const keys = builtStageKeys(stage);
  const urls = start(keys);
  const plains = plainUrls(keys);
  const plainDone = loadPlain(plains);
  // (and the strips it reveals at its top, 6-8's crown: World 7's, decoded on their own, paintedBackdrops.ts)
  const reveal = revealOf(stage);
  const w5 = (stage.proto as { w5?: { light?: LightStop[]; lightFoot?: number; carvings?: Carving[] } } | null | undefined)?.w5;
  // (ENG-LIGHT: a level whose light passes by his x: the backdrop it opens in, and the next one's where a turn is near, in place of the
  //  stage's own: w5LightRow.ts HOLD)
  const light = lightSets(stage, engine);
  const back = Promise.all([stage.ownLight ? null : light ? setsReady(light) : backdropReady(cfg.worldIndex, cfg.id, stageUsesCanopy(cfg)), reveal ? revealReady(reveal, deadline) : null]);
  const left = () => deadline - performance.now();
  // the first frame, drawn here under the card: whatever it asks for starts loading now (a boss and its lair, a sheet a module loads
  // the first time something draws it), and everything asked for so far is waited for
  const frame = () => {
    try {
      engine.render();
    } catch {
      /* a frame that cannot draw yet: play's own first frame will */
    }
  };
  // (until the backdrop is cut to size below, each without its full-size strips)
  const early = () => unseenFrame(frame);
  const waitAll = (extra: readonly string[]) =>
    Promise.race([Promise.all([whenSheetsReady([...new Set([...extra, ...pendingSheets()])], Math.max(0, left())), plainDone, back]), sleep(left())]);
  // (a boss's painted sheet: a still of it drawn into a scratch pixel starts it, wherever on the stage it first shows)
  for (const k of keys) if (k.startsWith('boss:')) askBoss(Number(k.slice(5)));
  // (the snail of the garden path, where the stage has him: his picture is his own, findArt.ts)
  warmSnail(stage as Parameters<typeof warmSnail>[0]);
  // (the inventory pieces its data places as dressing: resolved against its world's inventory, each picture asked for, so the wait
  // below holds them too: art/invDress.ts)
  const inv = (stage.proto as { invDress?: Parameters<typeof readyInvDress>[0] } | null | undefined)?.invDress;
  if (inv?.length) await Promise.race([readyInvDress(inv, cfg.worldIndex), sleep(left())]);
  early();
  letAnimalsGo(cfg, keys);
  await waitAll(urls);
  // (the time is up on a slow phone: the first view's forest stands all the same, or is waited for while its files are still coming)
  if (!live() && !stage.ownLight) await firstViewStands(light?.[0] ?? backdropStem(cfg.worldIndex, cfg.id), FOREST_MS);
  // (and no figure opens as its plain stand-in: past the deadline too, as long as its picture is on its way: pictureHold.ts; what came so late still gets its first draw under the card)
  await picturesIn(early, live);
  deadline = Math.max(deadline, performance.now() + 1500);
  // each creature's clips baked (a clip sheet bakes as it arrives: this is a last check, for one still on its way), then shrunk to the
  // size the last stage's draws showed it needs: in play a bake only ever grows (creatureAnim.ts)
  const foes = keys.filter((k) => k.startsWith('foe:')).map((k) => k.slice(4));
  while (!creatureAnimsReady(foes) && left() > 0 && !live()) await sleep(Math.min(50, left()));
  if (live() || !ctx) return;
  settleCreatureBakes();
  // each sheet drawn once, a few pixels at its own size: its real decode and upload happen now, not on its first frame of play (up to
  // the deadline: one left over is drawn by play's first use of it, as before)
  let drawn = warm(ctx, plains, deadline);
  if (reveal) drawn += warmReveal(reveal, ctx);
  fitScenery(cfg.worldIndex, engine);
  // (each fit stamped once on the game's canvas: its upload now, not on the frame it is first drawn, a quality step's included)
  const fitMB = ctx ? Math.round(stampSceneryFits(ctx) / 1e5) / 10 : 0;
  // (every strip is cut at every size it will be drawn at: the copies they were cut from go, stripAside.ts)
  letAsidesGo();
  // (the checkpoint flags and the pit water, and World 6-10's dirty water, baked at this view's scale and stamped once: stageArt.ts,
  // badWaterArt.ts; each skips a sheet not in yet)
  const k = engine.viewNow().k;
  warmStageArt(cfg.worldIndex, k, ctx);
  // (ENG-LIGHT: and Meeca's carved trunks, each in the light it stands in)
  for (const c of w5?.carvings ?? []) warmCarving(ctx, c, barkAt(w5!.light, lightPlace(w5!, c.x, c.trunk?.ground ?? c.y)));
  if (w5?.light) warmBoughMoss(stage.platforms as readonly Platform[], w5.light);
  if (keys.includes('bad-water')) warmBadWater(k, ctx);
  // (the ferns he hides in, cut from their sheet: a sheet drawn once in a level is unpacked again when he gets there: w3Art.ts, REL-51)
  if (stage.proto?.bushes?.some((b) => b.kind === 'grotto')) cutW3Ferns();
  // (the particles' pieces, each cut from the effects sheet into its own canvas and handed to the graphics now: every stage draws dust and
  // sparks, and drawn from the whole sheet they cost every frame there was one: bossFx.ts warmFxCuts, ENG-SPIRE2 job 1)
  const fx = warmFxCuts(ctx);
  // and one more frame: the creatures and pieces on screen draw from their sheets (a clip sheet bakes itself at the size it is drawn),
  // and whatever that frame asks for besides (a creature's clips once its poses are in) is got in and drawn once too
  frame();
  if (pendingSheets().length && left() > 0 && !live()) {
    await waitAll([]);
    if (live()) return;
    drawn += warm(ctx, plains, deadline);
  }
  await picturesIn(frame, live);
  // (the painted sprites drawn through sheetBake.ts bake their sheets at the size the frames above drew them at: only here, never in play)
  if (!live()) settleSheetBakes();
  // (and their mipmaps built, for the quality steps' smaller draws: sheetBake.ts warmSheetMips)
  const mips = !live() && ctx ? warmSheetMips(ctx) : 0;
  // (and the ground plants those frames met become pictures, stamped from the first frame of play: envKit.ts)
  if (!live()) settleDecorBakes();
  // (and the stage's pieces theirs: open water's gray with its trees, StagePiece.settle; then the hour's scratch is let go, skyHours.ts)
  if (!live()) { engine.settlePieces?.(); hourDone(); }
  // (what a piece asked for only now is waited for as the rest was: 7-8's evening light came onto its stones after the card had gone; ENG-STEPFOOT)
  await picturesIn(frame, live);
  while (!live() && engine.settleNext?.()) await sleep(0);
  if (!live()) warmEnds(stage.platforms as readonly Platform[]);
  if (!live() && (stage.vines as ReadonlyArray<{ vineType?: string }> | undefined)?.some((v) => v.vineType === 'swing_liana')) warmLooseEnd(); // (ENG-W6STROKE)
  // (and the earth of the blocks further on, a kind at a time: terrain.ts)
  for (const make of warmGroundKinds(ctx)) {
    if (live() || left() <= 0) break;
    make();
    await sleep(0);
  }
  // and the first frame of play drawn once more, still under the card, from everything just baked and fitted: the sprite copies, the
  // fitted backdrop strips and the plant pictures are new canvases, and the first draw of each is the browser's upload of it. Left to
  // play, that upload was the first frame: 1.2-1.9 s of frozen first frame entering 1-1 and 8-1 on a slow CPU (warmup-5m, 2026-11-01).
  // Two animation frames let the browser carry that work out (it does it as the frame is shown, behind the card), not on play's first.
  // (past the deadline too: on a phone slow enough to miss it, this frame costs the same here as it would frozen at the start of play)
  if (!live()) {
    frame();
    await nextFrames(2, 1500);
  }
  const late = pendingSheets();
  const line = `ready ${cfg.id}: ${keys.length} keys, ${drawn} sheets drawn once, backdrop fits ${fitMB} MB, ${mips} sheets' mipmaps, fx cuts ${fx.n} (${Math.round(fx.bytes / 1024)} KB), ${late.length} still loading, ${Math.round(performance.now() - t0)} ms`;
  perfNote(line);
  // (the dev server's console too, for the headless checks)
  if (import.meta.env?.DEV) console.info(line);
}

/** the strip sets a level with a light row opens on (null: a level with none) */
function lightSets(stage: BuiltStage, engine: ReadyEngine): string[] | null {
  const w = (stage.proto as { w5?: { light?: LightStop[]; lightFoot?: number } } | null | undefined)?.w5, row = w?.light, by = w && lightByOf(w);
  if (!row) return null;
  // (by height he starts at the foot: its stops are measured from the spawn's floor)
  const v = engine.viewNow(), { pair, two } = newLight(row, by ? 0 : stage.spawnX ?? 0, { camX: v.x, vw: v.vw }, by);
  return row.slice(pair, pair + (two ? 2 : 1)).map((q) => lightStem(q.mood, by));
}

/**
 * The painted backdrop strips resampled once at the size this screen draws them (scenery.ts warmScenery): after the scene seed is
 * rolled (the engine's constructor) and the backdrop has decoded (the wait above), so no frame of play makes a fit.
 */
function fitScenery(world: number, engine: ReadyEngine) {
  const v = engine.viewNow();
  // (upright, the strips are drawn at the height sideways uses for the same width of world: engine.ts WORLD_VIEW_H 540 over
  // PORTRAIT_VIEW_W 440)
  const stripVh = v.vh > v.vw ? (540 * v.vw) / 440 : v.vh;
  // (and at each lighter quality step the frame governor may take: a step mid-play was a 130 ms re-fit, every time an old phone stepped
  // down. Fitted after this step's, so this step's stays newest of the three a strip keeps: warmup-5m, 2026-11-01)
  for (const k of [...engine.stepKs()].reverse()) warmScenery(world, v.x, v.y, v.vw, v.vh, k, stripVh);
  warmScenery(world, v.x, v.y, v.vw, v.vh, v.k, stripVh);
}

/** the revealed strips decoded (revealSet starts them and is null until they are in), or `deadline` */
async function revealReady(r: RevealStrips, deadline: number): Promise<void> {
  while (!revealSet(r) && performance.now() < deadline) await sleep(50);
}
/** each revealed strip drawn once, a few pixels 1:1, as the rest; how many */
function warmReveal(r: RevealStrips, ctx: CanvasRenderingContext2D): number {
  const set = revealSet(r);
  if (!set) return 0;
  let n = 0;
  for (const im of [set.far, set.mid, set.near, set.sky]) {
    if (!im) continue;
    try {
      ctx.drawImage(im, 0, 0, 4, 4, 0, 0, 4, 4);
      ctx.clearRect(0, 0, 4, 4);
      n++;
    } catch {
      /* play draws it as before */
    }
  }
  return n;
}

let scratch: CanvasRenderingContext2D | null = null;
function askBoss(world: number) {
  if (typeof document === 'undefined') return;
  if (!scratch) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    scratch = cv.getContext('2d');
  }
  if (scratch) drawPaintedCardBoss(scratch, world, false, false);
}

/** draw each loaded sheet once that has not been yet, until just after `deadline`; how many */
function warm(ctx: CanvasRenderingContext2D, plains: readonly string[], deadline: number): number {
  // (a second past the waiting's own deadline: so a slow phone's start is not held for long)
  const until = deadline + 1000;
  let n = 0;
  for (const u of unwarmedSheets()) {
    if (performance.now() > until) return n;
    n += warmSheets([u], ctx);
  }
  for (const u of plains) {
    if (performance.now() > until) return n;
    n += warmPlain([u], ctx);
  }
  return n;
}
