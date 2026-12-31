/**
 * storySmall — THE SMALL ONES OF THE STORY PICTURES: the squirrels under the old vine, their sign, the snail on his way to the finish line. The words named them and the pictures showed nobody (the lead, 12-24).
 * All painted, all ours: Matt's squirrel sheet, World 1's vine-wrapped post for the sign, the garden snail. Pure of the story's own code: it draws round (x, floor).
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawPost, LIVE_POST_PX, livePostReady } from './livePostArt.ts';
import { snailUrl } from './findArt.ts';
import { drawCarving, drawW5, w5ArtReady, w5Height } from './w5Art.ts';
import { SMALL, type Small } from './storySmallWho.ts';

const SHEET = new URL('../assets/w6to10/gemini/story18-squirrels.webp', import.meta.url).href;
/** on the squirrels' sheet: box, and the middle of the foot across it (story18-squirrels.json); all face right but the one who hammers */
const AT = {
  // (the Queen of 5-10 weeks after, without her collar, on her own sheet: she has her cup; she pours; she waves. reference/art/w5-queen/tea.py)
  queen: [650, 0, 644, 398, 321], queenBow: [0, 0, 644, 398, 321], queenWave: [1300, 0, 644, 398, 321],
  shocked: [0, 0, 282, 287, 150], laughing: [286, 0, 265, 291, 150], hammering: [555, 0, 342, 299, 200], kids: [901, 0, 493, 178, 245], sign: [1398, 0, 306, 202, 152],
} as const;
/** 5-1's first tree and what Meeca cut in it (meecaLines.ts), as wide as it takes to be read upright */
const WARNING = ['POKEY.', "DON'T", 'SIT.', 'M.'];
/** the sign's board on its post: how wide, and how far down from the post's top its own top is */
const BOARD = { w: 236, down: 26 };

const QUEEN = new URL('../assets/w5-510/queen-tea.webp', import.meta.url).href;
type Pic = 'squirrels' | 'snail' | 'queen';
const sheetOf = (n: Small): Pic => (n === 'snail' ? 'snail' : n.startsWith('queen') ? 'queen' : 'squirrels');
const pics: Partial<Record<Pic, HTMLImageElement>> = {}, ready = new Set<string>();
function pic(n: Pic): HTMLImageElement | null {
  const url = n === 'snail' ? snailUrl() : n === 'queen' ? QUEEN : SHEET;
  if (!pics[n] && url && typeof Image !== 'undefined') { const q = (pics[n] = new Image()); trackAtlas(q, url, () => { ready.add(n); }, () => { delete pics[n]; }, () => { delete pics[n]; ready.delete(n); }); }
  return ready.has(n) ? pics[n]! : null;
}
export function warmSmall(who: Iterable<Small>): void { for (const n of who) { if (n === 'carving') { w5ArtReady(); continue; } pic(sheetOf(n)); if (n === 'sign') livePostReady(); } }

/** `shadow`: the picture's own contact shadow under something so wide and so tall */
export function drawSmall(ctx: CanvasRenderingContext2D, n: Small, x: number, floor: number, k: number, face: 1 | -1, t: number, shadow: (w: number, h: number) => void): void {
  const tall = SMALL[n] * k; ctx.save(); ctx.imageSmoothingQuality = 'high';
  if (n === 'carving') {
    const w = tall / w5Height('trunkTall', 1); shadow(w * 0.8, tall * 0.3); if (drawW5(ctx, 'trunkTall', x, floor + 10 * k, w)) drawCarving(ctx, 'trunkTall', x - w * 0.017, floor + 10 * k, w, WARNING);
    ctx.restore(); return;
  }
  if (n === 'snail') {
    // (a stretch, then a bunch, each held a while: drawSnail's own pace)
    const im = pic('snail'); if (!im) { ctx.restore(); return; }
    const fw = im.naturalWidth / 2, w = (tall * fw) / im.naturalHeight; shadow(w * 0.8, tall);
    ctx.translate(x, floor); ctx.scale(face, 1); ctx.drawImage(im, (Math.floor(t / 0.9) % 2) * fw, 0, fw, im.naturalHeight, -w / 2, -tall, w, tall);
  } else {
    const im = pic(sheetOf(n)); if (!im) { ctx.restore(); return; }
    const [sx, sy, sw, sh, foot] = AT[n];
    ctx.translate(x, floor);
    if (n === 'sign') {
      if (!livePostReady()) { ctx.restore(); return; }
      const s = BOARD.w * k / sw; shadow(LIVE_POST_PX.w * 0.7 * k, tall); drawPost(ctx, 0, -tall, 8, k); ctx.drawImage(im, sx, sy, sw, sh, -foot * s, -tall + BOARD.down * k, sw * s, sh * s);
    } else {
      // (alive, not acting: the ones who laugh shake with it, the one who calls leans into it, the hammer's one nods)
      const q = tall / sh, beat = n === 'kids' || n === 'laughing' ? Math.abs(Math.sin(t * 7)) * 0.02 : Math.sin(t * 2.6) * 0.012; shadow(sw * q * 0.6, tall);
      ctx.scale(face * (1 - beat / 2), 1 + beat); ctx.drawImage(im, sx, sy, sw, sh, -foot * q, -tall, sw * q, tall);
    }
  }
  ctx.restore();
}
