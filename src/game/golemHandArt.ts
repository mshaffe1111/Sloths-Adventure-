/**
 * golemHandArt — THE GOLEM'S HAND out of carved stone (ART-W6; hand.webp, one picture; how it is made: reference/art/w7-paint/hand.py on t-art-w6). One hand for both its levels:
 *   7-6, 7-7   buried: `paintedFinger`, `paintedTips` and `paintedPalm`, for greatHandArt.ts's drawGreatFinger, drawGreatTips and drawGreatPalm (the same arguments)
 *   7-10       awake: `paintedArm` and `paintedHand`, for copyHandPiece.ts's drawArm and drawHand
 * Each says whether it drew: false while the picture is not in yet. When, where and how he moves is the pieces' own; nothing is made in a frame but stamps out of the one picture.
 */
import { trackAtlas } from './atlasLoader.ts';
import AWAKE from '../assets/w7/hand-awake.json' with { type: 'json' };
import BURIED from '../assets/w7/hand-buried.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
type P = readonly [number, number];
/** two pictures, so that a level fetches only the hand it shows. A part: in its picture x, y, w, h; its box in the game's px x, y, w, h */
interface Sheet { /** each part cut out once, into a small canvas of its own: the big sheet is never read in a frame */ cuts: Map<string, HTMLCanvasElement>; url: string; at: Record<string, readonly number[]>; im: HTMLImageElement | null; there: boolean }
export const GOLEM_HAND: Record<'buried' | 'awake', Sheet> = {
  buried: { url: new URL('../assets/w7/hand-buried.webp', import.meta.url).href, at: BURIED as unknown as Sheet['at'], im: null, there: false, cuts: new Map() },
  awake: { url: new URL('../assets/w7/hand-awake.webp', import.meta.url).href, at: AWAKE as unknown as Sheet['at'], im: null, there: false, cuts: new Map() },
};
/** asked by every draw too: whatever let it go, it comes back */
export function loadGolemHand(which: keyof typeof GOLEM_HAND): boolean {
  const s = GOLEM_HAND[which];
  if (s.im || typeof Image === 'undefined') return s.there;
  const img = (s.im = new Image());
  trackAtlas(img, s.url, () => { s.there = true; for (const n of Object.keys(s.at)) cutOf(s, n); }, () => { s.im = null; }, () => { s.im = null; s.there = false; s.cuts.clear(); });
  return s.there;
}
function cutOf(s: Sheet, n: string): HTMLCanvasElement | null {
  const had = s.cuts.get(n), p = s.at[n];
  if (had || !s.im) return had ?? null;
  const c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(s.im, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); s.cuts.set(n, c); return c;
}
const put = (g: G, n: string, x: number, y: number, a = 1) => { const S = GOLEM_HAND.buried.at[n] ? GOLEM_HAND.buried : GOLEM_HAND.awake, p = S.at[n], c = cutOf(S, n); if (!c || a <= 0.01) return; const was = g.globalAlpha; g.globalAlpha = was * a; g.drawImage(c, x + p[4], y + p[5], p[6], p[7]); g.globalAlpha = was; };
/** a part hung from (x, y), turned from straight down to (x1, y1) and drawn out from its own length `long` to reach it */
const hang = (g: G, n: string, [x, y]: P, [x1, y1]: P, long: number) => { g.save(); g.translate(x, y); g.rotate(Math.atan2(x - x1, y1 - y)); g.scale(1, Math.hypot(x1 - x, y1 - y) / long); put(g, n, 0, 0); g.restore(); };

/** greatHandArt.drawGreatFinger's own: its tip's top left at (x, y), `w` wide, down to `foot` */
export function paintedFinger(g: G, x: number, y: number, w: number, foot: number, light: number, t: number, gives: number): boolean {
  if (!loadGolemHand('buried')) return false;
  const k = w / 104, n = Math.max(0, Math.ceil(((foot - y) / k - 118) / 110));
  // (it gives: it trembles, and the joint under its tip opens, dark)
  const gap = 7 * gives;
  g.save(); g.translate(x + (gives > 0 ? Math.sin(t * 60) * (1.2 + 2.4 * gives) : 0), y); g.scale(k, k);
  // (the lowest first: each joint lies over the one under it)
  for (let i = n; i >= 1; i--) put(g, `joint${Math.min(i, 3)}`, 0, 96 + gap + (i - 1) * 110);
  if (gap > 0) { g.fillStyle = '#23262d'; g.fillRect(14, 104, 76, 14 + gap); }
  put(g, 'tip', 0, 0);
  for (let i = 0; i < 4; i++) put(g, `print${i}`, 0, 0, Math.max(0, Math.min(1, light * 4 - i)));
  g.restore(); return true;
}
/** greatHandArt.drawGreatTips' own: the four fingertips ahead of the palm, over a hole `w` wide from x, the highest at y, shown down to the palm's top; `u`: how near they have come, out of the dark (0..1) */
const TIPS = [[0.13, 46, 26], [0.37, 52, 0], [0.61, 50, 12], [0.84, 42, 44]] as const;
export function paintedTips(g: G, x: number, w: number, y: number, palm: number, u: number, t: number): boolean {
  if (!loadGolemHand('buried')) return false;
  // (out of the dark: they come from faint to whole. Faint, they are put together on a sheet of their own first: stone laid faint over stone showed a dark band at every joint)
  const a = Math.min(1, 0.35 + 0.65 * u), high = Math.min(palm + 34 - y, 560), k = Math.min(1.5, Math.max(1, Math.abs(g.getTransform().a))), W = Math.ceil((w + 40) * k), H = Math.ceil((high + 20) * k);
  if (a < 0.99 && high > 0 && typeof document !== 'undefined') {
    faint ??= document.createElement('canvas');
    if (faint.width < W || faint.height < H) { faint.width = Math.max(W, faint.width); faint.height = Math.max(H, faint.height); }
    const c = faint.getContext('2d');
    if (c) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(k, 0, 0, k, (20 - x) * k, (20 - y) * k);
      tips(c, x, w, y, palm, t);
      const was = g.globalAlpha; g.globalAlpha = was * a; g.drawImage(faint, 0, 0, W, H, x - 20, y - 20, W / k, H / k); g.globalAlpha = was;
      return true;
    }
  }
  if (faint && a >= 0.99) { faint.width = faint.height = 0; faint = null; }
  tips(g, x, w, y, palm, t);
  return true;
}
let faint: HTMLCanvasElement | null = null;
function tips(g: G, x: number, w: number, y: number, palm: number, t: number) {
  TIPS.forEach(([at, wide, low], k) => {
    const cx = x + w * at + Math.sin(t * 2.1 + k * 1.7) * 2.5, top = y + low + Math.sin(t * 2.7 + k) * 3;
    if (palm <= top + 12) return;
    g.save(); g.beginPath(); g.rect(x - 20, y - 20, w + 40, Math.max(0, palm + 34 - y)); g.clip(); g.translate(cx, top);
    for (let j = Math.min(9, Math.ceil((palm - top - 86) / 84)); j >= 1; j--) { g.save(); g.translate(0, 68 + (j - 1) * 84); g.scale((wide - 2) / 52, 1); put(g, 'under', 0, 0); g.restore(); }
    put(g, `tip${k + 1}`, 0, 0);
    g.restore();
  });
}
/** greatHandArt.drawGreatPalm's own: its top's left at (x, y), `w` wide, the arm down to `foot`; `fold`: its fingers on their way from standing (0) to lying (1), before they lie (unset) */
export function paintedPalm(g: G, x: number, y: number, w: number, foot: number, light: number, fold?: 0 | 1): boolean {
  if (!loadGolemHand('buried')) return false;
  const k = w / 244, deep = (foot - y) / k;
  g.save(); g.translate(x, y); g.scale(k, k);
  for (let i = Math.max(0, Math.ceil((deep - 180) / 176)) - 1; i >= 0; i--) put(g, 'arm', 0, 180 + i * 176);
  if (deep > 60) put(g, 'wrist', 0, 0);
  put(g, fold === undefined ? 'palm' : `fold${fold}`, 0, 0);
  if (fold === undefined) for (let i = 0; i < 2; i++) put(g, `crease${i}`, 0, 0, Math.max(0, Math.min(1, light * 2 - i)));
  g.restore(); return true;
}

/** his arm: hand, elbow, shoulder. The upper arm is made of as many stones as it is long */
export function paintedArm(g: G, hand: P, elbow: P, shoulder: P): boolean {
  if (!loadGolemHand('awake')) return false;
  const L = Math.hypot(shoulder[0] - elbow[0], shoulder[1] - elbow[1]), n = Math.max(1, Math.round(L / 140)), at = (u: number): P => [elbow[0] + (shoulder[0] - elbow[0]) * u, elbow[1] + (shoulder[1] - elbow[1]) * u];
  for (let i = 0; i < n; i++) hang(g, 'upper', at(i / n), at((i + 1) / n), 130);
  hang(g, 'fore', hand, elbow, 130); put(g, 'elbow', elbow[0], elbow[1]);
  return true;
}
/** a finger through three points; `worn`: the pointing finger, by the thumb, its tip rubbed pale */
const finger = (g: G, a: P, b: P, c: P, worn = false) => { hang(g, 'segA', a, b, 30); hang(g, worn ? 'segW' : 'segB', b, c, 34); };
/** one of the two stout fingers he walks on */
const leg = (g: G, a: P, b: P, c: P, worn: boolean) => { hang(g, 'legA', a, b, 30); hang(g, worn ? 'legW' : 'legB', b, c, 37); };
export interface HandNow {
  /** where it is and the ground under it; the way it faces */ a: number; b: number; f: 1 | -1;
  act: 'lies' | 'stands' | 'punch' | 'climb' | 'scratch';
  /** how far it has turned over and up (0..1); how far the punch is; its steps; a clock of its own (scratching) */ rise: number; k: number; walk: number; work: number;
  /** a finger up: it will remember that */ says: boolean;
  /** to the vine it climbs, from a (px) */ to: number;
}
export function paintedHand(g: G, h: HandNow): boolean {
  if (!loadGolemHand('awake')) return false;
  const { a, b, f, rise } = h;
  if (h.act === 'lies') { put(g, 'lies', a, b); return true; }
  if (h.act === 'punch') { put(g, f > 0 ? 'fistR' : 'fistL', a - f * (1 - h.k) * 62, b - 45 - (1 - h.k) * 34); return true; }
  if (h.act === 'scratch') {
    for (let k = 0; k < 4; k++) { const m = k === 1 || k === 2; finger(g, [a - 22 + k * 14.6, b + 2], [a - 24 + k * 15.6, b + 22 + (m ? 4 : 0)], [a - 23 + k * 15.4 + h.work, b + 42 + (m ? 6 : 0)], k === 0); }
    put(g, 'back', a, b - 42); hang(g, 'thumb', [a - 26, b - 16], [a - 45, b], 24);
    return true;
  }
  if (h.act === 'climb') {
    const s = Math.sin(h.walk) * 14;
    for (const [k, d] of [[0, s], [1, -s]] as const) finger(g, [a + 16, b - 66 + k * 16], [a + h.to * 0.6, b - 84 + k * 30 + d], [a + h.to, b - 74 + k * 30 + d], k === 0);
    put(g, 'back', a, b - 102);
  } else {
    // (HE WADDLES: the two stand well apart, one lifts, then the other, and he leans over the one that stands)
    const u = Math.sin(h.walk), lean = u * 0.05 * rise;
    g.save(); g.translate(a, b); g.rotate(lean); g.translate(-a, -b);
    for (const [o, up] of [[-15, Math.max(0, u)], [15, Math.max(0, -u)]] as const) leg(g, [a + o, b - 58 * rise], [a + o * 1.05 + f * up * 5, b - (30 + 5 * up) * rise], [a + o + f * (2 + up * 5), b - up * 8], o * f > 0 && !h.says);
    put(g, 'back', a, b - 50 * rise - 53);
    g.restore();
  }
  if (h.says) { g.save(); g.translate(a + f * 28, b - 80); g.rotate(f * 0.13); put(g, 'up', 0, 0); g.restore(); } else hang(g, 'thumb', [a + f * 24, b - 73], [a + f * 43, b - 62], 24);
  return true;
}
