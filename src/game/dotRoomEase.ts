/**
 * dotRoomEase — Dot's room's top, eased (ENG-36H; the lead 12-10: "while the chip shows, Dot's room moves down. Make her ease out of it
 * and back, never snap or jump"). The HUD's top band can grow for a moment (the count's box under the counter after a find: hudLayout.ts
 * hudSafeRect chip), which moves her room's top (dotRoom) down. A card or a hover already up is not placed again for that, so DotGuide.tsx
 * keeps her and her card under this eased top instead of the room's own: it glides down to the new top and back up after it, at her
 * usual rest ease (ROOM_EASE_MS: the same 1 - exp(-dt / 160) she follows her place in the light with), never faster. While he is
 * pressing her card it stays where it is (a card must not slide out from under his finger). Pure: no screen, tested in dotRoomEase.test.ts.
 */

/** her rest ease (DotGuide.tsx, 'there' at rest: 1 - exp(-dt / 160)): the room's top never moves her faster than this */
export const ROOM_EASE_MS = 160;

/**
 * The eased top one frame on (px). `cur` NaN: the first frame, set straight to the room's top. `held`: he is pressing her card, it waits.
 * Within half a pixel it settles on the target exactly.
 */
export function easeRoomTop(cur: number, target: number, dt: number, held = false): number {
  if (!Number.isFinite(cur)) return target;
  if (held) return cur;
  const next = cur + (target - cur) * (1 - Math.exp(-Math.max(0, dt) / ROOM_EASE_MS));
  return Math.abs(target - next) < 0.5 ? target : next;
}

/** how far down (px) a thing whose top is at `top` is moved so it sits under the eased room top; 0 when it is under it already */
export const roomPush = (top: number, roomTop: number): number => (Number.isFinite(roomTop) ? Math.max(0, roomTop - top) : 0);

/**
 * THE BOX WAITS FOR HER (the lead, 12-10: the count's box was drawn over her card's words and its "Dot" tag while she glided): the
 * HUD's box shows only once her eased room top has reached the room the box asks for (her card and its tag are then clear of it), then
 * fades in over BOX_FADE_MS. DotGuide.tsx publishes, every frame it runs, which room it has seen (the HUD's guideSafeVersion) and how far
 * its eased top still has to go; VineHud.tsx asks roomSettled for the room it handed her. With no guide running (no publish for
 * GUIDE_GONE_MS) nothing waits.
 */
export const BOX_FADE_MS = 150;
/** her room starts this far under the HUD's band (hudLayout.ts hudSafeRect: bandBottom + 6), so within it of her room's top her card,
 *  its tag and she are clear of the box already (dotRoomEase.test.ts proves it at every size) */
export const ROOM_CLEAR_PX = 6;
export const GUIDE_GONE_MS = 250;
const seen = { ver: -1, lag: 0, at: -1e9 };
export function publishRoom(ver: number, lagPx: number, now: number): void {
  seen.ver = ver;
  seen.lag = lagPx;
  seen.at = now;
}
/** her room as the HUD handed it (`ver`) is where she is now: her guide has seen it and its eased top is within ROOM_CLEAR_PX of it */
export function roomSettled(ver: number, now: number): boolean {
  if (now - seen.at > GUIDE_GONE_MS) return true;
  return seen.ver >= ver && seen.lag <= ROOM_CLEAR_PX;
}
/** the box's opacity one frame on: 0 while she is not settled, then up to 1 over BOX_FADE_MS */
export const boxFade = (prev: number, settled: boolean, dt: number): number => (settled ? Math.min(1, prev + Math.max(0, dt) / BOX_FADE_MS) : 0);

/**
 * HER CARD NEVER JUMPS (ENG-36K; the lead 12-10, the find strip: her card, up already, dropped ~60 px in one frame when the score's pill
 * came in and the card was placed again clear of it). Whatever places a card already up somewhere new (placed again off something that
 * came under it, moved off Pokey), its PLACE glides there at her rest ease (ROOM_EASE_MS), never faster. The place is what DotGuide.tsx
 * places: beside her perch (the offset from her) or a fixed spot on the screen. So what carries her and her card together (her perch
 * scrolling with the stage) and the room's eased top are left as they are: they are not placing it again. A new card (`key`: the line
 * and how she says it) is put at its place at once; while he presses it (`held`) it stays under his finger. Pure: dotRoomEase.test.ts.
 */
export interface CardGlide {
  key: number;
  x: number;
  y: number;
}
export const newCardGlide = (): CardGlide => ({ key: NaN, x: NaN, y: NaN });
/** card `key`'s place shown this frame (written into `g`), its place now `x`, `y` */
export function glideCard(g: CardGlide, key: number, x: number, y: number, dt: number, held = false): CardGlide {
  if (g.key !== key || !Number.isFinite(g.x) || !Number.isFinite(g.y)) {
    g.key = key;
    g.x = x;
    g.y = y;
  } else if (!held) {
    const k = Math.exp(-Math.max(0, dt) / ROOM_EASE_MS);
    const gx = (g.x - x) * k, gy = (g.y - y) * k;
    g.x = Math.abs(gx) < 0.5 ? x : x + gx;
    g.y = Math.abs(gy) < 0.5 ? y : y + gy;
  }
  return g;
}

/**
 * NEVER ACROSS HIM (ENG-W5T, the lead 12-23: "a card may never cover him, on a vine, a net or a rope as on the ground", nor what can hurt him,
 * nor the thing it is about). Its new place was clear, but it slid there in a straight line, over whatever lay between: 5-7 upright, from over
 * his head to under his feet, 0.3 s of it lying across him on his vine; 5-6 upright, over the butler as he poured. So: when what is left of
 * its way crosses one of `keep` (screen px) and its new place is clear of that one, it does not slide: it is put at its new place, and comes
 * in there as a new card does (the caller plays that). Every other way glides, as ENG-36K has it.
 */
export interface KeepBox { x0: number; y0: number; x1: number; y1: number }
/** does a card `w` x `h` (its name tab `tab` over it) going straight from (ax, ay) to (bx, by) pass over `k`? */
export function wayCrosses(ax: number, ay: number, bx: number, by: number, w: number, h: number, tab: number, k: KeepBox): boolean {
  // (the card as a point, the box grown by the card: the part of the way inside it, side to side and up and down)
  let t0 = 0, t1 = 1;
  for (const [a, b, lo, hi] of [[ax, bx, k.x0 - w, k.x1], [ay, by, k.y0 - h, k.y1 + tab]]) {
    const d = b - a;
    if (d === 0) {
      if (a <= lo || a >= hi) return false;
      continue;
    }
    const u = (lo - a) / d, v = (hi - a) / d;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  return t0 < t1;
}
/** ... put past what it would cross: true when it was (the caller brings it in there). (ox, oy): what the glide's place is measured from */
export function hopPast(g: CardGlide, key: number, x: number, y: number, ox: number, oy: number, w: number, h: number, tab: number, keep: readonly KeepBox[], held = false): boolean {
  if (held || g.key !== key || !Number.isFinite(g.x) || !Number.isFinite(g.y) || (g.x === x && g.y === y)) return false;
  const on = (k: KeepBox) => ox + x < k.x1 && ox + x + w > k.x0 && oy + y - tab < k.y1 && oy + y + h > k.y0;
  if (!keep.some((k) => !on(k) && wayCrosses(ox + g.x, oy + g.y, ox + x, oy + y, w, h, tab, k))) return false;
  g.x = x;
  g.y = y;
  return true;
}
