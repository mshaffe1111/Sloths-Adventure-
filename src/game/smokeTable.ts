/**
 * smokeTable — A TABLE FOR TWO, OF SMOKE (ENG-STEPFOOT; pieces/bentTreePiece.ts, BentTreeRow.still): whoever sleeps up here dreams of a visitor, and in the dream there are cups. A small chair, a
 * very large one, two cups. The one of smoke sits on the small chair. It looks round and sees HIM; it gets up, gives him its chair, and pushes the cup over: the visitor it was dreamt for has
 * come. He can do nothing for it and lose nothing by it; the next breath blows it all away. Not a word. (9-9's real table is the same one, without the cups.) Gray only so far.
 */
import { bentPainted, paintSmoke, paintSmokeThing } from './bentPaint.ts'; // (ART-W6)
type C = CanvasRenderingContext2D;
const ease = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** when (s from his coming): it is there; it looks round; it gets up; the cup */
export const TEA = { comes: 0.3, looks: 0.35, rises: 0.6, stands: 1.05, cup: 1.1, done: 1.5, blown: 1.3, /** he climbs down to the chair he is given (SEAT: that chair, from the table's middle; its seat's height); and it has him for this long at the least */ sits: 1.25, /** ... but only once nothing has touched the glass for this long */ free: 0.5, stays: 0.9, /** up on his tree again, and nobody touches a thing, this long after: down once more */ asks: 2.7 } as const;
export const SEAT = { x: -104, up: 40 } as const;
/** `x`, `y`: the floor under the table's middle; `t`: since he came; `gone`: since the breath came back (minus: not yet) */
export function drawSmokeTable(c: C, x: number, y: number, t: number, gone: number, /** the one of smoke is on its way here still: its chair is empty */ empty = false, /** since he sat down on the small chair: then it takes the big one (minus: he has not) */ seat = -1): void {
  const g = gone < 0 ? 0 : gone / TEA.blown;
  if (g >= 1) return;
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
  // (each thing goes by itself, to the left and up, and thins)
  const part = (i: number, draw: () => void) => { const k = Math.max(0, g * 1.35 - i * 0.05); c.save(); c.globalAlpha = 0.8 * ease(t / TEA.comes) * Math.max(0, 1 - k * 1.1); c.translate(-330 * k * k - 40 * k, -90 * k * k + Math.sin(k * 9 + i) * 14 * k); c.rotate(-0.5 * k * k); c.scale(1 + 0.9 * k, 1 + 0.3 * k); c.fillStyle = c.strokeStyle = '#ffffff'; draw(); c.restore(); };
  const steam = (at: number, top: number, s: number, i: number) => { c.save(); c.globalAlpha *= 0.55; c.lineWidth = 3; for (const d of [-5, 4]) { const w = Math.sin(t * 2.4 + d + i) * 5; c.beginPath(); c.moveTo(at + d * s, -top - 22 * s); c.bezierCurveTo(at + d * s + w, -top - 32 * s, at + d * s - w, -top - 38 * s, at + d * s + w * 0.6, -top - 48 * s); c.stroke(); } c.restore(); };
  if (bentPainted()) {
    // (in paint, ART-W6: he behind his table; he sits and dreams, looks round, gets up, holds an arm out to the chair, and takes the big one)
    const up = ease((t - TEA.rises) / (TEA.stands - TEA.rises)), sat = ease((seat - 0.2) / 0.65), at = -104 + 116 * up + 128 * sat, foot = -40 + 6 * up - 34 * Math.sin(Math.PI * up) - 58 * sat - 44 * Math.sin(Math.PI * sat), br = Math.sin(t * 1.9);
    part(0, () => paintSmokeThing(c, 'big', 148, 0, 1, -1)); part(1, () => paintSmokeThing(c, 'chair', -104, 0));
    if (!empty) part(3, () => { c.globalAlpha = Math.min(1, c.globalAlpha * 1.2); c.translate(at, foot); c.scale(1 - 0.012 * br, 1 + 0.012 * br); if (sat >= 1) paintSmoke(c, 'sit', 0, 0, -1); else if (sat > 0) paintSmoke(c, 'fly', 0, 0, 1); else if (t < TEA.rises) paintSmoke(c, t < TEA.looks ? 'sit-shut' : 'sit', 0, 0, 1); else if (t < TEA.cup) paintSmoke(c, 'turn', 0, 0, 1); else paintSmoke(c, 'offer', 0, 0, -1); });
    part(2, () => paintSmokeThing(c, 'table', 10, -66)); part(4, () => { paintSmokeThing(c, 'cup', 56, -73, 1.5, 1); steam(56, 71, 1.5, 1); }); const his = -12 - 28 * ease((t - TEA.cup) / 0.5); part(5, () => { paintSmokeThing(c, 'cup', his, -73, 0.86, -1); steam(his, 71, 0.86, 2); });
    c.restore(); return;
  }
  const chair = (at: number, w: number, seat: number, back: number, way: 1 | -1) => { c.lineWidth = w * 0.17; c.beginPath(); c.moveTo(at - way * w / 2, -back); c.lineTo(at - way * w / 2, 0); c.moveTo(at - way * w / 2, -seat); c.lineTo(at + way * w / 2, -seat); c.lineTo(at + way * w / 2, 0); c.stroke(); };
  const cup = (at: number, top: number, s: number, i: number) => { c.beginPath(); c.moveTo(at - 11 * s, -top - 17 * s); c.lineTo(at + 11 * s, -top - 17 * s); c.quadraticCurveTo(at + 9 * s, -top, at, -top); c.quadraticCurveTo(at - 9 * s, -top, at - 11 * s, -top - 17 * s); c.fill(); c.lineWidth = 3 * s; c.beginPath(); c.arc(at + 13 * s, -top - 10 * s, 5 * s, -1.4, 1.6); c.stroke(); c.lineWidth = 2.5; for (const d of [-4, 4]) { const w = Math.sin(t * 2.4 + d + i) * 4; c.beginPath(); c.moveTo(at + d * s, -top - 22 * s); c.quadraticCurveTo(at + d * s + w, -top - 32 * s, at + d * s - w, -top - 42 * s); c.stroke(); } };
  part(0, () => chair(148, 92, 92, 236, -1));
  part(2, () => { c.lineWidth = 15; c.beginPath(); c.moveTo(-58, -66); c.lineTo(78, -66); c.stroke(); c.lineWidth = 13; c.beginPath(); c.moveTo(10, -60); c.lineTo(10, -4); c.stroke(); c.beginPath(); c.ellipse(10, -3, 32, 6, 0, 0, 7); c.fill(); });
  part(1, () => chair(-104, 50, 40, 104, 1));
  part(4, () => cup(56, 74, 1.7, 1));
  // (his cup, pushed over to the small chair's side)
  part(5, () => cup(-12 - 28 * ease((t - TEA.cup) / 0.5), 74, 0.95, 2));
  // the one of smoke: on the chair, looking at the table; it turns its head to him (up and to the left), gets up, stands behind the table and holds an arm out to the chair
  if (!empty) part(3, () => {
    const look = ease((t - TEA.looks) / 0.3), up = ease((t - TEA.rises) / (TEA.stands - TEA.rises)), sat = ease((seat - 0.2) / 0.65), at = -104 + 116 * up + 128 * sat, foot = -40 - 2 * up - 30 * Math.sin(Math.PI * up) - 52 * sat - 40 * Math.sin(Math.PI * sat), point = ease((t - TEA.cup) / 0.4) * (1 - sat);
    c.beginPath(); c.ellipse(at, foot - 34, 19, 27, 0, 0, 7); c.fill();
    // (legs: hanging off the chair, then under it)
    c.lineWidth = 9; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(at + d * 8, foot - 12); c.quadraticCurveTo(at + d * 9 + 24 * (1 - up) - 24 * sat, foot - 8, at + d * 10 + 26 * (1 - up) - 34 * sat, foot + 20 + 16 * up * (1 - sat) + 12 * sat); c.stroke(); }
    c.beginPath(); c.arc(at + 5 - 9 * look, foot - 70 - 3 * look, 18, 0, 7); c.fill();
    c.lineWidth = 9; c.beginPath(); c.moveTo(at - 12, foot - 48); c.quadraticCurveTo(at - 34 - 14 * point, foot - 30 - 26 * point, at - 26 - 62 * point, foot + 2 - 40 * point); c.stroke();
    c.beginPath(); c.moveTo(at + 12, foot - 48); c.quadraticCurveTo(at + 40 - 66 * sat, foot - 34, at + 40 - 84 * sat, foot - 4 - 16 * Math.sin(t * 3) * 0.2 - 10 * sat); c.stroke();
    // (two eyes, the only time it has any: shut a moment as it sees who is there)
    c.globalAlpha *= look; c.fillStyle = '#8a8a95'; const shut = t > TEA.looks + 0.45 && t < TEA.looks + 0.6 ? 0.15 : 1; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(at - 6 + d * 6, foot - 75, 2.6, 3.4 * shut, 0, 0, 7); c.fill(); }
  });
  c.restore();
}
/** the one of smoke on foot, a little ahead of him: `x`, `y` its feet, `run` 0..1, `up` in the air. It looks the way it goes: it has not seen him */
export function drawSmokeWalker(c: C, x: number, y: number, t: number, run: number, up: boolean, a: number): void {
  if (bentPainted()) { c.save(); c.globalAlpha = 0.85 * a; paintSmoke(c, up ? 'fly' : run > 0.2 ? 'run' : 'stand', x, y, 1, t); c.restore(); return; }
  c.save(); c.translate(x, y - (up ? 0 : Math.abs(Math.sin(t * 11)) * 6 * run)); c.globalAlpha = 0.8 * a; c.fillStyle = c.strokeStyle = '#ffffff'; c.lineCap = 'round';
  const s = Math.sin(t * 11) * run;
  c.beginPath(); c.ellipse(0, -44, 18, 26, 0.12 * run, 0, 7); c.fill(); c.beginPath(); c.arc(7, -80, 18, 0, 7); c.fill();
  c.lineWidth = 9; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 7, -22); c.lineTo(d * 7 + s * d * 13 + (up ? d * 8 : 0), up ? -8 : -2); c.stroke(); }
  // (arms too long: they trail behind it)
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-4, -58); c.quadraticCurveTo(-28 - 16 * run, -46 + d * 9, -34 - 40 * run, -16 + d * 12 + s * 8 * d - (up ? 34 : 0)); c.stroke(); }
  c.restore();
}
