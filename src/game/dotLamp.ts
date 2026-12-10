/**
 * dotLamp — DOT CARRIES THE LIGHT (ENG-36L; 3-6's piece 1, any stage may lay it): in a stretch a stage turns on (GeneratedStage.lamp, laid
 * from a beat row: direct/lay.ts Beat.lamp), a small glowworm rides on Dot's back and her light goes where she goes. She keeps close: at
 * his front shoulder over his head on the ground; on a vine one step up (or down) it, lighting the next grip; under a root one step along
 * it. Never further than her leash from his middle.
 *
 * Its light is ONE oval cut in the existing dark veil (lightField.ts 'lamp' fall-off, zoneArt.ts drawDarkness), shaped by the phone's way
 * up (the board's 3-6 page, Pitch 3 "f. Rules and numbers", world px from her): upright 220 ahead, 120 behind, 320 up, 280 down; sideways
 * 360 ahead, 160 behind, 200 up, 220 down; Easy a quarter bigger. Inside that shape is full light; it is gone a quarter further out. The
 * floor in front of his feet is always lit at least 160 px, and the veil there is never more than 85% (the grotto's faint glow, 15%).
 *
 * Pure: no canvas, no DOM, no stage ids. World px in, world px out.
 */
import { LAMP_FULL, type VeilLight } from './lightField.ts';

/** a lamp's reach from her (world px), the way he faces */
export interface LampShape {
  ahead: number;
  behind: number;
  up: number;
  down: number;
}

export const LAMP = {
  upright: { ahead: 220, behind: 120, up: 320, down: 280 } as LampShape,
  sideways: { ahead: 360, behind: 160, up: 200, down: 220 } as LampShape,
  /** Easy's lamp is this much bigger every way */
  easy: 1.25,
  /** the grotto's own faint glow in a lamp stretch: the veil is never darker than 1 - this */
  ambient: 0.15,
  /** the floor in front of his feet is lit at least this far (px, from his front) */
  floor: 160,
  /** her place on the ground: this far ahead of his middle, this far over the top of his head (px) */
  side: 16,
  over: 26,
  /** her light's floor: this far under her (px; his feet, when she rests over his shoulder): under it the light falls off fast
   *  (lightField.ts FLOOR_FALL: under half by 60 px), so the ground he stands on never outshines the way on (the lead, 12-10) */
  feet: 74,
  /** on a vine or a root, one step ahead of him (px): up or down the vine, along the root */
  step: 90,
  /** never further than this from his middle (px) */
  leash: 130,
  /** how fast she eases to her place (1/s) and how fast her light turns with him */
  follow: 9,
  turn: 6,
} as const;

/** the lamp's shape for the way the phone is held and the setting */
export function lampShape(upright: boolean, easy: boolean): LampShape {
  const s = upright ? LAMP.upright : LAMP.sideways;
  const k = easy ? LAMP.easy : 1;
  return { ahead: s.ahead * k, behind: s.behind * k, up: s.up * k, down: s.down * k };
}

/** what of Pokey the lamp reads (PlayerState's own fields: x his left, y his feet) */
export interface LampHero {
  x: number;
  y: number;
  width: number;
  height: number;
  facing: number;
  vy: number;
  climbing: boolean;
  hanging?: boolean;
}

export interface LampState {
  /** where she is (world px, her middle: the lamp) */
  x: number;
  y: number;
  /** which way her light leans, -1..1 (eases with his facing, so a turn swings it, never snaps it) */
  lean: number;
}

/** his middle (world px) */
export const heroMid = (h: LampHero) => ({ x: h.x + h.width / 2, y: h.y - h.height / 2 });

/** where she wants to be now (world px) */
export function lampPlace(h: LampHero, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
  const cx = h.x + h.width / 2;
  const top = h.y - h.height;
  const f = h.facing < 0 ? -1 : 1;
  if (h.climbing) {
    // (a vine: one step the way he climbs, lighting the next grip; still or going up, over his head)
    out.x = cx;
    out.y = h.vy > 20 ? h.y + LAMP.step * 0.6 : top - LAMP.step * 0.8;
  } else if (h.hanging) {
    // (under a root: one step along it, the way he creeps)
    out.x = cx + f * LAMP.step;
    out.y = top + 6;
  } else {
    out.x = cx + f * LAMP.side;
    out.y = top - LAMP.over;
  }
  return out;
}

/** she starts at her place */
export function newLamp(h: LampHero): LampState {
  const p = lampPlace(h);
  return { x: p.x, y: p.y, lean: h.facing < 0 ? -1 : 1 };
}

const want = { x: 0, y: 0 };
/** one step (dt s): she eases to her place and her light turns with him; she is never more than LAMP.leash from his middle */
export function stepLamp(s: LampState, h: LampHero, dt: number): void {
  lampPlace(h, want);
  const k = 1 - Math.exp(-LAMP.follow * dt);
  s.x += (want.x - s.x) * k;
  s.y += (want.y - s.y) * k;
  const f = h.facing < 0 ? -1 : 1;
  s.lean += (f - s.lean) * (1 - Math.exp(-LAMP.turn * dt));
  leash(s, h);
}

/** held on her leash (a respawn, a fall, a fast slide: she is pulled along, never left behind) */
export function leash(s: LampState, h: LampHero): void {
  const m = heroMid(h);
  const dx = s.x - m.x, dy = s.y - m.y;
  const d = Math.hypot(dx, dy);
  if (d > LAMP.leash) {
    s.x = m.x + (dx / d) * LAMP.leash;
    s.y = m.y + (dy / d) * LAMP.leash;
  }
}

/** the lamp's oval in the veil (world px): its middle shifted toward where it reaches further, drawn 1 / LAMP_FULL times its shape */
export function lampLight(s: LampState, shape: LampShape, out: VeilLight = { x: 0, y: 0, r: 0 }): VeilLight {
  const rx = (shape.ahead + shape.behind) / 2;
  const ry = (shape.up + shape.down) / 2;
  out.x = s.x + ((shape.ahead - shape.behind) / 2) * s.lean;
  out.y = s.y + (shape.down - shape.up) / 2;
  out.r = rx / LAMP_FULL;
  out.ry = ry / LAMP_FULL;
  out.a = 1;
  out.edge = 'lamp';
  out.fall = s.y + LAMP.feet - out.y;
  return out;
}

/** is (x, y) inside the lamp's FULL light (its shape, and no further under her floor than `under` px) with her at (lx, ly) and her light
 *  leaning `lean`? */
export function inLampFull(shape: LampShape, lx: number, ly: number, lean: number, x: number, y: number, under = 0): boolean {
  if (y > ly + LAMP.feet + under) return false;
  const rx = (shape.ahead + shape.behind) / 2;
  const ry = (shape.up + shape.down) / 2;
  const dx = (x - (lx + ((shape.ahead - shape.behind) / 2) * lean)) / rx;
  const dy = (y - (ly + (shape.down - shape.up) / 2)) / ry;
  return dx * dx + dy * dy <= 1 + 1e-9;
}
