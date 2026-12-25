/**
 * litWordArt — a word cut in a slab of stone, and lit (litWord.ts): one look for every level of World 7. Both pictures of a word, dark and lit, are made once and kept (its glow is
 * many soft strokes: never made in a frame); a frame draws one of them, or while it lights the lit one over the dark. The slab is climbStone.ts's carved one, as long as the word; drawn only till its picture is in.
 */
import { FONT_UI } from './fonts.ts';
import { LIT } from './litWord.ts';
import { loadClimb, stoneTablet } from './climbStone.ts';

const FACE = `800 ${LIT.size}px ${FONT_UI}`, GAP = 3, GLOW = 26, SCALE = 3;
interface Made { /** cut in the carved slab */ stone: boolean; dark: HTMLCanvasElement; lit: HTMLCanvasElement; w: number; h: number }
const made = new Map<string, Made>();
/** each letter's own place, a little air between them: cut letters stand apart */
function letters(ctx: CanvasRenderingContext2D, word: string): { at: Array<[string, number]>; w: number } {
  const at: Array<[string, number]> = []; let x = 0;
  for (const c of word) { at.push([c, x]); x += ctx.measureText(c).width + GAP; }
  return { at, w: x - GAP };
}
function slab(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // (an old slab: its corners worn, one chipped)
  const r = 9;
  ctx.beginPath(); ctx.moveTo(r, 1); ctx.lineTo(w - 17, 0); ctx.lineTo(w - 9, 7); ctx.lineTo(w - 1, 10); ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h); ctx.lineTo(r + 2, h - 1); ctx.quadraticCurveTo(0, h, 0, h - r - 3); ctx.lineTo(1, r); ctx.quadraticCurveTo(0, 0, r, 1); ctx.closePath();
}
function make(word: string): Made | null {
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  probe.font = FACE;
  const { at, w: tw } = letters(probe, word), w = Math.ceil(tw) + 2 * LIT.padX, h = LIT.size + 2 * LIT.padY;
  const stone = loadClimb();
  const one = (lit: boolean): HTMLCanvasElement => {
    const c = document.createElement('canvas'); c.width = (w + 2 * GLOW) * SCALE; c.height = (h + 2 * GLOW) * SCALE;
    const g = c.getContext('2d')!; g.scale(SCALE, SCALE); g.translate(GLOW, GLOW); g.lineJoin = 'round';
    if (!stone || !stoneTablet(g, w, h)) {
    slab(g, w, h); g.fillStyle = '#7f7a74'; g.fill(); g.save(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, h - 6, w, 6);
    // (a few old scratches, the same on every one)
    g.strokeStyle = 'rgba(30,28,26,0.16)'; g.lineWidth = 1.6; g.beginPath(); for (const [a, b, d, e] of [[0.06, 0.2, 0.15, 0.32], [0.86, 0.7, 0.95, 0.86], [0.4, 0.93, 0.52, 0.88], [0.7, 0.07, 0.78, 0.13]]) { g.moveTo(a * w, b * h); g.lineTo(d * w, e * h); } g.stroke();
    g.restore(); slab(g, w, h); g.strokeStyle = '#4c4843'; g.lineWidth = 3; g.stroke();
    }
    g.font = FACE; g.textBaseline = 'middle'; g.textAlign = 'left';
    const each = (fn: (c: string, x: number, y: number) => void) => { for (const [ch, x] of at) fn(ch, LIT.padX + x, h / 2 + LIT.size * 0.045); };
    if (!lit) {
      // (cut, and hardly to be read: the light catches the lower lip of the cut. It is the lighting that says it)
      g.fillStyle = 'rgba(236,230,218,0.24)'; each((ch, x, y) => g.fillText(ch, x + 1.2, y + 1.8)); g.fillStyle = '#716c65'; each((ch, x, y) => g.fillText(ch, x, y));
      return c;
    }
    for (const [width, a] of [[30, 0.05], [22, 0.08], [15, 0.12], [9, 0.2]] as const) { g.strokeStyle = `rgba(255,205,110,${a})`; g.lineWidth = width; each((ch, x, y) => g.strokeText(ch, x, y)); }
    g.strokeStyle = '#5a4424'; g.lineWidth = 4.5; each((ch, x, y) => g.strokeText(ch, x, y)); g.fillStyle = '#fff1b8'; each((ch, x, y) => g.fillText(ch, x, y));
    return c;
  };
  return { stone, dark: one(false), lit: one(true), w, h };
}
/** is the face it is cut in here yet: made before that it would keep the wrong letters */
const faceHere = (): boolean => typeof document !== 'undefined' && (!document.fonts || document.fonts.check(FACE));
/** `word` with the middle of its slab at x, y; `u` how lit (0..1) */
export function drawLitWord(ctx: CanvasRenderingContext2D, word: string, x: number, y: number, u: number): void {
  let m = made.get(word); if (m && !m.stone && loadClimb()) m = undefined; // (the slab's picture has come: cut once more, in stone)
  if (!m) { if (!faceHere()) { void document.fonts?.load(FACE); return; } const q = make(word); if (!q) return; made.set(word, (m = q)); }
  const w = m.w + 2 * GLOW, h = m.h + 2 * GLOW, k = u * u * (3 - 2 * u), was = ctx.globalAlpha;
  if (k < 1) ctx.drawImage(m.dark, x - w / 2, y - h / 2, w, h);
  if (k > 0) { ctx.globalAlpha = was * k; ctx.drawImage(m.lit, x - w / 2, y - h / 2, w, h); ctx.globalAlpha = was; }
}
/** as wide as its slab is (px), once it is made */
export const slabOf = (word: string): { w: number; h: number } | undefined => made.get(word);
/** ask for the face as a stage starts, never in play */
export function warmLitWords(): void { if (typeof document !== 'undefined') { void document.fonts?.load(FACE); loadClimb(); } }
