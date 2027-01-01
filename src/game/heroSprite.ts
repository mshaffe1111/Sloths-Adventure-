/**
 * Painted hero. Draws Pokey from his painted sheets (heroStandard.ts, his clips, his rope, vine and swim pictures) instead of the code-drawn rig.
 * The older pose atlas and the action studies, which stood behind them and had drawn nothing since, went on 1-1 (ENG-W6A, the lead).
 *
 * It is a switch, not a replacement: `?hero=sprite` or `?hero=classic` in the address picks one for that session,
 * and `localStorage.sloth_hero = 'sprite'` keeps it. With nothing set, DEFAULT_SPRITE_HERO decides.
 * It returns false while his sheet is still loading,
 * and the caller then draws the classic hero, so the game never shows nothing.
 */
import { standardAtlas, stdFrame, stdPick, stdStill, warmStandardAtlas, type StdChoice } from './heroStandard.ts';
import { STD_STAND_H, type StdFrame } from './heroStandardData.ts';
import { polishEnabled, shadowOnTop } from './polish.ts';
import type { PlayerState } from './types.ts';
import { drawAuras } from './miloVariants.ts';
import { HeroEvents, PUFF_LIFE } from './heroEvents.ts';
import { drawFx, fxFrame } from './bossFx.ts';
import { makeTintedCanvas, type Coat } from './heroTint.ts';
import { rimFor, rimOn } from './heroRim.ts';
import { clipPick, heroClipsAreLive, heroClipsLive, pairSway, yawnFrame } from './heroClips.ts';
import type { HeldSheet } from './heldSheet.ts';
import { drawVineHang } from './heroVine.ts';
import { drawSwimHero } from './heroSwim.ts';
import { drawRopeHang } from './heroRope.ts';
import { heroBlinkAlpha } from './heroBlink.ts';
import { drawSheet } from './sheetBake.ts';

export const DEFAULT_SPRITE_HERO = true;
/** how tall the standing hero is drawn, in world units: the classic hero is about 66 */
export const HERO_UNITS = 66;
/** how much bigger than the classic hero the painted one is drawn (the painted hero has smaller proportions of head) */
export const HERO_SPRITE_SCALE = 1.35;

let enabled: boolean | null = null;
export function heroSpriteEnabled(): boolean {
  if (enabled !== null) return enabled;
  let v = DEFAULT_SPRITE_HERO;
  try {
    const q = new URLSearchParams(location.search).get('hero');
    if (q === 'sprite') v = true;
    else if (q === 'classic') v = false;
    else if (localStorage.getItem('sloth_hero') === 'sprite') v = true;
  } catch {
    /* no window or storage: keep the default */
  }
  enabled = v;
  return v;
}

// the reward coat Pokey wears (made once from the painted sheet, then reused). Each recoloured sheet is a full-size canvas (about 97 MB
// for all of his sheets in one coat), and a canvas cannot be thrown away by the browser the way a picture can, so a coat he is no
// longer wearing has its copies let go at once.
let coat: Coat = 'none';
export function setHeroCoat(c: Coat) {
  if (c === coat) return;
  coat = c;
  const free = (per: Partial<Record<Coat, HTMLCanvasElement | null>>) => {
    for (const k of Object.keys(per) as Coat[]) {
      if (k === c) continue;
      const cv = per[k];
      if (cv) cv.width = cv.height = 0; // frees its pixels now, not whenever the canvas is collected
      delete per[k];
    }
  };
  free(stdTinted);
  for (const per of otherTinted.values()) free(per);
}

/** start fetching the painted hero early (title screen), so the first stage never begins in vector art */
export function warmHeroAtlas() {
  if (heroSpriteEnabled()) warmStandardAtlas();
}

// the standard hero's atlas in the reward coat (made once per coat)
const stdTinted: Partial<Record<Coat, HTMLCanvasElement | null>> = {};
export function stdSheet(img: HeldSheet): CanvasImageSource {
  if (coat === 'none') return img;
  if (stdTinted[coat] === undefined) stdTinted[coat] = makeTintedCanvas(img, coat);
  return stdTinted[coat] ?? img;
}
// (a Map, not a WeakMap, so a change of coat can reach every copy; the sheets it is keyed by are the hero's own, kept for good anyway)
const otherTinted = new Map<HeldSheet, Partial<Record<Coat, HTMLCanvasElement | null>>>();
/** any other sheet of the hero's art (the cutscene poses, heroStory.ts) in the reward coat he is wearing, made once per coat */
export function heroCoatSheet(img: HeldSheet): CanvasImageSource {
  if (coat === 'none') return img;
  let per = otherTinted.get(img);
  if (!per) otherTinted.set(img, (per = {}));
  if (per[coat] === undefined) per[coat] = makeTintedCanvas(img, coat);
  return per[coat] ?? img;
}
/** world units per pixel of the standard hero's frames: its standing frame is 66 x 1.35 tall */
const STD_K = (HERO_UNITS * HERO_SPRITE_SCALE) / STD_STAND_H;
/** the rim of light is about 2.4 world units wide, in sheet pixels */
const STD_RIM_R = Math.max(4, Math.round(2.4 / STD_K));

/** the face portraits, for the HUD and dialogue (null until the atlas has loaded) */
export function heroFace(ctx: CanvasRenderingContext2D, name: string, x: number, y: number, size: number): boolean {
  if (!heroSpriteEnabled()) return false;
  const st = stdStill(name);
  if (!st) return false;
  ctx.imageSmoothingQuality = 'high';
  drawSheet(ctx, stdSheet(st.img), st.f.x, st.f.y, st.f.w, st.f.h, x, y, size, size);
  return true;
}

/**
 * one named painted pose with its feet at the origin, facing right, for the story scenes (the player's own state machine picks
 * poses in the game; a cutscene names the pose it wants). `shadow` draws the soft ground shadow. False until the atlas has loaded.
 */
export function heroStill(ctx: CanvasRenderingContext2D, name: string, shadow = true): boolean {
  if (!heroSpriteEnabled()) return false;
  const st = stdStill(name);
  if (!st) return false;
  const f = st.f, k = STD_K;
  if (shadow) {
    ctx.fillStyle = 'rgba(15,23,42,0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * HERO_SPRITE_SCALE * 1.05, 5.5 * HERO_SPRITE_SCALE * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  drawSheet(ctx, stdSheet(st.img), f.x, f.y, f.w, f.h, -f.ax * k, -f.ay * k, f.w * k, f.h * k);
  return true;
}

// short-lived poses that are triggered by a change of state rather than a flag on the player (see heroEvents.ts)
let events = new HeroEvents();

const TAU = Math.PI * 2;
/** the fall lean: a little back while rising with his arms up, tipping forward into the fall */
export function airLean(vy: number): number {
  return Math.max(-0.1, Math.min(0.22, vy / 1500));
}
/**
 * the double jump as ONE clean flip: launch, tuck, unfurl. The engine spins `somersaultAngle` on for as long as he is airborne
 * (a second turn, then a snap to upright on landing); the painted hero turns once, eased, and is upright for the rest of the fall.
 * Returns how far through the flip he is (0..1) and the angle to draw.
 */
export function flipPose(somersaultAngle: number): { u: number; angle: number } {
  const u = Math.min(1, Math.abs(somersaultAngle) / TAU);
  const eased = u * u * (3 - 2 * u);
  return { u, angle: Math.sign(somersaultAngle || 1) * TAU * eased };
}
// a flip cut short by touching down is not snapped upright: what is left of the turn eases out over a moment
const FLIP_EASE_OUT = 0.12;
let flipLeft = 0;
let flipLeftAt = 0;
/** the shortest way back to upright from an angle */
function toUpright(a: number): number {
  const m = ((a % TAU) + TAU) % TAU;
  return m > Math.PI ? m - TAU : m;
}

/** the two puffs of dust a skid kicks up (AN-13), the painted dust of his jumps and landings, behind him and drifting the way he slid */
function drawSkidPuffs(ctx: CanvasRenderingContext2D, time: number) {
  for (const f of events.puffs) {
    const age = time - f.t0;
    if (age < 0 || age >= PUFF_LIFE) continue;
    const u = age / PUFF_LIFE;
    // small and soft, lifting off the ground as it thins, so it reads as dust kicked up and never as a stone on the path
    drawFx(ctx, fxFrame('dust', Math.min(0.99, 0.25 + u * 0.75)), f.x + f.dir * 80 * age, f.y + 2 - 26 * age, 20 + 16 * u, { ay: 0.9, alpha: Math.min(1, (1 - u) * 2.5) * 0.6, flipX: f.dir < 0 });
  }
}

/** returns true if it drew the hero */
/**
 * Pokey with the jar of light in his paws (jarHero.ts; a level that lends it to him sets it): for each standard pose he can carry
 * it in, the jar frame drawn in its place (jarHero.ts POKEY_JAR_FRAMES); undefined: the standard frame. null: the plain hero.
 */
/** `over` (ENG-W6HERD, 3-10's light): what else he has in his paws, painted on him as he is drawn, turned and squeezed as he is: the frame, its top left corner and its scale, his feet at the origin and looking right */
type JarHero = { img: HTMLImageElement; frame: (name: string) => StdFrame | undefined; over?: (ctx: CanvasRenderingContext2D, f: StdFrame, dx: number, dy: number, k: number) => void };
let jarHero: JarHero | null = null;
export function setJarHero(h: JarHero | null): void {
  jarHero = h;
}

export function drawHeroSprite(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): boolean {
  if (!heroSpriteEnabled()) return false;
  events.track(p, time, !!(p.climbing || p.hanging || p.isVineSwinging || p.ducking || p.punching || p.kicking || p.downed));
  if (events.puffs.length) drawSkidPuffs(ctx, time);
  // swimming in calm water: Matt's swim sheets (heroSwim.ts)
  if (p.swim && drawSwimHero(ctx, p, time)) return true;
  // holding a vine: Matt's vine-swing pictures, his hands round the real liana (heroVine.ts)
  if (p.isVineSwinging && drawVineHang(ctx, p, 1, time)) return true;
  // hanging from a bloom's stem, a piece holds him there (dreamPiece.ts)
  if (p.grips !== undefined && p.yawns !== undefined) { const y = yawnFrame(p.yawns); if (y && drawStandard(ctx, p, time, { name: y.name, bob: 0 }, y.img, y.f, y.k)) return true; }
  if (p.grips !== undefined && drawVineHang(ctx, { ...p, swingAngle: p.grips, swingAngularVelocity: 0 }, 1, time)) return true;
  // on a shimmy rope: Matt's hand-over-hand pictures, his paws round the painted rope (heroRope.ts)
  if (p.hanging && drawRopeHang(ctx, p, time, events.ropeTravel)) return true;
  // the standard hero (heroStandard.ts), when switched on and loaded, draws every pose it has a frame for
  const stdImg = standardAtlas();
  // a moving clip (heroClips.ts, test): when one fits this moment it draws in the standard hero's place
  const ch = stdImg ? stdPick(p, time, events) : null;
  // (with the jar no idle clip plays: they have empty paws; the turn and the skid are painted frames of their own: for their moment
  // they take the place of the redrawn run, AN-13)
  const clip = stdImg && !jarHero && !(ch && (ch.name === 'turn' || ch.name === 'skid')) ? clipPick(p, time, events) : null;
  const jarF = jarHero && ch && jarHero.img.complete && jarHero.img.naturalWidth ? jarHero.frame(ch.name) : undefined;
  if (jarF && drawStandard(ctx, p, time, ch!, jarHero!.img, jarF, undefined, jarHero!.over)) return true;
  if (clip) {
    // (the clip draws alone: a switch of pose is a cut, never the ordinary pose faded under it, R-165.382)
    // (on the ground the run start's lean and the end of a turn's squeeze ride on the redrawn run too)
    // (and on a draped pair, the sway toward the strand the reaching hand takes: heroClips.ts pairSway)
    // (the painted two-hand climb carries its own reach, so no code sway rides on it: clip.k is set only on that sheet)
    const lean = p.grounded ? ch?.rot : p.climbing && p.climbPair && !clip.k ? pairSway(p) : undefined;
    const clipCh: StdChoice = { name: clip.name, bob: 0, sx: clip.sx ?? ch?.sx, rot: lean };
    if (drawStandard(ctx, p, time, clipCh, clip.img, clip.f, clip.k)) return true;
  }
  return !!(stdImg && ch) && drawStandard(ctx, p, time, ch, stdImg);
}

/** THE TOP OF HIS HEAD as he stands, and as he lands (from his feet, looking right, px; measured off hero-standard.webp: the first painted row, and the middle of the sixth under it) */
const HEADS: Readonly<Record<string, readonly [number, number]>> = { idle: [7.8, -89], blink: [7.3, -89], land: [6.9, -67.2], recover: [4, -69], spring_squash: [11.6, -46.7] };
/** where it is now, in the world: for whoever sits on it (8-6: Dot; ENG-SWIM) */
export function headTop(p: PlayerState, time: number): { x: number; y: number } {
  const ch = stdPick(p, time, events), [x, y] = HEADS[ch?.name ?? 'idle'] ?? HEADS.idle;
  return { x: p.x + (p.grounded ? p.drawDx ?? 0 : 0) + p.facing * p.squashX * x, y: p.y + p.squashY * (y + (ch?.bob ?? 0)) };
}

/** the flat shadow disc at his feet (drawn about his own point), `w` px either side; on a top narrower than itself it keeps to that top
 *  (p.shadowRun, World 5), never hanging in the air either side */
export function drawFootDisc(ctx: CanvasRenderingContext2D, p: Pick<PlayerState, 'x' | 'grounded' | 'drawDx' | 'shadowRun'>, w: number) {
  const x = p.x + (p.grounded ? p.drawDx ?? 0 : 0), on = p.shadowRun && shadowOnTop(p.shadowRun, x, w);
  if (on === null) return;
  ctx.fillStyle = 'rgba(15,23,42,0.36)';
  ctx.beginPath();
  ctx.ellipse(on ? on.x - x : 0, 0, on ? on.w : w, (on ? on.w : w) * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** draws one frame of the standard hero. */
function drawStandard(ctx: CanvasRenderingContext2D, p: PlayerState, time: number, ch: StdChoice, img: HeldSheet, clipF?: StdFrame, clipK?: number, over?: JarHero['over']): boolean {
  const f = clipF ?? stdFrame(ch.name);
  if (!f) return false;
  const k = clipK ?? STD_K;
  ctx.save();
  ctx.translate(p.x + (p.grounded ? p.drawDx ?? 0 : 0), p.y);
  if (!polishEnabled() && p.grounded && !p.climbing && !p.isVineSwinging && !p.hanging && !p.noShadow) {
    const sc = (1 / p.squashY) * (p.ducking ? 1.3 : 1.05) * HERO_SPRITE_SCALE;
    drawFootDisc(ctx, p, 22 * sc);
  }
  // the rope ends at his feet, so a vine swing turns the whole body about them
  if (ch.swing !== undefined) ctx.rotate(ch.swing);
  // standing right at the end of a ledge: a slow teeter out over it and back, about his feet (engine.ts edgeOffset)
  if (p.teeter && p.grounded) ctx.rotate(p.teeter * (0.03 + 0.03 * Math.sin(time * 5)));
  const q = ch.squash ?? 1;
  ctx.scale((ch.face ?? p.facing) * (1 + (p.squashX - 1) * q) * (ch.sx ?? 1), 1 + (p.squashY - 1) * q);
  if (ch.trail) {
    // hanging from a vine: the body trails behind the swing, turning about the hands so they stay on the vine
    const top = -f.ay * k;
    ctx.translate(0, top);
    ctx.rotate(ch.trail * p.facing);
    ctx.translate(0, -top);
  }
  if (ch.hang) {
    // swing gently from the hands; a quicker rocking while he creeps hand over hand
    const moving = Math.abs(p.vx) > 10;
    const top = -f.h * k;
    ctx.translate(0, top);
    ctx.rotate(Math.sin(time * (moving ? 7 : 2.2)) * (moving ? 0.1 : 0.045));
    ctx.translate(0, -top);
  }
  // turn about the middle of the body
  const pivot = HERO_UNITS * HERO_SPRITE_SCALE * 0.5;
  let rot = ch.rot ?? 0;
  if (ch.centred) {
    const r = toUpright(rot);
    flipLeft = Math.abs(r) < 1e-3 ? 0 : r;
    flipLeftAt = time;
  } else if (flipLeft !== 0) {
    if (time < flipLeftAt) flipLeft = 0;
    else {
      const left = 1 - (time - flipLeftAt) / FLIP_EASE_OUT;
      if (left <= 0) flipLeft = 0;
      else rot += flipLeft * left;
    }
  }
  if (rot !== 0) {
    ctx.translate(0, -pivot);
    ctx.rotate(rot);
    ctx.translate(0, pivot);
  }
  ctx.globalAlpha *= heroBlinkAlpha(p, time);
  drawAuras(ctx, p, time);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const dx = ch.centred ? -(f.w * k) / 2 : -(ch.byHand || ch.byBody ? f.hx : f.ax) * k;
  const dy = ch.centred ? -pivot - (f.h * k) / 2 : -f.ay * k + ch.bob;
  const sheetImg = clipF ? heroCoatSheet(img) : stdSheet(img);
  if (rimOn()) {
    const rim = rimFor(`${ch.name}|${coat}`, sheetImg, f, STD_RIM_R);
    if (rim) ctx.drawImage(rim.img, dx - rim.pad * k, dy - rim.pad * k, rim.img.width * k, rim.img.height * k);
  }
  drawSheet(ctx, sheetImg, f.x, f.y, f.w, f.h, dx, dy, f.w * k, f.h * k);
  over?.(ctx, f, dx, dy, k);
  ctx.restore();
  return true;
}

/**
 * A second Pokey (the journal's looping demos, JournalDemo.tsx): drawn with his own memory of landings, hits and flips, and with no
 * idle clips, so he never disturbs the stage's own Pokey, which the paused game keeps drawing behind the menu.
 */
const demoMemory = { events: new HeroEvents(), flipLeft: 0, flipLeftAt: 0 };
/** draws made where nobody sees them (journalScenes.ts askScene): what he does in them is not remembered by the demo that is showing */
export function demoUnseen(draws: () => void): void {
  const keep = { ...demoMemory };
  demoMemory.events = new HeroEvents();
  try { draws(); } finally { Object.assign(demoMemory, keep); }
}
export function drawHeroDemo(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): boolean {
  const keep = { events, flipLeft, flipLeftAt, live: heroClipsAreLive() };
  events = demoMemory.events;
  flipLeft = demoMemory.flipLeft;
  flipLeftAt = demoMemory.flipLeftAt;
  heroClipsLive(false);
  try {
    return drawHeroSprite(ctx, p, time);
  } finally {
    demoMemory.flipLeft = flipLeft;
    demoMemory.flipLeftAt = flipLeftAt;
    events = keep.events;
    flipLeft = keep.flipLeft;
    flipLeftAt = keep.flipLeftAt;
    heroClipsLive(keep.live);
  }
}
