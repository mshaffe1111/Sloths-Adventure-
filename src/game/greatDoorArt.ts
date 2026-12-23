/** greatDoorArt — the first door, code-drawn and gray: a great face in a wall and its toe, the toy's look until its paint (the same carving as the Golem's). */
import { DOOR, type GreatDoorLaid } from './greatDoor.ts';

const INK = '#26262b', EDGE = '#5b5b63', BODY = '#9a9aa2', TOP = '#c9c9cf', RAISED = '#b4b4bc', LIGHT = '#fffbe8', DARK = '#17171b';

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, open: number, at: { x: number; y: number }) {
  if (open <= 0.03) { ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + 11, x + r, y); ctx.stroke(); return; }
  const h = r * open;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, y, r + 5, h + 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.ellipse(x, y, r, h, 0, 0, Math.PI * 2); ctx.fill(); ctx.clip();
  // (it looks AT him)
  const ax = at.x - x, ay = at.y - y, far = Math.max(1, Math.hypot(ax, ay));
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + (ax / far) * r * 0.5, y + (ay / far) * r * 0.5, r * 0.36, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawGreatDoor(ctx: CanvasRenderingContext2D, l: GreatDoorLaid, q: { near: number; far: number; mouth: number; toe: number }, him: { x: number; y: number }, t: number, asleep: boolean) {
  const x = l.x - DOOR.w / 2, y = l.floor - DOOR.h, w = DOOR.w, F = l.floor, breath = asleep ? Math.sin(t * 1.5) * 1.6 : 0;
  // the wall it is carved in, a little wider than the face
  ctx.fillStyle = EDGE; ctx.fillRect(x, y, w, DOOR.h);
  ctx.fillStyle = BODY; ctx.fillRect(x + 4, y + 5, w - 8, DOOR.h - 5);
  ctx.fillStyle = TOP; ctx.fillRect(x, y, w, 8);
  // brow and cheeks: asleep they breathe
  ctx.fillStyle = RAISED;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(l.x + d * 84, y + 178 - breath, 27 + breath, 21 + breath, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = EDGE; ctx.fillRect(l.x - 100, y + 58 - breath, 200, 5);
  ctx.fillStyle = TOP; ctx.fillRect(l.x - 98, y + 38 - breath, 196, 22);
  ctx.fillStyle = RAISED; ctx.beginPath(); ctx.moveTo(l.x - 11, y + 66); ctx.lineTo(l.x + 11, y + 66); ctx.lineTo(l.x + 25, y + 158); ctx.lineTo(l.x - 25, y + 158); ctx.fill();
  eye(ctx, l.x - 62, y + 108, 31, q.near, him);
  eye(ctx, l.x + 62, y + 108, 31, q.far, him);
  // the mouth: a dark way in, a hand's breadth ajar as it sleeps; its lower jaw goes down into the floor
  const top = F - DOOR.mouth, jaw = top + 7 + (DOOR.mouth - DOOR.lip - 7) * q.mouth;
  ctx.fillStyle = INK; ctx.fillRect(x + 12, top - 6, w - 24, DOOR.mouth + 6);
  ctx.fillStyle = DARK; ctx.fillRect(x + 17, top, w - 34, DOOR.mouth);
  if (q.mouth > 0.02) { ctx.globalAlpha *= q.mouth; ctx.fillStyle = '#c9a646'; ctx.beginPath(); ctx.arc(l.x + 70, F - 62, 5, 0, Math.PI * 2); ctx.arc(l.x + 84, F - 50, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha /= q.mouth; }
  ctx.fillStyle = EDGE; ctx.fillRect(x + 17, jaw, w - 34, F - jaw);
  if (F - jaw > 10) { ctx.fillStyle = BODY; ctx.fillRect(x + 21, jaw + 5, w - 42, F - jaw - 5); ctx.fillStyle = TOP; ctx.fillRect(x + 17, jaw, w - 34, 7); }
  // its toe before the wall: one broad nail, and it gives
  const tx = l.toe - l.toeW / 2, ty = F - 9 + DOOR.gives * q.toe;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(tx, F + 3); ctx.quadraticCurveTo(tx + 2, ty - 1, tx + 18, ty - 1); ctx.lineTo(tx + l.toeW, ty - 1); ctx.lineTo(tx + l.toeW, F + 3); ctx.fill();
  ctx.fillStyle = TOP; ctx.beginPath(); ctx.moveTo(tx + 4, F + 1); ctx.quadraticCurveTo(tx + 5, ty + 2, tx + 19, ty + 2); ctx.lineTo(tx + l.toeW - 2, ty + 2); ctx.lineTo(tx + l.toeW - 2, F + 1); ctx.fill();
  ctx.fillStyle = RAISED; ctx.fillRect(tx + 12, ty + 3, 24, 3);
}
