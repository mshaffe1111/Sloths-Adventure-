/**
 * w5RoomsLook — how the one-screen rooms look (ENG-W5H; rules and run: w5Rooms.ts): a door in and a door out, the puff where he missed and at
 * the door he is back at, and the crowd of all his tries. ONE lookup for the painted door (ROOM_ART): the World 5 stone arch STANDS IN for
 * the painted room door (OWED).
 */
import { drawDare } from './w5DareLook.ts';
import { drawFx } from './bossFx.ts';
import { drawPetal } from './petalSprites.ts';
import { stdStill, RUN_CYCLE, CLIMB_CYCLE } from './heroStandard.ts';
import { stdSheet } from './heroSprite.ts';
import { drawW5, w5Height, type W5Piece } from './w5Art.ts';
import { putWarm } from './w5MoonLook.ts';
import { CROWD, DOING, TRY, tryAt, type Try, type W5Rooms } from './w5Rooms.ts';

/** the painted door: which piece, how wide, how far its foot is drawn into the floor (px) */
export const ROOM_ART: Readonly<Record<'in' | 'out', { piece: W5Piece; w: number; sink: number }>> = {
  in: { piece: 'arch2', w: 128, sink: 6 },
  out: { piece: 'arch', w: 128, sink: 6 },
};
/** the sheet's px to the game's (he stands 89 tall) */
const GHOST_K = 89 / 205;
/** a way out's door stands this far on from the spot he goes out by (px): on the line between two rooms, whole in the first one's view */
const DOOR_ON = 22;
/** the puff of a miss: how long (s) */
const PUFF = 0.5;

interface View { x0: number; x1: number; y0: number; y1: number }
type Ctx = CanvasRenderingContext2D;

/** behind him: the doors. Between two rooms there is one, drawn at the first one's way out. The door he WANTS is lit: a warm glow, breathing, and
 *  an open orchid over it, so the way reads at once (the lead, 12-22); the one he came in by is plain stone */
/** the holds of a climb that is laid with them (lay.ts Climb.holds): orchids out of its bark, left and right, a hand's reach apart, softly lit from foot to top */
export function drawHolds(ctx: Ctx, v: { x: number; topY: number; bottomY?: number }, t: number): void {
  const foot = v.bottomY ?? v.topY + 300, tall = foot - v.topY;
  putWarm(ctx, v.x, foot - tall / 2, 0.55 + 0.1 * Math.sin(t * 2.1), 1.5, (tall + 90) / 128);
  const n = Math.max(2, Math.round((tall - 60) / 52));
  for (let k = 0; k < n; k++) {
    const y = foot - 44 - (k * (tall - 74)) / (n - 1), side = k % 2 ? 1 : -1;
    drawW5(ctx, k % 2 ? 'orchidPink2' : 'orchidPink', v.x + side * 20, y + 17, 40, { flip: side > 0, rot: side * 0.12 });
  }
}

/** THREE LOOKS, one meaning each, on every door (the lead, 12-22: a child tells them apart without words): NEXT is alight inside, the white bloom over it;
 *  DONE is shut, her lace across it and his petal over it; NOT YET stands open and dark. `next`: the room whose way out he wants, or, between rooms, whose way
 *  in; every room before it is done */
function nextRoom(run: W5Rooms): { room: number; inside: boolean } {
  if (run.crowd) return { room: run.crowd.room, inside: true };
  if (run.at >= 0) return { room: run.at, inside: true };
  const l = run.left.room;
  return { room: l < 0 ? 0 : run.tries[l].at(-1)?.end === 'made' ? l + 1 : l, inside: false };
}
function lit(ctx: Ctx, x: number, y: number, t: number): void {
  const breath = 0.5 + 0.5 * Math.sin(t * 2.1);
  putWarm(ctx, x, y - 44, 0.95, 0.62, 0.82);
  drawW5(ctx, 'orchidOpen', x, y - 92, 54 + 3 * breath, { rot: Math.sin(t * 1.4) * 0.05 });
}
function lace(ctx: Ctx, x: number, floor: number): void {
  const w = 25, top = floor - 86;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w, floor - 3);
  ctx.lineTo(x - w, top + w);
  ctx.arc(x, top + w, w, Math.PI, 0);
  ctx.lineTo(x + w, floor - 3);
  ctx.closePath();
  ctx.clip();
  drawW5(ctx, 'doily', x, floor + 8, 104);
  ctx.restore();
  drawPetal(ctx, 0.17, x, floor - 108, 26, 0.35, 1, 1);
}
export function drawRoomsBack(ctx: Ctx, run: W5Rooms, t: number, view: View): void {
  const vis = (x: number, y: number) => x > view.x0 - 120 && x < view.x1 + 120 && y > view.y0 - 20 && y < view.y1 + 200;
  const next = nextRoom(run);
  run.row.rooms.forEach((r, i) => {
    const done = i < next.room;
    const prev = run.row.rooms[i - 1], dir = r.out.x >= r.door.x ? 1 : -1;
    const shared = !!prev && Math.abs(prev.out.x - r.door.x) < 160 && Math.abs(prev.out.floor - r.door.floor) < 4;
    if (!shared && vis(r.door.x, r.door.floor)) {
      drawW5(ctx, ROOM_ART.in.piece, r.door.x, r.door.floor + ROOM_ART.in.sink, ROOM_ART.in.w);
      if (done || (i === next.room && next.inside)) lace(ctx, r.door.x, r.door.floor);
      else if (i === next.room) {
        putWarm(ctx, r.door.x, r.door.floor - 52, 0.9, 2.1, 2.0);
        drawW5(ctx, ROOM_ART.in.piece, r.door.x, r.door.floor + ROOM_ART.in.sink, ROOM_ART.in.w);
        if (i !== run.golden) lit(ctx, r.door.x, r.door.floor, t);
      }
      // (the door his picked orchid sends him back to wears it)
      if (i === run.golden) drawDare(ctx, 'goldBloom', r.door.x, r.door.floor - 106, { k: 1.05 + 0.04 * Math.sin(t * 2.1), rot: Math.sin(t * 1.4) * 0.05 });
    }
    const want = i === next.room && next.inside, breath = 0.5 + 0.5 * Math.sin(t * 2.1);
    if (r.out.up) {
      // (out by the top: no arch at a side; light comes down through the floor over him, the bloom in it)
      if (!want || !vis(r.out.x, r.out.floor)) return;
      putWarm(ctx, r.out.x, r.top + 26, 0.8 + 0.2 * breath, 1.5 + 0.1 * breath, 1.7);
      drawW5(ctx, 'orchidOpen', r.out.x, r.top + 40, 54 + 3 * breath, { rot: Math.sin(t * 1.4) * 0.05 });
      return;
    }
    const x = r.out.x + dir * DOOR_ON, y = r.out.floor;
    if (!vis(x, y)) return;
    if (want) putWarm(ctx, x, y - 52, 0.8 + 0.2 * breath, 2.1 + 0.12 * breath, 2.0);
    drawW5(ctx, ROOM_ART.out.piece, x, y + ROOM_ART.out.sink, ROOM_ART.out.w);
    if (!want) {
      if (done) lace(ctx, x, y);
      return;
    }
    // (its inside alight, and the bloom over it)
    lit(ctx, x, y, t);
  });
}

/** over him: the puff of petals where he missed, and a ring of sparks at the door he is back at */
export function drawRoomsFront(ctx: Ctx, run: W5Rooms, t: number): void {
  const m = run.missed;
  const u = m ? (t - m.t) / PUFF : 1;
  if (m && u >= 0 && u < 1 && !run.crowd) {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.4, d = 14 + 46 * (1 - (1 - u) * (1 - u));
      drawPetal(ctx, k * 0.17, m.x + Math.cos(a) * d, m.y - 36 + Math.sin(a) * d * 0.8 + 26 * u * u, 17, u * 5 + k, 1, 1 - u);
    }
    for (let k = 0; k < 3; k++) drawFx(ctx, `spark${(k * 2 + Math.floor(u * 6)) % 6}` as 'spark0', m.door.x + (k - 1) * 30, m.door.y - 44 - 26 * u, 28, { alpha: 1 - u });
  }
}

/** HIS OWN CHAIR, at the last table (lay.ts CrowdRow.seat): lilac, where every chair that wanted him was rose; how wide, and how far up its cushion he sits (px).
 *  `front`: its near arm and the cushion's edge again, over his feet */
export const OWN_CHAIR = { w: 92, up: 26, arm: 0.5 } as const;
export function drawOwnChair(ctx: Ctx, run: W5Rooms, front: boolean): void {
  const c = run.row.crowd;
  if (!c) return;
  if (!front) { drawW5(ctx, 'armchairLilac', c.seat, c.floor + 4, OWN_CHAIR.w); return; }
  const h = w5Height('armchairLilac', OWN_CHAIR.w);
  ctx.save();
  ctx.beginPath();
  ctx.rect(c.seat - OWN_CHAIR.w, c.floor + 4 - h * (1 - OWN_CHAIR.arm), OWN_CHAIR.w * 2, h);
  ctx.clip();
  drawW5(ctx, 'armchairLilac', c.seat, c.floor + 4, OWN_CHAIR.w);
  ctx.restore();
}

/** the others are clearly not there: seen through */
const SEEN_THROUGH = 0.42;
/** a miss falls on and fades for this long (s) */
const GONE = 1.1;
/** IT READS AS A MEMORY (the lead, 12-23): the picture dims to its edges, with her lace in its corners, while the room of his tries is shown */
export function drawMemory(ctx: Ctx, run: W5Rooms, view: View): void {
  const c = run.crowd;
  if (!c) return;
  const k = Math.min(1, c.t / 0.35), w = view.x1 - view.x0, h = view.y1 - view.y0, x = (view.x0 + view.x1) / 2, y = (view.y0 + view.y1) / 2;
  ctx.save();
  const g = ctx.createRadialGradient(0, 0, 0.36, 0, 0, 1.18);
  g.addColorStop(0, 'rgba(58,34,84,0)');
  g.addColorStop(0.55, 'rgba(58,34,84,0.42)');
  g.addColorStop(1, 'rgba(46,26,70,0.86)');
  ctx.globalAlpha *= k;
  ctx.translate(x, y);
  ctx.save();
  ctx.scale(w / 2, h / 2);
  ctx.fillStyle = g;
  ctx.fillRect(-1.1, -1.1, 2.2, 2.2);
  ctx.restore();
  const d = Math.min(w, h) * 0.62;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) drawW5(ctx, 'doily', (sx * w) / 2, (sy * h) / 2 + d / 2, d, { alpha: 0.4 });
  ctx.restore();
}

/** at least this many of him run beside him */
const THEM = 6;
/** the places of a try at which he is on his way (moving, or in the air) */
const moving = new WeakMap<Try, number[]>();
function movesOf(q: Try): number[] {
  let on = moving.get(q);
  if (!on) {
    on = Array.from({ length: q.doing.length - 1 }, (_, k) => k).filter((k) => q.doing[k] === DOING.air || Math.hypot(q.xy[2 * k + 2] - q.xy[2 * k], q.xy[2 * k + 3] - q.xy[2 * k + 1]) > 6);
    if (!on.length) on = [Math.max(0, q.doing.length - 2)];
    moving.set(q, on);
  }
  return on;
}

/** the crowd: every try beside him, faint, the lost ones tumbling away or nodding off (he himself, in full colour, is the engine's) */
export function drawCrowd(ctx: Ctx, run: W5Rooms, t: number): void {
  const c = run.crowd;
  if (!c) return;
  const r = run.row.rooms[c.room];
  // (LOOK AT THEM ALL: each lost try runs over and over, his waiting left out, and every one of him at another point of it, so all of them are in the air at once: run
  //  once, together, they fell one after another and were gone. A child misses his hardest room one to three times: each try is then seen at several of its moments, till
  //  there are THEM of him: the lead, 12-23)
  const n = Math.min(CROWD.most, c.others.length), each = n ? Math.max(1, Math.ceil(THEM / n)) : 0;
  for (let k = 0; k < n * each; k++) {
    const q = c.others[k % n], on = movesOf(q), run = on.length / TRY.rate, span = run + GONE * c.rate;
    const u = (c.t * c.rate + span * ((Math.floor(k / n) + ((k % n) * 0.618) % 1) / each)) % span, f = u * TRY.rate, m = Math.min(on.length - 1, Math.floor(f));
    ghost(ctx, q, u < run ? (on[m] + f - m) / TRY.rate : q.secs + u - run, c.rate, r.x0, r.top, t, k, Math.min(1, u / (0.25 * c.rate)));
  }
}

function ghost(ctx: Ctx, q: Try, at: number, rate: number, x0: number, y0: number, t: number, k: number, there: number): void {
  const a = tryAt(q, at);
  // (each a hair off the next, so two that ran alike are seen as two)
  let x = x0 + a.x + ((k * 7) % 5) - 2, y = y0 + a.y, rot = 0, alpha = SEEN_THROUGH * there, name: string;
  const over = a.over / Math.max(0.5, rate);
  if (a.over > 0 && q.end !== 'sit') {
    // (a miss: he goes on over, turning, arms and legs out, and fades)
    const w = q.doing.length - 1, vx = w > 0 ? (q.xy[2 * w] - q.xy[2 * w - 2]) : 0;
    x += vx * over * 3;
    y += -150 * over + 620 * over * over;
    rot = over * 7 * (vx < 0 ? -1 : 1);
    alpha *= Math.max(0, 1 - over / GONE);
    name = 'tumble';
  } else if (a.over > 0 || a.doing === DOING.sat) {
    // (sat: he nods, and stays)
    rot = Math.sin(t * 2.2 + k) * 0.06;
    name = 'blink';
  } else if (a.doing === DOING.hold) name = CLIMB_CYCLE[Math.floor(Math.abs(a.y) / 12) % CLIMB_CYCLE.length];
  else if (a.doing === DOING.air) name = a.vy < 0 ? 'rise' : 'fall_a';
  else name = Math.abs(a.vx) > 20 ? RUN_CYCLE[Math.floor(at * 11 + k) % RUN_CYCLE.length] : 'idle';
  if (alpha <= 0.02) return;
  const s = stdStill(name) ?? stdStill('idle');
  if (!s) return;
  const f = s.f, scale = GHOST_K;
  const was = ctx.globalAlpha;
  ctx.save();
  ctx.translate(x, y - (name === 'tumble' ? 40 : 0));
  if (rot) ctx.rotate(rot);
  if (a.vx < -20) ctx.scale(-1, 1);
  ctx.globalAlpha = was * alpha;
  ctx.drawImage(stdSheet(s.img), f.x, f.y, f.w, f.h, -f.ax * scale, -(name === 'tumble' ? f.h / 2 : f.ay) * scale, f.w * scale, f.h * scale);
  ctx.restore();
}
