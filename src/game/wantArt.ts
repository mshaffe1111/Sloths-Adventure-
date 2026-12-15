/**
 * wantArt — how the want kit's creatures and pieces look (wantPlay.ts; ENG-39A). The lead's art calls, 12-12:
 *   - THE CALMED BLOOM: code-drawn, final. The warm glow of the grotto's own glowworm threads blooming round a calmed creature.
 *   - THE ROOF RING: the glowworm threads' own drawing (threadArt.ts drawThread, 3-7's and 3-8's), four quarters, each lit by a round.
 *   - THE FRUIT BAT: its painted roost frames (batArt.ts drawHangBat); calmed, the hang frame turned the right way up in code.
 *   - THE FALLEN FRUIT: the kit's painted mango (puzzleArt.ts), squashed once the cub's taught drop lands on it.
 *   - THE CUB AND THE POST: the lead's paintings (cubArt.ts): the cub in its IRON collar (thorns on the inside: the story's, every
 *     guardian wears one, storyWorlds.ts), a picture a pose, and the thorn-wood post a want's wall is drawn as, rising into the rock
 *     over it. Until a picture loads: code-drawn STAND-INS (a plain bar; the engine's jaguar with a code-drawn iron collar).
 * Every piece is drawn where the runner says it is; nothing here decides anything.
 */
import { drawHangBat, hangBatBox } from './batArt.ts';
import { rimBox } from './dangerRim.ts';
import { cubArtReady, drawCub, drawPost, type CubPose } from './cubArt.ts';
import type { Enemy } from './types.ts';
import { drawKitArt } from './puzzleArt.ts';
import { drawThread, type ThreadShow } from './threadArt.ts';
import { threadWorms, type Thread } from './thread.ts';
import type { WantPlay, WantRun } from './wantPlay.ts';
import { readMs } from './dotGuide.ts';

/** the bloom: how far it reaches round the creature (px), how long it takes to come in (s) */
const BLOOM = { r: 70, in: 0.8 } as const;
/** the roof ring: its threads (a quarter is 3), how far either side of the post they hang, how far over the post they are tied and long */
const RING = { n: 12, half: 150, up: 150, len: 56 } as const;
/** the wall is drawn this far up into the rock over it (px) */
const WALL_INTO = 70;
/** Dot's point: a ring over the answer (the hook, the seat) for this long (s) after she points */
const POINT = { secs: 5, r: 26 } as const;

/** where a run's creature is drawn (its body's middle, or its post) */
function at(r: WantRun): { x: number; y: number } {
  // (an animal's x is its middle; its feet are FEET under its y: fight.ts bodyRect)
  if (r.body) return { x: r.body.x, y: r.body.y };
  return { x: r.row.x, y: r.row.floor - (r.row.hook?.up ?? 120) + 26 };
}

/** the calmed bloom: warm light coming in round it, and a few glowworm motes circling (code-drawn, final) */
function drawBloom(ctx: CanvasRenderingContext2D, r: WantRun, t: number): void {
  if (r.calmAt < 0) return;
  const k = Math.min(1, (t - r.calmAt) / BLOOM.in);
  const { x, y } = at(r);
  const pulse = 0.85 + 0.15 * Math.sin(t * 2.2);
  const rad = BLOOM.r * (0.6 + 0.4 * k);
  const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
  g.addColorStop(0, `rgba(255, 214, 140, ${0.5 * k * pulse})`);
  g.addColorStop(0.6, `rgba(255, 170, 90, ${0.22 * k * pulse})`);
  g.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 236, 170, ${0.9 * k})`;
  for (let i = 0; i < 6; i++) {
    const a = t * 0.9 + (i * Math.PI) / 3;
    const d = rad * (0.55 + 0.15 * Math.sin(t * 1.7 + i));
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** one show record, reused by the ring's threads */
const SHOW: ThreadShow = { a: 0, worms: [], knots: [], to: 'lit', fx: 0, fy: 0, reach: 0, flash: 0, t: 0, bead: 0, ring: 0, at: 0 };
const RING_THREADS = new Map<string, Array<{ th: Thread; worms: number[] }>>();

/** the roof ring over an endured want's post: its threads, a quarter lit for each round done (threadArt.ts's own drawing) */
function drawRing(ctx: CanvasRenderingContext2D, r: WantRun, t: number): void {
  if (r.def.test.kind !== 'endured') return;
  let threads = RING_THREADS.get(r.row.id);
  if (!threads) {
    threads = [];
    for (let i = 0; i < RING.n; i++) {
      const x = r.row.x - RING.half + (2 * RING.half * i) / (RING.n - 1);
      // (a ring seen from the side: the threads at its ends hang shorter, the middle ones longer)
      const u = Math.abs(i - (RING.n - 1) / 2) / ((RING.n - 1) / 2);
      const top = r.row.floor - RING.up;
      const th: Thread = { id: 9000 + i, x, top, bottom: top + RING.len * (1 - 0.45 * u * u), look: 'dark', to: 'lit', hang: 30 };
      threads.push({ th, worms: threadWorms(th) });
    }
    RING_THREADS.set(r.row.id, threads);
  }
  const quarters = r.s.phase === 'calm' ? 4 : Math.floor(r.s.progress * 4 + 1e-6);
  threads.forEach(({ th, worms }, i) => {
    SHOW.worms = worms;
    SHOW.t = t;
    SHOW.reach = Math.floor(i / (RING.n / 4)) < quarters ? Infinity : 0;
    drawThread(ctx, th, SHOW);
  });
}

/** the wall a want opens (the bar, the gap): the painted thorn-wood post scaled to the wall, rising and fading as it lifts; a stand-in
 *  bar while the picture loads */
function drawWall(ctx: CanvasRenderingContext2D, r: WantRun): void {
  const w = r.wall;
  if (!w || r.risen >= w.height) return;
  ctx.save();
  ctx.globalAlpha *= 1 - r.risen / w.height;
  const drawn = drawPost(ctx, w.x + w.width / 2, w.y + w.height - r.risen, w.height);
  ctx.restore();
  if (drawn) return;
  // (drawn from a little inside the rock over it, so its top never shows a gap of daylight under the roof's painted edge)
  const y = w.y - r.risen - WALL_INTO;
  ctx.save();
  ctx.fillStyle = '#5b3a22';
  ctx.fillRect(w.x + 6, y, w.width - 12, w.height + WALL_INTO);
  ctx.fillStyle = '#7a4f2e';
  for (let yy = y + 20; yy < y + w.height + WALL_INTO - 10; yy += 60) ctx.fillRect(w.x, yy, w.width, 14);
  ctx.fillStyle = '#c9b07a';
  for (let yy = y + 12; yy < y + w.height + WALL_INTO; yy += 34) {
    ctx.beginPath();
    ctx.moveTo(w.x + 6, yy);
    ctx.lineTo(w.x - 4, yy + 5);
    ctx.lineTo(w.x + 6, yy + 10);
    ctx.moveTo(w.x + w.width - 6, yy + 14);
    ctx.lineTo(w.x + w.width + 4, yy + 19);
    ctx.lineTo(w.x + w.width - 6, yy + 24);
    ctx.fill();
  }
  ctx.restore();
}

/** the fallen fruit: the kit's painted mango, squashed once its drop lands */
function drawFruit(ctx: CanvasRenderingContext2D, r: WantRun, t: number): void {
  const f = r.fruit;
  if (!f) return;
  if (f.hit < 0) {
    if (!drawKitArt(ctx, 'mango', f.x, f.y)) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(f.x, f.y - 12, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // (squashed: a flat mango and its juice, fading over a few seconds to a stain)
  const k = Math.max(0.35, 1 - (t - f.hit) / 6);
  ctx.save();
  ctx.globalAlpha = k;
  if (!drawKitArt(ctx, 'mango', f.x, f.y, { h: 14, w: 46 })) {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(f.x - 23, f.y - 8, 46, 8);
  }
  ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.beginPath();
  ctx.ellipse(f.x, f.y - 1, 40, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** the y a bodyless hanging want (the bat) grips its stub of root at: its hook's height over its floor */
const batGripY = (r: WantRun): number => r.row.floor - (r.row.hook?.up ?? 160);

/**
 * The box a want's creature is drawn in, for the camera (engine.ts: a wanting animal near him is framed with him): its BODY's rim (an
 * animal laid under it: the rim its tell shows, round the painted body: dangerRim.ts rimBox), or the hanging bat (a bodyless 'hangNear'
 * want, drawBat). Null for a want with nothing drawn at its post (a led one walks with him: lead.ts)
 */
export function wantBox(r: WantRun): { x0: number; x1: number; y0: number; y1: number } | null {
  if (r.body) return rimBox(r.body);
  if (r.def.test.kind === 'hangNear') return hangBatBox(r.row.x, batGripY(r), r.s.phase === 'calm');
  return null;
}

/** the bat: its roost frames, looking at the hook in its tell, flapping on a not-that, the right way up calmed */
function drawBat(ctx: CanvasRenderingContext2D, r: WantRun, t: number): void {
  if (r.body || r.def.test.kind !== 'hangNear') return;
  const hook = r.row.hook;
  const y = batGripY(r);
  const toHook: 1 | -1 = hook && (hook.x0 + hook.x1) / 2 < r.row.x ? -1 : 1;
  const calm = r.s.phase === 'calm';
  const flap = !calm && r.bumpAt >= 0 && t - r.bumpAt < 0.7;
  const face: 1 | -1 = calm || r.s.phase === 'tell' ? toHook : toHook > 0 ? -1 : 1;
  // (a stub of root it grips, so it hangs from something)
  ctx.save();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r.row.x - 26, y);
  ctx.lineTo(r.row.x + 26, y);
  ctx.stroke();
  ctx.restore();
  if (!drawHangBat(ctx, r.row.x, y, face, flap, calm, t)) {
    ctx.fillStyle = '#3f2a2a';
    ctx.beginPath();
    ctx.ellipse(r.row.x, y + 22, 14, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** the cub's collar: a STAND-IN iron band at its neck, its thorns on the inside (drawn only on the stand-in body: the painted cub wears its own) */
function drawCollar(ctx: CanvasRenderingContext2D, r: WantRun, t: number): void {
  const e = r.body;
  if (!e || e.defeated || cubArtReady()) return;
  // (at its neck: the engine's jaguar is drawn larger than its box, its head forward and up; its x is its middle)
  const nx = e.x + e.facing * e.width * 0.55;
  const ny = e.y - e.height * 0.02;
  // (shown: it lifts its chin, the collar drawn bigger for the moment, and the thorns pressing in catch the light)
  const k = r.part === 'collar' ? Math.sin(Math.min(1, Math.max(0, (t - r.homeAt - 1.6) / 1.4)) * Math.PI) : 0;
  const show = 1 + 0.25 * k;
  ctx.save();
  ctx.translate(nx, ny);
  ctx.scale(show * e.facing, show);
  ctx.rotate(-0.35);
  // (the thorns, inside the band, pointing in at the neck)
  ctx.fillStyle = k > 0 ? '#f1e2b8' : '#cdbb8e';
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    const cx = Math.cos(a) * 5, cy = Math.sin(a) * 13;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 2);
    ctx.lineTo(cx * 0.35, cy * 0.75);
    ctx.lineTo(cx, cy + 2);
    ctx.fill();
  }
  // (the iron band: dark, a cold highlight, two rivets)
  ctx.strokeStyle = '#3b3f45';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a929c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 13, 0, -1.2, 0.6);
  ctx.stroke();
  ctx.fillStyle = '#9aa3ad';
  for (const y of [-7, 7]) {
    ctx.beginPath();
    ctx.arc(5, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** where Dot's point ring is over the answer (the hook's middle, the seat's middle) while it shows, or null */
function pointSpot(r: WantRun, t: number): { x: number; y: number } | null {
  if (r.pointAt < 0 || t - r.pointAt > POINT.secs || r.s.phase === 'calm') return null;
  return r.row.hook ? { x: (r.row.hook.x0 + r.row.hook.x1) / 2, y: r.row.floor - r.row.hook.up } : r.row.seat ? { x: (r.row.seat.x0 + r.row.seat.x1) / 2, y: r.row.seat.y - 30 } : null;
}

/**
 * Is a calmed want's own calmed line up now? The engine cannot see the card: for that line's read time after the calm (dotGuide.ts
 * readMs). The camera frames it across then (engine.ts stepWants, job 7b), and her card and Dot keep off it (wantKeepOuts, job 8b)
 */
export function calmedLineUp(r: Pick<WantRun, 's' | 'calmAt' | 'row'>, t: number): boolean {
  const calmed = r.row.say?.calmed;
  return r.s.phase === 'calm' && !!calmed && r.calmAt >= 0 && t - r.calmAt < readMs(calmed) / 1000;
}

/** the hook's root is drawn about this far either side of its line (px; the answer's box keeps it whole) */
const HOOK_HALF = 12;

/**
 * What Dot's card keeps clear of (dotGuidePerch.ts dangerRects, through GuideView.wants; engine.ts guideView): every want not yet calmed,
 * its drawn box (wantBox: the cub's rim, the hanging bat), and while her point ring shows, the answer it rings: the ring at its widest
 * (POINT.r and its pulse and line) and the hook it is on, end to end. Written into `out` (cleared first): nothing is made per frame
 */
export function wantKeepOuts(w: WantPlay, t: number, out: Array<{ x0: number; x1: number; y0: number; y1: number }>): typeof out {
  let n = 0;
  const put = (x0: number, x1: number, y0: number, y1: number) => {
    const b = out[n] ?? (out[n] = { x0: 0, x1: 0, y0: 0, y1: 0 });
    b.x0 = x0; b.x1 = x1; b.y0 = y0; b.y1 = y1;
    n++;
  };
  for (const r of w.runs) {
    // (a calmed want too, while its own calmed line is up: her card and Dot herself are about it, job 8b; calmedLineUp)
    if (r.s.phase === 'calm') {
      const c = calmedLineUp(r, t) ? wantBox(r) : null;
      if (c) put(c.x0, c.x1, c.y0, c.y1);
      continue;
    }
    const b = wantBox(r);
    if (b) put(b.x0, b.x1, b.y0, b.y1);
    const k = pointSpot(r, t);
    if (!k) continue;
    const rr = POINT.r + 4 + 2;
    const hook = r.row.hook;
    put(Math.min(k.x - rr, hook?.x0 ?? Infinity), Math.max(k.x + rr, hook?.x1 ?? -Infinity), k.y - Math.max(rr, HOOK_HALF), k.y + Math.max(rr, HOOK_HALF));
  }
  out.length = n;
  return out;
}

/** Dot's point: a soft pulsing ring over the answer (the hook's middle, the seat's middle) for a few seconds */
function drawPoint(ctx: CanvasRenderingContext2D, r: WantRun, t: number): void {
  const k = pointSpot(r, t);
  if (!k) return;
  const p = (t - r.pointAt) * 3;
  ctx.save();
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.85 - 0.3 * Math.sin(p)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(k.x, k.y, POINT.r + 4 * Math.sin(p), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** the wants behind the animals: the ring, the bloom, the fruit, the wall, the bat, Dot's point */
export function drawWantsBack(ctx: CanvasRenderingContext2D, w: WantPlay, t: number, onScreen: (x: number, y: number) => boolean): void {
  for (const r of w.runs) {
    if (!onScreen(r.row.x, r.row.floor)) continue;
    drawRing(ctx, r, t);
    drawBloom(ctx, r, t);
    drawFruit(ctx, r, t);
    drawWall(ctx, r);
    drawBat(ctx, r, t);
    drawPoint(ctx, r, t);
  }
}

/** the wants in front of the animals: the cub's collar */
export function drawWantsFront(ctx: CanvasRenderingContext2D, w: WantPlay, t: number, onScreen: (x: number, y: number) => boolean): void {
  for (const r of w.runs) if (r.body && onScreen(r.body.x, r.body.y)) drawCollar(ctx, r, t);
}

/** the walk: stand and stride alternated, a step every this many seconds */
const CUB_STEP = 0.22;
/** the shoulder push: the crouch tipped head end up this far (radians; the lead's call, no push picture) */
const CUB_PUSH_TIP = 0.16;

/** the pose a want's body shows now, and its tip: its calm's part, else its kind's phase (wantPlay.ts CalmPart; predators Phase) */
export function cubPose(r: WantRun, t: number): { pose: CubPose; tip: number } {
  const e = r.body!;
  const walk = (): CubPose => (Math.floor(t / CUB_STEP) % 2 ? 'stride' : 'stand');
  // (calmed off its floor: climbing back to its post first, on its way, as before its calm; wantPlay.ts homing)
  if (r.s.phase === 'calm' && r.homing) return { pose: walk(), tip: 0 };
  if (r.s.phase === 'calm') {
    switch (r.part) {
      case 'lie': return { pose: 'lie', tip: 0 };
      case 'collar': return { pose: 'chin', tip: 0 };
      case 'go': return { pose: r.dropping ? 'pounce' : walk(), tip: 0 };
      case 'lift': return { pose: 'crouch', tip: CUB_PUSH_TIP };
      case 'beside': return { pose: r.walking ? walk() : 'stand', tip: 0 };
      case 'done': return { pose: 'sit', tip: 0 };
    }
  }
  const ph = e.kit?.phase;
  if (ph === 'tell' || ph === 'recover') return { pose: 'crouch', tip: 0 };
  if (ph === 'act') return { pose: 'pounce', tip: 0 };
  // (climbing back up to its post after a drop: on its way)
  if (e.kit && (Math.abs(e.kit.x - e.kit.homeX) > 6 || Math.abs(e.kit.y - e.kit.homeY) > 6)) return { pose: walk(), tip: 0 };
  return { pose: 'stand', tip: 0 };
}

/**
 * A want's BODY in its painted pictures (the cub: cubArt.ts), drawn by the engine in the animal's place (engine.ts, before its kind's own
 * sprite). False when the animal is no want's body or its picture is not ready: the engine draws it as its kind then
 */
export function drawWantBody(ctx: CanvasRenderingContext2D, e: Enemy, w: WantPlay, t: number): boolean {
  const r = w.runs.find((q) => q.body === e);
  if (!r || r.def.body !== 'jaguar') return false;
  const { pose, tip } = cubPose(r, t);
  // (its feet: FEET (24) under its middle, fight.ts bodyRect)
  return drawCub(ctx, pose, e.x, e.y + 24, e.facing, tip);
}
