import { dropWhenHeld, lineTaken } from '../../audio/line.ts';
import React, { useEffect, useRef } from 'react';
import { LEAVES_URL, warmLeaves } from '../../game/leafSprites.ts';
import { LEAF_FRAMES } from '../../game/leafAtlasData.ts';
import { drawPaintedLeaf } from '../../game/leafSprites.ts';
import { drawPaintedButterfly } from '../../game/butterflySprites.ts';
import { drawPlantAt, plantsPainted } from '../../game/plantSprites.ts';
import { letPairGo, loadCasts, loadImage, pairIn } from './pairLife.ts';
import { front } from '../../front/link.ts';

/**
 * The painted world behind a menu (the map, the satchel): one canvas at 24 frames a second, one world, standing. The front page itself is
 * its own (src/front/front.ts); its pair lives in pairLife.ts.
 *
 *   the camera     drifts slowly from side to side: the far painting slides one way, the leaves in front the other
 *   the depth      far: the world's far strip out of focus; middle: its middle strip; near: its ground; in front: big out-of-focus leaves
 *                  at the corners, one drifting past now and then, and the near foliage turned over as a dark canopy across the top
 *   the air        soft light shafts and two bands of mist, all in the world's own light; fireflies (brighter in the darker worlds),
 *                  a painted butterfly and a few falling leaves
 *
 * Nothing in it re-renders React. With reduced motion asked for, the camera holds still, and nothing flies or falls.
 */

let FILES: Record<string, string> = {};
try {
  FILES = import.meta.glob('../../assets/backdrops/w*-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
} catch {
  FILES = {};
}
const stripUrl = (w: number, p: 'far' | 'mid' | 'near') => FILES[`../../assets/backdrops/w${w}-${p}.webp`] ?? null;
interface Palette {
  /** the world's light (its sky), the shade of its undergrowth, and how dark the world is overall (0 bright .. 1 dark) */
  light: [number, number, number];
  shade: [number, number, number];
  dark: number;
}
interface World {
  far: HTMLImageElement | null;
  mid: HTMLImageElement | null;
  near: HTMLImageElement | null;
  ready: boolean;
  pal: Palette;
  /** the near strip's ground line (the first row that is solid across most of it), as a share of its height */
  ground: number;
  beam: HTMLCanvasElement | null;
  mist: HTMLCanvasElement | null;
  /** the far strip out of focus (the depth of the scene), and the near strip turned over as a soft dark canopy over the top */
  farSoft: HTMLCanvasElement | null;
  canopy: HTMLCanvasElement | null;
  /** its big strips were let go as a stage began (letTitleGo) and are not back yet; and when they came back (performance.now()) */
  away?: boolean;
  backAt?: number;
}

const DEFAULT_PAL: Palette = { light: [255, 226, 160], shade: [22, 44, 28], dark: 0.4 };

function avg(data: Uint8ClampedArray, from: number, to: number): [number, number, number, number] {
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = from; i < to; i += 4) {
    const a = data[i + 3];
    if (a < 128) continue;
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    n++;
  }
  return n ? [r / n, g / n, b / n, n] : [0, 0, 0, 0];
}

/** the world's light and shade, read off its own painting (a few pixels of each strip), so every biome lights the pair its own way */
function readPalette(w: World): Palette {
  try {
    const cv = document.createElement('canvas');
    cv.width = 24;
    cv.height = 12;
    const c = cv.getContext('2d', { willReadFrequently: true });
    if (!c || !w.far) return DEFAULT_PAL;
    c.drawImage(w.far, 0, 0, 24, 12);
    const far = c.getImageData(0, 0, 24, 12).data;
    const sky = avg(far, 0, 24 * 4 * 3);
    const all = avg(far, 0, far.length);
    let shade: [number, number, number] = [all[0] * 0.35, all[1] * 0.4, all[2] * 0.35];
    if (w.near) {
      c.clearRect(0, 0, 24, 12);
      c.drawImage(w.near, 0, 0, 24, 12);
      const nd = c.getImageData(0, 0, 24, 12).data;
      const low = avg(nd, 24 * 4 * 8, nd.length);
      if (low[3]) shade = [low[0] * 0.55, low[1] * 0.55, low[2] * 0.55];
    }
    const lum = (0.3 * all[0] + 0.59 * all[1] + 0.11 * all[2]) / 255;
    // the light is the sky, pushed warm and bright so it reads as light and not as a colour wash
    const light: [number, number, number] = [Math.min(255, sky[0] * 0.7 + 90), Math.min(255, sky[1] * 0.7 + 74), Math.min(255, sky[2] * 0.6 + 50)];
    return { light, shade, dark: Math.max(0, Math.min(1, 1 - lum * 1.4)) };
  } catch {
    return DEFAULT_PAL;
  }
}

/** the row where the near strip turns solid ground (most of its width painted), as a share of its height */
function readGround(im: HTMLImageElement): number {
  try {
    const W = 64, H = 64;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d', { willReadFrequently: true });
    if (!c) return 0.78;
    c.drawImage(im, 0, 0, W, H);
    const d = c.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) {
      let n = 0;
      for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 160) n++;
      if (n > W * 0.82) return y / H;
    }
  } catch {
    /* fall through */
  }
  return 0.78;
}

const rgba = (c: [number, number, number], a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** a soft shaft of light, in the world's light: brightest at the top, fading out down its length, soft at both edges */
function makeBeam(light: [number, number, number]): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = 96;
  cv.height = 384;
  const c = cv.getContext('2d')!;
  const across = c.createLinearGradient(0, 0, 96, 0);
  across.addColorStop(0, rgba(light, 0));
  across.addColorStop(0.5, rgba(light, 1));
  across.addColorStop(1, rgba(light, 0));
  c.fillStyle = across;
  c.fillRect(0, 0, 96, 384);
  c.globalCompositeOperation = 'destination-in';
  // (feathered at the top as well, so a tilted shaft never shows the straight end of its picture)
  const down = c.createLinearGradient(0, 0, 0, 384);
  down.addColorStop(0, 'rgba(0,0,0,0)');
  down.addColorStop(0.14, 'rgba(0,0,0,.9)');
  down.addColorStop(0.55, 'rgba(0,0,0,.35)');
  down.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = down;
  c.fillRect(0, 0, 96, 384);
  return cv;
}

/** a long band of mist: soft overlapping puffs, its ends faded so it tiles */
function makeMist(light: [number, number, number]): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = 768;
  cv.height = 128;
  const c = cv.getContext('2d')!;
  const tint = mix(light, [235, 240, 236], 0.55);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 768, y = 64 + (rnd() - 0.5) * 24, r = 36 + rnd() * 50;
    for (const dx of [-768, 0, 768]) {
      const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, r);
      g.addColorStop(0, rgba(tint, 0.34));
      g.addColorStop(1, rgba(tint, 0));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x + dx, y, r * 1.8, r * 0.55, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  // feathered top and bottom: the band has no edge anywhere, only a soft middle
  c.globalCompositeOperation = 'destination-in';
  const fade = c.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(0.4, 'rgba(0,0,0,1)');
  fade.addColorStop(0.62, 'rgba(0,0,0,1)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = fade;
  c.fillRect(0, 0, 768, 128);
  return cv;
}

/**
 * A picture made soft, as a camera would see something far behind or close in front of what it is focused on: blurred where the
 * browser can blur a canvas, and drawn small (so it is soft when drawn large) where it cannot.
 */
function soften(src: CanvasImageSource, sw: number, sh: number, scale: number, blur: number, draw?: (g: CanvasRenderingContext2D, w: number, h: number) => void): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = Math.max(2, Math.round(sw * scale));
  cv.height = Math.max(2, Math.round(sh * scale));
  const g = cv.getContext('2d')!;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  const canFilter = 'filter' in g;
  if (canFilter) g.filter = `blur(${blur * scale}px)`;
  if (draw) draw(g, cv.width, cv.height);
  else g.drawImage(src, 0, 0, cv.width, cv.height);
  if (canFilter) g.filter = 'none';
  return cv;
}

function loadWorld(n: number): World {
  const w: World = { far: null, mid: null, near: null, ready: false, pal: DEFAULT_PAL, ground: 0.78, beam: null, mist: null, farSoft: null, canopy: null };
  const parts = (['far', 'mid', 'near'] as const).filter((p) => stripUrl(n, p));
  let left = parts.length;
  const coming: HTMLImageElement[] = [];
  // (a level opens while they are still coming, 0.5 to 0.7 MB for a screen he has left: they stop, and the world is asked for anew when a menu shows it again. They were asked for as the map opened, and went out
  //  seconds after his tap, a browser lets six through at a time: 2.4 s of 4-3's title card on a slow line, DIRECT-63 12-25)
  const isIn = dropWhenHeld(() => {
    for (const im of coming) { im.onload = im.onerror = null; if (!im.complete) im.src = ''; }
    if (WORLD_CACHE.get(n) === w) WORLD_CACHE.delete(n);
  });
  for (const p of parts) {
    const im = new Image();
    coming.push(im);
    im.decoding = 'async';
    im.onload = im.onerror = () => {
      if (im.naturalWidth) w[p] = im;
      if (--left === 0) isIn();
      if (left === 0 && w.far) {
        const finish = () => {
          w.pal = readPalette(w);
          if (w.near) w.ground = readGround(w.near);
          w.beam = makeBeam(w.pal.light);
          w.mist = makeMist(w.pal.light);
          const far = w.far!;
          w.farSoft = soften(far, far.naturalWidth, far.naturalHeight, 0.5, 5);
          // (only the soft copy is ever drawn: the full painting, 13 MB, goes)
          w.far = null;
          if (w.near) {
            const near = w.near;
            // the near foliage turned over and darkened: leaves hanging into the top of the picture, close and out of focus
            w.canopy = soften(near, near.naturalWidth, near.naturalHeight, 0.25, 7, (g, cw, ch) => {
              g.translate(0, ch);
              g.scale(1, -1);
              g.drawImage(near, 0, 0, cw, ch);
              g.setTransform(1, 0, 0, 1, 0, 0);
              g.globalCompositeOperation = 'source-atop';
              g.fillStyle = rgba(mix(w.pal.shade, [0, 0, 0], 0.35), 0.72);
              g.fillRect(0, 0, cw, ch);
            });
          }
          w.ready = true;
        };
        // decoded before it is first drawn, so the first frame with it is not a decode
        Promise.all([w.far, w.mid, w.near].filter(Boolean).map((i) => (i as HTMLImageElement).decode?.().catch(() => {}))).then(finish, finish);
      }
    };
    im.src = stripUrl(n, p)!;
  }
  return w;
}

/** the world kept decoded: the one on show, or the last one shown */
const WORLD_CACHE = new Map<number, World>();
/** a world's painting, asked for (again, if a stage's start let it go) */
export function worldOf(n: number): World {
  let s = WORLD_CACHE.get(n);
  if (!s) { s = loadWorld(n); WORLD_CACHE.set(n, s); } else if (s.away) bringBack(n, s);
  return s;
}
/** the living paintings on screen now, and whether one is about to be (fetchTitle) */
let shown = 0;
let wanted = false;
/** how long the middle and near strips take to fade in over the soft far painting when they come back (s) */
const BACK_FADE = 0.4;

/**
 * A stage is starting: the menus' big middle and near strips are let go (32 MB a world, which used to stay decoded behind every stage). Its
 * small soft pictures stay (about 5 MB), so a menu opens on its own painting at once, never on a blank, and its strips fade in over it.
 */
export function letTitleGo(): void {
  if (shown) return;
  wanted = false;
  for (const w of WORLD_CACHE.values()) if (w.ready && (w.mid || w.near)) {
    w.mid = w.near = null;
    w.away = true;
  }
  letPairGo();
  front()?.rest();
}
/**
 * He is asked whether to leave the stage: what letTitleGo let go starts on its way back behind the question (he stays: it goes again).
 * Resolves when the title could open whole, or after `ms`: the title waits for its pair in the dark, so the pause card stays up till then.
 */
export function fetchTitle(ms = 1500): Promise<void> {
  wanted = true;
  loadCasts();
  // (the front page's figures stay drawn, its ground comes back; the map's own world comes back from its soft copy)
  let back = false;
  void Promise.resolve(front()?.wake()).then(() => { back = true; });
  for (const [n, w] of WORLD_CACHE) if (w.away) bringBack(n, w);
  const until = performance.now() + ms, whole = () => back && pairIn();
  return new Promise((res) => {
    const look = () => (whole() || performance.now() > until ? res() : void window.setTimeout(look, 30));
    look();
  });
}
/** the strips let go, on their way back (loadWorld's own files, decoded before they are drawn) */
function bringBack(n: number, w: World): void {
  w.away = false;
  const parts = (['mid', 'near'] as const).filter((p) => stripUrl(n, p));
  const coming: HTMLImageElement[] = [];
  let cut = false;
  const isIn = dropWhenHeld(() => { cut = w.away = true; for (const im of coming) if (!im.complete) im.src = ''; });
  void Promise.all(parts.map((p) => new Promise<HTMLImageElement | null>((res) => { coming.push(loadImage(stripUrl(n, p)!, res)); }))).then((ims) => {
    isIn();
    // (another stage began meanwhile: they stay away)
    if (cut) return;
    if (!shown && !wanted) { w.away = true; return; }
    parts.forEach((p, i) => (w[p] = ims[i]));
    w.backAt = performance.now();
  });
}

/** the light, quantised, so a frame is lit again only when the light has really changed */
const palKey = (p: Palette) => [...p.light, ...p.shade].map((v) => Math.round(v / 10)).join('.') + ':' + Math.round(p.dark * 20);

// ---- the leaves in front of the camera: big, close, out of focus, in the shade ----
let leafAtlas: HTMLImageElement | null = null;
let leafAtlasReady = false;
const FRONT_LEAVES = ['big_C10_0', 'big_B09_0', 'big_C06_0', 'big_B06_0'];
const fronts = new Map<string, HTMLCanvasElement>();
function frontLeaf(name: string, shade: [number, number, number], pk: string): HTMLCanvasElement | null {
  if (!leafAtlasReady || !leafAtlas) return null;
  const key = name + '|' + pk;
  const have = fronts.get(key);
  if (have) return have;
  const f = LEAF_FRAMES[name];
  if (!f) return null;
  if (fronts.size > 24) fronts.clear();
  const atlas = leafAtlas;
  const cv = soften(atlas, f.w * 2, f.h * 2, 1, 3, (g, w, h) => {
    g.drawImage(atlas, f.x, f.y, f.w, f.h, 6, 6, w - 12, h - 12);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = rgba(mix(shade, [0, 0, 0], 0.3), 0.62);
    g.fillRect(0, 0, w, h);
  });
  fronts.set(key, cv);
  return cv;
}

interface Mote {
  x: number;
  y: number;
  s: number;
  p: number;
  c: number;
}
const rand = (() => {
  let s = 12345;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
})();

/** the painting behind a menu screen: one world, its depth, its air and the slow drift (2026-10-28, the shared kit). `dim`: a pop-up is over it too, it draws less often */
export const SceneBackdrop: React.FC<{ world: number; dim?: boolean }> = ({ world, dim = false }) => {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const dimRef = useRef(dim);
  dimRef.current = dim;

  useEffect(() => {
    const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    warmLeaves();
    if (!leafAtlas) leafAtlas = loadImage(LEAVES_URL, (im) => (leafAtlasReady = !!im));
    const cache = WORLD_CACHE, get = worldOf;
    shown++;
    get(world);

    // the life of the scene: fireflies, leaves, butterflies (positions are shares of the screen)
    const flies: Mote[] = Array.from({ length: reduced ? 6 : 16 }, () => ({ x: rand(), y: 0.2 + rand() * 0.7, s: 0.6 + rand() * 0.8, p: rand() * 6.3, c: rand() }));
    const leaves: Mote[] = reduced ? [] : Array.from({ length: 6 }, () => ({ x: rand(), y: rand(), s: 0.5 + rand() * 0.5, p: rand() * 6.3, c: Math.floor(rand() * 100000) }));
    const glow = document.createElement('canvas');
    glow.width = glow.height = 48;
    {
      const g = glow.getContext('2d')!;
      const rg = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      rg.addColorStop(0, 'rgba(255,250,200,1)');
      rg.addColorStop(0.18, 'rgba(240,255,150,.85)');
      rg.addColorStop(0.5, 'rgba(190,255,110,.22)');
      rg.addColorStop(1, 'rgba(190,255,110,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 48, 48);
    }
    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    /** when its world was first here: the painting comes up from the dark */
    let arriveAt: number | null = null;

    // a slow device: if the scene's own drawing takes too long for two seconds running, it draws at the screen's own pixels and leaves
    // out the light shafts, the near mist and the canopy (it stays that way for this visit)
    let cost = 0;
    let lite = false;
    let slowSince = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const cv = cvRef.current;
      if (!cv || document.hidden) return;
      const showing = get(world);
      if (showing.ready && arriveAt === null) arriveAt = now;
      // (30 until its pictures are in, so that they are seen the moment they are: MENUS, 1-1)
      const fps = arriveAt === null ? 30 : dimRef.current ? 10 : 24;
      if (now - last < 1000 / fps - 3) return;
      last = now;
      if (!showing.ready) return;
      const began = performance.now();

      const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
      const dpr = lite ? 1 : Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      const c = cv.getContext('2d');
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';

      const t = (now - t0) / 1000;
      const arr = arriveAt === null ? 0 : Math.max(0, (now - arriveAt) / 1000);
      const pal = showing.pal, pk = palKey(pal);

      const portrait = h > w;
      /** the line the near strip grows from */
      const groundY = h * 0.886;
      const drift = reduced ? 0 : Math.sin((t * Math.PI * 2) / 38) * w * 0.03 + Math.sin((t * Math.PI * 2) / 71 + 1) * w * 0.014;
      const rise = reduced ? 0 : Math.sin((t * Math.PI * 2) / 47) * h * 0.004;
      /** a layer at `depth` (0 the far distance, 1 the ground's plane, more than 1 in front): its share of the drift */
      const camera = (depth: number) => {
        c.translate(drift * (1 - depth), rise * (1 - depth * 0.5));
      };
      const light = Math.min(1, arr / 0.12);

      if (light < 1 || !showing.farSoft) {
        c.fillStyle = '#0b1a13';
        c.fillRect(0, 0, w, h);
      }
      const strip = (im: CanvasImageSource | null, iw: number, ih: number, speed: number, top: number, height: number, sway = 0) => {
        if (!im || !ih) return;
        if (sway) {
          // the canopy breathing: the top of the strip leans a touch, its foot stays put
          const foot = top + height;
          c.translate(0, foot);
          c.transform(1, 0, sway, 1, 0, 0);
          c.translate(0, -foot);
        }
        const kk = height / ih;
        const tw = iw * kk;
        const pad = w * 0.4;
        // (the strips are seamless, scripts/strip-seamless.py: every copy the same way round, no mirrored twins)
        const off = -((t * speed + 0.5 * tw) % tw) - pad;
        for (let x = off; x < w + pad; x += tw) {
          if (x + tw < -pad) continue;
          c.drawImage(im, x, top, tw + 0.5, height);
        }
      };
      const paint = (s: World) => {
        c.save();
        c.globalAlpha = light;
        // far: out of focus, the farthest
        c.save();
        camera(0.1);
        if (s.farSoft) strip(s.farSoft, s.farSoft.width, s.farSoft.height, reduced ? 0.8 : 2.4, -h * 0.02, h * 1.05);
        c.restore();
        // middle
        c.save();
        camera(0.45);
        // (strips that were let go for a stage come back over the soft far painting)
        const back = s.backAt === undefined ? 1 : Math.min(1, (now - s.backAt) / 1000 / BACK_FADE);
        c.globalAlpha = light * back;
        if (s.mid) strip(s.mid, s.mid.naturalWidth, s.mid.naturalHeight, reduced ? 2 : 6, -h * 0.02, h * 1.04, reduced ? 0 : Math.sin(t * 0.35) * 0.005);
        c.restore();
        // light from the canopy (brighter as the title reveals itself)
        if (s.beam && !lite) {
          c.save();
          camera(0.6);
          c.globalCompositeOperation = 'screen';
          const flare = reduced ? 0 : Math.max(0, Math.sin(Math.min(1, arr / 2.4) * Math.PI)) * 0.22;
          const beams = portrait ? [[0.18, 0.55], [0.48, 0.8], [0.82, 0.5]] : [[0.12, 0.5], [0.34, 0.75], [0.6, 0.6], [0.86, 0.45]];
          for (let i = 0; i < beams.length; i++) {
            const [bx, bs] = beams[i];
            const pulse = 0.55 + 0.45 * Math.sin(t * (0.21 + i * 0.07) + i * 1.9);
            c.globalAlpha = light * ((0.1 + 0.16 * pulse) * (1.1 - s.pal.dark * 0.5) + flare);
            c.save();
            c.translate(w * bx + Math.sin(t * 0.05 + i) * w * 0.02, -h * 0.08);
            c.rotate(0.32);
            c.drawImage(s.beam, -w * 0.09 * bs, 0, w * 0.18 * bs + 40, h * 1.2);
            c.restore();
          }
          c.restore();
        }
        // the far mist band, low in the trees behind the log
        if (s.mist) {
          c.save();
          camera(0.7);
          c.globalAlpha = light * (0.3 + 0.08 * Math.sin(t * 0.13));
          const mh = h * 0.24, mw = mh * 6;
          const my = groundY - mh * 0.7;
          const off = -((t * (reduced ? 1 : 7)) % mw) - mw;
          for (let x = off; x < w + mw; x += mw) c.drawImage(s.mist, x, my, mw + 1, mh);
          c.restore();
        }
        // the near strip: the pair's plane (it does not scroll: the log lies in it); its ground line under the log
        if (s.near) {
          c.save();
          camera(1);
          const nh = portrait ? Math.min(h * 0.5, w * 1.15) : h * 0.86;
          const nTop = groundY - s.ground * nh;
          c.globalAlpha = light * back;
          strip(s.near, s.near.naturalWidth, s.near.naturalHeight, 0, nTop, nh, reduced ? 0 : Math.sin(t * 0.6 + 1) * 0.008);
          // under the strip, the floor of the forest in its shade
          const below = nTop + nh - 1;
          const top = below - nh * 0.16;
          const g = c.createLinearGradient(0, top, 0, h * 1.3);
          g.addColorStop(0, rgba(s.pal.shade, 0));
          g.addColorStop(Math.min(0.99, (nh * 0.16) / Math.max(1, h * 1.3 - top)), rgba(s.pal.shade, 1));
          g.addColorStop(1, rgba(mix(s.pal.shade, [0, 0, 0], 0.55), 1));
          c.fillStyle = g;
          c.fillRect(-w * 0.3, top, w * 1.6, h * 1.3 - top + 1);
          c.restore();
        }
        c.restore();
      };
      paint(showing);

      // ---- the air in front: the near mist, fireflies, butterflies, leaves ----
      if (showing.mist && !reduced && !lite) {
        c.save();
        camera(1.15);
        c.globalAlpha = 0.12 * light;
        const mh = h * 0.16, mw = mh * 6;
        const my = groundY - mh * 0.45;
        const off = -((t * 14 + mw * 0.4) % mw) - mw;
        for (let x = off; x < w + mw; x += mw) c.drawImage(showing.mist, x, my, mw + 1, mh);
        c.restore();
      }
      c.save();
      c.globalCompositeOperation = 'lighter';
      const flyK = (0.3 + 0.7 * pal.dark) * light;
      for (const m of flies) {
        const x = (m.x + Math.sin(t * 0.13 * m.s + m.p) * 0.06) * w + drift * -0.2;
        const y = (m.y + Math.sin(t * 0.21 * m.s + m.p * 2) * 0.04) * h;
        const blink = Math.max(0, Math.sin(t * (0.8 + m.s * 0.6) + m.p * 3));
        const r = (5 + 6 * m.s) * (0.7 + 0.3 * blink);
        c.globalAlpha = flyK * (0.15 + 0.7 * blink * blink);
        c.drawImage(glow, x - r, y - r, r * 2, r * 2);
      }
      c.restore();
      if (!reduced) {
        const sc = Math.min(w, h) / 520;
        for (let i = 0; i < 1; i++) {
          const u = t * (0.035 + i * 0.012) + i * 0.47;
          const lap = u - Math.floor(u);
          const x = (i ? 1.1 - lap * 1.2 : -0.1 + lap * 1.2) * w;
          const y = h * (0.16 + i * 0.14) + Math.sin(u * 17) * h * 0.05 + Math.sin(u * 41) * h * 0.012;
          drawPaintedButterfly(c, world, i + 3, x, y, t, sc * 0.9, 1, i ? -1 : 1, Math.sin(u * 17) * 0.25);
        }
        for (const m of leaves) {
          const fall = (t * (0.025 + m.s * 0.02) + m.p) % 1.25;
          const x = (m.x + Math.sin(t * 0.4 * m.s + m.p) * 0.05 + fall * 0.08) * w;
          const y = (fall - 0.1) * h;
          drawPaintedLeaf(c, 1, m, x, y, t, Math.min(w, h) / 520, 0.9 * light);
        }
      }

      // ---- in front of the camera: the dark canopy over the top, big soft leaves at the corners, one drifting past now and then ----
      if (showing.canopy && !lite) {
        c.save();
        camera(1.5);
        c.globalAlpha = light * 0.9;
        const chh = portrait ? h * 0.15 : h * 0.24;
        const im = showing.canopy;
        const tw = (im.width / im.height) * chh * 1.6;
        for (let x = -w * 0.3 - ((t * 3) % tw); x < w * 1.3; x += tw) c.drawImage(im, x, -chh * 0.62, tw + 1, chh * 1.6);
        c.restore();
      }
      {
        c.save();
        camera(1.6);
        c.globalAlpha = light;
        const big = Math.min(w, h) * (portrait ? 0.62 : 0.5);
        const corner = (name: string, x: number, y: number, size: number, rot: number, flip: boolean, sway: number) => {
          const leaf = frontLeaf(name, pal.shade, pk);
          if (!leaf) return;
          c.save();
          c.translate(x, y);
          c.rotate(rot + (reduced ? 0 : Math.sin(t * 0.5 + sway) * 0.04));
          if (flip) c.scale(-1, 1);
          const k = size / Math.max(leaf.width, leaf.height);
          c.drawImage(leaf, (-leaf.width * k) / 2, (-leaf.height * k) / 2, leaf.width * k, leaf.height * k);
          c.restore();
        };
        corner('big_C10_0', -big * 0.16, h - big * (portrait ? 0.3 : 0.2), big, -0.5, false, 0);
        corner('big_B09_0', w + big * 0.14, h - big * (portrait ? 0.34 : 0.22), big * 0.9, 0.6, true, 1.7);
        if (!portrait) corner('big_C06_0', w + big * 0.05, -big * 0.12, big * 0.8, 2.6, false, 3.1);
        // one leaf crosses in front every half a minute or so, close and soft (Matt likes it: "a little character")
        if (!reduced) {
          const lap = ((t + 9) % 27) / 9;
          if (lap < 1) {
            const x = -big * 0.6 + lap * (w + big * 1.2);
            const y = h * (portrait ? 0.64 : 0.55) + Math.sin(lap * Math.PI) * -h * 0.12;
            corner('big_B06_0', x, y, big * 1.15, -0.4 + lap * 0.9, false, 0.5);
          }
        }
        c.restore();
      }
      // the dark the reveal comes out of
      if (light < 1) {
        c.fillStyle = `rgba(11,26,19,${(1 - light) * 0.85})`;
        c.fillRect(0, 0, w, h);
      }
      cost = cost * 0.9 + (performance.now() - began) * 0.1;
      if (!lite && arriveAt !== null && now - arriveAt > 2000) {
        if (cost > 26) {
          if (!slowSince) slowSince = now;
          else if (now - slowSince > 1500) lite = true;
        } else slowSince = 0;
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      shown--;
      // keep only this world: the next menu opens on it at once
      for (const k of [...cache.keys()]) if (k !== world) cache.delete(k);
    };
  }, [world]);

  return (
    <div className="kit-backdrop" aria-hidden="true">
      <canvas ref={cvRef} className="ts-scene" aria-hidden="true" />
    </div>
  );
};
