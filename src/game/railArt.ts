/**
 * railArt — the roof-rail hunter on the screen (predators/rail.ts; ENG-35H, 3-5's Old Thorn): its body along its rail, its head in three
 * moods, its eye-light (a soft cone straight down from the head), its feeling tip and the tip's shadow on the ground, and the EDGE PULSE
 * (a jagged pulse on the screen's edge while it is off screen and near: faster by mood).
 *
 * The head, its eyes, the tip and the body are PAINTED (railArtData.ts; the lead's Hugging Face round 1, reference/art/hf35/), loaded as
 * every painted sheet loads (atlasLoader.ts trackAtlas) and BAKED ONCE as they come in, never in a frame (PERFORMANCE-RULES §8): the head
 * in each mood with its eyes set in its hollows (asleep both shut, wary one open, hunting both open), the open eyes alone (drawn over a
 * dark zone's veil), the body tile and its mirror, the tip; each at twice its drawn size, so a frame copies a baked picture at about its
 * own size. Until a picture is in, nothing is drawn in its place. The eye-light, the tip's shadow, the glow and the pulse are small
 * code-drawn touches (STAGE-RULES §4); the cone is baked once too.
 */
import { pulseOf } from './predators/rail.ts';
import type { PredatorDef, PredatorState } from './predators/types.ts';
import { trackAtlas } from './atlasLoader.ts';
import { THORN_BAKE, THORN_BODY, THORN_EYES, THORN_HEAD, THORN_PIC, THORN_TIP, THORN_URLS, type ThornPicKey } from './railArtData.ts';

/** the edge pulse's beat by mood (pulses a second) */
export const PULSE_HZ = { asleep: 0.7, wary: 1.6, hunting: 3.2 } as const;

type Mood = 'asleep' | 'wary' | 'hunting';
type Pic = HTMLCanvasElement;

const raw = new Map<ThornPicKey, HTMLImageElement>();
const asked = new Set<ThornPicKey>();
const baked = new Map<string, Pic>();
let cones: Record<'wary' | 'hunting', Pic> | null = null;

const canvas = (w: number, h: number): Pic | null => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

/** the head in a mood, its eyes set in its hollows (or only the open eyes, `eyesOnly`, for over the veil); baked once */
function bakeHead(mood: Mood, eyesOnly: boolean): Pic | null {
  const head = raw.get('head'), open = raw.get('eyeOpen'), shut = raw.get('eyeShut');
  if (!head || !open || !shut) return null;
  const k = THORN_BAKE * (THORN_HEAD.h / THORN_PIC.head.h);
  const cv = canvas(THORN_HEAD.w * THORN_BAKE, THORN_HEAD.h * THORN_BAKE);
  const c = cv?.getContext('2d');
  if (!cv || !c) return null;
  c.imageSmoothingQuality = 'high';
  if (!eyesOnly) c.drawImage(head, 0, 0, cv.width, cv.height);
  // (wary: the first hollow open, the other shut; hunting: both open; asleep: both shut. Facing left draws it mirrored)
  const opened = mood === 'hunting' ? [true, true] : mood === 'wary' ? [true, false] : [false, false];
  THORN_EYES.at.forEach(([x, y], i) => {
    const im = opened[i] ? open : shut;
    if (eyesOnly && !opened[i]) return;
    const P = THORN_PIC[opened[i] ? 'eyeOpen' : 'eyeShut'];
    const w = THORN_EYES.w * k, h = (THORN_EYES.w * P.h * k) / P.w;
    c.drawImage(im, x * k - w / 2, y * k - h / 2, w, h);
  });
  return cv;
}

/** bake what the pictures in so far give (once each, as they come in: never in a frame of play) */
function bake() {
  if (raw.has('head') && raw.has('eyeOpen') && raw.has('eyeShut') && !baked.has('head:asleep')) {
    for (const m of ['asleep', 'wary', 'hunting'] as const) {
      const pic = bakeHead(m, false);
      if (pic) baked.set(`head:${m}`, pic);
    }
    for (const m of ['wary', 'hunting'] as const) {
      const pic = bakeHead(m, true);
      if (pic) baked.set(`eyes:${m}`, pic);
    }
    const head = baked.get('head:asleep');
    const rim = head && rimOf(head);
    if (rim) baked.set('rim:head', rim);
  }
  const body = raw.get('body');
  if (body && !baked.has('body')) {
    for (const flip of [false, true]) {
      const cv = canvas(THORN_BODY.w * THORN_BAKE, THORN_BODY.h * THORN_BAKE);
      const c = cv?.getContext('2d');
      if (!cv || !c) continue;
      c.imageSmoothingQuality = 'high';
      if (flip) { c.translate(cv.width, 0); c.scale(-1, 1); }
      c.drawImage(body, 0, 0, cv.width, cv.height);
      baked.set(flip ? 'body:flip' : 'body', cv);
      const rim = rimOf(cv);
      if (rim) baked.set(flip ? 'rim:body:flip' : 'rim:body', rim);
    }
  }
  const tip = raw.get('tip');
  if (tip && !baked.has('tip')) {
    const cv = canvas(THORN_TIP.w * THORN_BAKE, THORN_TIP.h * THORN_BAKE);
    const c = cv?.getContext('2d');
    if (cv && c) {
      c.imageSmoothingQuality = 'high';
      c.drawImage(tip, 0, 0, cv.width, cv.height);
      baked.set('tip', cv);
    }
  }
}

/**
 * A faint COLD RIM lit from ABOVE (baked once): only the upper edges of a picture's shape catch it, soft, fading down its height, so it
 * reads as moonlight on the roof-root and the head, never as an outline (the lead's note, 4:30 PM). The head and the body seen asleep
 * in the dark
 */
const RIM = { rgb: '150, 170, 255', px: 4 } as const;
function rimOf(src: Pic): Pic | null {
  const cv = canvas(src.width, src.height);
  const c = cv?.getContext('2d');
  if (!cv || !c) return null;
  // (the shape moved UP a few px, less the shape itself: what is left is a sliver over each upper edge)
  const d = RIM.px, e = d * 0.6;
  for (const [dx, dy] of [[0, -d], [-e, -e], [e, -e]]) c.drawImage(src, dx, dy);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = `rgb(${RIM.rgb})`;
  c.fillRect(0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'destination-out';
  c.drawImage(src, 0, 0);
  // (fading down: full at the top of the picture, a fifth at its foot)
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, 0, cv.height);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0.2)');
  c.fillStyle = g;
  c.fillRect(0, 0, cv.width, cv.height);
  return cv;
}

function load(key: ThornPicKey) {
  if (asked.has(key) || typeof Image === 'undefined') return;
  asked.add(key);
  const im = new Image();
  trackAtlas(
    im,
    THORN_URLS[key],
    () => { raw.set(key, im); bake(); },
    () => { asked.delete(key); },
    () => { raw.delete(key); asked.delete(key); baked.clear(); },
  );
}

/** start loading every piece; whether they are all in */
export function thornArtReady(): boolean {
  let ok = true;
  for (const k of Object.keys(THORN_URLS) as ThornPicKey[]) {
    load(k);
    if (!raw.has(k)) ok = false;
  }
  return ok;
}

/** the addresses of its pictures (a stage's preload waits on them) */
export const thornUrls = (): string[] => Object.values(THORN_URLS);

const pic = (key: string): Pic | null => {
  thornArtReady();
  return baked.get(key) ?? null;
};

/** the eye-light, baked once per mood: a soft cone, brightest at the head, gone at its far end (a code-drawn touch) */
function conePics(): Record<'wary' | 'hunting', Pic> | null {
  if (cones) return cones;
  const out = {} as Record<'wary' | 'hunting', Pic>;
  for (const [mood, rgb] of [['wary', '214, 240, 150'], ['hunting', '255, 190, 120']] as const) {
    const c = canvas(128, 192);
    if (!c) return null;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, 192);
    grad.addColorStop(0, `rgba(${rgb}, 0.42)`);
    grad.addColorStop(0.55, `rgba(${rgb}, 0.18)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(64 - 10, 0);
    g.lineTo(64 + 10, 0);
    g.lineTo(128, 192);
    g.lineTo(0, 192);
    g.closePath();
    g.fill();
    out[mood] = c;
  }
  return (cones = out);
}

/** where its head is drawn: its top (x is its middle), hung from the rail; in its tell it pulls back like a breath, up and away from him */
export function headAt(def: PredatorDef, s: PredatorState, tellLen: number): { x: number; top: number; eyes: number; bottom: number } {
  const u = s.phase === 'tell' ? Math.min(1, s.t / Math.max(0.01, tellLen)) : 0;
  const breath = Math.sin(Math.PI * u);
  const top = s.y - THORN_HEAD.over - 18 * breath;
  const k = THORN_HEAD.h / THORN_PIC.head.h;
  return { x: s.x - s.facing * 14 * breath, top, eyes: top + THORN_EYES.at[0][1] * k, bottom: top + THORN_HEAD.h };
}

/** the body: painted tiles along the rail, every other one mirrored so each join meets itself, its middle on the rail; on screen only */
function drawBody(ctx: CanvasRenderingContext2D, s: PredatorState, view: { x0: number; x1: number }, rim = false): void {
  const r = s.rail!;
  const tile = pic(rim ? 'rim:body' : 'body'), mirror = pic(rim ? 'rim:body:flip' : 'body:flip');
  if (!tile || !mirror) return;
  const { w, h } = THORN_BODY;
  let d0 = 0;
  for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
    // (the tiles that start on this stretch of the rail: each laid from its start along the stretch's slope)
    for (let n = Math.ceil(d0 / w); n * w < d0 + len; n++) {
      const u = (n * w - d0) / len;
      const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
      if (x + w < view.x0 - 40 || x > view.x1 + 40) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.drawImage(n % 2 ? mirror : tile, 0, -h / 2, w, h);
      ctx.restore();
    }
    d0 += len;
  }
}

/**
 * The hunter in the world (camera space): its body along the rail (the part on screen), its eye-light, its tip and the tip's shadow, and
 * its head. `view`: the camera's world box; `floorY`: the ground under its head (its eye-light and the tip's shadow end there).
 */
export function drawRailHunter(ctx: CanvasRenderingContext2D, def: PredatorDef, s: PredatorState, t: number, tellLen: number, view: { x0: number; x1: number }, floorY = Infinity): void {
  const r = s.rail;
  if (!r || !def.rail) return;
  drawBody(ctx, s, view);
  const h = headAt(def, s, tellLen);
  // its eye-light: a soft cone straight down from its eyes (awake only), ending on the ground under it
  const cone = conePics();
  if (cone && r.mood !== 'asleep') {
    const c = def.rail.cone;
    const top = h.eyes;
    const deep = Math.max(0, Math.min(c.deep, floorY - top + 6));
    const u = deep / c.deep;
    const p = cone[r.mood];
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * (r.mood === 'hunting' ? 0.95 : 0.8);
    if (u > 0.02) ctx.drawImage(p, 0, 0, p.width, p.height * u, h.x - c.wide - 14, top, (c.wide + 14) * 2, deep);
    ctx.globalAlpha = a;
  }
  // the tip's shadow on the ground: THE FAIRNESS TELL, so it must read on a phone in the dark. A dark pool that grows and darkens as the
  // touch comes, ringed in the eye-light's colour and beating faster toward the touch; the painted tip comes down out of the head over it
  if (r.tip !== 'none') {
    const shadowLen = Math.max(0.01, def.rail.shadow.normal);
    const k = r.tip === 'shadow' ? Math.min(1, r.tipT / shadowLen) : r.tip === 'touch' ? 1 : Math.max(0, 1 - r.tipT / 0.45);
    const rx = 24 + 18 * k, ry = 7 + 4 * k;
    ctx.fillStyle = `rgba(8, 4, 2, ${(0.5 + 0.4 * k).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(r.tipX, r.tipY - 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (r.tip !== 'up') {
      const beat = 0.5 + 0.5 * Math.sin(t * (10 + 18 * k));
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(255, 196, 120, ${(0.55 + 0.4 * beat).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(r.tipX, r.tipY - 2, rx + 5, ry + 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // (out of the head's bottom, down only as far as it reaches: its painted point leads; the head, drawn after, covers its root)
    const tip = pic('tip');
    if (tip) {
      const reach = s.y + def.rail.tip;
      const from = h.bottom - 12;
      const end = r.tip === 'touch' ? reach : r.tip === 'shadow' ? from + (reach - from) * (0.2 + 0.55 * k) : from + (reach - from) * 0.6 * k;
      const out = Math.max(0, Math.min(THORN_TIP.h, end - from));
      if (out > 1) ctx.drawImage(tip, 0, tip.height * (1 - out / THORN_TIP.h), tip.width, (tip.height * out) / THORN_TIP.h, r.tipX - THORN_TIP.w / 2, end - out, THORN_TIP.w, out);
    }
  }
  // the head in its mood (mirrored facing left)
  const head = pic(`head:${r.mood}`);
  if (head) {
    ctx.save();
    ctx.translate(h.x, h.top);
    if (s.facing < 0) ctx.scale(-1, 1);
    // (asleep it breathes slowly)
    const b = r.mood === 'asleep' ? 1 + 0.025 * Math.sin(t * 1.6) : 1;
    ctx.drawImage(head, -THORN_HEAD.w / 2, 0, THORN_HEAD.w, THORN_HEAD.h * b);
    ctx.restore();
  }
}

/** the edge band's width by mood, as a share of the screen (drawRailPulse: it beats a little wider), and its colours (baked once) */
export const PULSE_BAND = { asleep: 0.14, wary: 0.22, hunting: 0.28 } as const;
let bands: Record<'calm' | 'hunt', Pic> | null = null;
/** the band: bright cold at the screen's edge, deep blue-violet inward, gone at its inner side; soft at its top and bottom. Baked once each */
function bandPics(): Record<'calm' | 'hunt', Pic> | null {
  if (bands) return bands;
  const out = {} as Record<'calm' | 'hunt', Pic>;
  // (COLD, the dark's own colour: blue-violet, beating; warm is the lanterns' alone, so danger and safety never share a colour on one screen)
  for (const [k, edge, mid] of [['calm', '150, 156, 255', '52, 40, 140'], ['hunt', '176, 120, 255', '78, 28, 150']] as const) {
    const c = canvas(128, 256);
    if (!c) return null;
    const g = c.getContext('2d')!;
    const h = g.createLinearGradient(0, 0, 128, 0);
    h.addColorStop(0, `rgba(${edge}, 0.95)`);
    h.addColorStop(0.16, `rgba(${edge}, 0.55)`);
    h.addColorStop(0.45, `rgba(${mid}, 0.5)`);
    h.addColorStop(1, `rgba(${mid}, 0)`);
    g.fillStyle = h;
    g.fillRect(0, 0, 128, 256);
    g.globalCompositeOperation = 'destination-in';
    const v = g.createLinearGradient(0, 0, 0, 256);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(0.18, 'rgba(0,0,0,1)');
    v.addColorStop(0.82, 'rgba(0,0,0,1)');
    v.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, 128, 256);
    out[k] = c;
  }
  return (bands = out);
}

/**
 * THE EDGE PULSE (screen space): while the head is off screen and within its pulse reach of the screen's edge (Easy further), a soft
 * cold blue-violet glow band beats in from that edge (the lanterns' glow is warm: never the hunter's), the whole height of the screen: wider and quicker by mood (asleep slow and narrow, wary
 * wider and quicker, hunting widest, fastest and redder), stronger the nearer it is. Upright and sideways alike.
 */
export function drawRailPulse(ctx: CanvasRenderingContext2D, def: PredatorDef, s: PredatorState, t: number, easy: boolean, cam: { x: number; y: number; w: number; h: number }): void {
  const r = s.rail;
  if (!r) return;
  const sx = s.x - cam.x;
  const off = sx < -THORN_HEAD.w / 2 ? -sx : sx > cam.w + THORN_HEAD.w / 2 ? sx - cam.w : 0;
  const reach = pulseOf(def, easy);
  if (off <= 0 || off > reach) return;
  const pics = bandPics();
  if (!pics) return;
  const left = sx < 0;
  const near = 1 - off / reach;
  const beat = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * PULSE_HZ[r.mood]);
  // (as wide upright as sideways reads: half the screen's width and half its short side, so a wide screen gets a wider band)
  const w = (cam.w + Math.min(cam.w, cam.h)) * 0.5 * PULSE_BAND[r.mood] * (0.75 + 0.25 * near) * (0.85 + 0.25 * beat);
  const a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * Math.min(1, (0.7 + 0.3 * near) * (0.6 + 0.4 * beat) * (r.mood === 'asleep' ? 0.85 : 1));
  const pic = pics[r.mood === 'hunting' ? 'hunt' : 'calm'];
  if (left) ctx.drawImage(pic, 0, 0, w, cam.h);
  else {
    ctx.save();
    ctx.translate(cam.w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(pic, 0, 0, w, cam.h);
    ctx.restore();
  }
  ctx.globalAlpha = a0;
}

/**
 * In the dark (a dark zone's veil, zoneArt.ts drawDarkness): its eye-light IS light. Round the head a glow, and a little rim light along
 * its body either side, so a child sees where the roof path runs; awake, a run of soft lights down its cone (brighter hunting). Screen px.
 */
export function railLights(def: PredatorDef, s: PredatorState, t: number, cx0: number, cy0: number, w: number, out: Array<{ x: number; y: number; r: number; a?: number }>, floorY = Infinity): void {
  const r = s.rail;
  if (!r || !def.rail || s.x < cx0 - 500 || s.x > cx0 + w + 500) return;
  const h = headAt(def, s, 1);
  const awake = r.mood !== 'asleep';
  out.push({ x: h.x - cx0, y: (h.top + h.bottom) / 2 - cy0, r: 115, a: awake ? 0.6 : 0.4 + 0.08 * Math.sin(t * 1.6) });
  // (the rim along its body: the roof path near the head)
  for (const [dx, a] of [[-460, 0.24], [-300, 0.34], [-150, 0.42], [150, 0.42], [300, 0.34], [460, 0.24]] as const) {
    const x = s.x + dx;
    const p = r.pts;
    if (x < p[0].x || x > p[p.length - 1].x) continue;
    let y = p[0].y;
    for (let i = 1; i < p.length; i++) if (x <= p[i].x) { y = p[i - 1].y + ((p[i].y - p[i - 1].y) * (x - p[i - 1].x)) / (p[i].x - p[i - 1].x); break; }
    out.push({ x: x - cx0, y: y - cy0, r: 78, a: awake ? a + 0.08 : a });
  }
  if (!awake) return;
  const c = def.rail.cone;
  const a = r.mood === 'hunting' ? 0.75 : 0.55;
  // (down its cone to the ground under it, never under the ground)
  const top = h.eyes, deep = Math.max(0, Math.min(c.deep, floorY - top));
  for (const u of [0.35, 0.7, 1]) out.push({ x: h.x - cx0, y: top + deep * u - 12 - cy0, r: c.near + (c.wide - c.near) * (deep / c.deep) * u * 0.9, a });
}

/**
 * Over the veil (screen px): a faint COLD RIM round its head and its body, so it is seen drifting over asleep in the dark (the lead's
 * note, 4:25 PM: asleep it vanished, dark on dark), and its open eyes, which always show (as World 3's watcher's do). All baked once
 */
export function drawRailEyes(ctx: CanvasRenderingContext2D, def: PredatorDef, s: PredatorState, tellLen: number, cx0: number, cy0: number, w = Infinity): void {
  const r = s.rail;
  if (!r) return;
  const h = headAt(def, s, tellLen);
  const a0 = ctx.globalAlpha;
  ctx.save();
  ctx.translate(-cx0, -cy0);
  // (the body's rim fainter than the head's: it says where the roof path runs, never louder than the head)
  ctx.globalAlpha = a0 * 0.28;
  drawBody(ctx, s, { x0: cx0, x1: cx0 + w }, true);
  const rim = pic('rim:head');
  if (rim) {
    ctx.globalAlpha = a0 * (r.mood === 'asleep' ? 0.6 : 0.45);
    ctx.translate(h.x, h.top);
    if (s.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(rim, -THORN_HEAD.w / 2, 0, THORN_HEAD.w, THORN_HEAD.h);
  }
  ctx.restore();
  ctx.globalAlpha = a0;
  if (r.mood === 'asleep') return;
  const eyes = pic(`eyes:${r.mood}`);
  if (!eyes) return;
  ctx.save();
  ctx.translate(h.x - cx0, h.top - cy0);
  if (s.facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(eyes, -THORN_HEAD.w / 2, 0, THORN_HEAD.w, THORN_HEAD.h);
  ctx.restore();
}
