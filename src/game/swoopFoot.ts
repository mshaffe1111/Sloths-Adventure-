/**
 * swoopFoot — THE FOOT OF THE WOOD in paint (8-6's way out; ENG-SWIM's drawFoot, ART-W6's pictures: reference/art/w8-great/foot.py on t-art-w6): the great tree from below with the root cave he comes out of,
 * far trunks in the dark behind it, the wood's leaves shut over it all. The eyes between them are swoopEnds.ts's.
 */
import AT from '../assets/w8/foot.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { shade } from './swoopGlow.ts';
import { greatReady, layBark } from './swoopGreat.ts';
import { layCrown } from './swoopTops.ts';

const URL_ = new URL('../assets/w8/foot.webp', import.meta.url).href, CAVE = AT.parts.cave, STEM = AT.parts.stem, FLOOR = AT.parts.floor, FHI = AT.floorHi, [DX, DY] = AT.door, [TX, TW] = AT.trunk;
const WOOD = [[0, 7, 12, 24, 1], [0.55, 13, 24, 41, 1], [0.9, 26, 47, 69, 1], [1, 19, 35, 58, 1]] as const, EARTH = [[0, 7, 12, 22, 0.96], [1, 7, 12, 22, 1]] as const;
let pic: HTMLImageElement | null = null, asked = false;
export function footReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic && greatReady();
}
interface View { x: number; y: number; w: number; h: number }
const KINDS = ['fig', 'mangrove', 'ceiba', 'bush'] as const, jig = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** what stands behind: the dark, the far trunks, low bushes; he comes out at (x, y) */
export function paintFootBack(ctx: CanvasRenderingContext2D, x: number, y: number, v: View): void {
  if (v.y < y - 756) { ctx.fillStyle = '#070c18'; ctx.fillRect(v.x - 4, v.y - 4, v.w + 8, y - 752 - v.y); } shade(ctx, 'wood', WOOD, v.x - 4, y - 760, v.w + 8, y + 40);
  for (const [dx, w, a] of [[-820, 70, 0.55], [-690, 118, 0.9], [-420, 84, 0.7], [430, 78, 0.6], [560, 112, 0.85], [800, 64, 0.5], [930, 130, 0.95], [1180, 84, 0.65], [1420, 120, 0.9]] as const) {
    const k = w / AT.stemWide, top = v.y - 30, tall = Math.max(STEM[3] * k, y + 14 - top); if (x + dx + STEM[2] * k < v.x || x + dx - STEM[2] * k > v.x + v.w) continue;
    ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(pic!, STEM[0], STEM[1], STEM[2], STEM[3], x + dx - AT.stemMid * k, y + 14 - tall, STEM[2] * k, tall); ctx.restore();
  }
  for (let i = Math.floor((v.x - x - 160) / 118); i * 118 < v.x + v.w - x + 160; i++) if (Math.abs(i * 118) > 330) layCrown(ctx, i % 2 ? 'bush' : 'mangrove', x + i * 118 + 40 * jig(i, 1), y - 44 - 26 * jig(i, 2), 0.42 + 0.2 * jig(i, 3), 0.7, jig(i, 4) < 0.5);
}
/** the great tree itself, and the leaves over the wood */
export function paintFootTree(ctx: CanvasRenderingContext2D, x: number, y: number, v: View): void {
  const left = x - 10 - DX, top = y + 8 - DY;
  // the floor: leaf litter on roots, over the ground the level stands on, and down into the dark
  shade(ctx, 'earth', EARTH, v.x - 4, y + 8, v.w + 8, y + 150); if (v.y + v.h > y + 148) { ctx.fillStyle = 'rgb(7, 12, 22)'; ctx.fillRect(v.x - 4, y + 148, v.w + 8, v.y + v.h - y - 144); }
  const fw = FLOOR[2] / FHI, fh = FLOOR[3] / FHI; for (let at = x + Math.floor((v.x - x) / fw) * fw; at < v.x + v.w; at += fw) ctx.drawImage(pic!, FLOOR[0], FLOOR[1], FLOOR[2], FLOOR[3], at, y - 3 - AT.floorTop / FHI, fw + 0.5, fh);
  if (left < v.x + v.w && left + CAVE[2] > v.x) { layBark(ctx, left + TX, TW, top + 70, v); ctx.drawImage(pic!, CAVE[0], CAVE[1], CAVE[2], CAVE[3], left, top, CAVE[2], CAVE[3]); }
  // (the wood is shut over him: its leaves hang into the picture's top)
  const roof = Math.max(v.y - 46, y - 1150);
  for (let row = 0; row < 2; row++) for (let i = Math.floor((v.x - x - 260) / 170); i * 170 < v.x + v.w - x + 260; i++) layCrown(ctx, KINDS[Math.floor(jig(i, 5 + row) * 4)], x + i * 170 + row * 85 + 50 * jig(i, 6 + row), roof - 40 - row * 46 + 26 * jig(i, 8 + row), 0.95 + 0.4 * jig(i, 9 + row), row ? 0.6 : 0.8, jig(i, 10) < 0.5);
}
