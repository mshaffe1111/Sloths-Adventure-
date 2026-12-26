/**
 * Venom Fang's lair: the Hollow. The world-1 jungle seen from inside a colossal strangler fig, so the fight happens in a green
 * twilight with a round opening in the canopy far above letting gold light fall in shafts, fireflies and spores drifting,
 * a mossy root-floor with glowing mushrooms, a clutch of jade eggs and a shed skin, giant trunks with hanging vines outside the
 * fence and a leaf canopy over the top of the view.
 *
 * Same three layers as the Drake's lair (see lairArt.ts): back (screen space), world, front (screen space), plus the objects pass in
 * lairVenomObjects.ts. This lair owns its whole scene: the engine does not draw the world's parallax or the world's trees, vines and
 * ledges for it. The far room is Matt's painting (below); the code-drawn room is kept for the moment before it loads.
 */
import type { LairArena, LairView } from './lairArt.ts';
import { trackAtlas } from './atlasLoader.ts';
import { fillAlong, fillAt, keptGradient } from './artKit.ts';
import { breath, unitLine, vignette } from './lairKit.ts';

/** the hollow's kept gradients (PERFORMANCE-RULES §2.3), laid by the view; and the eggs', by step of their glow */
const HOLLOW = {};
const EGG = {};
const PODS = {};

/**
 * Matt's painted Mushroom Hollow (Gemini, 2026-10-24; he picked the softer of his two) behind the fight, in place of the code-drawn
 * room once it has loaded. Its flat earth floor starts 82% of the way down; that line is set on the game's floor.
 */
const HOLLOW_URL = new URL('../assets/backdrops/hollow.webp', import.meta.url).href;
const HOLLOW_FLOOR = 0.82;
let hollowImg: HTMLImageElement | null = null;
let hollowReady = false;
function hollowPicture(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!hollowImg) {
    hollowImg = new Image();
    trackAtlas(hollowImg, HOLLOW_URL, () => { hollowReady = true; }, () => { hollowImg = null; }, () => { hollowImg = null; hollowReady = false; });
  }
  return hollowReady ? hollowImg : null;
}

/** the painting, covering the view, its floor on the game's floor, drifting a little against the camera */
function paintHollow(ctx: CanvasRenderingContext2D, pic: HTMLImageElement, v: LairView, a: LairArena, floorY: number) {
  const W = v.vw;
  const H = v.vh;
  ctx.fillStyle = '#0b1a14';
  ctx.fillRect(0, 0, W, H);
  const iw = pic.naturalWidth;
  const ih = pic.naturalHeight;
  const s = Math.max((W * 1.12) / iw, (floorY + 6) / (HOLLOW_FLOOR * ih));
  const dw = iw * s;
  const dh = ih * s;
  const mid = (a.left + a.right) / 2;
  let x = W / 2 - dw / 2 - (v.x + W / 2 - mid) * 0.2;
  x = Math.max(W - dw, Math.min(0, x));
  ctx.drawImage(pic, x, floorY + 6 - HOLLOW_FLOOR * dh, dw, dh);
  // calm the middle a touch, where the fight is, so the snake and Pokey stand out from the roots
  const cy = floorY - H * 0.28;
  const g = keptGradient(HOLLOW, 0, () => {
    const gl = ctx.createRadialGradient(0, 0, 0.03, 0, 0, 1);
    gl.addColorStop(0, 'rgba(5, 18, 12, 0.3)');
    gl.addColorStop(1, 'rgba(5, 18, 12, 0)');
    return gl;
  });
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  fillAt(ctx, g, W / 2, cy, W * 0.55);
}

/** a tiny repeatable random so set pieces do not jitter from frame to frame */
function rand(i: number): number {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const GLOW = '#bef264';
const GOLD = '#fde68a';

/**
 * 1. the whole backdrop, opaque: this lair does not borrow the world's scenery. Inside a hollow strangler fig: a deep green
 * wall of woven roots, a round opening in the canopy far above with gold light shafts, great buttress arches, hanging glow-pods,
 * distant mushrooms and a ground mist, with fireflies through all of it.
 */
export function drawVenomBack(ctx: CanvasRenderingContext2D, v: LairView, a: LairArena, time: number, bossX: number) {
  ctx.save();
  const W = v.vw;
  const H = v.vh;
  const floorY = a.floor - v.y;
  const pic = hollowPicture();
  if (pic) paintHollow(ctx, pic, v, a, floorY);
  else {
    // the room: green-black at the sides and bottom, teal-lit toward the opening
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    fillAlong(ctx, keptGradient(HOLLOW, 3, () => unitLine(ctx, [[0, '#0e3a2a'], [0.3, '#0a2a1b'], [0.65, '#071a10'], [1, '#030b06']])), 0, 0, 0, H);

    // the opening in the canopy and the sky it lets in
    const ox = W * 0.5 + Math.sin(time * 0.12) * 14;
    const oy = Math.max(10, H * 0.02);
    const orad = Math.min(W, H) * 0.3;
    const sky = keptGradient(HOLLOW, 8, () => {
      const gl = ctx.createRadialGradient(0, 0, 0.01, 0, 0, 1);
      gl.addColorStop(0, 'rgba(255, 246, 205, 1)');
      gl.addColorStop(0.16, 'rgba(236, 252, 160, 0.7)');
      gl.addColorStop(0.5, 'rgba(120, 200, 90, 0.22)');
      gl.addColorStop(1, 'rgba(60, 140, 70, 0)');
      return gl;
    });
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    fillAt(ctx, sky, ox, oy, orad * 2.8);

    // far wall: a cage of woven roots, drifting slowly against the camera
    const span = W + 500;
    const weave = (count: number, par: number, wMin: number, wMax: number, col: string, hi: string, alpha: number) => {
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const bx = ((((i + rand(i + par * 100) * 0.7) / count) * span - v.x * par) % span + span) % span - 250;
        const wd = wMin + rand(i + 4 + par * 50) * (wMax - wMin);
        const sw1 = (rand(i + 7) - 0.5) * 120;
        const sw2 = (rand(i + 8) - 0.5) * 120;
        const draw = (lw: number, c: string, dx: number) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(bx + dx, -20);
          ctx.bezierCurveTo(bx + sw1 + dx, H * 0.3, bx + sw2 + dx, H * 0.62, bx + (rand(i + 1) - 0.5) * 60 + dx, floorY + 10);
          ctx.stroke();
        };
        ctx.globalAlpha = alpha;
        draw(wd, col, 0);
        ctx.globalAlpha = alpha * 0.55;
        draw(Math.max(2, wd * 0.18), hi, -wd * 0.25);
      }
      ctx.globalAlpha = 1;
    };
    weave(22, 0.14, 10, 30, '#0a2012', '#2f6a2a', 0.8);
    // the cross-roots between them, so it reads as woven and not as bars
    ctx.strokeStyle = 'rgba(6, 22, 12, 0.75)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 14; i++) {
      const bx = ((((i * 0.0713 + rand(i + 60)) % 1) * span - v.x * 0.14) % span + span) % span - 250;
      const by = H * (0.1 + rand(i + 61) * 0.6);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.bezierCurveTo(bx + 60, by + 20 * (rand(i) - 0.5), bx + 120, by + 40 * (rand(i + 3) - 0.5), bx + 190, by + 26);
      ctx.stroke();
    }

    // light shafts from the opening (added on top of the roots, so the roots cut them)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const sx = ox + (i - 2.5) * 70 + Math.sin(time * 0.25 + i) * 26;
      ctx.globalAlpha = 0.07 + 0.04 * Math.sin(time * 0.7 + i * 2);
      ctx.beginPath();
      ctx.moveTo(sx - 24, oy);
      ctx.lineTo(sx + 24, oy);
      ctx.lineTo(sx + (i - 2.5) * 90 + 120, H * 0.95);
      ctx.lineTo(sx + (i - 2.5) * 90 - 50, H * 0.95);
      ctx.closePath();
      fillAlong(ctx, keptGradient(HOLLOW, 4, () => unitLine(ctx, [[0, 'rgba(255, 240, 170, 0.95)'], [1, 'rgba(255, 240, 170, 0)']])), sx, oy, sx + (i - 2.5) * 50, H * 0.95);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    // the fig's great buttress roots: tall dark arches, nearer than the weave
    const mid = (a.left + a.right) / 2;
    const cx = (mid - v.x) * 0.5 + W * 0.3;
    const baseY = floorY + 30;
    const h = Math.max(460, H * 1.0);
    for (let i = -3; i <= 3; i++) {
      const ax = cx + i * Math.max(300, W * 0.34);
      const w = 150 + rand(i + 20) * 60;
      ctx.beginPath();
      ctx.moveTo(ax - w * 1.5, baseY);
      ctx.bezierCurveTo(ax - w * 0.6, baseY - h * 0.55, ax - w * 0.25, baseY - h * 0.9, ax - w * 0.12, baseY - h);
      ctx.lineTo(ax + w * 0.12, baseY - h);
      ctx.bezierCurveTo(ax + w * 0.25, baseY - h * 0.9, ax + w * 0.6, baseY - h * 0.55, ax + w * 1.5, baseY);
      ctx.closePath();
      fillAlong(ctx, keptGradient(HOLLOW, 5, () => unitLine(ctx, [[0, '#040d07'], [0.5, '#10230f'], [1, '#040d07']])), ax - w, 0, ax + w, 0);
      // a faint lit edge on the side facing the opening
      ctx.strokeStyle = 'rgba(190, 242, 100, 0.12)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax + w * 0.12, baseY - h);
      ctx.bezierCurveTo(ax + w * 0.25, baseY - h * 0.9, ax + w * 0.6, baseY - h * 0.55, ax + w * 1.5, baseY);
      ctx.stroke();
    }

    // glow-pods hanging on cables from the canopy, swaying: the lair's lamps
    for (let i = 0; i < 9; i++) {
      const px = ((((i + 0.3 + rand(i + 40) * 0.5) / 9) * (W + 300) - v.x * 0.55) % (W + 300) + (W + 300)) % (W + 300) - 150;
      const len = H * (0.18 + rand(i + 41) * 0.42);
      const sw = Math.sin(time * 0.7 + i * 1.9) * 7;
      const glow = 0.55 + 0.45 * Math.sin(time * 1.6 + i * 2.3);
      ctx.strokeStyle = 'rgba(8, 24, 10, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, -10);
      ctx.quadraticCurveTo(px + sw * 0.4, len * 0.5, px + sw, len);
      ctx.stroke();
      const pr = 9 + rand(i + 42) * 7;
      const g = keptGradient(HOLLOW, 6, () => {
        const gl = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 1);
        gl.addColorStop(0, 'rgba(190, 242, 100, 1)');
        gl.addColorStop(1, 'rgba(190, 242, 100, 0)');
        return gl;
      });
      ctx.globalAlpha = 0.45 * glow;
      ctx.beginPath();
      ctx.rect(px + sw - pr * 5, len + pr - pr * 5, pr * 10, pr * 10);
      fillAt(ctx, g, px + sw, len + pr, pr * 4.5);
      ctx.globalAlpha = 1;
      const lit = breath(0.7 + glow * 0.3);
      const pg = keptGradient(PODS, lit, () => {
        const gl = ctx.createRadialGradient(-0.12, -0.18, 0.06, 0, 0, 1);
        gl.addColorStop(0, '#f7fee7');
        gl.addColorStop(0.5, `rgba(190, 242, 100, ${lit / 128})`);
        gl.addColorStop(1, '#3f6212');
        return gl;
      });
      ctx.beginPath();
      ctx.ellipse(px + sw, len + pr, pr * 0.85, pr * 1.2, 0, 0, Math.PI * 2);
      fillAt(ctx, pg, px + sw, len + pr, pr * 1.3);
    }

    // far mushrooms standing on the distant floor, and a mist lying on it
    for (let i = 0; i < 12; i++) {
      const mx = ((((i + rand(i + 80) * 0.8) / 12) * (W + 400) - v.x * 0.7) % (W + 400) + (W + 400)) % (W + 400) - 200;
      const mh = 40 + rand(i + 81) * 70;
      const mr = 22 + rand(i + 82) * 24;
      ctx.fillStyle = '#0a1c10';
      ctx.fillRect(mx - 4, floorY - mh, 8, mh + 4);
      const glow = 0.5 + 0.5 * Math.sin(time * 1.2 + i * 1.3);
      ctx.fillStyle = `rgba(80, 160, 90, ${0.28 + glow * 0.18})`;
      ctx.beginPath();
      ctx.ellipse(mx, floorY - mh, mr, mr * 0.55, 0, Math.PI, 0);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.rect(0, floorY - 150, W, 170);
    ctx.globalAlpha = 0.2 + 0.05 * Math.sin(time * 0.5);
    fillAlong(ctx, keptGradient(HOLLOW, 7, () => unitLine(ctx, [[0, 'rgba(150, 220, 140, 0)'], [1, 'rgba(150, 220, 140, 1)']])), 0, floorY - 150, 0, floorY + 20);
    ctx.globalAlpha = 1;

  }

  // a green glow around the boss, so a huge dark shape does not vanish into the roots
  ctx.globalAlpha = 0.2;
  const bx = bossX - v.x;
  const hg = keptGradient(HOLLOW, 1, () => {
    const gl = ctx.createRadialGradient(0, 0, 20, 0, 0, 430);
    gl.addColorStop(0, 'rgba(163, 230, 53, 0.9)');
    gl.addColorStop(1, 'rgba(163, 230, 53, 0)');
    return gl;
  });
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  fillAt(ctx, hg, bx, floorY - 110);

  // fireflies and spores drifting through the whole view
  for (let i = 0; i < 38; i++) {
    const ph = (time * (0.03 + rand(i) * 0.05) + rand(i + 50)) % 1;
    const ex = (rand(i + 9) * W * 1.1 + Math.sin(time * 0.6 + i) * 30 + W) % W;
    const ey = H * (0.95 - ph * 0.9) + Math.sin(time * 0.9 + i * 2) * 10;
    const tw = 0.5 + 0.5 * Math.sin(time * (1.5 + rand(i + 3)) + i);
    ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.85 * tw;
    ctx.fillStyle = i % 4 === 0 ? GOLD : GLOW;
    const r = 1.6 + rand(i + 3) * 2.4;
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha *= 0.3;
    ctx.beginPath();
    ctx.arc(ex, ey, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 2. in the world: the root floor, glowing mushrooms, the egg nest and shed skin, giant trunks outside the fence */
export function drawVenomWorld(ctx: CanvasRenderingContext2D, a: LairArena, view: LairView, time: number) {
  const f = a.floor;
  const x0 = view.x - 40;
  const x1 = view.x + view.vw + 40;

  // the nest on the far right: a ring of woven vine round a clutch of pale jade, speckled eggs. A shed skin hangs over a root on the left
  ctx.save();
  const ex = a.right - 40;
  if (ex > x0 && ex < x1 + 400) {
    ctx.fillStyle = '#1a2a0e';
    ctx.beginPath();
    ctx.ellipse(ex, f - 6, 150, 20, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#3f5a1c';
    ctx.lineWidth = 4;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(ex, f - 6, 150 - i * 3, 20 - i * 1.2, 0, Math.PI, 0);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const gx = ex - 90 + i * 44 + (rand(i) - 0.5) * 12;
      const gy = f - 14 - (i % 2) * 8;
      const glow = breath(0.55 + (0.5 + 0.4 * Math.sin(time * 1.4 + i * 1.3)) * 0.35);
      const eg = keptGradient(EGG, glow, () => {
        const gl = ctx.createRadialGradient(-6, -9, 3, 0, 0, 25);
        gl.addColorStop(0, '#f7fee7');
        gl.addColorStop(0.45, `rgba(190, 242, 100, ${glow / 128})`);
        gl.addColorStop(1, '#3f6212');
        return gl;
      });
      ctx.beginPath();
      ctx.ellipse(gx, gy, 17, 23, 0, 0, Math.PI * 2);
      fillAt(ctx, eg, gx, gy);
      ctx.strokeStyle = 'rgba(0,0,0,.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(54, 83, 20, .55)';
      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.arc(gx + (rand(i * 7 + s) - 0.5) * 20, gy + (rand(i * 5 + s + 2) - 0.5) * 30, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const bx = a.left + 80;
  if (bx > x0 - 200 && bx < x1) {
    // a root arching over the floor, and a long pale skin draped across it
    ctx.strokeStyle = '#3b2a14';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 30, f - 6);
    ctx.bezierCurveTo(bx + 10, f - 80, bx + 90, f - 80, bx + 130, f - 6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226, 232, 200, .8)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(bx - 10, f - 62);
    ctx.bezierCurveTo(bx + 20, f - 40, bx + 60, f - 96, bx + 100, f - 56);
    ctx.bezierCurveTo(bx + 120, f - 30, bx + 110, f - 14, bx + 150, f - 8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(148, 163, 120, .65)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 9; k++) {
      const t = k / 8;
      ctx.beginPath();
      ctx.moveTo(bx - 4 + t * 150, f - 58 + Math.sin(t * 6) * 22 - 5);
      ctx.lineTo(bx - 4 + t * 150, f - 58 + Math.sin(t * 6) * 22 + 5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** 3. over everything: a dark green vignette and the leaf canopy with vines hanging from it */
export function drawVenomFront(ctx: CanvasRenderingContext2D, v: LairView, time: number) {
  ctx.save();
  const shape = v.vw / v.vh;
  vignette(ctx, v.vw, v.vh, 0.62, Math.min(shape, 1) * 0.35, Math.max(shape, 1) * 0.75, '2,10,5', 0.6, '2,10,5');

  // the canopy: dark leaf fans along the top edge, rim-lit from the opening, and vines swaying from it
  const cy = Math.min(v.vh * 0.2, 150);
  ctx.beginPath();
  ctx.rect(0, 0, v.vw, cy + 40);
  fillAlong(ctx, keptGradient(HOLLOW, 2, () => unitLine(ctx, [[0, 'rgba(3, 14, 6, 0.9)'], [0.7, 'rgba(3, 14, 6, 0.45)'], [1, 'rgba(3, 14, 6, 0)']])), 0, 0, 0, cy + 40);
  for (let i = 0; i < 11; i++) {
    const lx = (i + rand(i + 1) * 0.6) * (v.vw / 10);
    const len = 40 + rand(i + 5) * 60;
    const sway = Math.sin(time * 0.8 + i) * 4;
    ctx.fillStyle = 'rgba(4, 18, 8, 0.96)';
    for (const [dx, ang] of [[0, 0], [-26, -0.5], [26, 0.5]] as const) {
      ctx.save();
      ctx.translate(lx + dx, -6);
      ctx.rotate(ang + sway * 0.01);
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.quadraticCurveTo(0, len * 1.1, 0, len);
      ctx.quadraticCurveTo(0, len * 1.1, 16, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = `rgba(190, 242, 100, ${0.22 + 0.1 * Math.sin(time * 1.5 + i)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - 14, len * 0.15);
    ctx.lineTo(lx + 14, len * 0.15);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(8, 28, 10, 0.9)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const vx = (i + 0.4 + rand(i + 12) * 0.4) * (v.vw / 7);
    const len = 70 + rand(i + 30) * 110;
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.bezierCurveTo(vx + Math.sin(time * 0.9 + i) * 9, len * 0.4, vx - Math.sin(time * 0.7 + i) * 9, len * 0.7, vx + Math.sin(time * 0.8 + i * 2) * 7, len);
    ctx.stroke();
  }
  ctx.restore();
}
