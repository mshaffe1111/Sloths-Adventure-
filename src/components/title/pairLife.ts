/**
 * Pokey and Meeca alive on the front page: painted frames played as clips (clipPlayer.ts, titleCast.ts) on the page's own small canvas
 * (src/front/front.ts `pair`), at the game's 30 frames a second. The page shows the first frame of their idles as a still from its first
 * second; the clips take over from that very frame once both are in, so nothing jumps. Only the pair moves: nothing else is drawn here.
 *
 * The idles are fetched after the game and after what a new player needs next (TitleScreen.tsx); a moment's sheet a few seconds before it
 * plays. Only the idles and one moment are ever held decoded, and none behind a stage (letPairGo).
 */
import { holdSheet } from '../../game/heldSheet.ts';
import { dropWhenHeld, lineIdle, lineTaken } from '../../audio/line.ts';
import { afterPrologue } from '../../game/nextFiles.ts';
import { front } from '../../front/link.ts';
import { GROUP } from '../../front/layout.ts';
import { lit, shadow } from '../../front/light.ts';
import { PAIR, sceneOf } from '../../front/places.ts';
import { frameAt, sharedMoments, timeline, type Cast, type ClipFrame, type Segment } from './clipPlayer.ts';
import { MEECA_CAST, PAIR_LAUGH, POKEY_CAST } from './titleCast.ts';
import { drawMeecaUnder, letMeecaUnderGo, meecaUnderIn, wantMeecaUnder } from './meecaUnder.ts';

export function loadImage(url: string, done: (im: HTMLImageElement | null) => void): HTMLImageElement {
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => {
    const ok = () => done(im);
    if (im.decode) im.decode().then(ok, ok);
    else ok();
  };
  im.onerror = () => done(null);
  im.src = url;
  return im;
}

// ---- the pair's casts: their clip sheets (titleCast.ts). The idles load with the title; a moment's sheet loads a few seconds before it
// plays and is let go after, so only the idles and one moment are ever held decoded ----
interface LiveCast {
  cast: Cast;
  segs: Segment[];
  pics: Record<string, Pic | null | undefined>;
}
/** a sheet held decoded: a big animation sheet drawn straight from an <img> is decoded again and again once memory is tight */
type Pic = HTMLImageElement | ImageBitmap;
function loadSheet(url: string, done: (pic: Pic | null) => void) {
  // (a level opens while it is still coming: the line is the level's, audio/line.ts)
  // (made from its file, away from the main thread, heldSheet.ts: made from an <img> it was unpacked on it, and a moment's sheet did so after his tap, 0.6 s of the start)
  const stop = new AbortController(), isIn = dropWhenHeld(() => stop.abort());
  holdSheet(url, (s) => { isIn(); done(s); }, () => { isIn(); done(null); }, stop.signal);
}
let pokey: LiveCast | null = null;
let meeca: LiveCast | null = null;
function liveCast(cast: Cast, seed: number): LiveCast {
  return { cast, segs: timeline(cast, seed, 1800), pics: {} };
}
/** start fetching a sheet (once); true when it is in */
function ensure(live: LiveCast, sheet: string): boolean {
  const have = live.pics[sheet];
  if (have) return true;
  if (have === null) return false;
  const src = live.cast.sheets[sheet];
  if (typeof src !== 'string' || (sheet !== live.cast.idle && lineTaken())) return false; // (the next level's files first, on a slow line: they stand idle meanwhile)
  live.pics[sheet] = null;
  loadSheet(src, (im) => {
    if (live.pics[sheet] === null) live.pics[sheet] = im ?? undefined;
    else if (im && 'close' in im) im.close();
  });
  return false;
}
/** the moment they share: when it plays (on the same clock as their timelines), and its sheet (fetched a few seconds before) */
let pairWins: Array<[number, number]> = [];
let pairPic: Pic | null | undefined;
function pairFrame(t: number): { pic: Pic; f: ClipFrame } | null {
  if (!pokey || !meeca) return null;
  if (!pairWins.length) {
    const c = PAIR_LAUGH.clip;
    pairWins = sharedMoments(pokey, meeca, c.frames.length / c.fps, PAIR_LAUGH.gap, 9, 1800);
  }
  const total = pokey.segs.length ? pokey.segs[pokey.segs.length - 1].end : 1;
  const u = ((t % total) + total) % total;
  const w = pairWins.find(([s, e]) => u >= s - 3 && u < e);
  if (!w) {
    if (pairPic && 'close' in pairPic) pairPic.close();
    pairPic = undefined;
    return null;
  }
  if (pairPic === undefined && !lineTaken()) {
    pairPic = null;
    loadSheet(PAIR_LAUGH.url, (im) => {
      if (pairPic === null) pairPic = im ?? undefined;
      else if (im && 'close' in im) im.close();
    });
  }
  if (u < w[0] || !pairPic) return null;
  const c = PAIR_LAUGH.clip;
  return { pic: pairPic, f: c.frames[Math.min(c.frames.length - 1, Math.floor((u - w[0]) * c.fps))] };
}

export function loadCasts() {
  if (typeof Image === 'undefined') return;
  if (!pokey) pokey = liveCast(POKEY_CAST, 17);
  if (!meeca) meeca = liveCast(MEECA_CAST, 5);
  ensure(pokey, POKEY_CAST.idle);
  ensure(meeca, MEECA_CAST.idle);
  wantMeecaUnder(); // [ENG-W6MUD]
}
/** the frame to draw at time t (the idle's, while a moment's sheet is still on its way); fetches what comes next, lets go of the rest */
function castFrame(live: LiveCast, t: number): { pic: Pic; f: ClipFrame } | null {
  const { cast, segs } = live;
  const at = frameAt(cast, segs, t);
  const total = segs.length ? segs[segs.length - 1].end : 1;
  const u = ((t % total) + total) % total;
  // the next moment's sheet, three seconds ahead; any other moment's let go
  const soon = new Set<string>([cast.idle]);
  for (const sg of segs) if (sg.end > u && sg.start < u + 3) soon.add(cast.clips[sg.clip]?.sheet ?? cast.idle);
  for (const sh of soon) ensure(live, sh);
  for (const k of Object.keys(live.pics)) {
    const pk = live.pics[k];
    if (!soon.has(k) && pk) {
      if ('close' in pk) pk.close();
      live.pics[k] = undefined;
    }
  }
  const clip = cast.clips[at.clip];
  const pic = clip && live.pics[clip.sheet];
  if (clip && pic) return { pic, f: clip.frames[at.frame] };
  const idle = cast.clips[cast.idle];
  const ip = live.pics[idle.sheet];
  if (!ip) return null;
  return { pic: ip, f: idle.frames[Math.floor(u * idle.fps) % idle.frames.length] };
}

/** the pair's sheets are closed: a stage is starting (31 MB of idles, and up to 36 more of a moment) */
export function letPairGo(): void {
  for (const live of [pokey, meeca]) if (live) for (const k of Object.keys(live.pics)) {
    const pk = live.pics[k];
    if (pk && 'close' in pk) pk.close();
    live.pics[k] = undefined;
  }
  if (pairPic && 'close' in pairPic) pairPic.close();
  pairPic = undefined;
  letMeecaUnderGo(); // [ENG-W6MUD]
}
export const pairIn = (): boolean => !!pokey?.pics[POKEY_CAST.idle] && !!meeca?.pics[MEECA_CAST.idle] && meecaUnderIn();

/** where his half of their shared sheet ends and hers begins */
const MID = (PAIR_LAUGH.pokeyFeet[0] + PAIR_LAUGH.meecaFeet[0]) / 2;
/** the still is this frame of both idles (tools/art/front/bake.py HERO): the clips begin there */
const FROM = 4;

/** the pair live on the front page until what this gives back is called; `calm` (a pop-up is over them): fewer frames */
export function playPair(calm: () => boolean): () => void {
  const page = front();
  if (!page || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {};
  const api = page, cv = api.pair;
  // (the page's own picture of the two, scene.json: its own frames if it has any, never the old clips)
  const own = sceneOf(api.state()).pair;
  if (own) return playLoop(api, calm);
  let tick = 0, t0 = 0, was: unknown[] = [], may = pairIn();
  // (1.3 MB that nobody waits for: a new player's prologue goes first, and whatever a level or the story is fetching)
  if (!may) void afterPrologue().then(() => lineIdle(20000).then(() => { may = true; }));
  const draw = () => {
    const now = performance.now();
    // (an interval, and a frame asked of the browser only when one of them has moved: sixty empty frames a second cost a slow phone a third of its time, measured 1-1)
    if (document.hidden || (calm() && tick++ % 5)) return;
    if (sceneOf(api.state()).pair === false) return;
    if (may) loadCasts();
    if (!pairIn() || !pokey || !meeca) return;
    // (from the still's own frame: their clock starts as they come in)
    if (!t0) { t0 = now - ((FROM + 0.5) / 12) * 1000; api.live(true); }
    const L = api.layout(), P = PAIR[L.way], s = L.s, D = Math.min(3, window.devicePixelRatio || 1), w = cv.offsetWidth, h = cv.offsetHeight, t = (now - t0) / 1000;
    const world = api.state().world, both = pairFrame(t), a = both ? null : castFrame(pokey, t), b = both ? null : castFrame(meeca, t), now_ = [L, world, both?.f ?? a?.f, both?.pic ?? a?.pic, b?.f, b?.pic, w, D];
    // (their clips are painted 12 frames a second: a frame that stands is not drawn again)
    if (now_.every((v, i) => v === was[i])) return;
    was = now_;
    if (cv.width !== Math.round(w * D) || cv.height !== Math.round(h * D)) { cv.width = Math.round(w * D); cv.height = Math.round(h * D); }
    const c = cv.getContext('2d');
    if (!c) return;
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, w, h); c.imageSmoothingQuality = 'high';
    const at = (p: readonly number[]) => [L.cx + (p[1] - GROUP[L.way].mid) * s - cv.offsetLeft, L.foot + (p[2] - GROUP[L.way].foot) * s - cv.offsetTop] as const, k = (P.pokey[0] * s) / POKEY_CAST.height;
    const put = (pic: Pic, f: ClipFrame, fx: number, fy: number, x: number, y: number, high: number, hers: boolean, half = 0) => lit(c, world, x, y, high, D, (g) => {
      g.save(); g.scale(k, k); g.translate(-fx, -fy);
      // (on their shared sheet each keeps his own light: his half, her half)
      if (half) { g.beginPath(); g.rect(half < 0 ? -500 : MID, -500, half < 0 ? 500 + MID : 1000, 1500); g.clip(); }
      if (hers) drawMeecaUnder(g, f); g.drawImage(pic, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h); g.restore();
    });
    const [px, py] = at(P.pokey), [mx, my] = at(P.meeca), high = P.pokey[0] * s, hers = P.meeca[0] * s;
    shadow(c, px, py, high * 0.25); shadow(c, mx, my, hers * 0.25);
    if (both) { put(both.pic, both.f, PAIR_LAUGH.pokeyFeet[0], PAIR_LAUGH.pokeyFeet[1], px, py, high, true, -1); put(both.pic, both.f, PAIR_LAUGH.meecaFeet[0], PAIR_LAUGH.pokeyFeet[1], mx, my, hers, true, 1); return; }
    if (a) put(a.pic, a.f, a.f.ax, a.f.ay, px, py, high, false);
    if (b) put(b.pic, b.f, b.f.ax, b.f.ay, mx, my, hers, true);
  };
  const beat = window.setInterval(draw, 33);
  return () => { window.clearInterval(beat); api.live(false); };
}

/** the scene's own frames of the two (scene.json pair.loop), the first of them the still itself */
function playLoop(api: NonNullable<ReturnType<typeof front>>, calm: () => boolean): () => void {
  let on = true, tick = 0, sheet: Pic | null = null, asked = '', t0 = 0, last = -1;
  const draw = () => {
    if (!on) return;
    const q = (sceneOf(api.state()).pair || null)?.[api.layout().way]?.loop;
    if (!q || document.hidden || (calm() && tick++ % 5)) return;
    if (asked !== q.pic) { asked = q.pic; if (sheet && 'close' in sheet) sheet.close(); sheet = null; last = -1; t0 = 0; void lineIdle(20000).then(() => api.pics(q.pic)).then((im) => (im ? createImageBitmap(im) : null)).then((b) => { if (on && asked === q.pic) sheet = b; else b?.close(); }); return; }
    if (!sheet) return;
    if (!t0) { t0 = performance.now(); api.live(true); }
    const i = Math.floor(((performance.now() - t0) / 1000) * q.fps) % q.n, cv = api.pair; if (i === last) return; last = i;
    if (cv.width !== q.w || cv.height !== q.h) { cv.width = q.w; cv.height = q.h; }
    const c = cv.getContext('2d'); if (!c) return; c.clearRect(0, 0, q.w, q.h); c.drawImage(sheet, (i % q.cols) * q.w, Math.floor(i / q.cols) * q.h, q.w, q.h, 0, 0, q.w, q.h);
  };
  const beat = window.setInterval(draw, 40);
  return () => { on = false; window.clearInterval(beat); if (sheet && 'close' in sheet) sheet.close(); api.live(false); };
}
