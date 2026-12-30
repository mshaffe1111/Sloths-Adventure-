/**
 * journalRoadScenes — the little scenes of How to Play for what the made-by-hand worlds teach (Worlds 3 to 7; ENG-W6A, 12-30), and for a hive over a snake and a rolling pangolin: each drawn with the painted pieces of
 * the stage that teaches it, Pokey doing it at his own size. Their sheets are asked for as the book opens (warmRoadScenes); until one is in, its piece alone is missing.
 */
import type { Enemy, PlayerState } from './types.ts';
import { drawFx } from './bossFx.ts';
import { calmWaterReady, drawCalmWaterBack, drawCalmWaterFront } from './calmWaterArt.ts';
import { drawHive, warmTrapArt } from './castArt.ts';
import { drawClawRoot, type Pic as RootPic } from './pieces/clawRootPiece.ts';
import { FONT_UI } from './fonts.ts';
import { drawGlideSprite, drawLeafBit } from './leafSprites.ts';
import { drawOpenSwim, drawSwimHero, swimAtlasReady } from './heroSwim.ts';
import { warmHeroRope } from './heroRope.ts';
import { humArtReady } from './humArt.ts';
import { BULGE, bakeBody, mudPic, stampLump, stampMud } from './mudArt.ts';
import { drawPangolinMum } from './pangolinArt.ts';
import { drawBranchArt, drawSwingLianaArt } from './protoArt.ts';
import { HANG_DROP } from './rope.ts';
import { drawRopeAlong } from './ropeArt.ts';
import { demoPlayer as demo } from './miloVariants.ts';
import type { DigRow } from './softMud.ts';
import { drawSentryMan, warmSentries } from './sentryArt.ts';
import type { Man } from './sentryMan.ts';
import { SWIM } from './swim.ts';
import type { Thread } from './thread.ts';
import { drawThread } from './threadArt.ts';
import { FROND_DECK, drawW4, drawW4Bent, w4ArtReady } from './w4Art.ts';
import { w5ArtReady, w5bArtReady } from './w5Art.ts';
import type { ChairState } from './w5Chairs.ts';
import { drawFollower, drawLapThreads, drawSeatFront } from './w5ChairsLook.ts';
import { drawSteam, drawTeapot } from './w5Look.ts';
import { warm39All } from './w39Art.ts';
import { FLOOR, SCENE_H, SCENE_W, TAU, arc, bang, clamp01, foe, ground, lerp, pit, pokey, run, snake, swingAt, tapRing, vyOf } from './journalStage.ts';

type G = CanvasRenderingContext2D;
/** how long each runs before it starts again (s) */
export const ROAD_LEN = { still: 4.6, chimes: 4.6, sit: 4.8, warm: 5, swim: 4.6, under: 4.7, dig: 4.4, knock: 5.2, sleepers: 4.4, nostomp: 2.8 } as const;
export type RoadScene = keyof typeof ROAD_LEN;
export const isRoadScene = (id: string): id is RoadScene => id in ROAD_LEN;

/** every sheet they draw from, asked for */
export function warmRoadScenes(): void {
  w4ArtReady(); humArtReady(['thread']); w5ArtReady(); w5bArtReady(); swimAtlasReady(); calmWaterReady(); warmHeroRope(); mudPic('puddle'); warmSentries(); warmTrapArt(); warm39All();
}

/** the light gone low (0..1), for what only shows in the dark */
const dim = (g: G, a: number) => { g.fillStyle = `rgba(6, 14, 26, ${a})`; g.fillRect(0, 0, SCENE_W, SCENE_H); };
/** a smooth 0..1 from `a` to `b` (s) */
const from = (t: number, a: number, b: number): number => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };

/** glowworms' threads over the gap, dark till he has stood still */
const THREADS: readonly Thread[] = [[168, 45], [206, 71], [243, 45]].map(([x, bottom], id) => ({ id, x, top: -30, bottom: bottom + 40, hang: 20, look: 'dark', to: 'lit' }) as Thread);
let hung: HTMLCanvasElement | null = null;
/** they are drawn on a sheet of their own, and each ends softly under a drop */
function glowworms(g: G, lit: number, now: number): void {
  if (typeof document === 'undefined') return;
  const c = (hung ??= Object.assign(document.createElement('canvas'), { width: 360, height: 270 })), q = c.getContext('2d');
  if (!q) return;
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(3, 0, 0, 3, -150 * 3, 0);
  for (const th of THREADS) {
    drawThread(q, th, { a: 0, worms: [], knots: [], to: 'lit', fx: 90, fy: 40, reach: lit * 260, flash: 0, t: now, bead: 0, ring: 0, at: 0 });
    const end = th.bottom - 40, f = q.createLinearGradient(0, end - 2, 0, end + 7);
    f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)');
    q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = f; q.fillRect(th.x - 18, end - 2, 36, 90); q.restore();
  }
  g.drawImage(c, 150, 0, 120, 90);
}
/** the pale root he rolls round */
const ROOT = { id: 0, x0: -70, x1: 380, y: 100, thick: 24, roll: true } as const, rootPic: { pic?: RootPic } = {};
/** the mud across his way, and it after no, one and two shoves */
const MUD: DigRow = { id: 'page', kind: 'wall', x0: 158, x1: 250, top: 62, floor: FLOOR }, SHOVES = [1.15, 1.95, 2.75], bodies: Array<HTMLCanvasElement | null> = [null, null, null];
function mudBody(n: number): HTMLCanvasElement | null {
  if (bodies[n] || typeof document === 'undefined') return bodies[n];
  const c = document.createElement('canvas'), bite = n * 24;
  return bakeBody(c, MUD, { x: MUD.x0 + bite, y: MUD.top, width: MUD.x1 - MUD.x0 - bite, height: FLOOR - MUD.top }) ? (bodies[n] = c) : null;
}
/** the polite armchair, its seat toward him */
const CHAIR = { x: 200, face: -1, phase: 'stand', t: 9, hop: 'on', from: 200, to: 200, startled: false, away: 0, pose: 0, bow: 0, seed: 0 } as unknown as ChairState;
/** the sentry who sleeps standing up */
const MAN: Man = { row: { x: 0 } as Man['row'], x: 0, y: FLOOR, face: 1, phase: 'asleep', t: 0, eyes: 0, moss: 0, down: 0, looksDown: false, goes: false, gone: 0, dust: 0, gift: null, given: false, stands: false, blocked: false, brushed: false, ears: 0, sandy: false, sneeze: 0, stir: 0, peeks: 0, snores: true };

/** draw scene `id` at loop time t (s), over the backdrop, with `now` the clock the sprites animate by */
export function drawRoadScene(g: G, id: RoadScene, t: number, now: number): void {
  switch (id) {
    case 'still': {
      // he stands still by a curled fern, in the dark: the glowworms wake, the fern unrolls over the gap, and he walks across
      const u = clamp01((t - 1.1) / 1.5), lit = from(t, 1, 2.2), edge = 128, far = 262;
      dim(g, 0.42 - 0.2 * lit);
      glowworms(g, lit, now);
      ground(g, -10, edge); ground(g, far, SCENE_W + 10); pit(g, edge, far);
      if (u >= 1) drawW4Bent(g, 'frondBridge', edge - 20, far - edge + 40, FLOOR, FROND_DECK.top);
      else drawW4(g, u < 0.34 ? 'frondCurl' : u < 0.67 ? 'frondUncurl' : 'frondHalf', edge + 4, FLOOR + 4, 64 + 30 * u, { rot: u * 0.6 });
      const x = t < 0.9 ? lerp(-20, 74, t / 0.9) : t < 3 ? 74 : lerp(74, 330, (t - 3) / 1.7);
      pokey(g, now, x, FLOOR, t < 0.9 || t > 3 ? { ...run(t, 6), vx: 150 } : { facing: 1 });
      return;
    }
    case 'chimes': {
      // the chimes swing and ring, then the wind comes; he holds on to the rope till it is behind him, lets go and rides it over on his leaf
      const ring = t > 0.5 && t < 3.6, wind = Math.min(from(t, 1.2, 1.7), 1 - from(t, 3.3, 3.9)), go = 1.9, land = 3.4, home = 262, hx = 100, ry = 34, sag = (x: number) => ry + 8 * Math.sin(((x + 10) / 320) * Math.PI);
      ground(g, 214, SCENE_W + 10); pit(g, -10, 214);
      drawW4(g, ring ? 'chimesSwing' : 'chimesStill', 26, FLOOR + 34, 84, { rot: ring ? 0.05 * Math.sin(now * 9) : 0 });
      drawRopeAlong(g, Array.from({ length: 41 }, (_, i): [number, number] => { const x = -10 + i * 8; return [x, sag(x)]; }));
      if (t < go) pokey(g, now, hx, sag(hx) + HANG_DROP, { hanging: true, grounded: false, vx: 0, facing: 1 });
      else if (t < land) {
        const u = (t - go) / (land - go), x = lerp(hx, home, u), y = lerp(sag(hx) + HANG_DROP, FLOOR, u * u) - arc(u, 5);
        drawGlideSprite(g, x, y, clamp01((t - go - 0.1) / 0.2), now, 0.6, 1);
        pokey(g, now, x, y, { grounded: false, vy: 120, vx: 160 });
      } else pokey(g, now, home, FLOOR, { facing: 1, cheerAt: land } as Partial<PlayerState>);
      if (wind > 0.02) {
        for (let i = 0; i < 7; i++) { const s = (i * 0.379) % 1, u = (now * 0.95 + s) % 1, y = 22 + ((i * 53) % 116); drawFx(g, 'gust', lerp(-90, SCENE_W + 90, u), y, 120, { h: 19, alpha: 0.75 * wind * Math.sin(u * Math.PI) }); }
        for (let i = 0; i < 6; i++) { const s = (i * 0.291) % 1, u = (now * 0.8 + s) % 1; drawLeafBit(g, i % 4 === 3 ? 'warm' : 'green', s, lerp(-30, SCENE_W + 30, u), 34 + ((i * 41) % 104) + 9 * Math.sin(now * 3 + i), 17, now * (2 + s * 3) + i, Math.cos(now * 4 + i), 0.9 * wind); }
      }
      return;
    }
    case 'sit': {
      // a soft armchair stands in his way: he stops on it, sinks in and is held; he wiggles left and right, the threads snap, and he is off again, quickly
      const cx = 200, sx = cx - 15, top = FLOOR - 34, on = 1.1, held = 2.1, free = 3.5;
      ground(g);
      drawFollower(g, CHAIR, FLOOR, now, { stood: true });
      const silk = t < on ? 0 : t < free ? from(t, on + 0.2, held) : 0, n = t < held ? 4 : Math.max(0, 4 - Math.floor((t - held) / 0.35)), since = t < held ? -1 : (t - held) % 0.35;
      if (t < 0.6) pokey(g, now, lerp(20, 116, t / 0.6), FLOOR, run(t));
      else if (t < on) { const u = (t - 0.6) / (on - 0.6); pokey(g, now, lerp(116, sx, u), lerp(FLOOR, top, u) - arc(u, 26), { grounded: false, vy: vyOf(u), vx: 180 }); }
      else if (t < free) {
        const wig = t > held ? Math.sin((t - held) * 18) * 3 : 0, y = top + 10 * silk;
        pokey(g, now, sx + wig, y, { facing: t > held && Math.sin((t - held) * 9) < 0 ? -1 : 1, sleepy: { droop: t > on + 0.5 ? 3 : 1, seat: t > on + 0.4 ? 'held' : null } } as Partial<PlayerState>);
        drawSeatFront(g, cx, FLOOR, -1, silk); drawLapThreads(g, sx + wig, y, silk, n, since);
      } else if (t < free + 0.5) { const u = (t - free) / 0.5; pokey(g, now, lerp(sx, 118, u), lerp(top, FLOOR, u) - arc(u, 30), { grounded: false, vy: vyOf(u), vx: -180, facing: -1 }); }
      else pokey(g, now, lerp(118, -30, (t - free - 0.5) / 0.7), FLOOR, { ...run(t), vx: -285, facing: -1 });
      return;
    }
    case 'warm': {
      // the lid rattles, the steam comes, and it lifts him on his leaf; at the top he steers off onto the bough
      const px = 142, up = Math.min(from(t, 1.5, 2), 1 - from(t, 4, 4.6)), rattle = t > 0.7 && t < 1.6 ? 1 : 0, bough = 104;
      ground(g);
      drawBranchArt(g, { id: 0, x: 214, y: bough, width: 100, height: 20, type: 'solid' } as never, 'whole', 0);
      drawSteam(g, px, FLOOR - 34, 124, up, now, 1);
      drawTeapot(g, px - 18, FLOOR + 3, 50, 1, rattle, now);
      if (t < 0.8) pokey(g, now, lerp(-10, 74, t / 0.8), FLOOR, run(t));
      else if (t < 1.75) pokey(g, now, 74, FLOOR, { facing: 1 });
      else if (t < 2.2) { const u = (t - 1.75) / 0.45; pokey(g, now, lerp(74, px, u), lerp(FLOOR, 128, u) - arc(u, 26), { grounded: false, vy: vyOf(u), vx: 200 }); }
      else if (t < 4) {
        const rise = from(t, 2.2, 3.3), side = from(t, 3.2, 4), x = lerp(px, 252, side), y = lerp(128, 90, rise) + (bough - 90) * side * side;
        drawGlideSprite(g, x, y, clamp01((t - 2.15) / 0.2), now, 0.6 * side, 1);
        pokey(g, now, x, y, { grounded: false, vy: side > 0.1 ? 120 : -60, vx: 90 * side });
      } else pokey(g, now, 252, bough, { facing: 1 });
      return;
    }
    case 'swim': {
      // clear water from side to side: he swims along the top, dives, floats back up, and leaps out
      const top = 92, w = { x0: -10, x1: SCENE_W + 10, surfaceY: top, bottomY: SCENE_H + 20 }, x = lerp(-50, 372, t / 4.5), under = Math.min(from(t, 0.8, 1.2), 1 - from(t, 1.8, 2.3)), leap = (t - 2.45) / 0.9, h = leap > 0 && leap < 1 ? arc(leap, 48) : 0;
      drawCalmWaterBack(g, w, now);
      if (t < 4.5) {
        const y = top + SWIM.float + SWIM.dive * under - h;
        if (h > 0) drawOpenSwim(g, demo({ x, y: top + 22 - h, vx: 160, vy: vyOf(leap), leapt: leap, grounded: false }), now, lerp(-0.7, 0.8, leap));
        else drawSwimHero(g, demo({ x, y, vx: 150, grounded: false, swim: { surfaceY: top, under } }), now);
        drawCalmWaterFront(g, w, now, h > 0 ? undefined : { x, headY: under > 0.5 ? y - 36 : top - 30, under, stroke: 1 });
      } else drawCalmWaterFront(g, w, now);
      return;
    }
    case 'under': {
      // on a pale, claw-worn root he rolls right round, creeps along under it, and comes back up on top
      g.save(); g.translate(SCENE_W * 0.08, 0); g.scale(0.84, 0.84); // (he hangs a whole Pokey under it and stands a whole Pokey over it)
      const low = ROOT.y + ROOT.thick + HANG_DROP, roll = clamp01((t - 0.9) / 0.4), back = clamp01((t - 3.4) / 0.4), v = from(roll, 0, 1) * (1 - from(back, 0, 1)), x = t < 0.7 ? lerp(-20, 84, t / 0.7) : t < 1.4 ? 84 : t < 3.3 ? lerp(84, 206, (t - 1.4) / 1.9) : t < 3.9 ? 206 : lerp(206, 340, (t - 3.9) / 0.9), y = lerp(ROOT.y, low, v);
      drawClawRoot(g, ROOT, rootPic);
      const turning = (roll > 0 && roll < 1) || (back > 0 && back < 1);
      if (turning) pokey(g, now, x, y, { grounded: false, isDoubleJumping: true, somersaultAngle: (back > 0 ? 1 - back : roll) * TAU, vy: 0 });
      else if (v >= 1) pokey(g, now, x, low, { hanging: true, grounded: false, vx: t > 1.4 && t < 3.3 ? 64 : 0, walkCycle: (x - 84) * 0.08, facing: 1 });
      else pokey(g, now, x, ROOT.y, t < 0.7 || t > 3.9 ? run(t) : { facing: 1, ducking: t > 0.75 && t < 0.9 });
      g.restore();
      return;
    }
    case 'dig': {
      // three good shoves at the soft mud, lumps flying back over his shoulder, and the way stays open
      const done = SHOVES.filter((s) => t > s + 0.12).length, n = Math.min(2, done), cv = done < 3 ? mudBody(n) : null, hit = SHOVES.find((s) => t > s - 0.25 && t <= s + 0.12), k = hit === undefined ? 0 : clamp01((t - hit + 0.25) / 0.3), shake = k ? Math.sin(now * 42) * 1.1 : 0;
      ground(g);
      if (cv) g.drawImage(cv, MUD.x0 - BULGE.side + 9 * k + shake, MUD.top - BULGE.top, MUD.x1 - MUD.x0 + 2 * BULGE.side - 9 * k, FLOOR - MUD.top + BULGE.top + BULGE.drip);
      else if (done === 3) stampMud(g, 'puddle', 0, 204, FLOOR + 11, 0.62, 0.34);
      const at = 122 + 24 * n, x = t < 0.8 ? lerp(-20, 122, t / 0.8) : done < 3 ? at : lerp(170, 340, clamp01((t - 3.2) / 1.1));
      let over: Partial<PlayerState> = t < 0.8 || t > 3.2 ? run(t) : { facing: 1 };
      for (const [i, s] of SHOVES.entries()) over = { ...over, ...swingAt(t, s - 0.12, i % 2 ? 'cross' : 'hook', 0.4) };
      pokey(g, now, x, FLOOR, over);
      for (const [i, s] of SHOVES.entries()) for (let q = 0; q < 3; q++) {
        const u = (t - s - 0.08) / 0.7; if (u <= 0 || u >= 1) continue;
        stampLump(g, (i * 2 + q) % 5, 160 + 24 * i - (70 + 34 * q) * u, 104 - (60 + 16 * q) * 4 * u * (1 - u) + 50 * u * u, 0.5 - 0.1 * q, u * 5 + q, 0.15);
      }
      return;
    }
    case 'knock': {
      // a tap is a knock: the sentry opens his eyes, and when Pokey goes on he comes along a moment behind
      const hit = 1.1, wake = from(t, 1.6, 1.9), go = 2.7, his = go + 0.7, mx = 176, gone = Math.max(0, t - his) * 130;
      ground(g);
      drawSentryMan(g, { ...MAN, x: mx + gone, phase: t < 1.5 ? 'asleep' : 'awake', t: 1, eyes: wake, goes: gone > 0, gone, face: t < his ? -1 : 1, peeks: 0 }, now);
      if (t < 1.4) zed(g, mx - 16, FLOOR - 84, now);
      const x = t < 0.9 ? lerp(-20, 104, t / 0.9) : t < go ? 104 : lerp(104, 350, (t - go) / 1.5);
      pokey(g, now, x, FLOOR, t < 0.9 || t > go ? { ...run(t, 7), vx: 170 } : { facing: 1, ...swingAt(t, hit, 'jab') });
      tapRing(g, 146, FLOOR - 40, (t - hit - 0.1) / 0.4); tapRing(g, 146, FLOOR - 40, (t - hit - 0.25) / 0.4);
      return;
    }
    case 'sleepers': {
      // a hive hangs over a sleeping snake: a tap at the vine, and it comes down beside him; off he goes with the bees after him, and nobody hurt
      const hit = 1.3, fell = hit + 0.55, sx = 214, hx = 202, u = clamp01((t - hit - 0.12) / 0.4), away = Math.max(0, t - fell - 0.25);
      ground(g);
      const s = foe('snake', sx + away * 170, FLOOR, 38, 22, { asleep: t < fell, state: t < fell ? 'sleep' : undefined, facing: t < fell ? -1 : 1 } as Partial<Enemy>);
      if (away < 1) snake(g, now, s);
      if (t < fell) zed(g, sx + 12, FLOOR - 26, now);
      if (u < 1) drawHive(g, hx, 74 + (FLOOR - 74) * u * u, u > 0 ? 74 + (FLOOR - 74) * u * u - 40 : -10, 0.03 * Math.sin(now * 2));
      else drawHive(g, hx - 6, FLOOR + 2, null, 0.2, t - fell);
      bang(g, 150, 96, (t - hit - 0.1) / 0.3);
      // (the vine it hangs on comes down beside him: that is what he taps)
      drawSwingLianaArt(g, { x: 152, topY: -10, bottomY: 128, id: 2 }, t > hit ? 0.12 * Math.sin((t - hit) * 14) * Math.exp(-(t - hit) * 2.4) : 0);
      const x = t < 0.9 ? lerp(-10, 108, t / 0.9) : 108;
      pokey(g, now, x, FLOOR, t < 0.9 ? { ...run(t, 6), vx: 120 } : { facing: 1, ...swingAt(t, hit, 'hook', 0.36) });
      return;
    }
    case 'nostomp': {
      // a pangolin comes rolling: he goes over her, not on her
      const x = lerp(SCENE_W + 50, -70, t / 2.4), j = (t - 0.85) / 0.75, air = j > 0 && j < 1;
      ground(g);
      const e = foe('pangolinMum', x, FLOOR, 44, 34, { facing: -1, state: 'strike', stateT: 1 } as Partial<Enemy>);
      if (t < 2.4) drawPangolinMum(g, e, now);
      pokey(g, now, 126, FLOOR - (air ? arc(j, 74) : 0), air ? { grounded: false, vy: vyOf(j), vx: 0, facing: 1 } : { facing: 1 });
      return;
    }
  }
}
/** z's over a sleeper */
function zed(g: G, x: number, y: number, now: number): void {
  const z = (now * 0.8) % 1;
  g.save(); g.fillStyle = '#e8f5ff'; g.font = `700 12px ${FONT_UI}`; g.globalAlpha = 1 - z; g.fillText('z', x + z * 10, y - z * 18); g.fillText('Z', x + 8 + z * 14, y - 14 - z * 20); g.restore();
}
