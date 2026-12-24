/**
 * courtWall — OLD COURT WALL OF ANY SIZE (SCOUT-W6, 12-24): a wall, a post or a roof of a World 7 level (Floor.stone 'court') laid in courses from single carved stones (askStone.ts), no joint over
 * a joint, its top worn light where he can stand. Each is laid ONCE into a canvas of its own and stamped with one draw a frame. Looks only: the box is the floor's own, to the pixel. Drawn by
 * pieces/courtWallPiece.ts; the painted ground and its boulders leave such a floor alone (protoArt.ts drawProtoScene).
 */
import { ASK_PARTS, askPart, loadAsks } from './askStone.ts';
import { canvasLost } from './canvasLost.ts';
import { isCourt } from './courtKind.ts'; // [ENG-W6MUD]
import { HALL } from './dugPaint.ts'; // [ENG-W6MUD]
import { layHour, skyHour, skyHourKey } from './skyHours.ts'; // [ENG-W6MUD]
import type { Platform } from './types.ts';

/** the stones it is laid of: how wide each kind was carved, how many of it there are */
export const WALL_STONES = [[36, 3], [62, 3], [98, 3], [138, 2]] as const;
const TALL = 46;
/** over its box: its moss and its worn edge hang out by so much (px) */
export const WALL_OUT = 8;
export interface WallStone { x: number; y: number; w: number; h: number; n: string }
/** where each stone lies in a wall `w` by `h`, from its upper left: whole courses, each filled from side to side */
export function wallStones(w: number, h: number, seed: number): WallStone[] {
  let r = (seed * 7919 + 13) % 233280; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const rows = Math.max(1, Math.round(h / TALL)), out: WallStone[] = []; let was: number[] = [], last = '';
  for (let j = 0; j < rows; j++) {
    // (a post is one stone wide; a wider course is broken anew till none of its stones is a sliver or a slab and no joint stands over one below it)
    let joints: number[] = [];
    if (w > 78) for (let tries = 0, best = -1; tries < 24 && best < 14; tries++) {
      const q: number[] = []; for (let x = 0; w - x > 150 || (!q.length && w - x > 78); ) { const left = w - x, k = 38 + rnd() * (Math.min(138, left - 38) - 38); q.push((x += k)); if (w - x < 138 && rnd() < 0.5) break; }
      const ends = [0, ...q, w], thin = Math.min(...ends.slice(1).map((e, n) => e - ends[n])), apart = Math.min(99, ...q.flatMap((a) => was.map((b) => Math.abs(a - b)))), fair = thin < 34 ? 0 : apart;
      if (fair > best) { best = fair; joints = q; }
    }
    [0, ...joints].forEach((a, i, all) => {
      const wide = (all[i + 1] ?? w) - a, [kind, many] = WALL_STONES.reduce((p, q) => (Math.abs(q[0] - wide) < Math.abs(p[0] - wide) ? q : p));
      let n = `b${kind}${'abc'[Math.floor(rnd() * many)]}`; if (n === last) n = `b${kind}${'abc'[('abc'.indexOf(n.at(-1)!) + 1) % many]}`;
      out.push({ x: a, y: (h * j) / rows, w: wide, h: h / rows, n: (last = n) });
    });
    was = joints;
  }
  return out;
}
/** how much of a wall stands over the ground it goes down into (px): the ground's own paint is what is seen from there down */
export const standsOver = (p: Platform, all: readonly Platform[]): number => all.reduce((h, q) => (q !== p && q.type === 'solid' && !isCourt(q) && q.x <= p.x && q.x + q.width >= p.x + p.width && q.y >= p.y + 30 && q.y < p.y + h ? q.y - p.y : h), p.height);
export interface CourtWall { p: Platform; /** (ENG-W6MUD) the hour it was laid in: a beam of these stones wears it as the ground beside it does, and a floor's where `open` says so */ open?: boolean; hour?: string; /** what is seen of it, from its top down */ h: number; /** its top can be stood on, and shows it */ top: boolean; c?: HTMLCanvasElement; /** a bank stands against its left, its right */ bank?: readonly ('l' | 'r')[]; into?: { l?: HTMLCanvasElement; r?: HTMLCanvasElement; hour?: string } }
/** a wall for whoever stamps it himself: the same canvas again while it is whole. Its box begins WALL_OUT in from its corner, two px of it for one of the game's */
export function layWall(had: HTMLCanvasElement | null | undefined, w: number, h: number, seed: number, top: boolean): HTMLCanvasElement {
  if (had && !canvasLost(had, 'courtWall')) return had;
  const c = document.createElement('canvas'), g = c.getContext('2d'), O = WALL_OUT; c.width = Math.ceil(2 * (w + 2 * O)); c.height = Math.ceil(2 * (h + 2 * O)); if (!g) return c;
  g.scale(2, 2); g.translate(O, O);
  g.fillStyle = '#211d1b'; g.fillRect(1, 1, w - 2, h - 2);
  for (const s of wallStones(w, h, seed)) { const p = ASK_PARTS[s.n], b = askPart(s.n), kx = s.w / (p[6] - 6), ky = s.h / TALL; if (b) g.drawImage(b, s.x + p[4] * kx, s.y + p[5] * ky, p[6] * kx, p[7] * ky); }
  if (top) { const p = ASK_PARTS.lipTop, b = askPart('lipTop'); if (b) for (let x = 4; x < w - 4; x += 120) { const part = Math.min(120, w - 4 - x); /* (its stones' corners are round: it ends where they do; ENG-W7DIG saw it stick out) */ g.drawImage(b, 0, 0, (p[2] * part) / 120, p[3], x, p[5], part, p[7]); } }
  return c;
}
/** all of it that is in the view. False while the stones are not in */
/** (ENG-W6MUD) where such a wall stands against a bank of earth, whose side is ragged: its stones go on into it and are lost there, or a slit of sky stood between the two. So far (px) */
export const INTO = 58;
function drawInto(g: CanvasRenderingContext2D, q: CourtWall, side: 'l' | 'r') {
  const s = (q.into ??= {}); let c = s[side];
  if (!c || s.hour !== skyHourKey() || canvasLost(c, 'courtInto')) {
    if (s.hour !== skyHourKey()) { s.l = s.r = undefined; s.hour = skyHourKey(); }
    const whole = layWall(null, 2 * INTO, q.h, q.p.id + (side === 'l' ? 1 : 2), q.top), O = WALL_OUT; c = document.createElement('canvas'); c.width = 2 * INTO; c.height = whole.height; const k = c.getContext('2d'); if (!k) return;
    k.drawImage(whole, side === 'l' ? 2 * (INTO + O) : 2 * O, 0, 2 * INTO, whole.height, 0, 0, 2 * INTO, whole.height); const h = skyHour(); if (h) layHour(k, h.earth, 0, 0, c.width, c.height, h.pale);
    const f = k.createLinearGradient(side === 'l' ? c.width : 0, 0, side === 'l' ? 0 : c.width, 0); f.addColorStop(0, '#000'); f.addColorStop(0.55, '#000'); f.addColorStop(1, 'rgba(0, 0, 0, 0)'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = f; k.fillRect(0, 0, c.width, c.height); s[side] = c;
  }
  g.drawImage(c, side === 'l' ? q.p.x - INTO : q.p.x + q.p.width, q.p.y - WALL_OUT, INTO, c.height / 2);
}
export function drawCourtWall(g: CanvasRenderingContext2D, q: CourtWall): boolean {
  // [ENG-W6MUD] (one carved stone, hall.py `fallen`, 104 by 54, over whatever box it was given)
  if (q.p.stone === 'fallen') { const p = HALL.load() ? HALL.part('fallen') : null; if (p) { const kx = q.p.width / 104, ky = q.p.height / 54; g.drawImage(p.c, q.p.x + p.x * kx, q.p.y + p.y * ky, p.w * kx, p.h * ky); return true; } }
  if (!loadAsks()) return false;
  const was = q.c; if (q.hour !== undefined && q.hour !== skyHourKey()) q.c = undefined;
  q.c = layWall(q.c, q.p.width, q.h, q.p.id, q.top);
  if (q.c !== was) { q.hour = skyHourKey(); const h = q.p.art === 'kit' || q.open ? skyHour() : null, c = h && q.c.getContext('2d'); if (h && c) { c.setTransform(1, 0, 0, 1, 0, 0); layHour(c, h.earth, 0, 0, q.c.width, q.c.height, h.pale); } } // [ENG-W6MUD]
  for (const side of q.bank ?? []) drawInto(g, q, side);
  g.drawImage(q.c, q.p.x - WALL_OUT, q.p.y - WALL_OUT, q.c.width / 2, q.c.height / 2); return true;
}
/** WHAT A LINE OF LIGHT IS CUT INTO WHERE IT CROSSES OPEN AIR: the last of an old wall far behind him, worn away at both sides, pale with the air between, no line round it: nothing to stand on */
export interface LineBack { x: number; y: number; w: number; h: number; seed: number; /** the air between him and it (unset: dawn's) */ air?: string; /** the most of its top and foot course that is gone at either side */ worn?: number; /** stones of its top course are missing, too: nobody takes it for a way */ gone?: true; /** it goes down into the dark, from so many px down to its foot */ dark?: number; c?: HTMLCanvasElement }
/** what a dark hole goes down into */
export const SHAFT = '#181211';
const BACK = { half: 58, least: 30, step: 10, ragged: 30 } as const;
export function lineBacks(lines: ReadonlyArray<ReadonlyArray<{ x: number; y: number }>>, solids: readonly Platform[]): LineBack[] {
  const out: LineBack[] = [], open = (x: number, y: number) => !solids.some((p) => p.type === 'solid' && p.x <= x && p.x + p.width >= x && p.y <= y && p.y + p.height >= y), B = BACK;
  for (const pts of lines) for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], up = a.x === b.x; if (!up && a.y !== b.y) continue;
    const lo = up ? Math.min(a.y, b.y) : Math.min(a.x, b.x), hi = up ? Math.max(a.y, b.y) : Math.max(a.x, b.x); let from: number | null = null;
    for (let q = lo; q <= hi + B.step; q += B.step) {
      const air = q <= hi && (up ? open(a.x, q) : open(q, a.y));
      if (air && from === null) from = q;
      if (!air && from !== null) { if (q - from >= B.least) { const s = from - 34, e = q + 24; const over = up ? 0 : Math.max(a.y - B.half, ...solids.filter((p) => p.type === 'solid' && p.y + p.height <= a.y && p.x < e && p.x + p.width > s).map((p) => p.y + 6).filter((y) => y < a.y)); out.push(up ? { x: a.x - B.half, y: s, w: 2 * B.half, h: e - s, seed: Math.round(a.x + s) } : /* (never over the floor it runs under) */ { x: s, y: over, w: e - s, h: a.y + B.half - over, seed: Math.round(a.y + s) }); } from = null; }
    }
  }
  return out;
}
/** one px of it for one of the game: it stands far back, and soft */
export function drawLineBack(g: CanvasRenderingContext2D, q: LineBack): boolean {
  if (!loadAsks()) return false;
  if (!q.c || canvasLost(q.c, 'lineBack')) {
    const c = (q.c = document.createElement('canvas')), k = c.getContext('2d'); c.width = Math.ceil(q.w); c.height = Math.ceil(q.h); if (!k) return false;
    let r = (q.seed * 7919 + 71) % 233280; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280, tall = q.h >= q.w, rows = Math.max(1, Math.round(q.h / TALL));
    // (each course as far out as it pleases; one that lies flat is gone in places along its top and foot instead)
    for (let j = 0; j < rows; j++) { const l = tall ? rnd() * BACK.ragged : (j === 0 || j === rows - 1 ? rnd() * (q.worn ?? 0.3) * q.w : 0), e = tall ? rnd() * BACK.ragged : (j === 0 || j === rows - 1 ? rnd() * (q.worn ?? 0.3) * q.w : 0), h = q.h / rows, w = q.w - l - e;
      for (const s of wallStones(w, h, q.seed + j)) { if (q.gone && rnd() < (j === 0 ? 0.5 : j === 1 ? 0.12 : 0)) continue; const p = ASK_PARTS[s.n], b = askPart(s.n), kx = s.w / (p[6] - 6), ky = h / TALL; if (b) k.drawImage(b, l + s.x + p[4] * kx, j * h + p[5] * ky, p[6] * kx, p[7] * ky); } }
    k.globalCompositeOperation = 'source-atop'; k.fillStyle = q.air ?? 'rgba(92, 74, 78, 0.62)'; k.fillRect(0, 0, c.width, c.height);
    if (q.dark !== undefined) { const d = k.createLinearGradient(0, q.dark, 0, q.h); d.addColorStop(0, 'rgba(24, 18, 17, 0)'); d.addColorStop(0.55, 'rgba(24, 18, 17, 0.72)'); d.addColorStop(1, SHAFT); k.globalCompositeOperation = 'source-over'; k.fillStyle = d; k.fillRect(0, q.dark, q.w, q.h - q.dark); }
    k.globalCompositeOperation = 'source-over';
  }
  g.drawImage(q.c, q.x, q.y); return true;
}
const clear = new WeakMap<readonly Platform[], { n: number; list: Platform[] }>();
/** a stage's floors without its walls of this kind, for the painter of ground and boulders: the same array every frame, and the very one it was given where there is none */
export function unwalled(platforms: Platform[]): Platform[] {
  let m = clear.get(platforms);
  if (!m || m.n !== platforms.length) { const list = platforms.filter((p) => !isCourt(p)); clear.set(platforms, (m = { n: platforms.length, list: list.length === platforms.length ? platforms : list })); }
  return m.list;
}
