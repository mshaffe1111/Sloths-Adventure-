/**
 * Where Dot goes for a line (the new look, Matt's pick C, 2026-10-26): she perches on the scenery beside the thing she is teaching (no ring
 * and no arrow since 2026-10-29: she is the pointer), and her bubble sits beside her, on screen, clear of the HUD, the thumbs, the animals and Pokey. When no
 * perch is in view, or the lesson is the controls themselves, she hovers beside Pokey on the empty side behind him (option A).
 *
 * Pure geometry: world points in, world or screen points out. The screen's safe area comes from the HUD (setGuideSafeArea), with a
 * fallback until the new HUD registers its own: the band under the top HUD, and never the bottom corners (the thumbs).
 */
import { FLICKER_ROOM, SPEAKER_DOWN, SPEAKER_UP } from './speaker.ts';
import type { TopicId } from './dotGuide.ts';
import { grownSteps } from './helpLadder.ts';
import { toScreenX, toScreenY, type GuideView } from './dotGuideView.ts';
import { viewLeft, viewMid, viewRight } from './heroPoint.ts';

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface SafeArea {
  /** where a bubble may go at all (screen css px) */
  rect: Rect;
  /** parts of it still off limits: the HUD's pieces, the thumb corners */
  keepOut: Rect[];
  /**
   * HUD pieces a bubble may never cover, nor tuck its name tag under (the lives medallion, the counter, the Menu): only Pokey himself
   * weighs more (the lead, 2026-10-30: sideways it sat over the lives medallion with Dot's tag under its edge, 1-7 and 3-7)
   */
  never?: Rect[];
}

// ───────────────────────────── the screen's safe area ─────────────────────────────

type SafeFn = (w: number, h: number) => SafeArea;
let safeFn: SafeFn | null = null;
let safeVer = 0;
/** the HUD registers where its pieces are (hearts, goal, Menu, boss bar), so Dot keeps clear of them */
export function setGuideSafeArea(fn: SafeFn | null): void {
  safeFn = fn;
  safeVer++;
}
/** how many times the HUD has handed Dot a new room (DotGuide.tsx reads her room again at once when it changes, not 400 ms later) */
export const guideSafeVersion = (): number => safeVer;

/** the phone's own insets (the notch, the camera hole, the gesture bar), in css px */
export interface GuideInsets { top: number; right: number; bottom: number; left: number }
/**
 * A guide rect kept clear of the phone's insets: 8 px inside them at the sides, 4 px over the gesture bar. Sideways on a notched phone the
 * fallback's 16 px gutter put her bubble's Skip tips inside the right 48 px (clipcheck, 11-06); every bubble is placed and clamped in
 * this rect (DotGuide.tsx), so nothing she shows can sit under the notch.
 */
export function clearOfInsets(r: Rect, ins: GuideInsets, w: number, h: number): Rect {
  return { x0: Math.max(r.x0, ins.left + 8), y0: Math.max(r.y0, ins.top + 4), x1: Math.min(r.x1, w - ins.right - 8), y1: Math.min(r.y1, h - ins.bottom - 4) };
}

/** the fallback: a 16 px side gutter, the band under the top HUD, and the thumb zones left empty */
export function fallbackSafeArea(w: number, h: number): SafeArea {
  const land = w > h;
  const short = land && h < 430;
  const top = short ? 58 : land ? 68 : 84;
  const rect = { x0: 16, y0: top, x1: w - 16, y1: h - 10 };
  const keepOut: Rect[] = land
    ? [
        { x0: 0, y0: h * 0.56, x1: w * 0.3, y1: h },
        { x0: w * 0.7, y0: h * 0.56, x1: w, y1: h },
      ]
    : [{ x0: 0, y0: h * 0.76, x1: w, y1: h }];
  return { rect, keepOut };
}

export function guideSafeArea(w: number, h: number): SafeArea {
  try {
    if (safeFn) return safeFn(w, h);
  } catch {
    /* the HUD's helper failed: use the fallback */
  }
  return fallbackSafeArea(w, h);
}

/** the widest a bubble may be: upright, the screen less 32 px and no more than 340; sideways, 44% of the screen and no more than 420 */
export function bubbleMaxW(w: number, h: number): number {
  return h > w ? Math.min(w - 32, 340) : Math.min(Math.round(w * 0.44), 420);
}

// ───────────────────────────── what to point at ─────────────────────────────

export interface Target {
  x: number;
  y: number;
  /** ring radius, world units */
  r: number;
}

const inView = (v: GuideView, x: number, y: number, m = 0) =>
  x >= v.camX - m && x <= v.camX + v.cssW / v.zoom + m && y >= v.camY - m && y <= v.camY + v.cssH / v.zoom + m;

/**
 * The thing a line is about, near Pokey and on screen: the nearest of its kind ahead of him (or anywhere in view when nothing is ahead).
 * Returns null when there is nothing to point at (a controls lesson, a line about nothing in particular).
 */
export function findTarget(topic: TopicId | undefined, v: GuideView): Target | null {
  if (!topic || topic === 'controls') return null;
  const cx = viewMid(v);
  const f = v.facing;
  let best: Target | null = null;
  let bestD = Infinity;
  const consider = (x: number, y: number, r: number) => {
    if (!inView(v, x, y, -8)) return;
    const ahead = (x - cx) * f;
    // ahead counts more than behind
    const d = Math.hypot(x - cx, (y - v.py) * 1.3) + (ahead < -30 ? 400 : 0);
    if (d < bestD) {
      bestD = d;
      best = { x, y, r };
    }
  };
  switch (topic) {
    case 'vine':
      for (const vi of v.vines) if (vi.vineType !== 'tree_climb') consider(vi.x, Math.min(vi.bottomY - 10, v.camY + v.cssH / v.zoom - 30), 30);
      break;
    case 'trunk':
      for (const vi of v.vines) if (vi.vineType === 'tree_climb') consider(vi.x, Math.max(vi.topY + 40, Math.min(vi.bottomY - 40, v.py - 70)), 34);
      break;
    case 'rope':
      for (const r of v.ropes) {
        consider(r.x0 + 20, r.y, 26);
        consider(r.x1 - 20, r.y, 26);
      }
      break;
    case 'log':
      // (a log he can push, or a log floating in a pool: on its top middle, where it is drawn)
      for (const p of v.platforms) if (p.push || p.art === 'poolLog') consider(p.x + p.width / 2, p.y + Math.min(20, p.height / 2), Math.max(30, p.width / 2));
      break;
    case 'foe':
      for (const e of v.enemies) if (!e.defeated && e.type !== 'boss') consider(e.x, e.y - (e.height ?? 40) / 2, 32);
      break;
    case 'mushroom':
    case 'crumble':
    case 'moving': {
      const type = topic === 'mushroom' ? 'bouncy' : topic === 'crumble' ? 'fragile' : 'moving';
      for (const p of v.platforms) if (p.type === type && !p.broken) consider(p.x + p.width / 2, p.y, Math.max(28, Math.min(60, p.width / 2)));
      break;
    }
    case 'petal':
      for (const c of v.collectibles) if (!c.collected && !c.hidden && (c.type === 'flower' || c.type === 'fruit' || c.type === 'leaf')) consider(c.x, c.y, 24);
      break;
    case 'cage':
      for (const c of v.collectibles) if (!c.collected && c.type === 'cage') consider(c.x, c.y, 34);
      break;
    case 'heart':
      for (const c of v.collectibles) if (!c.collected && (c.type === 'heart' || c.type === 'super_heart')) consider(c.x, c.y, 24);
      break;
    case 'power':
      for (const c of v.collectibles) if (!c.collected && c.type.startsWith('powerup')) consider(c.x, c.y, 24);
      break;
    case 'relic':
      for (const c of v.collectibles) if (!c.collected && !c.hidden && c.type === 'relic') consider(c.x, c.y, 24);
      break;
    case 'exit':
      for (const c of v.collectibles) if (c.type === 'exit_totem') consider(c.x, c.y - 40, 44);
      break;
    case 'bush':
    case 'fern':
      // (the help for a search fern: on the right fern itself, fernPiece.ts)
      if (topic === 'fern' && Number.isFinite(v.fernHelp?.x)) {
        consider(v.fernHelp.x, v.fernHelp.y, 40);
        break;
      }
      for (const b of v.bushes) if (topic === 'bush' ? b.kind !== 'fern' && b.kind !== 'grotto' : b.kind === 'fern' || b.kind === 'grotto') consider(b.x, b.y - 30, Math.max(30, Math.min(56, b.w / 2)));
      break;
    case 'flag':
      // (the flag is already behind him when its line comes: nothing to point at)
      break;
    case 'puzzle':
      for (const k of v.kit) consider(k.x, k.y, k.r);
      break;
    case 'cocoon':
    case 'orchid':
    case 'seamstress':
      for (const w of v.w5) if (w.kind === topic && !w.done) consider(w.x, w.y, topic === 'cocoon' ? 36 : topic === 'seamstress' ? 56 : 40);
      break;
    case 'gap':
    case 'ledge':
    case 'water': {
      // the next edge ahead at about his height (a gap), or the next platform top above him (a ledge)
      for (const p of v.platforms) {
        if (p.broken || p.type === 'drift') continue;
        if (topic === 'ledge') {
          if (p.y < v.py - 20 && p.y > v.py - 260) consider(f > 0 ? p.x + 14 : p.x + p.width - 14, p.y, 28);
          continue;
        }
        const edge = f > 0 ? p.x + p.width : p.x;
        if (Math.abs(p.y - v.py) > 120 || (edge - cx) * f < 20) continue;
        // a real gap: no platform starting just past this edge at that height
        let open = true;
        for (const q of v.platforms) {
          if (q === p || q.broken) continue;
          const near = f > 0 ? q.x - edge : edge - (q.x + q.width);
          if (near >= -4 && near < 50 && Math.abs(q.y - p.y) < 40) {
            open = false;
            break;
          }
        }
        // (the edge itself, where he jumps from: 34 px out over the gap was a spot in the air, and the ring there "doesn't even show
        // where it's at", Matt 2026-10-29)
        if (open) consider(edge - f * 12, p.y, 30);
      }
      break;
    }
  }
  return best;
}

// ───────────────────────────── where she perches ─────────────────────────────

export interface Perch {
  /** her feet, world units */
  x: number;
  y: number;
  /** hand-placed for this stage */
  placed?: boolean;
}

/** hand-placed perches per stage (stage id: [{ x, y }]), for spots the automatic choice gets wrong */
const PERCH_OVERRIDES: Record<string, Perch[]> = {};
export function addPerchOverride(stageId: string, p: Perch): void {
  (PERCH_OVERRIDES[stageId] ??= []).push({ ...p, placed: true });
}
export function perchOverrides(stageId: string): readonly Perch[] {
  return PERCH_OVERRIDES[stageId] ?? [];
}

/**
 * how far from the thing she points at she likes to sit (screen px): close enough to be about it, far enough to leave it clear. With no
 * ring and no arrow (2026-10-29) she is the pointer, so she sits beside it, not across the screen from it.
 */
export const PERCH_NEAR = { min: 40, best: 80, max: 220 } as const;

function inRects(x: number, y: number, rs: readonly Rect[], m = 0): boolean {
  for (const r of rs) if (x >= r.x0 - m && x <= r.x1 + m && y >= r.y0 - m && y <= r.y1 + m) return true;
  return false;
}

/**
 * The best perch near the target: a platform top or a vine's crown on screen, near the target, off Pokey's path (the strip ahead of him at
 * his height), away from animals and hazards, and with room above for her bubble. Null when there is none (she hovers instead).
 */
/**
 * DOT'S LOST HELP POINTS (lostWatch.ts, ENG-37B), and only it, today: rung 2 is her flying toward the place, so (a) when its perch has no
 * room for her card she hovers by the place instead of beside him (`noRoomPoints`), and (b) hovering there she is held, not pulled back
 * beside him after the settle (`lostPointHolds`). Every other pointing line (struggle help, a puzzle's nudge) keeps the old way: the
 * general version is on the engine list, to be judged on live stages' pictures (the lead, 12-11)
 */
export const lostPointHolds = (l: { key?: string; help?: true }): boolean => !!l.help;
export const noRoomPoints = lostPointHolds;

export function choosePerch(v: GuideView, t: Target, safe: SafeArea): Perch | null {
  const z = v.zoom;
  const tx = toScreenX(v, t.x);
  const ty = toScreenY(v, t.y);
  const pcx = toScreenX(v, viewMid(v));
  const pfy = toScreenY(v, v.py);
  const f = v.facing;
  const maxD = PERCH_NEAR.max;
  const ok = (x: number, y: number): number => {
    const sx = toScreenX(v, x);
    const sy = toScreenY(v, y);
    const r = safe.rect;
    // on screen with room for her (and some of her bubble above)
    if (sx < r.x0 + 24 || sx > r.x1 - 24 || sy < r.y0 + 70 || sy > r.y1 - 6) return Infinity;
    if (inRects(sx, sy - 20, safe.keepOut, 6)) return Infinity;
    // not on Pokey, nor on the strip ahead of him at his height (where he is about to run)
    if (Math.abs(sx - pcx) < 70 && Math.abs(sy - pfy) < 110) return Infinity;
    const ahead = (sx - pcx) * f;
    if (ahead > 0 && ahead < Math.max(260, (Math.abs(tx - pcx) + 60)) && Math.abs(sy - pfy) < 70) return Infinity;
    // not on the target itself
    const d = Math.hypot(sx - tx, sy - ty);
    if (d < Math.max(PERCH_NEAR.min, Math.min(t.r * z, 50) + 24) || d > maxD) return Infinity;
    // clear of animals and hazards, and of a want's drawn box (the animal her line may be about: she sits by it, never on it, job 8b)
    for (const e of v.enemies) if (!e.defeated && Math.hypot(e.x - x, e.y - y) < 110) return Infinity;
    for (const l of [v.wants, v.dangers]) for (const b of l) if (x > b.x0 - 30 && x < b.x1 + 30 && y > b.y0 - 30 && y < b.y1 + 40) return Infinity;
    for (const h of v.hazards) if (Math.hypot(h.x - x, h.y - y) < 140) return Infinity;
    // closer to the best distance is better; above the target a little better (she looks down at it)
    return Math.abs(d - PERCH_NEAR.best) + (sy < ty ? -25 : 0);
  };
  for (const p of perchOverrides(v.stageId)) if (ok(p.x, p.y) < Infinity) return p;
  let best: Perch | null = null;
  let bestS = Infinity;
  const tryAt = (x: number, y: number) => {
    const s = ok(x, y);
    if (s < bestS) {
      bestS = s;
      best = { x, y };
    }
  };
  for (const p of v.platforms) {
    if (p.broken || p.type === 'moving' || p.type === 'drift' || p.push || p.chase || p.width < 40) continue;
    const a = p.x + 16;
    const b = p.x + p.width - 16;
    tryAt(Math.min(b, Math.max(a, t.x - 110)), p.y);
    tryAt(Math.min(b, Math.max(a, t.x + 110)), p.y);
    tryAt(a, p.y);
    tryAt(b, p.y);
  }
  // the crown of a vine (where it hangs from), as in the mock-up
  for (const vi of v.vines) tryAt(vi.x, vi.topY);
  return best;
}

// ───────────────────────────── where her bubble goes ─────────────────────────────

export type TailSide = 'b' | 't' | 'l' | 'r';
export interface BubblePlace {
  x: number;
  y: number;
  /** the tail: which edge of the bubble, and how far along it (px), pointing at Dot */
  tail: TailSide;
  at: number;
  /** what it still covers (0: nothing it must not) */
  cost?: number;
}

/** how far her name tag ("Dot") stands up above the bubble's top edge (dotGuide.css .dg-tag): it covers what is under it too */
export const BUBBLE_TAG_H = 14;

function overlap(a: Rect, b: Rect): number {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return w > 0 && h > 0 ? w * h : 0;
}

/**
 * Put a bubble of size w x h beside a speaker at (sx, sy) (screen px, her middle): above her first, then to either side, then below. Each
 * spot is pushed inside the safe rect; the first that covers nothing it must not (the HUD, the thumbs, Pokey, the animals) wins, or else
 * the one that covers least. `order` sets which sides to try first. When every side of her covers something, it also tries just above
 * and just below each `hard` box (Pokey first of all) and the top of the safe rect, a little further from her (QA v194, 5-1 upright:
 * beside her it sat on Meeca's carving, or on Pokey's feet, with the open ground under him empty). The name tag above it counts.
 */
export function placeBubble(
  sx: number,
  sy: number,
  w: number,
  h: number,
  safe: SafeArea,
  avoid: readonly Rect[],
  order: readonly ('above' | 'below' | 'left' | 'right')[] = ['above', 'left', 'right', 'below'],
  /** half her size: the bubble keeps this far off her middle */
  me = 26,
  /** what it must cover least of all: Pokey himself */
  hard: readonly Rect[] = [],
  /** half her height (she is wider than tall) */
  meH = me,
  /**
   * Pokey's own box: the one thing it may never cover while anywhere else on the screen is free of him. Every spot that covers him
   * loses to every spot that does not (QA v200 upright: "Tap to punch the spider" in 5-3 and "Still stuck?" in 5-4 sat on him, because
   * a spot far from her cost more than a corner of him); and the spots beside him, left and right at his height, are tried too
   */
  body: Rect | null = null,
  /**
   * the law's keep-outs (lawRects: the way ahead, the spot he acts on next): every spot clear of them beats every spot that is not,
   * however far from her it is (D10, 8-2 sideways: near her, it sat on the take-off post)
   */
  law: readonly Rect[] = [],
  /**
   * what gives way first when nothing on the screen is clear of everything (Fold 4 open, upright, zoomed in: 1.5 jumps is the whole
   * width): the high arc of a double jump far ahead (aheadZone above a single jump's reach). Before the thumbs, the law, the HUD, him
   */
  soft: readonly Rect[] = [],
  /** the pickups on screen (pickupRects): kept clear when another spot is free (8e4 each, under the floor and the soft way ahead) */
  pick: readonly Rect[] = [],
  /**
   * what the card is ABOUT (wantRects: a wanting animal, the answer she points at, the shelter's roof): covering it costs more than any
   * other law keep-out, so where the law fills the screen the card covers the way ahead before the thing it names (ENG-CAM39 job 12c:
   * 4-1 sideways under its first shelter, every spot cost ~1e6 and a corner of the roof was the cheapest). Below the HUD's never-cover
   */
  must: readonly Rect[] = [],
): BubblePlace {
  const r = safe.rect;
  const gap = Math.max(34, me + 12);
  const tag = BUBBLE_TAG_H;
  let best: BubblePlace | null = null;
  let bestCost = Infinity;
  type Side = 'above' | 'below' | 'left' | 'right';
  // (the sides of her, then the spots clear of each hard box: [side, y, x] with the bubble centred on her unless x is set)
  const spots: [Side, number | null, number | null][] = order.map((s) => [s, null, null]);
  // (his painting reaches past his body box, his feet most of all: more room under a hard box than over it)
  for (const k of hard) spots.push(['above', k.y0 - 16 - h, null], ['below', k.y1 + 24 + tag, null]);
  spots.push(['above', r.y0, null]);
  // (clear of each HUD piece it may never cover: just under it, or beside it at her height)
  for (const k of safe.never ?? []) spots.push(['below', k.y1 + tag + 6, null], ['above', null, k.x1 + 6], ['above', null, k.x0 - 6 - w]);
  if (body) {
    const my = (body.y0 + body.y1) / 2 - h / 2;
    spots.push(['left', my, body.x0 - 10 - w], ['right', my, body.x1 + 10], ['below', body.y1 + 24 + tag, body.x0 - 10 - w], ['below', body.y1 + 24 + tag, body.x1 + 10]);
    spots.push(['below', r.y1 - h, null], ['above', body.y0 - 16 - h, body.x0 - 10 - w], ['above', body.y0 - 16 - h, body.x1 + 10]);
  }
  if (law.length) {
    // (clear of the law: behind him at his height, and the top band under the HUD, at either side and the middle)
    const back = body ? ((body.x0 + body.x1) / 2 < sx ? 'r' : 'l') : 'l';
    spots.push(['above', r.y0, r.x0], ['above', r.y0, r.x1 - w], ['above', r.y0, (r.x0 + r.x1 - w) / 2]);
    if (body) spots.push(['above', body.y1 - h, back === 'l' ? body.x0 - 10 - w : body.x1 + 10], ['above', r.y0, back === 'l' ? body.x0 - 10 - w : body.x1 + 10]);
  }
  // (with the law in force and no spot of the usual ones clear: a sweep over the whole safe area, so a clear spot is never missed)
  const sweep = () => {
    const step = 8;
    for (let yy = r.y0 + tag; yy <= r.y1 - h; yy += step) for (let xx = r.x0; xx <= r.x1 - w; xx += step) spots.push(['above', yy, xx]);
  };
  let swept = false;
  for (let i = 0; i < spots.length; i++) {
    const [side, fixY, fixX] = spots[i];
    let x = fixX ?? (fixY !== null ? sx - w / 2 : side === 'left' ? sx - gap - w : side === 'right' ? sx + gap : sx - w / 2);
    let y = fixY ?? (side === 'above' ? sy - gap - h : side === 'below' ? sy + gap + tag : sy - h / 2);
    x = Math.max(r.x0, Math.min(r.x1 - w, x));
    // (her name tag stands up above it: with the law in force it stays under the HUD's band too, D10)
    y = Math.max(r.y0 + (law.length ? tag : 0), Math.min(r.y1 - h, y));
    const box = { x0: x, y0: y - tag, x1: x + w, y1: y + h };
    let cost = 0;
    // (the thumb corners and the HUD count most: nothing to read under a thumb, nothing over the hearts)
    // (with the law in force, a thumb corner loses to any spot out of them: nothing can be read under a thumb, Fold 4 open upright)
    for (const k of safe.keepOut) if (overlap(box, k) > 0) cost += (law.length ? 5e5 : 0) + overlap(box, k) * 3;
    for (const a of avoid) cost += overlap(box, a) * 2;
    for (const a of hard) cost += overlap(box, a) * 12;
    for (const k of safe.never ?? []) if (overlap(box, k) > 0) cost += 1e7 + overlap(box, k) * 100;
    for (const a of law) if (overlap(box, a) > 0) cost += 1e6 + overlap(box, a) * 100;
    for (const a of must) if (overlap(box, a) > 0) cost += 5e6 + overlap(box, a) * 100;
    for (const a of soft) if (overlap(box, a) > 0) cost += 3e5 + overlap(box, a) * 50;
    for (const a of pick) if (overlap(box, a) > 0) cost += 8e4 + overlap(box, a) * 20;
    // (with the law in force: behind him, or the band under the HUD, before the ground under his feet, where the thumbs are and the
    // words read as part of the floor, 1-7 upright)
    if (law.length && body && box.y0 > body.y1) cost += 1.5e5;
    // (on Pokey: worse than anything else it could do)
    // (with the law in force the room round him is one of the law's keep-outs, weighed by how much is covered; "on him" is his own body,
    // 4 px out at his sides and feet: 2 px of the room grazed by the band under the HUD lost to a box in the middle of a glide's way
    // down, 4-2 on 360x740. Over his head, 12 px out: his painted head and ears stand above his box, and a wide card's corner sat on
    // them, R-165.634, 3-1's shaft upright)
    const onHim = body ? overlap(box, law.length ? { x0: body.x0 + 20, y0: body.y0 + 12, x1: body.x1 - 20, y1: body.y1 - 20 } : body) : 0;
    if (onHim > 0) cost += 1e8 + onHim * 100;
    // she must not end up under her own bubble (it was pushed over her by the edge)
    cost += overlap(box, { x0: sx - me, y0: sy - meH, x1: sx + me, y1: sy + meH }) * 20;
    // a bubble far from her reads as someone else's
    const far = Math.max(0, Math.hypot(Math.max(box.x0 - sx, 0, sx - box.x1), Math.max(box.y0 - sy, 0, sy - box.y1)) - gap - tag - 10);
    // (with the law in force, far from her costs less: clear of the way ahead is what counts, and a spot past the way ahead is often
    // the only clear one)
    cost += law.length ? far * 150 : far * far * 4;
    // (a spot clear of a hard box may land on her far side of it: the tail points the way she is)
    const vert = fixX !== null ? (x + w < sx ? 'left' : x > sx ? 'right' : y + h / 2 < sy ? 'above' : 'below') : fixY !== null ? (y + h / 2 < sy ? 'above' : 'below') : side;
    const tail: TailSide = vert === 'above' ? 'b' : vert === 'below' ? 't' : vert === 'left' ? 'r' : 'l';
    const at = tail === 'b' || tail === 't' ? Math.max(18, Math.min(w - 30, sx - x - 8)) : Math.max(14, Math.min(h - 28, sy - y - 8));
    if (cost < bestCost) {
      bestCost = cost;
      best = { x, y, tail, at, cost };
      if (cost === 0) break;
    }
    if (i === spots.length - 1 && !swept && law.length && bestCost >= 8e4) {
      swept = true;
      sweep();
    }
  }
  return best!;
}

/**
 * Where the card of a line said by somebody who STANDS IN THE STAGE goes (speaker.ts: the Butler; `by` his face, world px): over him, else under
 * his feet, else on his far side from Pokey; never on him or on Pokey, and never past Pokey on the other side: there, sideways, its tail stood
 * at Pokey's head and it read as Pokey's own thought (ENG-W5T's stills). The rest as placeBubble has it. `hard` and `must` are added to
 */
export function placeSpeaker(v: GuideView, by: { x: number; y: number; kind?: string }, w: number, h: number, safe: SafeArea, avoid: readonly Rect[], hard: Rect[], body: Rect, law: readonly Rect[], soft: readonly Rect[], pick: readonly Rect[], must: Rect[]): BubblePlace {
  const z = v.zoom, r = safe.rect;
  const x = toScreenX(v, by.x), y = toScreenY(v, by.y), px = toScreenX(v, viewMid(v));
  const small = by.kind === 'flicker', upR = small ? FLICKER_ROOM : SPEAKER_UP, down = small ? FLICKER_ROOM : SPEAKER_DOWN; // (ENG-W6LIGHTS)
  hard.push({ x0: x - 30 * z, y0: y - upR * z, x1: x + 30 * z, y1: y + down * z });
  // (24 px short of Pokey's middle: room for a card centred on a speaker who stands close, its tail clear of its name tab)
  if (Math.abs(x - px) > 60 * z) must.push(x > px ? { x0: r.x0, y0: r.y0 - BUBBLE_TAG_H, x1: px - 24 * z, y1: r.y1 } : { x0: px + 24 * z, y0: r.y0 - BUBBLE_TAG_H, x1: r.x1, y1: r.y1 });
  // (measured from his body's middle, with his own half height: placeBubble's gap is made for Dot, who is small)
  const half = ((upR + down) / 2) * z;
  const b = placeBubble(x, y + ((down - upR) / 2) * z, w, h, safe, avoid, ['above', 'below', x > px ? 'right' : 'left'], half - 12, hard, half, body, law, soft, pick, must);
  // (under his feet: centred on him if a spot a little lower is clear, or its tail stands behind its own name tab)
  if (b.y > y) for (let yy = b.y; yy <= Math.min(b.y + 48, r.y1 - h); yy += 4) {
    const x0 = Math.max(r.x0, Math.min(r.x1 - w, x - w / 2)), box = { x0, y0: yy - BUBBLE_TAG_H, x1: x0 + w, y1: yy + h };
    if (![safe.keepOut, safe.never ?? [], avoid, hard, law, soft, pick, must].some((l) => l.some((k) => overlap(box, k) > 0))) return { x: x0, y: yy, tail: 't', at: Math.max(18, Math.min(w - 30, x - x0 - 8)), cost: b.cost };
  }
  // (an otter is small, one of several, and Pokey stands close by him: a card far off reads as another's. So it goes under his feet or over his head, slid
  //  along till it is clear of everything, before it goes far; what a double jump might pass gives way first. ENG-W6LIGHTS)
  if (by.kind === 'otter' && Math.max(b.x - x, x - b.x - w, b.y - BUBBLE_TAG_H - y, y - b.y - h) > OTTER_FAR) {
    const all = [safe.keepOut, safe.never ?? [], avoid, hard, law, pick, must], up = y - upR * z - 12 - h, dn = y + down * z + 12 + BUBBLE_TAG_H;
    for (const lists of [[...all, soft], all]) for (let d = 0; d <= w / 2 - 18; d += 6) for (const [y0, tail] of [[dn, 't'], [up, 'b']] as const) for (const s of [-1, 1]) for (let k = 0; k <= 24; k += 6) {
      const x0 = Math.max(r.x0, Math.min(r.x1 - w, x - w / 2 + s * d)), yy = y0 + (tail === 't' ? k : -k), box = { x0, y0: yy - BUBBLE_TAG_H, x1: x0 + w, y1: yy + h };
      if (box.y0 < r.y0 || box.y1 > r.y1 || lists.some((l) => l.some((q) => overlap(box, q) > 0))) continue;
      return { x: x0, y: yy, tail, at: Math.max(18, Math.min(w - 30, x - x0 - 8)), cost: b.cost };
    }
  }
  return b;
}
/** an otter's card this far from his face or nearer reads as his (screen px) */
const OTTER_FAR = 72;

/**
 * Has Pokey come under a card that is already up (at bx, by, size bw x bh, screen px)? Then it moves to the half of the screen away from
 * him (DotGuide.tsx). His box 4 px out at his sides and feet; over his head, 12 px out: his painted head and ears (R-165.634, the same
 * reach placeBubble keeps clear)
 */
/** Has a want's box (wantRects: its animal, the answer she points at) come under a card that is up (at bx, by, size bw x bh, screen px)?
 *  Then it is placed again (DotGuide.tsx), as for Pokey. Job 9a */
export function cardOnWant(v: GuideView, bx: number, by: number, bw: number, bh: number): boolean {
  return cardOn(v, v.wants, bx, by, bw, bh);
}
/** ... or has something live (GuideView.dangers: a butler on his walk, his tea, a chair on its hop)? */
export function cardOnDanger(v: GuideView, bx: number, by: number, bw: number, bh: number): boolean {
  return cardOn(v, v.dangers, bx, by, bw, bh);
}
function cardOn(v: GuideView, boxes: GuideView['wants'], bx: number, by: number, bw: number, bh: number): boolean {
  if (!boxes.length) return false;
  CARD_ON.length = 0;
  return wantBoxes(v, boxes, WANT_CLEAR, CARD_ON).some((b) => bx < b.x1 && bx + bw > b.x0 && by - BUBBLE_TAG_H < b.y1 && by + bh > b.y0);
}
const CARD_ON: Rect[] = [];

export function cardOnHim(v: GuideView, bx: number, by: number, bw: number, bh: number): boolean {
  const pr = pokeyRect(v, 4);
  return bx < pr.x1 && bx + bw > pr.x0 && by - BUBBLE_TAG_H < pr.y1 && by + bh > pr.y0 - 8;
}

/** what a card may not lie on or slide over, where it is now: him (as cardOnHim has him), what its line is about, what is live, the door's words (ENG-W5T) */
export function cardKeeps(v: GuideView, out: Rect[]): Rect[] {
  out.length = 0;
  const pr = pokeyRect(v, 4);
  pr.y0 -= 8;
  out.push(pr);
  // (at the way out, the door's own words over him, as wide as they are written: its line is read once, there)
  if (v.door !== undefined) for (const q of v.popups) {
    const x = toScreenX(v, q.x), y = toScreenY(v, q.y), half = Math.max(40, (q.text?.length ?? 0) * 3.9 + 8) * v.zoom;
    out.push({ x0: x - half, y0: y - 24 * v.zoom, x1: x + half, y1: y + 12 * v.zoom });
  }
  wantBoxes(v, v.wants, WANT_CLEAR, out);
  return wantBoxes(v, v.dangers, WANT_CLEAR, out);
}

/**
 * his next footholds on screen, pushed into `out`: of the platforms ahead he can land on (landingRects), the near 120 px of the top of the two
 * nearest (which of the two he takes is his to choose), and where he stands on it. A card that is up gives way before them too (the lead, 12-23)
 */
export function nextFootholds(v: GuideView, out: Rect[]): Rect[] {
  const z = v.zoom, f = v.facing, down = v.travel === 'down', front = f > 0 ? viewRight(v) : viewLeft(v), mid = viewMid(v);
  type Ledge = GuideView['platforms'][number];
  let best: Ledge | null = null, near = Infinity, then: Ledge | null = null, thenNear = Infinity;
  // (a petal and the bark under it are one place)
  const same = (a: Ledge | null, b: Ledge) => !!a && Math.abs(a.x - b.x) < 24 && Math.abs(a.y - b.y) < 48;
  for (const q of v.platforms) {
    if (q.broken || (q.x <= viewRight(v) && q.x + q.width >= viewLeft(v) && Math.abs(q.y - v.py) < 8)) continue;
    // (in the air, one he is over is where he comes down)
    const under = !v.grounded && q.y > v.py + 8 && q.x < viewRight(v) && q.x + q.width > viewLeft(v);
    const ahead = down ? Math.max(0, q.x - mid, mid - q.x - q.width) : under ? 0 : ((f > 0 ? q.x : q.x + q.width) - front) * f;
    if (ahead < -40 || ahead > JUMP_LEN * AHEAD_JUMPS || q.y > v.py + 400 || q.y < v.py - (down ? -8 : JUMP_RISE)) continue;
    const d = Math.hypot(Math.max(0, ahead), q.y - v.py);
    if (d < near) {
      if (!same(best, q)) { then = best; thenNear = near; }
      near = d;
      best = q;
    } else if (d < thenNear && !same(best, q)) { thenNear = d; then = q; }
  }
  for (const b of [best, then]) if (b) out.push(ledgeBox(b));
  return out;
  function ledgeBox(best: Ledge): Rect {
    const a = down ? Math.max(best.x, Math.min(best.x + best.width, mid) - 60) : f > 0 ? Math.max(best.x, front) : Math.max(best.x, Math.min(best.x + best.width, front) - 120);
    return { x0: toScreenX(v, a), y0: toScreenY(v, best.y) - 40 * z, x1: toScreenX(v, Math.min(best.x + best.width, a + 120)), y1: toScreenY(v, best.y) + 10 * z };
  }
}

/** does a card (its name tab too) lie on one of these? `n`: only the first so many */
export const boxOn = (keeps: readonly Rect[], bx: number, by: number, bw: number, bh: number, n = keeps.length): boolean =>
  keeps.some((k, i) => i < n && bx < k.x1 && bx + bw > k.x0 && by - BUBBLE_TAG_H < k.y1 && by + bh > k.y0);
/** the furthest a card is nudged in a frame (px): his fastest fall on the screen, and a little */
const NUDGE_MAX = 44;
/**
 * He comes against a card that is up (a jump, a fall, a step): it gives way before him by as little as clears it, and is read on, rather than
 * going to the other end of the screen each time he jumps. Null: no such place this near inside `safe`, clear of every keep (it is placed again)
 */
export function nudgeClear(bx: number, by: number, bw: number, bh: number, keeps: readonly Rect[], safe: Rect): { x: number; y: number } | null {
  const on = (x: number, y: number) => keeps.filter((k) => x < k.x1 && x + bw > k.x0 && y - BUBBLE_TAG_H < k.y1 && y + bh > k.y0);
  let best: { x: number; y: number } | null = null, far = NUDGE_MAX;
  for (const k of on(bx, by)) {
    for (const [x, y] of [[bx, k.y0 - bh - 4], [bx, k.y1 + BUBBLE_TAG_H + 4], [k.x0 - bw - 4, by], [k.x1 + 4, by]]) {
      const d = Math.abs(x - bx) + Math.abs(y - by);
      if (d > far || x < safe.x0 || x + bw > safe.x1 || y < safe.y0 || y + bh > safe.y1 || on(x, y).length) continue;
      best = { x, y };
      far = d;
    }
  }
  return best;
}
/** ... and placed again it stands clear of where he and what is live may be a moment on, when there is such a place (px round each) */
export const KEEP_ROOM = 56;

/** the card hides him now: more than a corner of it (a twelfth of him) lies over his body. It goes faint until it is off him (DotGuide.tsx): on a wide phone, as he leaps, there is
 *  not always a way round him, and he must see where he comes down */
export function cardHidesHim(v: GuideView, bx: number, by: number, bw: number, bh: number): boolean {
  const p = pokeyRect(v, 0);
  return overlap({ x0: bx, y0: by - BUBBLE_TAG_H, x1: bx + bw, y1: by + bh }, p) > ((p.x1 - p.x0) * (p.y1 - p.y0)) / 12;
}
/** Pokey's box on screen, grown by `m` */
export function pokeyRect(v: GuideView, m = 24): Rect {
  const x = toScreenX(v, viewLeft(v));
  const y = toScreenY(v, v.py - v.ph);
  return { x0: x - m, y0: y - m, x1: x + v.pw * v.zoom + m, y1: y + v.ph * v.zoom + m };
}

/** the strip ahead of him (about a quarter of the screen), where the danger comes from */
export function aheadRect(v: GuideView): Rect {
  const p = pokeyRect(v, 0);
  const w = v.cssW * 0.25;
  return v.facing > 0 ? { x0: p.x1, y0: p.y0 - 40, x1: p.x1 + w, y1: p.y1 + 10 } : { x0: p.x0 - w, y0: p.y0 - 40, x1: p.x0, y1: p.y1 + 10 };
}

/** animals and hazards on screen, as boxes to keep the bubble off */
export function dangerRects(v: GuideView, out: Rect[]): Rect[] {
  out.length = 0;
  for (const e of v.enemies) {
    if (e.defeated) continue;
    const x = toScreenX(v, e.x);
    const y = toScreenY(v, e.y);
    if (x < -60 || x > v.cssW + 60 || y < -60 || y > v.cssH + 60) continue;
    const hw = ((e.width ?? 60) / 2 + 16) * v.zoom;
    const hh = ((e.height ?? 50) + 16) * v.zoom;
    out.push({ x0: x - hw, y0: y - hh, x1: x + hw, y1: y + 12 });
  }
  for (const h of v.hazards) {
    const x = toScreenX(v, h.x);
    const y = toScreenY(v, h.y);
    out.push({ x0: x - 40, y0: y - 40, x1: x + 40, y1: y + 40 });
  }
  return wantRects(v, out);
}
/** how far (css px) her card keeps off a want's box (wantRects): a hair of air, so its edge never touches the art */
export const WANT_CLEAR = 8;
/** ... and, as a card is put down, off the sides of what is live (GuideView.dangers): a butler walks 170 px/s, a chair hops 56 */
export const DANGER_ROOM = 56;
/**
 * The want kit on screen (GuideView.wants: wantArt.ts wantKeepOuts): each wanting animal's drawn box, the hanging bat's too (it is no
 * Enemy), and the answer her point ring shows (the hook, the seat). Her card is about them, so it never covers them: they are in the
 * animals (dangerRects) AND in the law (lawRects: the spot he acts on next), which every clear spot beats, the screen swept for one.
 * ENG-CAM39: sideways, 3-9's "The empty hook!" card sat over the hook and her ring once the view held the bat under the HUD; as one of
 * the animals alone it still lost to a spot near her (an overlap there cost less than the distance to a clear one)
 */
export function wantRects(v: GuideView, out: Rect[]): Rect[] {
  const now = out === WANT_SPOT;
  if (now) out.length = 0;
  wantBoxes(v, v.wants, WANT_CLEAR, out);
  // (what is live: for where she hovers, where it is; to put a card, with room beside it to walk in, or it was under it again at once)
  return wantBoxes(v, v.dangers, now ? WANT_CLEAR : DANGER_ROOM, out);
}
function wantBoxes(v: GuideView, boxes: GuideView['wants'], side: number, out: Rect[]): Rect[] {
  for (const b of boxes) {
    const x0 = toScreenX(v, b.x0), x1 = toScreenX(v, b.x1), y0 = toScreenY(v, b.y0), y1 = toScreenY(v, b.y1);
    if (x1 < -60 || x0 > v.cssW + 60 || y1 < -60 || y0 > v.cssH + 60) continue;
    out.push({ x0: x0 - side, y0: y0 - WANT_CLEAR, x1: x1 + side, y1: y1 + WANT_CLEAR });
  }
  return out;
}

/** how far in front of him his punch reaches (world px), so she never hovers there */
export const PUNCH_REACH = 90;

/**
 * Where she hovers beside Pokey (screen px, her middle): behind his shoulder, on the side he is not facing. Never on his body or in
 * front of him where his punch goes: with his back to the screen's edge she hovers above his head instead, a little behind. Never on a
 * score pop-up ("+100 FLOWER!"): she rises above it (QA, v189: at the first snake in 1-3 she hovered on him, in front of his punch, over
 * the pop-up).
 */
/** is she, hovering at (x, y), on a guardian's face or his open words (GuideView.faces)? */
export function onFaces(v: GuideView, x: number, y: number, m = 4): boolean {
  return !!v.faces?.some((b) => x + DOT_HALF.w + m > toScreenX(v, b.x0) && x - DOT_HALF.w - m < toScreenX(v, b.x1) && y + DOT_HALF.h + m > toScreenY(v, b.y0) && y - DOT_HALF.h - m < toScreenY(v, b.y1));
}
/** a guardian's face and his open words on the screen, a little room round them */
export const faceRects = (v: GuideView, m = 6): Rect[] => (v.faces ?? []).map((b) => ({ x0: toScreenX(v, b.x0) - m, y0: toScreenY(v, b.y0) - m, x1: toScreenX(v, b.x1) + m, y1: toScreenY(v, b.y1) + m }));
/** does a card there hide his face, or his open words? Of his face (GuideView.faces has it first) a quarter of its box, for that has air over the brow and beside it: 4-10's card gave way to her, right across the screen, while it
 *  lay over 6 to 15 of a hundred parts of it, feathers and sky, and her face was free (12-31). Of his words no more than an edge */
export function hidesFace(v: GuideView, x: number, y: number, w: number, h: number): boolean {
  return faceRects(v, 0).some((k, i) => overlap({ x0: x, y0: y - BUBBLE_TAG_H, x1: x + w, y1: y + h }, k) > (i ? 0.04 : 0.25) * (k.x1 - k.x0) * (k.y1 - k.y0));
}
/**
 * HER CARD WHERE A GUARDIAN IS MET (the lead, 12-31): it chooses its place once, for all the time of its line. At the top of the screen, at one side, at the other or between, clear of what the page itself hangs there (the hearts,
 * the lives, the menu): sideways beside them, upright, where a card is nearly as wide as the screen, under them; or a little lower; upright also in the ground under his feet. It takes the one that lies least on his face, his open words, what the
 * guardian wants seen (his cast's `wants`) and Pokey's way from side to side; of two as good, the farther from his face, or the side the guardian himself names (GuideView.corner). `from`: it gives way to a face, once: any place but that.
 */
export function guardianCorner(v: GuideView, w: number, h: number, safe: SafeArea, from?: { x: number; y: number }): { bub: BubblePlace; dot: { x: number; y: number }; clear: boolean } {
  const r = safe.rect, port = v.cssH > v.cssW, never = safe.never ?? [], tag = BUBBLE_TAG_H, box = (x: number, y: number): Rect => ({ x0: x, y0: y - tag, x1: x + w, y1: y + h });
  const faces = faceRects(v, 24), f = v.faces?.[0], fx = f ? toScreenX(v, (f.x0 + f.x1) / 2) : v.cssW / 2, fy = f ? toScreenY(v, (f.y0 + f.y1) / 2) : 0, lane = guardianLane(v), him = pokeyRect(v, 12), wants = wantBoxes(v, v.wants, 0, []);
  const at: Array<{ x: number; y: number; side: 'left' | 'mid' | 'right'; /** it is taken only when the ones over it are not free */ less?: number; low?: true }> = [];
  for (const side of ['left', 'right', 'mid'] as const) {
    const x0 = side === 'left' ? r.x0 : side === 'right' ? r.x1 - w : (r.x0 + r.x1 - w) / 2; let x = x0, under = r.y0;
    for (const k of [...never].sort((a, b) => (side === 'right' ? b.x0 - a.x0 : a.x1 - b.x1))) if (overlap(box(x, r.y0), k) > 0) x = side === 'right' ? Math.max(r.x0, k.x0 - 8 - w) : Math.min(r.x1 - w, k.x1 + 8);
    for (const k of [...never].sort((a, b) => a.y1 - b.y1)) if (overlap(box(x0, under), k) > 0) under = k.y1 + tag + 6;
    if (port) at.push({ x: x0, y: under, side }, { x: x0, y: under + h + tag + 90, side, less: 300 }, { x: x0, y: Math.min(r.y1 - h, lane.y1 + tag + 12), side, less: 900, low: true }); else at.push({ x, y: r.y0, side }, { x: x0, y: under > r.y0 ? under : r.y0 + h + tag + 30, side, less: 500 });
  }
  let best = at[0], cost = Infinity, clear = false;
  for (const q of at) {
    if (from && Math.abs(q.x - from.x) < w / 2 && Math.abs(q.y - from.y) < h) continue;
    // (how much of the card lies on a thing, 0 to 1; on his face or on Pokey not even a corner of it, while there is another place)
    const b = box(q.x, q.y), on = (ks: readonly Rect[]) => ks.reduce((n, k) => n + overlap(b, k), 0) / (w * (h + tag)), face = on(faces), me = on([him]);
    const c = (q.less ?? 0) + (on(never) > 0 ? 1e6 : 0) + (face > 0 ? 1500 + 4000 * face : 0) + (me > 0 ? 1500 + 4000 * me : 0) + 700 * on(wants) + 600 * on(safe.keepOut) + 400 * on([lane]) - 0.6 * Math.hypot(q.x + w / 2 - fx, q.y + h / 2 - fy) + (q.side === 'mid' ? 60 : 0) + (v.corner && q.side !== v.corner ? 400 : 0);
    if (c < cost) { cost = c; best = q; clear = !hidesFace(v, q.x, q.y, w, h); }
  }
  const dx = best.x + w / 2 < v.cssW / 2 ? w - 30 : 18; return { bub: { x: best.x, y: best.y, tail: best.low ? 't' : 'b', at: dx, cost: 0 }, dot: { x: best.x + dx + 8, y: best.low ? best.y - tag - 24 : best.y + h + 34 }, clear };
}
/** where Pokey comes in a guardian's room, from side to side: the ground he runs on and one hop over it */
export function guardianLane(v: GuideView): Rect { const r = pokeyRect(v, 0), hop = JUMP_RISE_1 * v.zoom; return { x0: 0, y0: r.y0 - (v.grounded ? hop : 0), x1: v.cssW, y1: r.y1 + (v.grounded ? 8 : hop) }; }
/** the place itself, or, when it is on one, the nearest that is on none and not on Pokey; none at all: as it is */
function offFaces(v: GuideView, at: { x: number; y: number }): { x: number; y: number } {
  if (!onFaces(v, at.x, at.y)) return at;
  let best = at, far = Infinity;
  for (let y = hoverTop(v); y <= v.cssH * 0.72; y += 18) for (let x = 28; x <= v.cssW - 28; x += 18) {
    const d = Math.hypot(x - at.x, (y - at.y) * 1.2); if (d < far && !onFaces(v, x, y, 8) && !dotOnHim(v, x, y)) { best = { x, y }; far = d; }
  }
  return best;
}
/** she has a place of her own here (GuideView.stand): on the screen, held in it; and the side she comes and goes on: that one, else behind him */
const standSpot = (v: GuideView, s: { x: number; y: number }): { x: number; y: number } => ({ x: Math.max(28, Math.min(v.cssW - 28, toScreenX(v, s.x))), y: Math.max(hoverTop(v), Math.min(v.cssH - 40, toScreenY(v, s.y))) });
export const comesFromLeft = (v: GuideView): boolean => (v.stand ? toScreenX(v, v.stand.x) < v.cssW / 2 : v.facing > 0);
export function hoverSpot(v: GuideView): { x: number; y: number } {
  if (v.stand) return offFaces(v, standSpot(v, v.stand));
  const p = pokeyRect(v, 0);
  const cx = (p.x0 + p.x1) / 2;
  const half = (p.x1 - p.x0) / 2;
  const top = guideSafeArea(v.cssW, v.cssH).rect.y0 + 20;
  // (his painting is wider than his body box: keep clear of his arms and his pack; at 52 her wing sat on his back upright, QA 1-7,
  // 2026-10-28)
  const off = half + 64;
  let x = cx - v.facing * off;
  let y = Math.max(top, p.y0 - 14);
  if (x < 28 || x > v.cssW - 28) {
    // his back is to the edge: above his head (clear of his ears and hat), on his back half
    x = Math.max(28, Math.min(v.cssW - 28, cx - v.facing * half * 0.6));
    y = Math.max(top, p.y0 - 62);
  }
  // keep off his body and his punch reach (she is about 26 px either side of her middle)
  const reach = PUNCH_REACH * v.zoom;
  const no = { x0: v.facing > 0 ? p.x0 - 8 : p.x0 - reach, y0: p.y0 - 30, x1: v.facing > 0 ? p.x1 + reach : p.x1 + 8, y1: p.y1 };
  if (x + 26 > no.x0 && x - 26 < no.x1 && y + 20 > no.y0 && y - 20 < no.y1) y = Math.max(top, no.y0 - 24);
  // and off the score pop-ups, which float up from where a pickup was
  for (let i = 0; i < v.popups.length; i++) {
    const q = v.popups[i];
    const sx = toScreenX(v, q.x);
    const sy = toScreenY(v, q.y);
    if (Math.abs(sx - x) < 70 && Math.abs(sy - y) < 44) y = Math.max(top, sy - 48);
  }
  // and off a want's drawn box (wantRects: the animal her line may be about, the answer she points at): she is about it, never on it.
  // The other side of him first, then just over the box. ENG-CAM39 job 8b: sideways she hovered on the calmed bat's head while
  // "Look! It's copying you." was up
  const onWant = (sx: number, sy: number) => wantRects(v, WANT_SPOT).some((b) => sx + 26 > b.x0 && sx - 26 < b.x1 && sy + 20 > b.y0 && sy - 20 < b.y1);
  if (onWant(x, y)) {
    const ox = Math.max(28, Math.min(v.cssW - 28, cx + v.facing * off));
    const oy = Math.max(top, p.y0 - 14);
    const ahead = { x0: v.facing > 0 ? p.x1 : p.x0 - reach, x1: v.facing > 0 ? p.x1 + reach : p.x0 };
    if (!onWant(ox, oy) && !(ox + 26 > ahead.x0 && ox - 26 < ahead.x1 && oy + 20 > no.y0)) return { x: ox, y: oy };
    for (const b of wantRects(v, WANT_SPOT)) if (x + 26 > b.x0 && x - 26 < b.x1 && y + 20 > b.y0 && y - 20 < b.y1) y = Math.max(top, b.y0 - 22);
  }
  return offFaces(v, { x, y });
}
/** half of her as she hovers (px): what of her must keep off him */
export const DOT_HALF = { w: 26, h: 20 };
/** is she, hovering at (x, y), over him? His painted head and ears stand over his box, his arms past its sides */
export function dotOnHim(v: GuideView, x: number, y: number, m = 6): boolean {
  const p = pokeyRect(v, m);
  return x + DOT_HALF.w > p.x0 && x - DOT_HALF.w < p.x1 && y + DOT_HALF.h > p.y0 - 8 && y - DOT_HALF.h < p.y1;
}
/**
 * Where she goes when he has come under her as she hovers (ENG-W5T, the lead 12-23: at the door she hung on his face, and on the green words
 * there). She landed beside him, but her place is a spot on the SCREEN and he moves on it: up a vine, or on to a door where the view stands
 * still. Off him, off the words that float up (popups), off what is live or wanted and off her own card. On the ground behind him (hoverSpot);
 * on a vine, a net or a rope, where he has no punch, on the side she is already; at the door on the side he came from, at his
 * chest, under the words.
 */
export function besideSpot(v: GuideView, x: number, y: number, card: Rect | null = null): { x: number; y: number } {
  const p = pokeyRect(v, 0), cx = (p.x0 + p.x1) / 2, half = (p.x1 - p.x0) / 2, off = half + 64;
  const top = guideSafeArea(v.cssW, v.cssH).rect.y0 + 20;
  const door = v.door !== undefined;
  const y0 = Math.max(top, door ? (p.y0 + p.y1) / 2 : p.y0 - 14);
  const home = hoverSpot(v);
  // (the free side of the door is the one he came from: as he cheers he steps on through it, and she does not change sides for that)
  const side = door ? -v.facing : x >= cx ? 1 : -1;
  // (held on the screen: near its edge she is a little nearer him, as long as she is clear of him)
  const hold = (x1: number) => Math.max(28, Math.min(v.cssW - 28, x1));
  const sides = [{ x: hold(cx + side * off), y: y0 }, { x: hold(cx - side * off), y: y0 }];
  const over = { x: hold(cx + side * half * 0.6), y: Math.max(top, p.y0 - 62) };
  const list = door || v.climbing || v.swinging || v.hanging ? [...sides, home, over] : [home, over];
  const hit = (q: { x: number; y: number }, b: Rect) => q.x + DOT_HALF.w > b.x0 && q.x - DOT_HALF.w < b.x1 && q.y + DOT_HALF.h > b.y0 && q.y - DOT_HALF.h < b.y1;
  const clear = (q: { x: number; y: number }) =>
    q.x >= 28 && q.x <= v.cssW - 28 && !dotOnHim(v, q.x, q.y) && !(card && hit(q, card)) && !wantRects(v, WANT_SPOT).some((b) => hit(q, b)) &&
    !v.popups.some((n) => Math.abs(toScreenX(v, n.x) - q.x) < 70 && Math.abs(toScreenY(v, n.y) - 6 - q.y) < DOT_HALF.h + 10);
  return list.find(clear) ?? list.find((q) => q.x >= 28 && q.x <= v.cssW - 28 && !dotOnHim(v, q.x, q.y) && !onFaces(v, q.x, q.y)) ?? home;
}
/** the highest she hovers (her middle, px): under the HUD's band */
const hoverTop = (v: GuideView): number => guideSafeArea(v.cssW, v.cssH).rect.y0 + 20;
/** she eases to her new place this fast (ms, as 1 - exp(-dt / this)): she is off him in a wingbeat or two */
export const ASIDE_MS = 90;
/** ... one frame on, from (at.x, at.y) to `to`: over his head when it is on his other side, and never on him on the way (moved in place) */
export function easeAside(v: GuideView, at: { x: number; y: number }, to: { x: number; y: number }, dt: number): void {
  const p = pokeyRect(v, 6), cx = (p.x0 + p.x1) / 2, up = p.y0 - 8 - DOT_HALF.h;
  // (no room over his head, under the HUD: she stays on her side of him)
  const across = (at.x - cx) * (to.x - cx) < 0 && to.y > up && up >= hoverTop(v);
  const k = 1 - Math.exp(-Math.max(0, dt) / ASIDE_MS);
  at.y += ((across ? up - 12 : to.y) - at.y) * k;
  // (she goes across only once she is over his ears)
  if (!across || at.y <= up) at.x += (to.x - at.x) * k;
  if (Math.hypot(to.x - at.x, to.y - at.y) < 0.5) { at.x = to.x; at.y = to.y; }
  if (!dotOnHim(v, at.x, at.y)) return;
  offHim(v, at, across);
}
/** she is moved off him the short way (in place): off her side, or up over his head when that is nearer (`over`: only up). He moves faster than she eases */
export function offHim(v: GuideView, at: { x: number; y: number }, over = false): void {
  if (!dotOnHim(v, at.x, at.y)) return;
  const p = pokeyRect(v, 6), cx = (p.x0 + p.x1) / 2, up = p.y0 - 8 - DOT_HALF.h;
  const s = at.x >= cx ? 1 : -1, sx = s > 0 ? p.x1 + DOT_HALF.w : p.x0 - DOT_HALF.w;
  if (up >= hoverTop(v) && (over || Math.abs(sx - at.x) > at.y - up || sx < DOT_HALF.w || sx > v.cssW - DOT_HALF.w)) at.y = up;
  else at.x = sx;
}
/** she flies over him, never across him: how far up (px) she is lifted off her way at (x, y), bound for `toX`, one frame on from `lift` */
export function flyLift(v: GuideView, x: number, y: number, toX: number, lift: number, dt: number): number {
  const p = pokeyRect(v, 6), up = p.y0 - 8 - DOT_HALF.h;
  // (he is on what is left of her way, or a wingbeat behind her)
  const meets = Math.max(x, toX) + DOT_HALF.w > p.x0 && Math.min(x, toX) - DOT_HALF.w < p.x1 && y - DOT_HALF.h < p.y1;
  const want = meets && up >= hoverTop(v) ? Math.max(0, y - up + 4) : 0;
  return lift + (want - lift) * (1 - Math.exp(-Math.max(0, dt) / ASIDE_MS));
}
/** (reused for her spot's want check: nothing made per call beyond the list's fill) */
const WANT_SPOT: Rect[] = [];

/**
 * The landings ahead of him (screen px): the near part of each platform ahead that he will jump onto, and the air just above it where
 * he lands. Her bubble keeps off them (QA, v189: in 1-3 it covered the mossy block he had to jump to, for 6 s). Not the ground he
 * stands on.
 */
/**
 * 1-1's grown steps on screen (helpLadder.ts grownSteps), each with the air over it where he stands: her bubble never covers them, the
 * step line least of all (the Critic, INT-1-1: "Ooh, look! A step." sat over half the step it names, sideways)
 */
export function grownRects(v: GuideView, out: Rect[]): Rect[] {
  const z = v.zoom;
  for (const b of grownSteps()) {
    const x0 = toScreenX(v, b.x), x1 = toScreenX(v, b.x + b.width);
    if (x1 < 0 || x0 > v.cssW) continue;
    out.push({ x0: x0 - 10, y0: toScreenY(v, b.y) - 56 * z, x1: x1 + 10, y1: toScreenY(v, b.y + b.height) + 8 });
  }
  return out;
}

export function landingRects(v: GuideView, out: Rect[]): Rect[] {
  const z = v.zoom;
  const front = v.facing > 0 ? viewRight(v) : viewLeft(v);
  const range = (v.cssW * 0.7) / z;
  for (let i = 0; i < v.platforms.length; i++) {
    const q = v.platforms[i];
    if (q.broken) continue;
    // (the one under his feet)
    if (q.x <= viewRight(v) && q.x + q.width >= viewLeft(v) && Math.abs(q.y - v.py) < 8) continue;
    if (v.travel === 'down') {
      // a way DOWN (R-165.634): the ledge he drops to is below him, to either side, as far down as the screen shows (a soft drop is
      // often more than 160 px); the near 220 px of it either side of him is where he lands and reads what is there
      if (q.y <= v.py + 8 || q.y > v.py + v.cssH / z) continue;
      const mid = viewMid(v);
      const a = Math.max(q.x, mid - range), b = Math.min(q.x + q.width, mid + range);
      if (b <= a) continue;
      const c = Math.max(a, Math.min(b, mid));
      const a2 = Math.max(a, c - 220), b2 = Math.min(b, c + 220);
      out.push({ x0: toScreenX(v, a2), y0: toScreenY(v, q.y) - 80 * z, x1: toScreenX(v, b2), y1: toScreenY(v, q.y) + 14 * z });
      continue;
    }
    const near = v.facing > 0 ? q.x : q.x + q.width;
    const ahead = (near - front) * v.facing;
    if (ahead < -40 || ahead > range) continue;
    if (q.y > v.py + 160 || q.y < v.py - 320) continue;
    // the near 220 px of it: where he lands
    const a = v.facing > 0 ? Math.max(q.x, front) : Math.max(q.x, Math.min(q.x + q.width, front) - 220);
    const b = Math.min(q.x + q.width, a + 220);
    if (b <= a) continue;
    out.push({ x0: toScreenX(v, a), y0: toScreenY(v, q.y) - 80 * z, x1: toScreenX(v, b), y1: toScreenY(v, q.y) + 14 * z });
  }
  return out;
}

// ───────────────────────────── the law: what in-play words never cover ─────────────────────────────

/**
 * How far a running double jump carries him and how high it lifts his feet (world px; physics.ts PHYS: jumpV 640 at gravUp 1900, the
 * second jump 540, at maxRun 285, about a second in the air). The way ahead is about 1.5 of these.
 */
export const JUMP_LEN = 290;
export const JUMP_RISE = 190;
/** a single jump's rise (jumpV 640 at gravUp 1900: about 108): the core of the way ahead, which words never cover even when cramped */
export const JUMP_RISE_1 = 110;
export const AHEAD_JUMPS = 1.5;

/**
 * The way ahead of him (screen px), where his next jump or two goes (the law, Matt 2026-11-01, D10: in-play words never cover Pokey, the
 * spot he must act on next, nor the space ahead of him within his next ~1.5 jumps). From his middle forward 1.5 jumps, from under his
 * feet (the lip, the ledge) up to the top of a double jump over his head. Climbing, it is the vine above him; falling or gliding, it
 * reaches down ahead of him too. Clipped to the screen.
 */
export type AheadProbe = Pick<GuideView, 'px' | 'py' | 'pw' | 'ph' | 'zoom' | 'camX' | 'camY' | 'cssW' | 'cssH' | 'facing' | 'climbing' | 'grounded' | 'vy' | 'gliding'> & Partial<Pick<GuideView, 'travel'>>;
/** (`out`: filled in place, for a caller in the frame loop that may not allocate: Meeca's thought cloud) */
/**
 * the move the words are about, which sets the shape of the way ahead (the lead's check, 4-2 upright: a glide tip's box sat where the
 * glide goes, down and forward): 'jump' the arc of a jump or two; 'glide' (or falling) a cone down and forward to the bottom of the
 * screen; 'climb' the trunk or vine above him; 'swing' the arc of a swing, ahead and down then up
 */
export type AheadMove = 'jump' | 'glide' | 'climb' | 'swing';
/** the move a line teaches, from its move or its topic (dotGuide.ts GuideLine) */
export function aheadMoveOf(l: { move?: string; topic?: string } | null | undefined): AheadMove {
  if (!l) return 'jump';
  if (l.move === 'glide') return 'glide';
  if (l.move === 'climb' || l.topic === 'trunk') return 'climb';
  if (l.move === 'grab' || l.move === 'leap' || l.topic === 'vine') return 'swing';
  return 'jump';
}
export function aheadZone(v: AheadProbe, out: Rect = { x0: 0, y0: 0, x1: 0, y1: 0 }, rise = JUMP_RISE, move: AheadMove = 'jump'): Rect {
  const z = v.zoom;
  const x0 = (viewLeft(v) - v.camX) * z;
  const x1 = (viewRight(v) - v.camX) * z;
  const feet = (v.py - v.camY) * z;
  const head = (v.py - v.ph - v.camY) * z;
  const len = JUMP_LEN * AHEAD_JUMPS * z;
  let a: number, b: number, c: number, d: number;
  // (what he is doing now wins over what the words are about: on the vine it is the climb, in the air falling it is the way down)
  const m: AheadMove = v.climbing ? 'climb' : !v.grounded && (v.gliding || v.vy > 120) ? 'glide' : move;
  if (v.travel === 'down') {
    // a stage that travels DOWN (R-165.456): the way on is below him, to either side, wherever the next ledge is; the words go above.
    // On a vine, the stretch under his feet as well as over his head (straight up or down on a vine always climbs). Off it, from just
    // over the ledge he stands on (the lip he drops from) to the bottom of the screen, 1.5 jumps either side; falling, from his head
    const mid = (x0 + x1) / 2;
    const reach = JUMP_RISE * AHEAD_JUMPS * z;
    a = m === 'climb' ? x0 - 70 * z : mid - len;
    b = m === 'climb' ? head - reach : m === 'glide' ? head - 30 * z : feet - 34 * z;
    c = m === 'climb' ? x1 + 70 * z : mid + len;
    d = m === 'climb' ? feet + reach : v.cssH;
  } else if (m === 'climb') {
    // up the vine: the stretch above him, and the leap off it either side of his hands
    a = x0 - 70 * z;
    b = head - JUMP_RISE * AHEAD_JUMPS * z;
    c = x1 + 70 * z;
    d = head + 20 * z;
  } else if (m === 'glide') {
    // down and forward, to the bottom of the screen (a glide from a high branch falls a screen or more)
    const mid = (x0 + x1) / 2;
    a = v.facing > 0 ? mid : mid - len * 1.2;
    b = head - 30 * z;
    c = v.facing > 0 ? mid + len * 1.2 : mid;
    d = v.cssH;
  } else if (m === 'swing') {
    // the swing's arc: out ahead, down under the liana's grab and up again
    const mid = (x0 + x1) / 2;
    a = v.facing > 0 ? mid : mid - len * 1.2;
    b = head - rise * z - 12;
    c = v.facing > 0 ? mid + len * 1.2 : mid;
    d = feet + len * 0.5;
  } else {
    const mid = (x0 + x1) / 2;
    const down = 34 * z;
    a = v.facing > 0 ? mid : mid - len;
    b = head - rise * z - 12;
    c = v.facing > 0 ? mid + len : mid;
    d = feet + down;
  }
  out.x0 = Math.max(0, a);
  out.y0 = Math.max(0, b);
  out.x1 = Math.min(v.cssW, c);
  out.y1 = Math.min(v.cssH, d);
  return out;
}

/**
 * The spots he must act on next (screen px), pushed onto `out`: the take-off lip at the end of the ledge he stands on, the rope or liana
 * he must grab (its near post or its hanging end) and, hanging from a rope, both its posts; an animal or a hazard ahead (its
 * tell); and the landings ahead (landingRects). Within 1.5 jumps of him, or the whole rope he is on.
 */
export function actionRects(v: GuideView, out: Rect[]): Rect[] {
  const z = v.zoom;
  const f = v.facing;
  const front = f > 0 ? viewRight(v) : viewLeft(v);
  const reach = JUMP_LEN * AHEAD_JUMPS;
  const ahead = (x: number) => (x - front) * f;
  const sx = (x: number) => toScreenX(v, x);
  const sy = (y: number) => toScreenY(v, y);
  // the lip he takes off from: the end of the ledge under him, toward where he goes
  if (v.grounded) {
    for (let i = 0; i < v.platforms.length; i++) {
      const q = v.platforms[i];
      if (q.broken || q.x > viewRight(v) || q.x + q.width < viewLeft(v) || Math.abs(q.y - v.py) > 8) continue;
      const lip = f > 0 ? q.x + q.width : q.x;
      if (ahead(lip) > reach) continue;
      out.push({ x0: sx(lip) - 60 * z, y0: sy(q.y) - 90 * z, x1: sx(lip) + 40 * z, y1: sy(q.y) + 40 * z });
    }
  }
  // the rope he must grab (its near post, where he jumps for it), or the far post of the one he hangs from
  for (let i = 0; i < v.ropes.length; i++) {
    const r = v.ropes[i];
    const on = v.hanging && viewRight(v) > r.x0 && viewLeft(v) < r.x1 && Math.abs(v.py - v.ph - r.y) < 120;
    const near = f > 0 ? r.x0 : r.x1;
    const far = f > 0 ? r.x1 : r.x0;
    // (hanging from it: both posts, the far one he lets go at and the one he took off from, which is still his to fall back to: D10's
    // own frame, 8-2 sideways at the grab, had the box over the take-off post)
    const ends = on ? [far, near] : ahead(near) > -60 && ahead(near) < reach ? [near] : [];
    for (const x of ends) {
      const g = x === r.x0 ? r.g0 : r.g1;
      out.push({ x0: sx(x) - 60 * z, y0: sy(r.y) - 70 * z, x1: sx(x) + 60 * z, y1: sy(g) + 24 * z });
    }
  }
  // the liana or trunk he must grab next: its lower stretch, where a jump takes it
  for (let i = 0; i < v.vines.length; i++) {
    const vi = v.vines[i];
    if (ahead(vi.x) < 0 || ahead(vi.x) > reach) continue;
    if (v.climbing && Math.abs(vi.x - viewMid(v)) < 30) continue;
    const y1 = Math.min(vi.bottomY, v.py + 60);
    const y0 = Math.max(vi.topY, y1 - 260);
    out.push({ x0: sx(vi.x) - 44 * z, y0: sy(y0), x1: sx(vi.x) + 44 * z, y1: sy(y1) + 20 * z });
  }
  // an animal or a hazard ahead: what it does (its tell) is the next thing to read
  for (let i = 0; i < v.enemies.length; i++) {
    const e = v.enemies[i];
    if (e.defeated || ahead(e.x) < -80 || ahead(e.x) > reach + 120) continue;
    const hw = ((e.width ?? 60) / 2 + 16) * z;
    const hh = ((e.height ?? 50) + 24) * z;
    out.push({ x0: sx(e.x) - hw, y0: sy(e.y) - hh, x1: sx(e.x) + hw, y1: sy(e.y) + 12 * z });
  }
  // a bush ahead: where he hides from a watcher (1-7's eagle: "Slide down in a bush to hide.")
  for (let i = 0; i < v.bushes.length; i++) {
    const b = v.bushes[i];
    if (ahead(b.x + b.w / 2) < -60 || ahead(b.x + b.w / 2) > reach) continue;
    out.push({ x0: sx(b.x) - 10 * z, y0: sy(b.y) - 110 * z, x1: sx(b.x + b.w) + 10 * z, y1: sy(b.y) + 16 * z });
  }
  for (let i = 0; i < v.hazards.length; i++) {
    const h = v.hazards[i];
    if (ahead(h.x) < -80 || ahead(h.x) > reach + 120) continue;
    out.push({ x0: sx(h.x) - 44 * z, y0: sy(h.y) - 44 * z, x1: sx(h.x) + 44 * z, y1: sy(h.y) + 44 * z });
  }
  return landingRects(v, out);
}

/** everything in-play words may never cover (the law, D10), but the HUD (SafeArea.never): Pokey with room, the way ahead, the spots he acts on next */
export function lawRects(v: GuideView, out: Rect[], room = 24, move: AheadMove = 'jump'): Rect[] {
  out.push(pokeyRect(v, room));
  // (the way ahead up to a single jump's reach; the high arc of a double jump above it is softAhead: it gives way first when no spot
  // on the screen is clear of everything)
  out.push(aheadZone(v, undefined, JUMP_RISE_1, move));
  // (a want and the answer Dot points at: what the line is about, and what he does next, wantRects)
  wantRects(v, out);
  return actionRects(v, out);
}
/** the high arc of the way ahead (a double jump's, above a single jump's reach): the first thing to give way on a cramped screen */
export function softAhead(v: GuideView, out: Rect[], move: AheadMove = 'jump'): Rect[] {
  out.push(aheadZone(v, undefined, JUMP_RISE, move));
  return out;
}
/** the pickups on screen (petals, blooms, hearts, finds): words keep off them when another spot is free (the lead's check, 4-2) */
export function pickupRects(v: GuideView, out: Rect[]): Rect[] {
  for (let i = 0; i < v.collectibles.length; i++) {
    const c = v.collectibles[i];
    if (c.collected || c.hidden) continue;
    const x = toScreenX(v, c.x);
    const y = toScreenY(v, c.y);
    if (x < -40 || x > v.cssW + 40 || y < -40 || y > v.cssH + 40) continue;
    const r = 26 * v.zoom + 6;
    out.push({ x0: x - r, y0: y - r, x1: x + r, y1: y + r });
  }
  return out;
}

/** a boss's open weak spot on screen, grown by `m` (its NOW! marker sits just above it), or null while it is closed */
export function weakSpotRect(v: GuideView, m = 30): Rect | null {
  if (!v.weakOn) return null;
  const x = toScreenX(v, v.weakX);
  const y = toScreenY(v, v.weakY);
  return { x0: x - m, y0: y - m - 36, x1: x + v.weakW * v.zoom + m, y1: y + v.weakH * v.zoom + m };
}

/** the score pop-ups on screen, as boxes to keep her bubble off */
export function popupRects(v: GuideView, out: Rect[]): Rect[] {
  for (let i = 0; i < v.popups.length; i++) {
    const q = v.popups[i];
    const x = toScreenX(v, q.x);
    const y = toScreenY(v, q.y);
    out.push({ x0: x - 70, y0: y - 60, x1: x + 70, y1: y + 16 });
  }
  return out;
}

/**
 * In a boss fight her bubble keeps out of the arena's middle (QA v189, 1-10 upright: it covered the hanging ledge and the space the
 * boss rears into): a corner band, on the side away from the boss. Upright the top band under the boss bar, else the bottom band above
 * the thumb zones; sideways the top band. Off Pokey, the open weak spot and its NOW!, and the ledges (`hard`). Dot hovers by the bubble's
 * inner corner, off Pokey. Returns the bubble (tail toward her) and her spot.
 */
export function cornerBubble(v: GuideView, w: number, h: number, safe: SafeArea, hard: readonly Rect[]): { bub: BubblePlace; dot: { x: number; y: number } } {
  const r = safe.rect;
  // the boss (or else the biggest animal on screen), or the arena middle
  let bx = Number.isFinite(v.bossX) ? toScreenX(v, v.bossX) : v.cssW / 2;
  let big = Number.isFinite(v.bossX) ? Infinity : 0;
  for (const e of v.enemies) {
    if (e.defeated) continue;
    const s = (e.width ?? 60) * (e.height ?? 50);
    if (s > big) {
      big = s;
      bx = toScreenX(v, e.x);
    }
  }
  const away = bx > v.cssW / 2 ? 'left' : 'right';
  const near = away === 'left' ? 'right' : 'left';
  const port = v.cssH > v.cssW;
  const xs = (side: 'left' | 'right') => (side === 'left' ? r.x0 : r.x1 - w);
  const top = r.y0;
  // (the bottom band: above the thumb zones, which take the bottom quarter upright)
  const bottom = Math.min(r.y1, v.cssH * 0.76) - h - 34;
  const spots: { x: number; y: number; up: boolean }[] = [
    { x: xs(away), y: top, up: false },
    ...(port ? [{ x: xs(away), y: bottom, up: true }] : []),
    { x: xs(near), y: top, up: false },
    ...(port ? [{ x: xs(near), y: bottom, up: true }] : []),
  ];
  const pk = pokeyRect(v, 10);
  let best: { bub: BubblePlace; dot: { x: number; y: number } } | null = null;
  let bestCost = Infinity;
  for (const s of spots) {
    const box = { x0: s.x, y0: s.y, x1: s.x + w, y1: s.y + h };
    let cost = 0;
    for (const k of safe.keepOut) cost += overlap(box, k) * 3;
    for (const k of hard) cost += overlap(box, k) * 12;
    for (const k of safe.never ?? []) if (overlap(box, k) > 0) cost += 1e7 + overlap(box, k) * 100;
    // her spot: under (or over) the bubble's inner corner; if that is on Pokey, the outer corner
    const inner = s.x === r.x0 ? s.x + w - 24 : s.x + 24;
    const outer = s.x === r.x0 ? s.x + 24 : s.x + w - 24;
    const dy = s.up ? s.y - 30 : s.y + h + 30;
    const dbox = (x: number) => ({ x0: x - 28, y0: dy - 22, x1: x + 28, y1: dy + 22 });
    const dx = overlap(dbox(inner), pk) === 0 ? inner : outer;
    cost += overlap(dbox(dx), pk) * 12;
    if (cost < bestCost) {
      bestCost = cost;
      best = { bub: { x: s.x, y: s.y, tail: s.up ? 't' : 'b', at: dx - s.x, cost }, dot: { x: dx, y: dy } };
      if (cost === 0) break;
    }
  }
  return best!;
}

/** which sides to try for a bubble when she hovers beside him: upright above him (toward his back), sideways behind him at head height */
export function hoverOrder(v: GuideView): ('above' | 'below' | 'left' | 'right')[] {
  const back = v.facing > 0 ? 'left' : 'right';
  const front = v.facing > 0 ? 'right' : 'left';
  // (a way down: above him first, then beside him; under him is the way on, R-165.456)
  if (v.travel === 'down') return ['above', back, front, 'below'];
  return v.cssH > v.cssW ? ['above', back, 'below', front] : [back, 'above', 'below', front];
}

// ───────────────────────────── her pose on the perch ─────────────────────────────

export type PerchPoseName = 'perch' | 'pointFwd' | 'pointUp' | 'pointDown' | 'talk' | 'talkSmall';
/** her beak while she says a line: open, half open, closed between words */
const TALK_SEQ: readonly PerchPoseName[] = ['talkSmall', 'talk', 'talkSmall', 'perch', 'talk', 'talkSmall', 'talk', 'perch'];
const TALK_FPS = 8;

/**
 * Which painted pose she sits in (game/dotPerchAtlasData.ts). While a line is up she talks first (about a quarter second a word, at
 * most 2.6 s), then points at the thing it is about: ahead, up or down, from where it is; a move tip that stays up has her say it again
 * every 6 s. With no line up, or nothing to point at once she has said it, she just sits.
 *   since: ms of play the line has been up (-1: no line);  words: its length;  stays: a move tip (it stays until done)
 *   tdx, tdy: from her middle to the target (screen px), tdx null with no target;  now: a clock for the beak (ms)
 */
export function perchPoseFor(since: number, words: number, stays: boolean, tdx: number | null, tdy: number, now: number): PerchPoseName {
  if (since < 0) return 'perch';
  const talkMs = Math.min(2600, 600 + 260 * words);
  const t = stays ? since % 6000 : since;
  if (t < talkMs) return TALK_SEQ[Math.floor((now / 1000) * TALK_FPS) % TALK_SEQ.length];
  if (tdx === null) return 'perch';
  const s = tdy / (Math.hypot(tdx, tdy) || 1);
  return s < -0.55 ? 'pointUp' : s > 0.55 ? 'pointDown' : 'pointFwd';
}
