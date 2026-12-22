/**
 * w5RoomsLook — how the one-screen rooms look (ENG-W5H; rules and run: w5Rooms.ts): a door in and a door out, the puff where he missed and at
 * the door he is back at, and the crowd of all his tries. ONE lookup for the painted door (ROOM_ART): the World 5 stone arch STANDS IN for
 * the painted room door (OWED).
 */
import { drawFx } from './bossFx.ts';
import { drawPetal } from './petalSprites.ts';
import { stdStill, RUN_CYCLE, CLIMB_CYCLE } from './heroStandard.ts';
import { stdSheet } from './heroSprite.ts';
import { drawW5, type W5Piece } from './w5Art.ts';
import { CROWD, DOING, tryAt, type Try, type W5Rooms } from './w5Rooms.ts';

/** the painted door: which piece, how wide, how far its foot is drawn into the floor (px) */
export const ROOM_ART: Readonly<Record<'in' | 'out', { piece: W5Piece; w: number; sink: number }>> = {
  in: { piece: 'arch2', w: 104, sink: 5 },
  out: { piece: 'arch', w: 104, sink: 5 },
};
/** the sheet's px to the game's (he stands 89 tall) */
const GHOST_K = 89 / 205;
/** the puff of a miss: how long (s) */
const PUFF = 0.5;

interface View { x0: number; x1: number; y0: number; y1: number }
type Ctx = CanvasRenderingContext2D;

/** behind him: each room's doors */
export function drawRoomsBack(ctx: Ctx, run: W5Rooms, view: View): void {
  const vis = (x: number, y: number) => x > view.x0 - 80 && x < view.x1 + 80 && y > view.y0 - 20 && y < view.y1 + 160;
  run.row.rooms.forEach((r, i) => {
    if (vis(r.door.x, r.door.floor)) drawW5(ctx, ROOM_ART.in.piece, r.door.x, r.door.floor + ROOM_ART.in.sink, ROOM_ART.in.w);
    // (a door out that is the next room's door in is drawn once)
    const next = run.row.rooms[i + 1];
    if (next && Math.abs(next.door.x - r.out.x) < 110 && Math.abs(next.door.floor - r.out.floor) < 4) return;
    if (vis(r.out.x, r.out.floor)) drawW5(ctx, ROOM_ART.out.piece, r.out.x, r.out.floor + ROOM_ART.out.sink, ROOM_ART.out.w);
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

/** the crowd: every try beside him, faint, the lost ones tumbling away or nodding off (he himself, in full colour, is the engine's) */
export function drawCrowd(ctx: Ctx, run: W5Rooms, t: number): void {
  const c = run.crowd;
  if (!c) return;
  const r = run.row.rooms[c.room];
  c.others.slice(0, CROWD.most).forEach((q, k) => ghost(ctx, q, c.t * c.rate, c.rate, r.x0, r.top, t, k));
}

function ghost(ctx: Ctx, q: Try, at: number, rate: number, x0: number, y0: number, t: number, k: number): void {
  const a = tryAt(q, at);
  // (each a hair off the next, so two that ran alike are seen as two)
  let x = x0 + a.x + ((k * 7) % 5) - 2, y = y0 + a.y, rot = 0, alpha = 0.62, name: string;
  const over = a.over / Math.max(0.5, rate);
  if (a.over > 0 && q.end !== 'sit') {
    // (a miss: he goes on over, turning, arms and legs out, and fades)
    const w = q.doing.length - 1, vx = w > 0 ? (q.xy[2 * w] - q.xy[2 * w - 2]) : 0;
    x += vx * over * 3;
    y += -150 * over + 620 * over * over;
    rot = over * 7 * (vx < 0 ? -1 : 1);
    alpha *= Math.max(0, 1 - over / 1.1);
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
