/**
 * heatArt — how hot ground, shade and a hot Pokey look (ENG-W9HEAT; heatGround.ts has the rule, pieces/heatPiece.ts asks). GRAY: plain shapes till World 9 is painted. Every picture is made once
 * (warmHeat, under the title card) and stamped; the one canvas drawn anew is his own while he is hot, and it is always the same one.
 *   hot ground   cracks that glow, a warm light over it that comes and goes, wavy lines going up: told by shape and movement, not by its color alone
 *   cool ground  a dark patch in the shape of who makes it (a leaf, a rock that leans over, a cloud, a wing), and himself over it. Never blue: that is water (the lead, 12-25); only the puddle is
 *   him          pink from the head down as he gets hotter; hops from foot to foot; steam at his feet; at the top he sits and fans himself with a leaf; cooled, a puff of steam and he is himself
 */
import { coatPainted, paintCloud } from './coatPaint.ts';
import type { PlayerState } from './types.ts';
import { drawFootDisc, drawHeroSprite, heroCoatSheet, heroStill, HERO_SPRITE_SCALE } from './heroSprite.ts';
import { STORY_FRAMES } from './heroStoryData.ts';
import { POKEY_K } from './heroStory.ts';
import { holdSheet, type HeldSheet } from './heldSheet.ts';
import { drawHotW9, drawShadeW9, drawTrembleW9, inW9 } from './w9Paint.ts';
import { HEAT, coolX, type CoolKind, type CoolRow, type HeatRun, type HotRow } from './heatGround.ts';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
/** pictures are baked this many px to a world px */
const K = 1.5;
/** a cool thing's picture: the ground it cools is `w` wide in it, its middle at x `mid`, the ground's line at y `base` */
const SHADE = { w: 160, mid: 130, wide: 260, base: 262, tall: 288 } as const;
const TILE = { w: 160, over: 26, under: 30 } as const;

const made: Record<string, HTMLCanvasElement> = {};
function bake(name: string, w: number, h: number, paint: (g: G) => void): HTMLCanvasElement {
  const have = made[name];
  if (have) return have;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * K); c.height = Math.ceil(h * K);
  const g = c.getContext('2d')!;
  g.scale(K, K);
  paint(g);
  return (made[name] = c);
}

const hotTile = () => bake('hot', TILE.w, TILE.over + TILE.under, (g) => {
  const up = g.createLinearGradient(0, 0, 0, TILE.over);
  up.addColorStop(0, 'rgba(255,150,60,0)'); up.addColorStop(1, 'rgba(255,150,60,0.55)');
  g.fillStyle = up; g.fillRect(0, 0, TILE.w, TILE.over);
  const down = g.createLinearGradient(0, TILE.over, 0, TILE.over + TILE.under);
  down.addColorStop(0, '#f0793a'); down.addColorStop(0.4, 'rgba(214,92,48,0.75)'); down.addColorStop(1, 'rgba(180,70,50,0)');
  g.fillStyle = down; g.fillRect(0, TILE.over, TILE.w, TILE.under);
  g.strokeStyle = '#fff0b8'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.lineCap = 'round';
  for (const line of [[[6, 0], [14, 8], [9, 15], [20, 24]], [[14, 8], [28, 11], [34, 6]], [[58, 0], [52, 9], [62, 16], [57, 26]], [[62, 16], [78, 14], [86, 20]], [[104, 0], [112, 7], [106, 14]], [[112, 7], [130, 10], [138, 20], [150, 22]], [[138, 20], [132, 27]]] as const) {
    g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, TILE.over + 2 + y) : g.moveTo(x, TILE.over + 2 + y))); g.stroke();
  }
});
const waves = () => bake('waves', 74, 58, (g) => {
  g.lineWidth = 3; g.lineCap = 'round';
  for (const [x, h] of [[14, 40], [36, 52], [58, 36]] as const) {
    const s = g.createLinearGradient(0, 55 - h, 0, 55);
    s.addColorStop(0, 'rgba(255,122,48,0)'); s.addColorStop(0.5, 'rgba(255,122,48,0.7)'); s.addColorStop(1, 'rgba(255,122,48,0)');
    g.strokeStyle = s; g.beginPath(); g.moveTo(x, 55);
    for (let y = 0; y <= h; y += 2) g.lineTo(x + 5 * Math.sin((y / 20) * TAU * 0.8), 55 - y);
    g.stroke();
  }
});
const puff = () => bake('puff', 40, 40, (g) => {
  const r = g.createRadialGradient(20, 20, 2, 20, 20, 19);
  r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.6, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 40, 40);
});
const drop = () => bake('drop', 10, 14, (g) => { g.fillStyle = '#8fd0f0'; g.strokeStyle = '#4c93bd'; g.lineWidth = 1; g.beginPath(); g.moveTo(5, 1); g.quadraticCurveTo(10, 8, 5, 13); g.quadraticCurveTo(0, 8, 5, 1); g.fill(); g.stroke(); });
/** the leaf he fans himself with: its stalk's end at (6, 40) */
/** (painted as the wood's own leaves are: an ink line, a lit half and a shaded one, pale veins. ART-W6, 12-25) */
const fan = () => bake('fan', 116, 104, (g) => {
  g.scale(2, 2); g.lineCap = g.lineJoin = 'round';
  const line = (w: number, c: string, f: () => void) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, rib = () => { g.moveTo(17, 31); g.quadraticCurveTo(33, 22, 52, 6.5); };
  const leaf = () => { g.beginPath(); g.moveTo(16, 32); g.bezierCurveTo(10, 20, 17, 9, 27, 6); g.lineTo(28.5, 9.5); g.bezierCurveTo(36, 2, 47, 3, 55, 4); g.bezierCurveTo(56, 15, 53, 24, 46, 29); g.lineTo(42.5, 27); g.bezierCurveTo(37, 36, 25, 37, 16, 32); g.closePath(); };
  line(5, '#1f2a1c', () => { g.moveTo(6, 40); g.quadraticCurveTo(12, 37, 18, 30); }); line(2.4, '#7d9a4c', () => { g.moveTo(6.4, 39.6); g.quadraticCurveTo(12, 36.6, 18, 30); });
  const lit = g.createLinearGradient(20, 6, 46, 32); lit.addColorStop(0, '#a4cf68'); lit.addColorStop(0.55, '#6faa50'); lit.addColorStop(1, '#4c8a47'); leaf(); g.fillStyle = lit; g.fill();
  g.save(); leaf(); g.clip();
  g.fillStyle = 'rgba(28,72,52,0.42)'; g.beginPath(); rib(); g.lineTo(60, 40); g.lineTo(14, 44); g.fill();
  line(1.1, 'rgba(222,240,170,0.85)', () => { for (const [x, y, u, v] of [[25, 26.6, 21, 13], [33, 21.6, 32, 9], [41, 15.6, 42, 6]]) { g.moveTo(x, y); g.quadraticCurveTo(x - 1, (y + v) / 2, u, v); } });
  line(1, 'rgba(170,210,130,0.6)', () => { for (const [x, y, u, v] of [[27, 25.4, 37, 31], [35, 20.2, 46, 24], [43, 14, 53, 15]]) { g.moveTo(x, y); g.quadraticCurveTo((x + u) / 2, y + 1, u, v); } });
  line(1.6, '#dcefb0', rib); g.restore();
  leaf(); g.strokeStyle = '#1f2a1c'; g.lineWidth = 1.9; g.stroke();
});

/** the shadow somebody throws on the ground: his own picture (from y0 to y1 of it, world px) lying flat and dark, `up` side up or upside down; `w` by `h` world px, its top edge the ground's line (also
 *  who sleeps in a coat: coatArt.ts) */
export function shadowOf(name: string, pic: HTMLCanvasElement, w: number, h: number, y0: number, y1: number, up = false): HTMLCanvasElement {
  return bake(`shadow-${name}`, w, h, (g) => {
    g.save(); if (!up) { g.translate(0, h); g.scale(1, -1); } g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, Math.max(0, y0) * K, pic.width, (y1 - Math.max(0, y0)) * K, 0, 0, w, h); g.restore();
    g.globalCompositeOperation = 'source-in'; g.fillStyle = DARK; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  });
}
const DARK = '#2f2f3b';
/** the shadow's middle is dark all through, whatever shape its edge has: he is to see at once where it is cool */
const heart = (g: G, x0: number, x1: number, y: number, h: number) => { g.fillStyle = DARK; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.quadraticCurveTo(x1 - 4, y + h, x1 - 18, y + h); g.lineTo(x0 + 18, y + h); g.quadraticCurveTo(x0 + 4, y + h, x0, y); g.fill(); };
const EDGE: Record<Exclude<CoolKind, 'puddle'>, readonly [number, number, boolean]> = { leaf: [46, 154, true], rock: [56, 262, false], cloud: [12, 124, false], wing: [0, 90, true], earth: [0, 1, true] };
/** a cool thing, whole: the shade under it, its shadow on the ground, and itself */
const shade = (kind: CoolKind) => bake(`shade-${kind}`, SHADE.wide, SHADE.tall, (g) => {
  const { mid: m, base: b, w } = SHADE, l = m - w / 2, r = m + w / 2;
  if (kind !== 'puddle') {
    const top = kind === 'cloud' ? 100 : kind === 'wing' ? 74 : 104, s = g.createLinearGradient(0, top, 0, b);
    s.addColorStop(0, 'rgba(47,47,59,0.02)'); s.addColorStop(1, 'rgba(47,47,59,0.26)');
    g.fillStyle = s; g.beginPath(); g.moveTo(l + 12, top); g.lineTo(r - 12, top); g.lineTo(r, b); g.lineTo(l, b); g.fill();
    // (its own part that throws it: a leaf's and a wing's lobes, a cloud's humps, a rock's corners make the edge)
    const [y0, y1, up] = EDGE[kind];
    heart(g, l + 4, r - 4, b, kind === 'rock' ? 15 : 10); g.imageSmoothingQuality = 'high'; g.drawImage(shadowOf(kind, thing(kind), SHADE.wide, 24, y0, y1, up), l - 22, b - 3, w + 44, 25);
  }
  g.drawImage(thing(kind), 0, 0, SHADE.wide, SHADE.base + 16);
});
/** the thing itself, nothing under it */
const thing = (kind: CoolKind) => bake(`thing-${kind}`, SHADE.wide, SHADE.base + 16, (g) => {
  const { mid: m, base: b, w } = SHADE, l = m - w / 2, r = m + w / 2, line = '#4d4d55';
  g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = line;
  if (kind === 'leaf') {
    g.strokeStyle = '#4d6b48'; g.lineWidth = 7; g.beginPath(); g.moveTo(l - 8, b); g.bezierCurveTo(l - 34, b - 90, l - 8, b - 176, m - 24, b - 172); g.stroke();
    g.lineWidth = 3; g.fillStyle = '#84a878'; g.beginPath(); g.moveTo(l - 22, b - 118); g.bezierCurveTo(l + 4, b - 214, r - 6, b - 214, r + 26, b - 112);
    for (let k = 0; k < 5; k++) { const x = r + 26 - (k + 1) * ((r - l + 48) / 5); g.quadraticCurveTo(x + 20, b - 150, x, b - 118); } // (its edge, five lobes)
    g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(m - 24, b - 174); for (const x of [l + 4, m - 30, m + 14, r - 6]) { g.moveTo(m - 8, b - 184); g.quadraticCurveTo((m + x) / 2, b - 172, x, b - 134); } g.stroke();
  } else if (kind === 'rock') {
    g.fillStyle = '#8c8c96'; g.beginPath(); g.moveTo(l - 26, b); g.lineTo(l - 34, b - 74); g.lineTo(l - 12, b - 168); g.lineTo(m - 10, b - 204); g.lineTo(r - 8, b - 186); g.lineTo(r + 20, b - 146); g.lineTo(r - 4, b - 126); g.lineTo(m + 4, b - 122); g.lineTo(l + 32, b - 96); g.lineTo(l + 18, b - 40); g.lineTo(l + 24, b); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#a6a6b0'; g.beginPath(); g.moveTo(l - 12, b - 168); g.lineTo(m - 10, b - 204); g.lineTo(r - 8, b - 186); g.lineTo(m + 20, b - 172); g.lineTo(l + 14, b - 146); g.closePath(); g.fill();
    g.lineWidth = 2; g.beginPath(); g.moveTo(l - 6, b - 110); g.lineTo(l + 14, b - 96); g.moveTo(m + 24, b - 160); g.lineTo(m + 44, b - 142); g.stroke();
  } else if (kind === 'cloud') {
    const blobs = [[-66, 0, 28], [-34, -20, 34], [6, -28, 40], [44, -14, 32], [72, 4, 24], [0, 4, 40]] as const, cy = b - 180;
    for (const pass of [0, 1]) for (const [x, y, q] of blobs) { g.beginPath(); g.arc(m + x, cy + y, pass ? q : q + 3, 0, TAU); g.fillStyle = pass ? '#f3f5f8' : line; g.fill(); }
    g.save(); g.beginPath(); for (const [x, y, q] of blobs) { g.moveTo(m + x + q, cy + y); g.arc(m + x, cy + y, q, 0, TAU); } g.clip(); g.fillStyle = '#b9c8d8'; g.fillRect(m - 110, cy + 12, 220, 50); g.restore();
  } else if (kind === 'wing') {
    // (a great wing from under: no body, nothing of whose it is)
    g.fillStyle = '#5a5a66'; g.beginPath(); g.moveTo(l - 34, b - 214); g.quadraticCurveTo(m - 30, b - 268, r + 38, b - 226);
    for (let k = 0; k < 6; k++) { const x = r + 38 - (k + 1) * ((r - l + 72) / 6); g.quadraticCurveTo(x + 24, b - 176 - k * 3, x, b - 206); }
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#7d7d8a'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { const x = l + 6 + k * 34; g.beginPath(); g.moveTo(x + 10, b - 234); g.quadraticCurveTo(x + 8, b - 214, x, b - 202); g.stroke(); }
  } else {
    g.fillStyle = '#5b93c4'; g.beginPath(); g.ellipse(m, b + 5, w / 2, 9, 0, 0, TAU); g.fill();
    g.fillStyle = '#a9d3ee'; g.beginPath(); g.ellipse(m, b + 3, w / 2 - 8, 5, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(m - 34, b + 1.5, 16, 1.8, 0, 0, TAU); g.ellipse(m + 30, b + 4, 9, 1.4, 0, 0, TAU); g.fill();
  }
});

// ── him ──
let story: HeldSheet | null = null, asked = false;
/** he sits and looks back over his shoulder (ART-W6): the slump's own size and foot. Asked for only where a level sends him back (HeatDoor.turns) */
let lookback: HeldSheet | null = null, askedBack = false;
export function askLookback(): void {
  if (askedBack || typeof window === 'undefined') return;
  askedBack = true;
  holdSheet(new URL('../assets/hero/hero-lookback.webp', import.meta.url).href, (s) => { lookback = s; }, () => { askedBack = false; });
}
/** the sheet he sits in, asked for once the stage lays hot ground */
export function askHeat(): void {
  if (asked || typeof window === 'undefined') return;
  asked = true;
  holdSheet(new URL('../assets/hero/hero-story.webp', import.meta.url).href, (s) => { story = s; }, () => { asked = false; });
}
/** (under the title card) every picture is made now */
export function warmHeat(kinds: Iterable<CoolKind>): void { hotTile(); waves(); puff(); drop(); fan(); glint(); for (const k of kinds) if (k !== 'earth') shade(k); own(); }

export const OWN = { w: 200, h: 176, x: 100, y: 160, k: 2 } as const;
let ownCanvas: HTMLCanvasElement | null = null;
const own = (): HTMLCanvasElement => { if (!ownCanvas) { ownCanvas = document.createElement('canvas'); ownCanvas.width = OWN.w * OWN.k; ownCanvas.height = OWN.h * OWN.k; } return ownCanvas; };

/** him as he is drawn now, whatever he does, with `paint` laid over his own shape only (feet at 0, 0; up is less than 0): mud on him (coatArt.ts). On the one canvas that is always the same */
export function drawPaintedHim(ctx: G, p: PlayerState, t: number, paint: (g: G) => void): boolean {
  const c = own(), g = c.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height);
  g.setTransform(OWN.k, 0, 0, OWN.k, OWN.x * OWN.k, OWN.y * OWN.k);
  if (!drawHeroSprite(g, { ...p, x: 0, y: 0, drawDx: 0, noShadow: true }, t)) return false;
  g.setTransform(OWN.k, 0, 0, OWN.k, OWN.x * OWN.k, OWN.y * OWN.k); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 1;
  paint(g);
  g.globalCompositeOperation = 'source-over';
  const x = p.x + (p.grounded ? p.drawDx ?? 0 : 0);
  if (p.grounded && !p.noShadow) { ctx.save(); ctx.translate(x, p.y); drawFootDisc(ctx, p, 22 * 1.05 * HERO_SPRITE_SCALE); ctx.restore(); }
  ctx.drawImage(c, x - OWN.x, p.y - OWN.y, OWN.w, OWN.h);
  return true;
}
/** the hot ground of a view; no heat goes up where something cool lies on it */
export function drawHot(ctx: G, h: HotRow, t: number, x0: number, x1: number, cools: readonly CoolRow[], said: readonly HotRow[] = []): void {
  const paint = inW9('ground'); if (paint) drawHotW9(ctx, h.x0, h.x1, h.y, x0, x1); // (in paint, ART-W6: baked plates; they do not glow, so nobody takes them for lava)
  const pic = hotTile(), tall = TILE.over + TILE.under, a = ctx.globalAlpha;
  ctx.globalAlpha = a * (0.8 + 0.2 * Math.sin(t * 2.2));
  // (the cracks lie where they lie in the ground: a hot stretch that moves uncovers them, and never drags them along)
  if (!paint) for (let q = Math.floor(h.x0 / TILE.w) * TILE.w; q < h.x1; q += TILE.w) {
    const x = Math.max(q, h.x0), w = Math.min(q + TILE.w, h.x1) - x;
    if (w <= 0 || x > x1 || x + w < x0) continue;
    ctx.drawImage(pic, (x - q) * K, 0, w * K, tall * K, x, h.y - TILE.over, w, tall);
  }
  const wv = waves();
  for (let i = Math.ceil((h.x0 - 9) / 92); i * 92 + 83 < h.x1; i++) {
    const x = i * 92 + 9;
    if (x > x1 || x + 74 < x0 || cools.some((c) => Math.abs(c.y - h.y) < 1 && Math.abs(coolX(c, t) - x - 37) < c.w / 2 + 30) || said.some((c) => Math.abs(c.y - h.y) < 1 && x + 67 > c.x0 && x + 7 < c.x1)) continue;
    const u = (((t * 0.55 + i * 0.37) % 1) + 1) % 1;
    if (paint) { ctx.globalAlpha = a; drawTrembleW9(ctx, x + 37, h.y, u, t); continue; }
    ctx.globalAlpha = a * Math.sin(u * Math.PI);
    ctx.drawImage(wv, x + 4 * Math.sin(t * 3 + i), h.y - 62 - u * 34, 74, 58);
  }
  ctx.globalAlpha = a;
}
/** the dark on the ground where another piece has a shade now (HeatDoor.coolNow), as wide as it is by now */
export function drawPatch(ctx: G, h: HotRow): void {
  const w = h.x1 - h.x0;
  if (w < 4) return;
  if (inW9('ground')) { drawShadeW9(ctx, (h.x0 + h.x1) / 2, h.y, w); return; }
  if (w > 40) heart(ctx, h.x0, h.x1, h.y, 14);
}
/** a cool thing where it is now; one that comes over and goes comes in and out softly at its two ends */
export function drawCool(ctx: G, c: CoolRow, t: number, x0: number, x1: number): void {
  const at = coolX(c, t), sx = c.w / SHADE.w;
  if (c.kind === 'earth' || at !== at || at + SHADE.wide * sx < x0 || at - SHADE.wide * sx > x1) return;
  if (c.kind === 'cloud' && coatPainted()) { paintCloud(ctx, at, c.y, c.w, t); return; } // (ART-W6: 9-6's, in paint)
  // (a cloud bobs and a wing beats, their cool stays where it is: only the thing itself would move, and its light with it is one picture: so a very small one)
  const live = c.kind === 'cloud' ? 1 + 0.012 * Math.sin(t * 1.6) : c.kind === 'wing' ? 1 + 0.03 * Math.sin(t * 5) : 1;
  ctx.drawImage(shade(c.kind), at - SHADE.mid * sx, c.y - SHADE.base * live, SHADE.wide * sx, SHADE.base * live + (SHADE.tall - SHADE.base));
}

const glint = () => bake('glint', 60, 60, (g) => {
  g.translate(30, 30);
  const r = g.createRadialGradient(0, 0, 1, 0, 0, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = r; g.fillRect(-16, -16, 32, 32);
  g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8, q = k % 2 ? 4 : 28; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#4a9fd6'; g.stroke();
});
/** a cool place shimmers once (`u` 0..1): a run of glints goes over the near end of it, from the ground up */
export function drawShimmer(ctx: G, c: HotRow, u: number): void {
  const w = Math.min(160, c.x1 - c.x0), left = c.x0, a = ctx.globalAlpha, pic = glint();
  for (let k = 0; k < 6; k++) {
    const q = (u - k * 0.1) / 0.5;
    if (q <= 0 || q >= 1) continue;
    const s = 46 * Math.sin(q * Math.PI);
    ctx.globalAlpha = a * Math.sin(q * Math.PI);
    ctx.drawImage(pic, left + (w * (k + 0.5)) / 6 - s / 2, c.y - 16 - (k % 3) * 26 - 14 * q - s / 2, s, s);
  }
  ctx.globalAlpha = a;
}
/** him in one of his story pictures (looking down at himself, at us), feet where he stands; false till they are in */
export function drawStoryHim(ctx: G, p: PlayerState, name: 'look_down' | 'shock' | 'talk_a' | 'cheer_c'): boolean {
  if (!story) return false;
  const f = STORY_FRAMES[name], k = POKEY_K, x = p.x + (p.drawDx ?? 0);
  ctx.save(); ctx.translate(x, p.y); drawFootDisc(ctx, p, 22 * 1.05 * HERO_SPRITE_SCALE); ctx.scale(p.facing, 1); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(heroCoatSheet(story), f.x, f.y, f.w, f.h, -f.ax * k, -f.ay * k, f.w * k, f.h * k); ctx.restore();
  return true;
}
/** from this share of his sitting on he looks back */
export const TURNS = 0.62;
/** how pink he is, 0..1 */
export const pinkOf = (r: HeatRun): number => (r.since < 0.4 ? r.was * (1 - r.since / 0.4) : r.heat < 0.08 ? 0 : r.heat);
/** his hop from foot to foot at t: how high (px), which foot (0, 1), how far he tips */
export function hotFoot(heat: number, t: number, slow: number = HEAT.slow): { up: number; foot: 0 | 1; tip: number } {
  const beats = t * (4.2 + 1.6 * (heat > slow ? 1 : 0)), n = Math.floor(beats), u = beats - n, foot = (n & 1) as 0 | 1;
  return { up: Math.sin(u * Math.PI) * (6 + 4 * heat), foot, tip: (foot ? 0.09 : -0.09) * Math.sin(u * Math.PI) };
}
/** him while he is hot: on hot ground he hops, at the top he sits and fans himself, and he is pink whatever he does. False: he is drawn as ever */
export function drawHotHim(ctx: G, p: PlayerState, r: HeatRun, onHot: boolean, t: number, /** no leaf: he sits, then looks back over his shoulder (HeatDoor.turns) */ turns = false): boolean {
  const pink = pinkOf(r), sits = r.sits > 0 && p.grounded, looks = turns && sits && !!lookback && r.sits < HEAT.sit * TURNS;
  if (pink <= 0) return false;
  const c = own(), g = c.getContext('2d')!, dances = onHot && !sits && p.grounded && r.heat >= (r.feel ?? HEAT).hops, stands = Math.abs(p.vx) < HEAT.runs;
  const hop = dances ? hotFoot(r.heat, t, (r.feel ?? HEAT).slow) : null;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(OWN.k, 0, 0, OWN.k, OWN.x * OWN.k, OWN.y * OWN.k);
  let drew = false;
  if (sits && story) {
    const f = STORY_FRAMES.slump, k = POKEY_K, u = Math.min(1, (HEAT.sit - r.sits) / 0.16), sq = 1 - 0.12 * Math.sin(u * Math.PI);
    g.save(); g.scale(p.facing / sq, sq * (1 + 0.02 * Math.sin(t * 11))); g.imageSmoothingQuality = 'high';
    g.drawImage(heroCoatSheet(looks ? lookback! : story), looks ? 0 : f.x, looks ? 0 : f.y, f.w, f.h, -f.ax * k, -f.ay * k, f.w * k, f.h * k); g.restore();
    drew = true;
  } else if (hop && stands) {
    g.save(); g.scale(p.facing, 1); g.rotate(hop.tip); drew = heroStill(g, hop.foot ? 'walk_2' : 'run_7', false); g.restore();
  }
  // (the ordinary picture of him, whatever he does, with its feet where this canvas has them)
  if (!drew) drew = drawHeroSprite(g, { ...p, x: 0, y: 0, drawDx: 0, noShadow: true }, t);
  if (!drew) return false;
  g.setTransform(OWN.k, 0, 0, OWN.k, OWN.x * OWN.k, OWN.y * OWN.k);
  g.globalCompositeOperation = 'source-atop';
  // (a blush, from the head down: his face first and most, then as far down him as he is hot; under it his own paint stays to be seen. The lead, 12-25: never his whole body one tint)
  const top = sits ? -74 : p.ducking ? -66 : -92, down = 34 + 46 * pink, k = sits ? 0.7 : 1, wash = g.createLinearGradient(0, top, 0, top + down), a = 0.46 * pink * k;
  wash.addColorStop(0, `rgba(240,62,58,${a.toFixed(3)})`); wash.addColorStop(0.5, `rgba(242,78,66,${(a * 0.62).toFixed(3)})`); wash.addColorStop(1, 'rgba(244,96,74,0)');
  g.fillStyle = wash; g.fillRect(-OWN.x, top - 20, OWN.w, down + 20);
  const cx = p.facing * (looks ? -14 : sits ? 6 : 8), cy = top + 30, cheek = g.createRadialGradient(cx, cy, 2, cx, cy, 27), c0 = Math.min(0.5, 0.56 * pink) * k;
  cheek.addColorStop(0, `rgba(255,84,84,${c0.toFixed(3)})`); cheek.addColorStop(0.55, `rgba(255,84,84,${(c0 * 0.5).toFixed(3)})`); cheek.addColorStop(1, 'rgba(255,84,84,0)');
  g.fillStyle = cheek; g.fillRect(cx - 27, cy - 27, 54, 54);
  g.globalCompositeOperation = 'source-over';
  const x = p.x + (p.grounded ? p.drawDx ?? 0 : 0), up = hop?.up ?? 0;
  if (p.grounded && !p.noShadow) { ctx.save(); ctx.translate(x, p.y); drawFootDisc(ctx, p, 22 * 1.05 * HERO_SPRITE_SCALE * (1 - up / 60)); ctx.restore(); }
  ctx.drawImage(c, x - OWN.x, p.y - OWN.y - up, OWN.w, OWN.h);
  if (sits && !turns) {
    // the leaf goes to and fro before his face, five times a second
    const f = p.facing, swing = Math.sin(t * 16) * 0.42;
    ctx.save(); ctx.translate(x + f * 30, p.y - 30); ctx.scale(f, 1); ctx.rotate(-0.5 + swing); ctx.drawImage(fan(), -6, -40, 58, 52); ctx.restore();
  }
  return true;
}
/** (ENG-W5G) one of his story poses (look_up, look_down ...) with his feet at the origin, facing right, off the same small sheet as the fan's; askHeat() asks for it. False: not in yet */
export function drawStoryPose(ctx: G, name: keyof typeof STORY_FRAMES): boolean {
  if (!story) return false;
  const f = STORY_FRAMES[name], k = POKEY_K;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(heroCoatSheet(story), f.x, f.y, f.w, f.h, -f.ax * k, -f.ay * k, f.w * k, f.h * k);
  return true;
}
/** he sits there in his own color (he has knocked his head: stickPiece.ts), `since` s, and `looks` back over his shoulder. False: the picture is not there yet */
export function drawSits(ctx: G, p: PlayerState, since: number, looks: boolean): boolean {
  const pic = looks ? lookback ?? story : story; if (!pic) return false;
  const f = STORY_FRAMES.slump, k = POKEY_K, own = pic === lookback, sq = 1 - 0.14 * Math.sin(Math.min(1, since / 0.18) * Math.PI);
  ctx.save(); ctx.translate(p.x, p.y); drawFootDisc(ctx, p, 22 * 1.05 * HERO_SPRITE_SCALE); ctx.scale(p.facing / sq, sq); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(heroCoatSheet(pic), own ? 0 : f.x, own ? 0 : f.y, f.w, f.h, -f.ax * k, -f.ay * k, f.w * k, f.h * k); ctx.restore();
  return true;
}
/** the steam at his feet: BEHIND him, it never lies over his paws (the lead, 12-25) */
export function drawFootSteam(ctx: G, p: PlayerState, r: HeatRun, onHot: boolean, t: number): void {
  if (!onHot || r.heat <= 0.06) return;
  const a = ctx.globalAlpha, pf = puff();
  for (let k = 0; k < 4; k++) {
    const u = (t * 1.5 + k / 4) % 1, s = 12 + 20 * u, w = k % 2 ? 1 : -1;
    ctx.globalAlpha = a * (1 - u) * Math.min(1, 0.35 + r.heat);
    ctx.drawImage(pf, p.x + w * (16 + (k > 1 ? 9 : 0) + 14 * u) - s / 2, p.y - 5 - u * 34 - s / 2, s, s);
  }
  ctx.globalAlpha = a;
}
/** his sweat, and the puff as he is cooled; over him */
export function drawSteam(ctx: G, p: PlayerState, r: HeatRun, t: number): void {
  const a = ctx.globalAlpha, pf = puff();
  if (r.heat >= (r.feel ?? HEAT).slow || r.sits > 0) for (let k = 0; k < 2; k++) {
    const u = (t * 1.7 + k / 2) % 1, w = k ? 1 : -1, low = r.sits > 0 ? 62 : 86;
    ctx.globalAlpha = a * (1 - u);
    ctx.drawImage(drop(), p.x + w * (16 + 20 * u) - 4, p.y - low - 16 * Math.sin(u * Math.PI) + 16 * u * u, 8, 11);
  }
  if (r.since < 0.7) { const u = r.since / 0.7; for (let k = 0; k < 6; k++) { const q = (k / 6) * TAU, s = 18 + 26 * u; ctx.globalAlpha = a * (1 - u) * Math.min(1, 0.4 + r.was); ctx.drawImage(pf, p.x + Math.cos(q) * (12 + 26 * u) - s / 2, p.y - 46 + Math.sin(q) * (22 + 12 * u) - 34 * u - s / 2, s, s); } }
  ctx.globalAlpha = a;
}
