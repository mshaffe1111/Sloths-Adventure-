import { FONT_UI } from './fonts.ts';
import { fillAt, keptGradient } from './artKit.ts';
import { breath } from './lairKit.ts';
import { canvasLost } from './canvasLost.ts';
import { onSceneSeedChange } from './sceneSeed.ts';
/**
 * A giant boss makes an entrance. The first time you meet it in a session it takes about five seconds: the screen goes dark under
 * two black bars, a pair of eyes opens in the dark, the boss is revealed, it roars, and its name slams down. Trying again after a
 * fall plays the short version (a second and a half) so a hard boss never makes you sit through it twice.
 *
 * `entranceBeat` is the timeline (pure, so it can be tested); `drawEntrance` paints it over the finished frame.
 */

export const ENTRANCE_LONG = 5.0;
export const ENTRANCE_SHORT = 1.5;

export interface Beat {
  /** how far through it is, 0..1 */
  u: number;
  /** the black bars at the top and bottom, 0 (gone) .. 1 (in) */
  bars: number;
  /** darkness over the arena, 0..1 */
  dark: number;
  /** the pair of eyes, 0..1 */
  eyes: number;
  /** how much of the boss is visible, 0..1 */
  reveal: number;
  /** 1 on the frame band where it roars, else 0 (the engine shakes the screen from it) */
  roaring: boolean;
  /** the name: 0 = not yet, then 1..0 settles from huge to its size */
  nameIn: number;
  /** how visible the name is, 0..1 */
  nameAlpha: number;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const seg = (u: number, a: number, b: number) => clamp01((u - a) / (b - a));

/** when a tea entrance (`tea`) has her poured and risen: the pour fills TEA_POUR, the rise runs to TEA_RISE, then the usual roar at 0.62 */
export const TEA_POUR: [number, number] = [0.34, 0.54];
export const TEA_RISE = 0.62;

/**
 * the five beats, as fractions of the whole so the short version is the same shape, just quicker. A tea entrance (`tea`) is lit
 * early: after the eyes the boss is shown at once and the dark lifts by half, so the cup and the pot read while she pours.
 */
export function entranceBeat(t: number, total: number, tea = false): Beat {
  const u = clamp01(t / Math.max(0.01, total));
  const bars = Math.min(ease(seg(u, 0, 0.1)), 1 - ease(seg(u, 0.93, 1)));
  const lift = tea ? 1 - 0.55 * ease(seg(u, 0.28, 0.36)) : 1;
  const dark = ease(seg(u, 0, 0.18)) * 0.78 * lift * (1 - ease(seg(u, 0.62, 0.78)));
  const eyes = seg(u, 0.2, 0.3) * (1 - seg(u, tea ? 0.3 : 0.5, tea ? 0.36 : 0.6));
  const reveal = tea ? ease(seg(u, 0.28, 0.36)) : ease(seg(u, 0.4, 0.62));
  const roaring = u >= 0.62 && u < 0.7;
  const nameIn = 1 - ease(seg(u, 0.78, 0.84));
  const nameAlpha = seg(u, 0.78, 0.8) * (1 - seg(u, 0.93, 1));
  return { u, bars, dark, eyes, reveal, roaring, nameIn, nameAlpha };
}

export interface EntranceView {
  vw: number;
  vh: number;
  /** where the boss's eyes are, in the view (not the world) */
  eyeX: number;
  eyeY: number;
  name: string;
  color: string;
  /** the eyes' glow (default a hot orange) and the colour of the dark that falls over the arena */
  eyeRgb?: [number, number, number];
  darkRgb?: [number, number, number];
}

const EYE_RGB: [number, number, number] = [255, 140, 30];

/** the glow round the name's letters: its blur (device px, as shadowBlur counts them), and the picture's size against the screen's */
const NAME_BLUR = 24;
const NAME_PIC = 0.5;
/** the name's glow pictures: this boss's lines only (a new name lets the last one's go) */
const nameGlows = new Map<string, HTMLCanvasElement>();
/** the letters' px in those pictures */
const namePx = (step: number) => 2 ** (step / 32) * NAME_PIC;
let nameGlowFor = '';
const dropNameGlows = () => {
  for (const cv of nameGlows.values()) cv.width = cv.height = 0;
  nameGlows.clear();
  nameGlowFor = '';
};
// (a stage is starting: the last boss's name is done with)
onSceneSeedChange(dropNameGlows);
/**
 * The name's glow, stamped from a picture made once a line (PERFORMANCE-RULES §2.2: no shadowBlur on a frame). The picture is made at half
 * the screen's px, which a blur this wide does not show, for the name at rest; while the name slams down from huge it is stamped at the
 * name's own scale, so in those few frames the glow is bigger with it.
 */
function nameGlow(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, s: number, color: string) {
  const m = typeof document !== 'undefined' && typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const sc = m ? Math.hypot(m.a, m.b) / s : 0;
  if (!(sc > 0)) return;
  // (the letters' px on the screen, to the nearest 2%: the camera's zoom eases)
  const step = Math.round(Math.log2(size * sc) * 32);
  const whose = `${color}|${step}`;
  if (nameGlowFor !== whose) {
    dropNameGlows();
    nameGlowFor = whose;
  }
  let cv = nameGlows.get(text);
  if (!cv || canvasLost(cv, 'boss name glow')) {
    const px = namePx(step);
    const pad = Math.ceil(NAME_BLUR * NAME_PIC * 1.8) + 2;
    cv = document.createElement('canvas');
    const g = cv.getContext('2d');
    if (!g) return;
    g.font = `bold ${px}px ${FONT_UI}`;
    cv.width = Math.ceil(g.measureText(text).width) + pad * 2;
    cv.height = Math.ceil(px * 1.3) + pad * 2;
    // (setting a canvas's size clears its state) the letters are drawn off the canvas: only their shadow lands on it
    g.font = `bold ${px}px ${FONT_UI}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = color;
    g.shadowBlur = NAME_BLUR * NAME_PIC;
    g.shadowOffsetX = cv.width * 2;
    g.fillStyle = '#000';
    g.fillText(text, cv.width / 2 - cv.width * 2, cv.height / 2);
    nameGlows.set(text, cv);
  }
  // (laid by the letters' own size, so the glow meets them to the ends of a long name)
  const u = size / namePx(step);
  // (a blur has nothing for the costly smoothing to keep: PERFORMANCE-RULES §2.8)
  const smooth = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  ctx.drawImage(cv, x - (cv.width * u) / 2, y - (cv.height * u) / 2, cv.width * u, cv.height * u);
  ctx.imageSmoothingQuality = smooth;
}

/** over everything, once the frame is drawn */
export function drawEntrance(ctx: CanvasRenderingContext2D, v: EntranceView, b: Beat, time: number) {
  ctx.save();
  if (b.dark > 0) {
    const dk = v.darkRgb ?? [4, 1, 1];
    ctx.fillStyle = `rgba(${dk[0]}, ${dk[1]}, ${dk[2]}, ${b.dark})`;
    ctx.fillRect(0, 0, v.vw, v.vh);
  }
  // the eyes: two slits that open one after the other, and flicker like embers
  if (b.eyes > 0) {
    const er = v.eyeRgb ?? EYE_RGB;
    // (the ember's flicker in 128ths, each made once and kept; the eyes' opening is the draw's alpha)
    const flick = breath(0.8 + 0.2 * Math.sin(time * 23));
    const g = keptGradient(er, flick, () => {
      const gl = ctx.createRadialGradient(0, 0, 1, 0, 0, 38);
      gl.addColorStop(0, `rgba(255, 235, 150, ${flick / 128})`);
      gl.addColorStop(0.3, `rgba(${er[0]}, ${er[1]}, ${er[2]}, 0.7)`);
      gl.addColorStop(1, `rgba(${er[0]}, ${er[1]}, ${er[2]}, 0)`);
      return gl;
    });
    for (const dx of [-30, 30]) {
      const ex = v.eyeX + dx;
      ctx.globalAlpha = b.eyes;
      ctx.beginPath();
      ctx.arc(ex, v.eyeY, 38, 0, Math.PI * 2);
      fillAt(ctx, g, ex, v.eyeY);
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(255, 250, 220, ${b.eyes})`;
      ctx.beginPath();
      ctx.ellipse(ex, v.eyeY, 11 * b.eyes, 3.5 * b.eyes, dx > 0 ? -0.18 : 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // letterbox
  if (b.bars > 0) {
    const bh = v.vh * 0.12 * b.bars;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, v.vw, bh);
    ctx.fillRect(0, v.vh - bh, v.vw, bh);
  }
  // the name, slamming down from huge and landing with a flash
  if (b.nameAlpha > 0) {
    const text = v.name.toUpperCase();
    const { lines, size } = fitName(ctx, text, v.vw - 2 * NAME_MARGIN, Math.min(v.vw * 0.11, 96));
    const s = 1 + b.nameIn * 1.4;
    ctx.translate(v.vw / 2, v.vh * 0.47);
    ctx.scale(s, s);
    ctx.globalAlpha = b.nameAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${size}px ${FONT_UI}`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.16;
    const lh = size * 1.05;
    const y0 = (-(lines.length - 1) * lh) / 2;
    lines.forEach((ln, i) => {
      ctx.strokeStyle = 'rgba(0,0,0,.85)';
      ctx.strokeText(ln, 0, y0 + i * lh);
      nameGlow(ctx, ln, 0, y0 + i * lh, size, s, v.color);
      ctx.fillStyle = '#fff7ed';
      ctx.fillText(ln, 0, y0 + i * lh);
    });
    if (b.nameIn < 0.05) {
      ctx.globalAlpha = b.nameAlpha * 0.5;
      ctx.fillStyle = v.color;
      ctx.fillRect(-v.vw, y0 + (lines.length - 1) * lh + size * 0.62, v.vw * 2, 3);
    }
  }
  ctx.restore();
}

/** the name card keeps at least this far from each side of the view */
export const NAME_MARGIN = 16;

/**
 * The name's lines and font size so it fits `room` wide (its outline included): one line at the full size if it fits, else two lines
 * (split at the space nearest the middle) when that lets it stay bigger, shrunk as far as it must.
 */
export function fitName(ctx: Pick<CanvasRenderingContext2D, 'font' | 'measureText'>, text: string, room: number, full: number): { lines: string[]; size: number } {
  const widest = (lines: string[], size: number) => {
    ctx.font = `bold ${size}px ${FONT_UI}`;
    return Math.max(...lines.map((l) => ctx.measureText(l).width)) + size * 0.16;
  };
  const fit = (lines: string[]) => ({ lines, size: Math.min(full, (full * room) / Math.max(1, widest(lines, full))) });
  const one = fit([text]);
  const words = text.split(' ');
  if (one.size >= full || words.length < 2) return one;
  let best = 1;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (d < Math.abs(words.slice(0, best).join(' ').length - words.slice(best).join(' ').length)) best = i;
  }
  const two = fit([words.slice(0, best).join(' '), words.slice(best).join(' ')]);
  return two.size > one.size ? two : one;
}

const seen = new Set<string>();
/** the length this boss's entrance should be now, and remember that it has been seen */
export function takeEntranceLength(key: string): number {
  const len = seen.has(key) ? ENTRANCE_SHORT : ENTRANCE_LONG;
  seen.add(key);
  return len;
}
