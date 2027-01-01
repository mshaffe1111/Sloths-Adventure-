/** The knife that cuts the title's name into its log (moved here from CarvedLogo.tsx, 1-1-2027: it runs once, in name.mjs, and no longer on every phone) */
import { GROOVE, TITLE_LINES, fitRows, planCarve } from '../../../src/front/carvePlan.ts';
import { nameRows } from '../../../src/front/name.ts';

/** a steady shake per letter (the same every frame) */
const wob = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

/**
 * One letter chisel-cut into the bark (in the letter's own space, units of `u`): each stroke a wide V-groove, its two walls meeting at
 * a dark floor (the wall facing the light lit, the other in shadow), the ends cut in a wedge the way a knife goes in and comes out,
 * the edges a little rough; the bark's lip catching the light along the lower edge; and the gold glow living down in the floor.
 * `open`: the knife is still in the last stroke (its leading end is the knife's wedge).
 */
function chisel(g: CanvasRenderingContext2D, strokes: number[][], u: number, wg: number, glow: number, seed: number, dpr: number, scratch: HTMLCanvasElement, open: boolean) {
  if (!strokes.length) return;
  const m = wg + 3;
  const bw = 4 * u + m * 2, bh = 6 * u + m * 2;
  const pw = Math.ceil(bw * dpr), ph = Math.ceil(bh * dpr);
  if (scratch.width < pw || scratch.height < ph) {
    scratch.width = Math.max(scratch.width, pw);
    scratch.height = Math.max(scratch.height, ph);
  }
  // the strokes in this letter's pixels, roughed up a touch (the same every frame)
  const pts = strokes.map((st, si) => {
    const out: number[] = [];
    for (let k = 0; k < st.length; k += 2) {
      const j = wob(seed * 13 + si * 5 + k, 7) * wg * 0.06;
      out.push(m + st[k] * u + j, m + st[k + 1] * u - j * 0.7);
    }
    return out;
  });
  const lines = (c: CanvasRenderingContext2D, dx = 0, dy = 0) => {
    c.beginPath();
    for (const p of pts) {
      if (p.length < 4) continue;
      c.moveTo(p[0] + dx, p[1] + dy);
      for (let k = 2; k < p.length; k += 2) c.lineTo(p[k] + dx, p[k + 1] + dy);
    }
  };
  const wedges = (c: CanvasRenderingContext2D, dx = 0, dy = 0) => {
    c.beginPath();
    pts.forEach((p, pi) => {
      if (p.length < 4) return;
      const ends: Array<[number, number, number, number]> = [[p[0], p[1], p[0] - p[2], p[1] - p[3]]];
      const n = p.length;
      ends.push([p[n - 2], p[n - 1], p[n - 2] - p[n - 4], p[n - 1] - p[n - 3]]);
      ends.forEach(([x, y, vx, vy], ei) => {
        const l = Math.hypot(vx, vy) || 1;
        const ux = vx / l, uy = vy / l;
        // (the knife's own end, still moving, is a sharper, longer wedge)
        const reach = wg * (open && pi === pts.length - 1 && ei === 1 ? 0.7 : 0.5);
        c.moveTo(x + dx - uy * wg * 0.5, y + dy + ux * wg * 0.5);
        c.lineTo(x + dx + ux * reach, y + dy + uy * reach);
        c.lineTo(x + dx + uy * wg * 0.5, y + dy - ux * wg * 0.5);
        c.closePath();
      });
    });
  };
  // the bark's lip: light along the lower edge of the cut, a little shade along the upper
  g.save();
  g.translate(-m, -m);
  g.lineJoin = 'round';
  g.lineCap = 'butt';
  g.lineWidth = wg * 1.14;
  g.strokeStyle = 'rgba(255, 228, 180, .34)';
  lines(g, wg * 0.08, wg * 0.13);
  g.stroke();
  g.fillStyle = 'rgba(255, 228, 180, .34)';
  wedges(g, wg * 0.08, wg * 0.13);
  g.fill();
  g.strokeStyle = 'rgba(20, 8, 2, .3)';
  g.lineWidth = wg * 1.1;
  lines(g, -wg * 0.05, -wg * 0.08);
  g.stroke();
  g.restore();
  // the groove itself, made on its own (its walls and floor are painted only inside it)
  const s = scratch.getContext('2d')!;
  s.setTransform(1, 0, 0, 1, 0, 0);
  // (the whole scratch, not just this letter's box: a bigger letter's leftovers past the box edge bleed in when it is drawn scaled)
  s.clearRect(0, 0, scratch.width, scratch.height);
  s.setTransform(dpr, 0, 0, dpr, 0, 0);
  s.globalCompositeOperation = 'source-over';
  s.lineJoin = 'round';
  s.lineCap = 'butt';
  s.lineWidth = wg;
  s.strokeStyle = '#3b1d0c';
  s.fillStyle = '#3b1d0c';
  lines(s);
  s.stroke();
  wedges(s);
  s.fill();
  s.globalCompositeOperation = 'source-atop';
  // the wall that faces the light (up and to the left): the lower right half of every groove
  s.strokeStyle = '#a5703f';
  s.fillStyle = '#a5703f';
  s.lineWidth = wg * 0.78;
  lines(s, wg * 0.24, wg * 0.32);
  s.stroke();
  wedges(s, wg * 0.24, wg * 0.32);
  s.fill();
  // fresh-cut wood just under the lit edge
  s.strokeStyle = 'rgba(232, 190, 130, .55)';
  s.lineWidth = wg * 0.16;
  lines(s, wg * 0.36, wg * 0.44);
  s.stroke();
  // the floor: a dark line where the walls meet, filling with gold
  const gl = Math.min(1, glow);
  const floor = [Math.round(22 + 233 * gl), Math.round(10 + 190 * gl), Math.round(4 + 80 * gl)];
  s.strokeStyle = `rgb(${floor[0]},${floor[1]},${floor[2]})`;
  s.lineCap = 'round';
  s.lineWidth = wg * (0.12 + 0.1 * gl);
  if (glow > 0) {
    s.shadowColor = `rgba(255, 190, 60, ${0.9 * gl})`;
    s.shadowBlur = wg * 0.45 * dpr * Math.min(1.3, glow);
  }
  lines(s);
  s.stroke();
  s.shadowBlur = 0;
  if (glow > 0.3) {
    s.strokeStyle = `rgba(255, 246, 205, ${0.85 * Math.min(1, glow - 0.3)})`;
    s.lineWidth = wg * 0.07;
    lines(s);
    s.stroke();
  }
  s.globalCompositeOperation = 'source-over';
  g.drawImage(scratch, 0, 0, pw, ph, -m, -m, pw / dpr, ph / dpr);
  // the warm light from the groove on the bark round it
  if (glow > 0) {
    g.save();
    g.translate(-m, -m);
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(255, 170, 50, ${0.1 * Math.min(1.3, glow)})`;
    g.lineWidth = wg * 0.5;
    g.lineCap = 'round';
    g.shadowColor = 'rgba(255, 170, 50, .6)';
    g.shadowBlur = wg * 1.2 * dpr;
    lines(g);
    g.stroke();
    g.restore();
  }
}


export function bake(cv: HTMLCanvasElement, W: number): string {
  cv.width = W; cv.height = W / 2;
  const g = cv.getContext('2d')!, scratch = document.createElement('canvas'), plan = planCarve(TITLE_LINES), { rows, cx } = nameRows(plan, W);
  plan.letters.forEach((l, i) => {
    const row = rows[l.line], u = row.h / 6;
    g.save(); g.translate(cx - (row.w * u) / 2 + l.x0 * u, row.y + wob(i, 3) * row.h * 0.04); g.rotate(wob(i, 5) * 0.045);
    chisel(g, l.strokes, u, row.h * GROOVE[l.line], l.line === 0 ? 1 : 0.7, i, 1, scratch, false); g.restore();
  });
  return cv.toDataURL('image/png');
}
