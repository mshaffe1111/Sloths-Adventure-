/**
 * whosHigherHer — the Sky Sovereign of 4-10 anew, PAINTED (whosHigher.ts; ENG-W5G): 4-6's eagle cut into a puppet (tools/art/w4-410/puppet.py: body, wing, head, crest), so that she stays the bird he has met, and every
 * pose runs into the next. That he is above her shows on HER: eyes wide, crest flat, beak up, and she blushes. Only the eyes and the blush are by code: the laughs are in her face.
 * `S.h` is the height of her back; everything below is in the world's px about the middle of it, facing right, and turned by `S.d`.
 */
import { fillAt, keptGradient } from './artKit.ts';
import { SKY, type Sky } from './whosHigher.ts';
import { HER } from './whosHigherSheet.ts';

type G = CanvasRenderingContext2D;
const URL_HER = new URL('../assets/w4-410/her.webp', import.meta.url).href, K = 0.36, HEAD = 1.3 * K, INK = '#0e1018';
let pic: HTMLImageElement | null = null;
export function herPic(): HTMLImageElement | null { if (!pic && typeof Image !== 'undefined') { pic = new Image(); pic.src = URL_HER; } return pic?.complete && pic.naturalWidth ? pic : null; }
/** one piece, its pivot at the origin */
const put = (c: G, im: HTMLImageElement, n: keyof typeof HER, k: number) => { const p = HER[n]; c.drawImage(im, p.x, p.y, p.w, p.h, -p.ax * k, -p.ay * k, p.w * k, p.h * k); };
const OWN = {};
const ease = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };

/** how bright the stone on her collar is, 0..1: it burns all through the fight; down on the ground, freed, it goes out; and in the last picture it is there again, faintly (the lead, 12-30: the collar itself stays on, World 10 shows how they fall) */
export const collarLight = (S: Pick<Sky, 'mode' | 't'>): number => (S.mode !== 'down' ? 1 : Math.max(1 - ease((S.t - 1.6) / 0.9), 0.3 * ease((S.t - PACT) / 1.2)));
/** so long after the egg is caught the light is back (s) */
export const PACT = 10.6;
function stone(c: G, on: number) {
  c.save(); c.translate((150 - 133) * K * 2, (257 - 219) * K * 2); c.globalAlpha = 0.85 * on; c.beginPath(); c.arc(0, 0, 17, 0, 7); fillAt(c, glow(c, 2, 0.05, [[0, 'rgba(255,96,84,1)'], [0.35, 'rgba(255,72,72,.5)'], [1, 'rgba(255,60,70,0)']]), 0, 0, 17); c.globalAlpha = 1;
  const m = (a: number, b: number) => Math.round(a + (b - a) * on); c.fillStyle = `rgb(${m(78, 255)},${m(82, 104)},${m(94, 82)})`; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -7); c.lineTo(5.2, 0); c.lineTo(0, 7); c.lineTo(-5.2, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = `rgba(255,255,255,${(0.25 + 0.45 * on).toFixed(2)})`; c.beginPath(); c.arc(-1.4, -2.2, 1.3, 0, 7); c.fill(); c.restore();
}
/** what she does just now: her wings (0 level, + down, - up), how stiff, her body's tilt, her head's, her face */
export interface Pose { near: number; far: number; /** how wide they are held (1: as cut) */ wide: number; /** how much of their height is left: on the ground they lie on it, feathers and all (cut off at the stone they ended in one straight line, ART-W6 12-30) */ flat: number; tilt: number; head: number; crest: number; /** 0 as painted, 1 wide open */ eye: number; /** half shut, 0..1 */ lid: number; blush: number; shut: boolean; /** her head turned right round, 0..1 */ round: number; /** where she looks (px) */ look: { x: number; y: number } }
export function poseOf(S: Sky, t: number): Pose {
  const r = S.rider, m = S.mode, up = r ? 1 : S.over, beat = (hz: number, by: number, at = 0) => at + by * Math.sin(t * hz), P: Pose = { near: beat(4.2, 0.2), far: beat(4.2, 0.2), wide: 0.8, flat: 1, tilt: 0, head: -0.42 * up, crest: up, eye: ease(up * 1.6 - 0.3), lid: 0, blush: ease(up * 2 - 1), shut: false, round: 0, look: { x: -3 * up, y: -4 * up } };
  const covers = !r && (S.winds.some((w) => w.t < w.lasts && S.covers(w.x)) || (!!S.rings && [S.rings.lane, S.rings.other].some((k) => k >= 0 && S.covers(S.R.lanes[k]))));
  const both = (v: number) => { P.near = P.far = v; };
  if (r) {
    if (r.how === 'sinks') both(beat(13, 0.42, 0.1)); else if (r.how === 'bucks') { P.near = beat(24, 0.6, -0.1); P.far = beat(24, 0.6, -0.1); P.tilt = beat(20, 0.07); }
    else if (r.how === 'slides') { both(-0.35 + 0.5 * ease(1 - r.t * 2) * Math.sin(t * 15)); P.head = -0.25; }
    // (stiff as a branch: nothing moves on her but one slow lid)
    else if (r.how === 'asks') { both(-0.12 * ease(r.t * 4)); P.wide = 0.86; P.head = -0.2; P.crest = 0.6; P.lid = 0.45 + 0.55 * Math.max(0, Math.sin(r.t * 3.4 - 0.6)) ** 12; P.blush = 0.5; P.look = { x: -4, y: 3 }; P.shut = r.t > 1.1; }
    else { const k = ease((r.t - 0.35) * 1.5); both(0.25 * k); P.round = k; P.shut = true; P.head = -0.3 * (1 - k) - 0.12 * k; P.crest = 1 - k; P.blush = 1 - k; P.look = { x: 5 * k, y: -2 }; P.lid = 0.25 * k; }
  } else if (m === 'dives') { both(-1.02); P.tilt = 0.62 * ease(S.t * 6); P.head = 0.1; }
  else if (m === 'marks' || m === 'turns') { both(beat(13, 0.2, -0.5)); P.tilt = 0.16; P.head = 0.28; }
  else if (m === 'pulls') { both(beat(16, 0.45, -0.1)); P.tilt = -0.14; }
  else if (m === 'down') { const k = ease(S.t * 0.7); P.far = 0.74 * k + (1 - k) * beat(14, 0.4); P.near = 0.42 * k + (1 - k) * beat(14, 0.4); P.wide = 0.8 - 0.06 * k; P.flat = 1 - 0.4 * k; P.tilt = -0.1 * k; P.head = 0.1 - 0.14 * k; P.crest = 0.85; P.eye = 1; P.lid = 0.34; P.shut = S.t > 2.2; P.blush = 0.55; P.look = { x: 4, y: 3 }; }
  // (low over the grass: her wings far out and flat, her neck stretched; at the wall she leans back for it; and stopped short, all of her stands on end)
  else if (m === 'lows') { const k = ease(S.t * 1.4); both(beat(12, 0.3 * (1 - k)) + 0.1 * k); P.flat = 1 - 0.42 * k; P.wide = 0.8 + 0.12 * k; P.tilt = 0.12 * (1 - k); }
  else if (m === 'waits') { const k = ease(S.t * 2); both(0.1 + 0.05 * Math.sin(t * 9)); P.flat = 0.58; P.wide = 0.92; P.tilt = -0.07 * k; P.head = 0.16; P.crest = 0; }
  else if (m === 'skims') { both(0.16 + 0.06 * Math.sin(t * 22)); P.flat = 0.52; P.wide = 1; P.tilt = 0.05; P.head = 0.05; P.crest = 0.45; }
  else if (m === 'baulks') { const k = ease(S.t * 6), e = Math.max(0, 1 - S.t); both(-0.75 * k + beat(24, 0.22 * e)); P.flat = 0.8; P.tilt = -0.3 * k; P.head = -0.2; P.eye = 1; P.look = { x: 5, y: 2 }; P.blush = 0.5; P.crest = -0.25 * k; }
  // (his head comes up under her again, and she remembers it: all of her shrinks up and away, and she looks where he is)
  else if (S.flinch) { const u = SKY.flinches.lasts - S.flinch.t, k = ease(u * 9) * (1 - ease((u - 1) * 2)); both(-0.7 * k + beat(26, 0.24)); P.flat = 1 - 0.15 * k; P.tilt = -0.34 * k; P.head = -0.24 * k; P.eye = 1; P.look = { x: 5, y: 7 }; P.blush = 0.6; P.crest = 1; }
  else if (S.tired) { both(beat(15, 0.5, 0.05)); P.tilt = -0.16; P.head = 0.2 + 0.05 * Math.sin(t * 6); P.crest = 0.75; P.eye = 1; P.lid = 0.45 + 0.1 * Math.sin(t * 6); P.look = { x: 2, y: 4 }; }
  else if (covers) { both(beat(9, 0.05, -0.02)); P.wide = 0.95; }
  if (S.round === 2 && m !== 'down') { P.eye = 1; P.look = { x: 5, y: S.egg.mode === 'nest' || S.egg.mode === 'rolls' || S.egg.mode === 'dances' ? -5 : 3 }; P.crest = 0; }
  return P;
}
/** between two poses */
const between = (a: Pose, b: Pose, u: number): Pose => { const m = (x: number, y: number) => x + (y - x) * u; return { near: m(a.near, b.near), far: m(a.far, b.far), wide: m(a.wide, b.wide), flat: m(a.flat, b.flat), tilt: m(a.tilt, b.tilt), head: m(a.head, b.head), crest: m(a.crest, b.crest), eye: m(a.eye, b.eye), lid: m(a.lid, b.lid), blush: m(a.blush, b.blush), shut: u < 0.5 ? a.shut : b.shut, round: m(a.round, b.round), look: { x: m(a.look.x, b.look.x), y: m(a.look.y, b.look.y) } }; };
/** how she was in the last picture of a round: out of that she turns and gets up as the next one opens */
const last = new WeakMap<Sky, { P: Pose; d: number; lay: boolean }>();
export function drawHer(c: G, S: Sky, t: number) {
  const im = herPic(); if (!im) return; const now = poseOf(S, t), was = last.get(S), O = SKY.opens, long = was?.lay ? O.gets : O.turns, u = was && S.opened < long ? S.opened / long : 1; let P = now, side: number = S.d;
  if (was && u < 1) { P = between(was.P, now, ease(u)); /* (a stroke of both wings lifts and turns her) */ const beats = Math.sin(u * Math.PI) * -0.55; P.near += beats; P.far += beats; if (was.d !== S.d) { const f = Math.cos(Math.max(0, Math.min(1, (S.opened - long / 2) / 0.17 + 0.5)) * Math.PI); /* (quick, at the top of the stroke, and never a thin strip) */ side = was.d * (Math.abs(f) < 0.55 ? (f < 0 ? -0.55 : 0.55) : f); } } else last.set(S, { P: now, d: S.d, lay: S.mode === 'down' });
  const rises = u < 1 && !!was?.lay; c.save(); c.translate(S.x, S.R.floor - S.h); c.rotate(S.tilt); c.scale(side, 1); c.imageSmoothingQuality = 'high';
  const wing = (n: 'wing' | 'far', x: number, y: number, a: number, s: 1 | -1) => { c.save(); c.translate(x, y); c.scale(P.wide, P.flat); c.rotate(-s * (0.73 + a * 0.85)); put(c, im, n, K); c.restore(); };
  // (sitting: her feet are under her)
  const body = () => { if (S.mode !== 'down' && !S.low && !S.gave && !rises) { put(c, im, 'body', K); return; } c.save(); c.rotate(-P.tilt); c.beginPath(); c.rect(-400, -400, 800, 400 + S.h + 1); c.clip(); c.rotate(P.tilt); put(c, im, 'body', K); c.restore(); };
  c.rotate(P.tilt); wing('far', 12, 7, P.far, -1); body(); stone(c, S.gave || S.round < 2 ? 1 : collarLight(S)); /* (she only rests there as she gives a round: it burns on) */
  // (her head about its own middle: only so does it turn round on her neck; and then it is before her wing)
  const near = () => wing('wing', -2, 11, P.near, 1); if (P.round > 0.4) near();
  c.save(); c.translate(24 - 10 * P.round, 23 - 9 * P.round); c.rotate(P.head); const f = 1 - 2 * P.round, mid = 17; c.translate(mid, 0); c.scale(Math.abs(f) < 0.6 ? (f < 0 ? -0.6 : 0.6) : f, 1) /* (never a thin strip: it jumps over to the other side in one step) */; c.translate(-mid, 0);
  c.save(); c.translate(1, -21); c.rotate(-1.05 * P.crest); put(c, im, 'crest', HEAD * (1 - 0.12 * P.crest)); c.restore(); put(c, im, P.shut ? 'shut' : 'head', HEAD); face(c, P); c.restore();
  if (P.round <= 0.4) near(); c.restore();
}
/** the egg, about its middle; `out` 0..1: the eaglet comes up in it, the top of the shell on its head */
export function drawEgg(c: G, x: number, y: number, a: number, out = 0, t = 0) {
  const im = herPic(); if (!im) return; c.save(); c.translate(x, y); c.rotate(a); c.imageSmoothingQuality = 'high'; if (out <= 0) { put(c, im, 'egg', 0.25); c.restore(); return; }
  const k = ease(out), bob = Math.sin(t * 3) * 0.8 * k; c.save(); c.beginPath(); c.rect(-60, -140, 120, 150); c.clip(); c.save(); c.translate(0, 34 - 32 * k + bob); put(c, im, 'chick', 0.36); c.restore(); c.translate(-5 * k, -27 * k + bob); c.rotate(-0.2 * k); put(c, im, 'cap', 0.25 - 0.03 * k); c.restore(); put(c, im, 'shell', 0.25); c.restore();
}
/** her nest, about the middle of its rim; what lies in it is drawn between the two halves */
export function drawNest(c: G, x: number, y: number, a: number, inside: () => void) { const im = herPic(); if (!im) return; c.save(); c.translate(x, y); c.rotate(a); c.imageSmoothingQuality = 'high'; put(c, im, 'nest', 0.43); inside(); put(c, im, 'rim', 0.43); c.restore(); }
const glow = (c: G, k: number, from: number, stops: ReadonlyArray<readonly [number, string]>) => keptGradient(OWN, k, () => { const g = c.createRadialGradient(0, 0, from, 0, 0, 1); for (const [u, col] of stops) g.addColorStop(u, col); return g; });
function face(c: G, P: Pose) {
  const x = 36, y = -4; if (P.eye > 0.02) {
    const k = P.eye, rx = 5 + 5.5 * k, ry = 5 + 7 * k; c.save(); c.globalAlpha = Math.min(1, k * 2);
    // (the frown goes: feathers over it)
    c.save(); c.beginPath(); c.moveTo(-2, 24); c.lineTo(-2, -15); c.quadraticCurveTo(12, -22, 26, -17.5); c.quadraticCurveTo(40, -13, 49, -6.5); c.lineTo(46, 10); c.lineTo(20, 24); c.closePath(); c.clip(); c.beginPath(); c.arc(x - 4, y, 18, 0, 7); fillAt(c, glow(c, 0, 0.42, [[0, '#c3c7d1'], [0.6, 'rgba(195,199,209,.95)'], [1, 'rgba(195,199,209,0)']]), x - 4, y, 18); c.restore(); /* (never over the edge of her head: enlarged, it shone out into the sky) */
    c.lineWidth = 1.8; c.strokeStyle = INK; c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(x, y - 2, rx, ry, 0, 0, 7); c.fill(); c.save(); c.clip();
    const ix = x + P.look.x * 0.9, iy = y - 2 + P.look.y; c.fillStyle = '#d98f1f'; c.beginPath(); c.arc(ix, iy, 6.4 - 1.2 * P.crest, 0, 7); c.fill(); c.fillStyle = '#f2b843'; c.beginPath(); c.arc(ix, iy + 1.4, 4.2 - 0.8 * P.crest, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(ix, iy, 3.2 - P.crest, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix + 1.8, iy - 2, 1.5, 0, 7); c.fill();
    if (P.lid > 0) { const h = ry * 2 * P.lid; c.fillStyle = '#b3b8c4'; c.fillRect(x - rx - 2, y - 2 - ry - 2, rx * 2 + 4, h + 2); c.beginPath(); c.moveTo(x - rx, y - 2 - ry + h); c.lineTo(x + rx, y - 2 - ry + h); c.stroke(); }
    c.restore(); c.lineCap = 'round'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x, y - 2, rx, ry, 0, 0, 7); c.stroke(); c.lineWidth = 2.8; c.beginPath(); c.ellipse(x, y - 2, rx, ry, 0, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); c.restore();
  }
  if (P.blush > 0) { c.save(); c.globalAlpha = P.blush; c.beginPath(); c.arc(x - 16, y + 12, 10, 0, 7); fillAt(c, glow(c, 1, 0.1, [[0, 'rgba(226,96,104,.6)'], [1, 'rgba(226,96,104,0)']]), x - 16, y + 12, 10); c.restore(); }
}
