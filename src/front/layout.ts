/**
 * Where everything on the front page stands, from the free size of the screen alone: one answer for the loading picture, the page and the
 * tests. Nothing here is measured from the page, so nothing can move when a font, a picture or a style sheet comes in.
 */
export interface Box { x: number; y: number; w: number; h: number }
export interface Inset { t: number; r: number; b: number; l: number }
export interface Layout {
  way: 'up' | 'side';
  W: number; H: number;
  /** the name's own box (front/name.ts: twice as wide as high; its log fills 96% of the width) */
  name: Box;
  sign: Box; /** how high the board itself is: the rest of the sign is its vines */ board: number;
  /** the vines over the board are cut here (the log's lower edge hides them) */
  doors: Box[]; icon: number; label: number;
  sound: Box; gear: Box; row: Box;
  /** the group: `s` px a unit, its foot line (GROUP) at y `foot`, its middle at x `cx` */
  s: number; cx: number; foot: number;
  /** the ground picture's field: px a unit, and where its ground line (units) lies */
  gs: number; gx: number; gy: number;
}
const clamp = (a: number, v: number, b: number) => Math.max(a, Math.min(v, b)), R = Math.round;
/** the ground pictures (tools/art/front/bake.py): units wide and high, and the line they stand on */
export const FIELD = { up: [560, 1040, 640], side: [1120, 560, 330] } as const;
/** the group's own field (places.ts): its width and middle, its highest head, the line its front row stands on, the line of Pokey's feet */
export const GROUP = { up: { w: 412, mid: 206, top: 161, foot: 606, feet: 514 }, side: { w: 490, mid: 245, top: 6, foot: 390, feet: 313 } } as const;

/** `hasRow`: the quiet row stands at the bottom (not on a first visit: a version and two repair buttons tell a stranger that something breaks here, READ-1 1-1).
 *  `ropes`: the board hangs from the log (false: it stands by itself, so nothing has to reach).
 *  `cover`: how high the screen can get once the browser's bar has gone (the ground reaches there; nothing else uses it) */
export function layout(W: number, H: number, i: Inset = { t: 0, r: 0, b: 0, l: 0 }, cover = H, hasRow = true, ropes = true): Layout {
  const B = 48, h = H - i.t - i.b, w = W - i.l - i.r, x0 = i.l, y0 = i.t, box = (x: number, y: number, bw: number, bh: number): Box => ({ x: R(x0 + x), y: R(y0 + y), w: Math.floor(x0 + x + bw) - R(x0 + x), h: R(bh) });
  const out = (way: 'up' | 'side', o: Omit<Layout, 'way' | 'W' | 'H' | 'gs' | 'gx' | 'gy'>): Layout => {
    const [fw, fh, fl] = FIELD[way], feet = o.foot - (GROUP[way].foot - GROUP[way].feet) * o.s;
    const gs = Math.max((2 * Math.max(o.cx, W - o.cx)) / fw, feet / fl, (Math.max(H, cover) - feet) / (fh - fl), o.s) * 1.004;
    return { way, W, H, ...o, gs, gx: o.cx - (fw / 2) * gs, gy: feet - fl * gs };
  };
  if (H >= W) {
    // (on a narrow phone the log hangs under the two corner buttons, not between them)
    const nw = Math.min(w - 72, h * 0.405, 420), side = (w - nw * 0.96) / 2, name = box((w - nw) / 2, side < 55 ? 55 - nw * 0.066 : clamp(4, h * 0.012, 14), nw, nw / 2);
    const big = clamp(1, Math.min(w / 412, h / 860), 1.5), rh = hasRow ? 46 : 0, row = box(8, h - rh - 4, w - 16, rh), icon = R(clamp(40, h * 0.07, 62) * big), label = R(clamp(14, 14.5 * big, 20) * 2) / 2;
    const dh = icon + label + 5, dy = h - rh - 10 - dh, dw = (w - 10) / 4;
    const sw = Math.min(w * 0.8, h * 0.415, 480), board = R(sw * 0.225), sh = R(sw * 0.425), sign = box((w - sw) / 2, dy - 9 - sh, sw, sh);
    const foot = sign.y + sign.h - board + 5, top = name.y + name.h * 0.96, G = GROUP.up;
    const s = Math.min((foot - top) / (G.foot - G.top), w / G.w);
    return out('up', { name, sign, board, icon, label, row, sound: box(6, 6, B, B), gear: box(w - B - 6, 6, B, B), doors: [0, 1, 2, 3].map((k) => box(5 + k * dw, dy, dw, dh)), s, cx: x0 + w / 2, foot });
  }
  const G = GROUP.side, cw = clamp(272, w * 0.41, 460), cx0 = w - cw - 6, rh = hasRow ? 46 : 0, row = box(cx0, h - rh - 2, cw, rh), icon = R(clamp(38, h * 0.125, 72)), label = clamp(14, h * 0.036, 18);
  const dh = icon + label + 4, dy = h - rh - 5 - dh;
  // (the four doors: even, or where the column is narrow each as wide as its words need: World Map, Story, Satchel, How to Play)
  const need = [5.25, 3.3, 4.05, 5.75].map((n) => n * label), spare = (cw - need.reduce((a, n) => a + n, 0)) / 4, wide = cw / 4 >= need[3] + 2 ? need.map(() => cw / 4) : need.map((n) => n + spare), from = (k: number) => cx0 + wide.slice(0, k).reduce((a, n) => a + n, 0);
  // (the name and the board share what is left above the doors)
  const left = dy - 6, nw = Math.min(cw * 0.94, left * 1.24), name = box(cx0 + (cw - nw) / 2, 2, nw, nw / 2);
  const sw = Math.min(cw * 0.94, (left - (nw / 2) * 0.95) / 0.30), board = R(sw * 0.225), sh = R(sw * 0.425), sign = box(cx0 + (cw - sw) / 2, dy - 6 - sh, sw, sh);
  // (the board's vines always end behind the log: what room is left over goes above the log and under the board, never between them)
  const slack = !ropes ? 0 : Math.max(0, sign.y - (name.y + nw * 0.479) + nw * 0.065); name.y += R(slack * 0.6); sign.y -= R(slack * 0.4);
  const pw = cx0 - 8, s = Math.min(pw / G.w, (h - 4) / (G.foot - G.top));
  return out('side', { name, sign, board, icon, label, row, sound: box(8, 6, B, B), gear: box(60, 6, B, B), doors: [0, 1, 2, 3].map((k) => box(from(k), dy, wide[k], dh)), s, cx: x0 + pw / 2, foot: y0 + h });
}
/** the name log as a thing to hang from: its middle, its lower edge, and px a unit (1 at 412 x 785) */
export const fromName = (L: Layout) => ({ x: L.name.x + L.name.w / 2, y: L.name.y + L.name.w * 0.479, s: L.name.w / 318 });
/** The ground slides to the left, just as far as it must, until its point `x` (units from its own middle) stands left of `to` (units from the name's middle): a face in the
 *  ground that somebody who hangs from the name would cover on a short phone. It still reaches every edge (it grows, about its ground line, if it has to). Only where more than `room` units lie under the name: on a longer phone who hangs there is below the face */
export function slide(L: Layout, free?: { x: number; to: number; room?: number }): Layout {
  const [fw, , fl] = FIELD[L.way], N = fromName(L), to = N.x + (free?.to ?? 0) * N.s;
  if (!free || (L.foot - N.y) / N.s < (free.room ?? 0) || L.gx + (fw / 2 + free.x) * L.gs <= to) return L;
  const gs = Math.max(L.gs, ((L.W - to) / (fw / 2 - free.x)) * 1.004), gx = to - (fw / 2 + free.x) * gs;
  return gx > 0 ? L : { ...L, gs, gx, gy: L.gy + fl * (L.gs - gs) };
}
/** how much smaller what hangs from the name has to be here (1: not at all): `room` units under the name are what it was made for, `py` its own fixed point. Upright it ends at the board, sideways at the foot of the screen */
export const shrink = (L: Layout, fit?: { room: number; py: number }): number => { const N = fromName(L), end = L.way === 'up' ? L.sign.y + L.sign.h - L.board : L.H; return fit ? Math.min(1, ((end - N.y) / N.s - fit.py) / (fit.room - fit.py)) : 1; };
/** how far somebody at the right steps in where the screen ends before unit `room` (a long phone: the group is as wide as it is), `by` units at the most. Those who belong together step together */
export const stepIn = (L: Layout, step?: { room: number; by: number }): number => (step ? clamp(0, step.room - ((L.W - L.cx) / L.s + GROUP[L.way].mid), step.by) : 0);
