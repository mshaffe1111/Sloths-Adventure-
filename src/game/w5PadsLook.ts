/**
 * w5PadsLook — how 5-4's musical web looks (ENG-W5E; the rules and the state: w5Pads.ts): the web behind each group and the silk each leaf hangs
 * by, the leaves in their four states, the ripple the far bell sends up the web, and the spider who bows.
 *
 * ONE LOOKUP: every painted piece is asked for by its name in `WEB_ART`. ART-W5C's sheet is not in yet, so each name draws a NAMED STAND-IN from
 * art the game already has, at the size the piece needs beside Pokey (89 px). When the sheet lands, only WEB_ART changes.
 */
import { drawW5, type W5Piece } from './w5Art.ts';
import { drawLeafPiece } from './leafSprites.ts';
import { drawHangingSpider } from './w5Creatures.ts';
import { drawFx } from './bossFx.ts';
import { BELL, BOW, bowDepth, PADS, type W5Pads } from './w5Pads.ts';

/** a frame of the sheet: its size as drawn (px), where its stand line is under its top (`top`, a leaf's), and its stand-in */
type WebFrame = { w: number; h: number; top?: number; leaf?: string; w5?: W5Piece };
export const WEB_ART = {
  /** a leaf shut: rolled small on its thread (his feet pass it by) */
  padShut: { w: 22, h: 30, leaf: 'green_A09_0' },
  /** a bud: fat and pale, about to burst */
  padBud: { w: 38, h: 60, w5: 'orchidClosed' },
  /** a leaf open: broad and flat (he stands on it) */
  padOpen: { w: 108, h: 34, top: 4, leaf: 'big_B05_0' },
  /** a leaf folding: yellow, its edges curling (still a floor) */
  padFold: { w: 108, h: 36, top: 9, leaf: 'warm_A11_0' },
  /** the web behind a group */
  webPanel: { w: 300, h: 304, w5: 'doily' },
} as const satisfies Record<string, WebFrame>;
export type WebPiece = keyof typeof WEB_ART;

/** draw one piece with its middle at x and its top at y (a leaf's stand line at y), `k` its size share, turned `rot`, `sy` its height's share */
export function drawWebPiece(ctx: CanvasRenderingContext2D, name: WebPiece, x: number, y: number, o: { k?: number; sy?: number; rot?: number; alpha?: number; flip?: boolean } = {}): boolean {
  const f: WebFrame = WEB_ART[name], k = o.k ?? 1;
  const w = f.w * k, h = f.h * k * (o.sy ?? 1), top = (f.top ?? 0) * k * (o.sy ?? 1);
  if (f.leaf) return drawLeafPiece(ctx, f.leaf, x, y - top + h / 2, w, h, { rot: o.rot, alpha: o.alpha, flip: o.flip });
  return drawW5(ctx, f.w5!, x, y + h, w, { rot: o.rot, alpha: o.alpha, flip: o.flip });
}

/**
 * THE WEB IN THE GOLD LIGHT (ENG-LIGHT, by the lead's word: white lace on a cream sky was gone): the same painting, its thread gone to World 5's
 * own rose, darker than the sky and redder than Pokey. Made once and kept; the two cross-fade as the evening turns. Dusk is as it was.
 */
export const GOLD_WEB = { thread: 'rgb(142, 82, 94)', white: 0.12, rose: 0.34 } as const;
let roseWeb: HTMLCanvasElement | null = null;
function rosePanel(): HTMLCanvasElement | null {
  if (roseWeb || typeof document === 'undefined') return roseWeb;
  const f = WEB_ART.webPanel, c = document.createElement('canvas');
  c.width = f.w * 2;
  c.height = f.h * 2;
  const g = c.getContext('2d');
  if (!g || !drawW5(g, f.w5, f.w, f.h * 2, f.w * 2)) return null;
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = GOLD_WEB.thread;
  g.fillRect(0, 0, c.width, c.height);
  return (roseWeb = c);
}
/** one panel of the web, `gold` how much of the gold light there is (0 dusk or none .. 1) */
function drawPanel(ctx: CanvasRenderingContext2D, x: number, top: number, gold: number) {
  const rose = gold > 0.01 ? rosePanel() : null, f = WEB_ART.webPanel;
  if (!rose || gold < 0.99) drawWebPiece(ctx, 'webPanel', x, top, { alpha: GOLD_WEB.white * (rose ? 1 - gold : 1) });
  if (!rose) return;
  ctx.save();
  ctx.globalAlpha *= GOLD_WEB.rose * gold;
  ctx.drawImage(rose, x - f.w / 2, top, f.w, f.h);
  ctx.restore();
}

/** the lit thread's glow and its core (colour, px wide) */
const LIT = [['rgba(255, 222, 140, 0.45)', 8], ['rgba(255, 252, 240, 1)', 2.8]] as const;
/** and on the gold sky, where white and gold are both lost: the same bright thread in a rose edge */
const LIT_GOLD = [['rgba(142, 82, 94, 0.75)', 9], ['rgba(255, 252, 240, 1)', 4]] as const;
/** the silk a leaf hangs by reaches this far over it (px) */
const THREAD = 150;

/** a silk line's own thread going up out of sight, so it hangs from the web over the screen and never from nothing (its strand: w5Look.ts drawSilkStrand) */
function drawSilkUp(ctx: CanvasRenderingContext2D, web: W5Pads, view: { x0: number; x1: number }) {
  for (const v of web.vines) {
    if (v.x < view.x0 - 40 || v.x > view.x1 + 40) continue;
    ctx.save();
    for (const [c, lw] of [['rgba(70, 50, 90, 0.55)', 5], ['rgba(251, 246, 255, 0.85)', 2.6]] as const) {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw * (1 - 0.6 * v.slip!.thin);
      ctx.beginPath();
      ctx.moveTo(v.x, v.topY - 1400);
      ctx.lineTo(v.x, v.topY + 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** the web and its leaves, behind Pokey */
export function drawPadsBack(ctx: CanvasRenderingContext2D, web: W5Pads, t: number, view: { x0: number; x1: number }, gold = 0) {
  const vis = (x: number, pad = 140) => x > view.x0 - pad && x < view.x1 + pad;
  drawSilkUp(ctx, web, view);
  web.groups.forEach((g, i) => {
    const s = web.st[i], next = web.nextBeat(i), a = g.pads[0], z = g.pads[g.pads.length - 1];
    if (!vis(Math.max(Math.min(a.x, z.x), Math.min(Math.max(a.x, z.x), (view.x0 + view.x1) / 2)), 300)) return;
    // (the web, pale, behind the leaves: its panels side by side over the group, never one over another, so a leaf and a bud stand out on it)
    const x0 = Math.min(a.x, z.x), wide = Math.abs(z.x - a.x), n = Math.max(1, Math.round((wide + PADS.w) / WEB_ART.webPanel.w)), top = Math.min(...g.pads.map((p) => p.y)) - 190;
    for (let k = 0; k < n; k++) {
      const x = x0 + wide / 2 + (k - (n - 1) / 2) * WEB_ART.webPanel.w * 0.94;
      if (vis(x, 200)) drawPanel(ctx, x, top, gold);
    }
    // (each leaf's two threads, in one stroke)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [k, p] of g.pads.entries()) {
      if (!vis(p.x)) continue;
      // (they part as the leaf opens, and draw in on it shut)
      const { phase, u } = web.at(i, k), part = phase === 'open' ? 34 : phase === 'fold' ? 34 - 26 * u * u : 7;
      const sway = Math.sin(t * 1.1 + p.x * 0.02) * 2;
      for (const d of [-1, 1]) {
        ctx.moveTo(p.x + d * part, p.y + (part > 8 ? 4 : -8));
        ctx.quadraticCurveTo(p.x + d * part * 0.9 + sway, p.y - THREAD * 0.5, p.x + d * 12, p.y - THREAD);
      }
    }
    ctx.strokeStyle = 'rgba(58, 44, 84, 0.5)';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250, 246, 255, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    // (THE THREAD LIGHTS UP: as a bud swells, brightness runs down the web to it and meets it as it opens: which leaf is next, with no sound)
    g.pads.forEach((p, k) => {
      const { phase, u } = web.at(i, k), since = s.t - web.timesOf(i).open[k];
      const lit = phase === 'bud' ? 1 : phase === 'open' && since < 0.35 ? 1 - since / 0.35 : 0;
      if (!lit || !vis(p.x)) return;
      const from = p.y - THREAD - 130, to = p.y - 26, foot = phase === 'bud' ? from + (to - from) * Math.min(1, u * 1.15) : to;
      ctx.save();
      ctx.lineCap = 'butt';
      // (a fine thread, faint where it comes out of the web and brightest at the leaf: four plain strokes, never a gradient made each frame)
      for (let q = 0; q < 4; q++) {
        const y0 = from + ((to - from) * q) / 4, y1 = Math.min(foot, from + ((to - from) * (q + 1)) / 4);
        if (y1 <= y0) break;
        ctx.globalAlpha = lit * (gold > 0.5 ? [0.45, 0.7, 0.9, 1] : [0.18, 0.45, 0.8, 1])[q];
        for (const [c, lw] of gold > 0.5 ? LIT_GOLD : LIT) {
          ctx.strokeStyle = c;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(p.x, y0);
          ctx.lineTo(p.x, y1);
          ctx.stroke();
        }
      }
      ctx.restore();
      drawFx(ctx, `spark${Math.floor(t * 12) % 6}` as 'spark0', p.x, foot, 40, { alpha: lit });
    });
    // (a note played shows: a ring runs out over the web from its leaf, so the tune is read with the sound off)
    g.pads.forEach((p, k) => {
      const u = s.rang[k] / PADS.ringOut;
      if (u >= 1 || !vis(p.x)) return;
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.9;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 4, 34 + 74 * u, 14 + 40 * u, 0, 0, Math.PI * 2);
      if (gold > 0.5) {
        ctx.strokeStyle = GOLD_WEB.thread;
        ctx.lineWidth = 7 - 3 * u;
        ctx.stroke();
      }
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 3.2 - 1.8 * u;
      ctx.stroke();
      ctx.restore();
    });
    g.pads.forEach((p, k) => {
      if (!vis(p.x)) return;
      const { phase, u } = web.at(i, k);
      const flip = k % 2 === 1, dip = web.dipOf(i, k);
      if (phase === 'shut') drawWebPiece(ctx, 'padShut', p.x, p.y - 6, { rot: Math.sin(t * 1.3 + k) * 0.12, flip });
      // (it swells, and trembles the last of the way)
      else if (phase === 'bud') drawWebPiece(ctx, 'padBud', p.x, p.y - 42 * (0.45 + 0.65 * u), { k: 0.45 + 0.65 * u, rot: Math.sin(t * 26) * 0.09 * u * u });
      else if (phase === 'open') {
        // (it springs open wide)
        const since = s.t - web.timesOf(i).open[k], pop = since < 0.22 ? 0.55 + 0.6 * Math.sin((since / 0.22) * 1.9) : 1;
        drawWebPiece(ctx, 'padOpen', p.x, p.y + dip, { k: Math.min(1.08, pop), flip });
        if (since < 0.3) drawFx(ctx, `spark${Math.min(5, Math.floor(since * 20))}` as 'spark0', p.x, p.y - 16, 66);
      } else {
        // (going: yellow, shaking harder, its edges drawing in; whole under his feet until it is shut)
        const shake = Math.sin(t * (18 + 16 * u) + k) * (0.02 + 0.05 * u);
        drawWebPiece(ctx, 'padFold', p.x, p.y + dip, { k: 1 - 0.22 * u * u, sy: 1 + 0.35 * u, rot: shake, flip });
      }
      // (Easy: the next leaf of the tune sparkles; and the hum back runs a sparkle along the leaves)
      const sung = s.sang >= 0 && Math.abs(s.sang - 0.25 - p.beat * PADS.hum) < 0.16;
      if ((next === p.beat && phase === 'shut') || sung) drawFx(ctx, `spark${Math.floor(t * 10 + k) % 6}` as 'spark0', p.x, p.y - 10, sung ? 62 : 48);
    });
  });
}

/** over Pokey: the ripple running up the web from a touched line, and the spider on its thread */
export function drawPadsFront(ctx: CanvasRenderingContext2D, web: W5Pads, t: number, view: { x0: number; x1: number; y0: number; y1: number }) {
  for (const r of web.ripples) {
    if (r.x < view.x0 - 80 || r.x > view.x1 + 80) continue;
    const u = r.t / BELL.ripple, y = r.y + (view.y0 - 20 - r.y) * u * (2 - u);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = Math.min(1, (1 - u) * 2.5);
    // (a bright shiver up the strand, and a ring that opens as it goes)
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) ctx.lineTo(r.x + Math.sin(k * 1.6 + r.t * 40) * 7 * (1 - k / 9), y + k * 13);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, y, 14 + 70 * u, 5 + 22 * u, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const b = web.bow, s = web.bowSt;
  if (!b || s.phase === 'wait' || s.phase === 'gone' || b.x < view.x0 - 120 || b.x > view.x1 + 120) return;
  const y = b.floor - BOW.over - s.h * BOW.high - s.lift * BOW.lift;
  if (y < view.y0 - 60) return;
  drawHangingSpider(ctx, b.x, y, web.bowFace, bowDepth(s), t, view.y0 - 20);
}
