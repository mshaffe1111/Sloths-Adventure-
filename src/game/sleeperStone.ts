/**
 * sleeperStone — 7-7's STONES THAT SLEEP, carved (ART-W6; sleepers.webp; how it is made: reference/art/w7-paint/friends.py on t-art-w6): the little round one, a baby with a cap of moss that turns with it;
 * the big square ones, old and heavy; and their tall kin, the standing stones at each room's end. rollerArt.ts moves them; here is only what they look like. The body turns, the light and the face
 * do not. Every function says whether it drew: false while the picture is not in yet.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w7/sleepers.json' with { type: 'json' };
import type { NapLook, RollerLook } from './roller.ts';

export const SLEEPERS_URL = new URL('../assets/w7/sleepers.webp', import.meta.url).href;
type G = CanvasRenderingContext2D;
/** in the picture x, y, w, h; its box in the game's px x, y, w, h */
const PARTS = AT as unknown as Record<string, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
/** each part cut out ONCE, into a small canvas of its own, as the picture comes in: the big sheet is never read in a frame */
const cuts = new Map<string, HTMLCanvasElement>();
function cutOf(n: string): HTMLCanvasElement | null {
  const had = cuts.get(n); if (had || !im) return had ?? null;
  const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); return c;
}
/** asked by every draw too: whatever let it go, it comes back */
export function loadSleepers(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, SLEEPERS_URL, () => { there = true; for (const n of Object.keys(PARTS)) cutOf(n); }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
const put = (g: G, n: string, x = 0, y = 0, kx = 1, ky = 1, a = 0) => { const c = cutOf(n), p = PARTS[n]; if (!c) return; if (kx === 1 && ky === 1 && !a) { g.drawImage(c, x + p[4], y + p[5], p[6], p[7]); return; } g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(kx, ky); g.drawImage(c, p[4], p[5], p[6], p[7]); g.restore(); };

/** where the face of each is (px at its own size: the little one 52 across, the big one 80) */
const FACE = { baby: { ex: 11, ey: -3.5, r: 7.4, brow: 11.5, mouth: 11, laughs: 8.5 }, big: { ex: 17, ey: -5, r: 9.8, brow: 14, mouth: 21, laughs: 17.5 } } as const;
/** a sleeper, its middle at (0, 0) and its foot down: `turn` how far its body has rolled, `face` how far its face is off upright; the eye on `side` is the near one, it looks along (gx, gy) */
export function stoneSleeper(g: G, size: number, little: boolean, look: RollerLook, turn: number, face: number, side: 1 | -1, gx: number, gy: number, nap?: NapLook): boolean {
  if (!loadSleepers()) return false;
  const w = little ? 'baby' : 'big', F = FACE[w], k = size / (little ? 52 : 80), q = Math.PI / 2;
  g.save(); g.scale(k, k);
  put(g, little ? 'ball' : 'block', 0, 0, 1, 1, turn);
  // (its light stays where it is, however it lies: a square one's is carved for every eighth of a half turn)
  put(g, little ? 'ballLight' : `blockLight${Math.round((((turn % q) + q) % q) / (q / 4)) % 4}`);
  g.rotate(face);
  // (at home it sleeps with a smile)
  const s = look.swell, laughs = look.laugh > 0.8, home = !!nap;
  for (const d of [-1, 1] as const) {
    const open = d === side ? look.near : look.far, x = d * F.ex, tight = look.squeeze > 0.3 && !laughs;
    put(g, `${w}Brow`, x, F.ey - F.brow - (3.4 * open + 1.6 * s + 4 * look.yawn - 3 * look.squeeze * (1 - look.yawn)), -d);
    if (tight) put(g, `${w}Squeeze`, x, F.ey, d);
    else if (laughs) put(g, `${w}Laugh`, x, F.ey);
    else if (open <= 0.04) put(g, home ? `${w}Home` : `${w}Lid`, x, F.ey, home ? d : 1);
    else {
      // (opening: the lid is still there behind it)
      if (open < 0.7) put(g, `${w}Lid`, x, F.ey);
      put(g, `${w}Eye`, x, F.ey, 1, 0.3 + 0.7 * open); if (open > 0.3) put(g, 'pupil', x + gx * F.r * 0.34, F.ey + gy * F.r * 0.34 * open, F.r / 12, F.r / 12);
    }
  }
  put(g, `${w}Cheeks`, 0, -s, 1 + 0.03 * s, 1 + 0.06 * s);
  if (!little) put(g, 'bigNose', 0, 6);
  if (nap && nap.blow > 0.05) put(g, `${w}Mouth`, 0, F.mouth, 0.7, 0.8 + 0.9 * nap.blow);
  else if (look.laugh > 0) put(g, `${w}Laughs`, 0, F.laughs);
  else if (look.yawn > 0.08) put(g, `${w}Yawn`, 0, F.mouth, 0.55 + 0.45 * look.yawn, 0.3 + 0.7 * look.yawn);
  else put(g, home ? `${w}Smile` : `${w}Mouth`, 0, F.mouth, 1 - 0.25 * s, 1 + 0.5 * s);
  g.restore(); return true;
}
/** the standing stone at a room's end, its middle at x, its top at y, what is seen of it down to `foot`: its top goes down as it sinks, so its face goes down with it */
export function stoneStander(g: G, x: number, y: number, foot: number): boolean {
  if (!loadSleepers()) return false;
  g.save(); g.beginPath(); g.rect(x - 44, y - 12, 88, foot - y + 12); g.clip();
  for (let q = y + 128; q < foot; q += 240) put(g, 'standerBody', x, q);
  put(g, 'stander', x, y); g.restore(); return true;
}
