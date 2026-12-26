/**
 * golemStone — THE GOLEM and his room, carved (ART-W6; golem.webp, golem-room.webp; how they are made: reference/art/w7-golem/ on t-art-w6). ONE HEAD serves every look: its sockets hold a light or a
 * lid, its mouth is laid on, its brows go up when he is surprised; so no patch over an eye ever shows an edge. Who he looks at, when he laughs and where he stands are the pieces' own
 * (copyHandPiece.ts, golemPiece.ts; the scenes: storyGiant.ts). Every function says whether it drew: false while the picture is not in, and their gray is drawn. Stamps out of small canvases, each cut once.
 */
import { trackAtlas } from './atlasLoader.ts';
import FACE from '../assets/w7/golem.json' with { type: 'json' };
import ROOM from '../assets/w7/golem-room.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
interface Sheet { url: string; at: Record<string, readonly number[]>; cuts: Map<string, HTMLCanvasElement>; im: HTMLImageElement | null; there: boolean }
const sheet = (url: string, at: unknown): Sheet => ({ url, at: at as Sheet['at'], cuts: new Map(), im: null, there: false });
export const GOLEM_SHEETS = { face: sheet(new URL('../assets/w7/golem.webp', import.meta.url).href, FACE), room: sheet(new URL('../assets/w7/golem-room.webp', import.meta.url).href, ROOM) } as const;
/** asked by every draw too: whatever let it go, it comes back */
export function loadGolem(which: keyof typeof GOLEM_SHEETS): boolean {
  const s = GOLEM_SHEETS[which];
  if (s.im || typeof Image === 'undefined') return s.there;
  const img = (s.im = new Image());
  trackAtlas(img, s.url, () => {
    for (const n of Object.keys(s.at)) { const p = s.at[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); s.cuts.set(n, c); }
    s.there = true;
  }, () => { s.im = null; }, () => { s.im = null; s.there = false; s.cuts.clear(); });
  return s.there;
}
/** he is carved 1.4 times his own px, for an upright phone */
const BIG = 1.4;
const put = (g: G, s: Sheet, n: string, x: number, y: number, kx = 1, ky = kx) => { const c = s.cuts.get(n), p = s.at[n]; if (c) g.drawImage(c, x + p[4] * kx, y + p[5] * ky, p[6] * kx, p[7] * ky); };
const face = (g: G, n: string, x: number, y: number, k: number, ky = k) => put(g, GOLEM_SHEETS.face, n, x, y, k / BIG, ky / BIG);
const room = (g: G, n: string, x: number, y: number, kx = 1, ky = kx) => put(g, GOLEM_SHEETS.room, n, x, y, kx, ky);

export interface GolemLook {
  /** what lies in his sockets: a light he looks with, or a lid */ eyes: 'open' | 'sleep' | 'glad' | 'laugh';
  /** open: where he looks (-1..1, and down 0..1); how wide (0 at ease, under half a lid; 1 staring, his brows up); how far a blink has shut them (0..1) */ x?: number; y?: number; wide?: number; blink?: number;
  /** `wide`: how wide he smiles (0..1); `talks`: how far it is open as he speaks (0..1) */ mouth: 'straight' | 'smile' | 'laugh' | 'doze' | 'talks'; smile?: number; open?: number;
}
/** his head: (x, y) the middle of his face at the floor, `k` how big */
export function golemHead(g: G, x: number, y: number, k: number, L: GolemLook): boolean {
  if (!loadGolem('face')) return false;
  const eye = y - 331 * k, up = L.eyes === 'open' ? 8 * Math.max(0, (L.wide ?? 0) - 0.4) / 0.6 : L.eyes === 'laugh' ? 5 : 0;
  face(g, 'head', x, y, k);
  for (const [s, d] of [['L', -1], ['R', 1]] as const) {
    const ex = x + d * 70 * k;
    if (L.eyes !== 'open' || (L.blink ?? 0) > 0.6) face(g, `${L.eyes === 'open' ? 'sleep' : L.eyes}${s}`, ex, eye, k);
    else {
      const wide = L.wide ?? 0;
      face(g, 'eye', ex, eye, k); face(g, 'pupil', ex + (L.x ?? 0) * 16 * k, eye + (2 + 8 * (L.y ?? 0)) * k, k * (1 - 0.18 * wide));
      // (at ease the lid hangs a third over it; the wider he looks, the further it goes up behind the brow)
      if (wide < 0.55) face(g, `half${s}`, ex, eye - 14 * k * Math.max(0, wide - 0.2) / 0.35, k);
    }
  }
  for (const s of ['L', 'R']) face(g, `brow${s}`, x, y - up * k, k);
  const my = y - 226 * k, w = L.smile ?? 0;
  if (L.mouth === 'laugh') face(g, 'open', x, my + 2 * k, k, k * (0.8 + 0.2 * (L.open ?? 1)));
  else if (L.mouth === 'doze') { const o = L.open ?? 0; if (o > 0.35) face(g, 'dozeOpen', x, my + 6 * k, k, k * (0.45 + 0.55 * o)); else face(g, 'doze', x, my + 6 * k, k, k * (0.8 + o)); }
  else if (L.mouth === 'talks' && (L.open ?? 0) > 0.08) face(g, 'open', x, my, k * 0.86, k * (0.2 + 0.5 * (L.open ?? 0)));
  else if (L.mouth === 'straight') face(g, 'straight', x, my, k);
  else { const i = w < 0.34 ? 1 : w < 0.72 ? 2 : 3; face(g, `smile${i}`, x, my, k * (0.9 + 0.2 * Math.min(1, i === 3 ? (w - 0.72) / 0.28 : (w - (i - 1) * 0.36) / 0.36))); }
  return true;
}
/** his body behind his head, its foot's middle at (x, y), as much higher as he sits (`lift`) */
export function golemBody(g: G, x: number, y: number, k: number, lift = 0): boolean { if (!loadGolem('face')) return false; if (lift > 4) face(g, 'body', x, y - Math.min(lift, 150 * k), k); face(g, 'body', x, y, k); return true; }
/** a shoulder, `side` -1 his left on the picture: round the place his arm hangs from */
export function golemShoulder(g: G, side: 1 | -1, x: number, y: number, k = 1): boolean { if (!loadGolem('face')) return false; face(g, side < 0 ? 'shoulderL' : 'shoulderR', x, y, k); return true; }
/** what he has on his chest: the rune, 30 round; or, when it is off, the hollow behind it and the little packet in it */
export function golemChest(g: G, what: 'rune' | 'hollow', x: number, y: number, turn = 0): boolean {
  if (!loadGolem('face')) return false;
  if (what === 'hollow') { face(g, 'hollow', x, y, 1); return true; }
  if (!turn) { face(g, 'rune', x, y, 1); return true; }
  g.save(); g.translate(x, y); g.rotate(turn); face(g, 'rune', 0, 0, 1); g.restore(); return true;
}
export function golemPacket(g: G, x: number, y: number): boolean { if (!loadGolem('face')) return false; face(g, 'packet', x, y, 1); return true; }

/** the wall behind him, x0 to x1, y0 to y1; it lies still in the world */
export function golemBack(g: G, x0: number, x1: number, y0: number, y1: number): boolean {
  if (!loadGolem('room')) return false;
  const c = GOLEM_SHEETS.room.cuts.get('back')!, W = 220, H = 300;
  for (let y = Math.floor(y0 / H) * H; y < y1; y += H) for (let x = x0; x < x1; x += W) {
    const w = Math.min(W, x1 - x), a = Math.max(0, y0 - y), b = Math.min(H, y1 - y); if (b > a) g.drawImage(c, 0, a * 2, w * 2, (b - a) * 2, x, y + a, w + 0.5, b - a + 0.5);
  }
  return true;
}
/** the floor, its walking line at y, x0 to x1, and the dark under it down to `foot` */
export function golemFloor(g: G, x0: number, x1: number, y: number, foot: number): boolean {
  if (!loadGolem('room')) return false;
  const c = GOLEM_SHEETS.room.cuts.get('floor')!, p = GOLEM_SHEETS.room.at.floor;
  if (foot > y + 116) { g.fillStyle = '#0f0f12'; g.fillRect(x0, y + 116, x1 - x0, foot - y - 116); }
  for (let x = x0; x < x1; x += 220) { const w = Math.min(220, x1 - x); g.drawImage(c, 0, 0, w * 2, p[3], x, y + p[5], w + 0.5, p[7]); }
  return true;
}
/** one of the things of his room, `w` by `h`, laid on the box whose upper left is (x, y) */
const SIZE = { tier: [124, 10], stone: [130, 25], step: [100, 21], slab: [68, 34], slabCracked: [68, 34], heap: [48, 40] } as const;
export function golemThing(g: G, n: keyof typeof SIZE, x: number, y: number, w: number, h: number): boolean { if (!loadGolem('room')) return false; room(g, n, x, y, w / SIZE[n][0], h / SIZE[n][1]); return true; }
/** a place to knock: a spiral in a round stone; `lit` 0..1 how much old light is in it; `glow`: only the light, over another stone */
export function golemPlace(g: G, x: number, y: number, lit: number, kx = 1, ky = 1, glow = false): boolean {
  if (!loadGolem('room')) return false;
  if (lit < 1 && !glow) room(g, 'place', x, y, kx, ky);
  if (lit > 0) { const was = g.globalAlpha; g.globalAlpha = was * lit; room(g, 'placeLit', x, y, kx, ky); g.globalAlpha = was; }
  return true;
}
/** what goes along his floor, toward `d`, its crest over (x, y): the wave that hurts, `up` of its height (0..1); the big one that carries him along and hurts nobody */
export function golemWave(g: G, n: 'wave' | 'sweep', x: number, y: number, d: 1 | -1, up = 1): boolean { if (!loadGolem('room')) return false; g.save(); g.translate(x, y); g.scale(d, up); room(g, n, 0, 0); g.restore(); return true; }
/** the floor as it trembles, before the wave that hurts: it breaks open from x toward d, `far` long, its chips jump (`t` s) */
export function golemShiver(g: G, x: number, y: number, d: 1 | -1, far: number, reach: number, t: number): boolean {
  if (!loadGolem('room')) return false;
  g.save(); g.translate(x, y + 1.5 * Math.sin(t * 40)); g.scale(d, 1);
  const c = GOLEM_SHEETS.room.cuts.get('shiver')!, p = GOLEM_SHEETS.room.at.shiver;
  for (let k = 0; k < far; k += 54) { const w = Math.min(p[6], far - k + 4); g.drawImage(c, 0, 0, w * 2, p[3], k + p[4], p[5], w, p[7]); }
  g.restore();
  for (let i = 0; i * 17 < far; i++) room(g, `chip${i % 3}`, x + d * (i * 17 + 6), y - 13 * Math.abs(Math.sin(t * 17 + i * 1.9)) * (1 - (0.4 * (i * 17)) / reach));
  return true;
}
/** a crumb that lies on (x, y), about so big (px) */
export function golemCrumb(g: G, i: number, x: number, y: number, size: number): boolean { if (!loadGolem('room')) return false; room(g, `chip${i % 3}`, x, y, size / 11); return true; }
/** the light through a hole of his floor: its middle x, the hole `w` wide, from y down `deep` */
export function golemBeam(g: G, x: number, y: number, w: number, deep: number): boolean { if (!loadGolem('room')) return false; room(g, 'beam', x - (w * 1.5), y, w / 68, deep / 274); return true; }
/** the way up on his wall: leafy and green, from `top` down to the floor */
export function golemVine(g: G, x: number, top: number, foot: number): boolean {
  if (!loadGolem('room')) return false;
  const n = Math.max(1, Math.round((foot - top) / 100)), h = (foot - top) / n; for (let i = 0; i < n; i++) room(g, 'vine', x, top + i * h, 1, h / 100);
  return true;
}
