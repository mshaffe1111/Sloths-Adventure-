/**
 * WHERE THE DARK IS EVEN (ENG-LIGHT, 12-23). The dark veil is one small picture stretched over the whole view, the dearest draw of a dark stage's frame; and four tenths of
 * it, between the lights, are one plain colour. Laid as plain rectangles those cost a sixth of the stretch. This says where they are: the view in a few level bands, and in
 * each the runs no light's hole reaches and no edge shade does. Nothing is looked up in the picture: a hole is an oval, and past it there is nothing of it.
 */
export interface Oval { x: number; y: number; rx: number; ry: number }
/** `bands`: how many over the view; `least`: a run shorter than this (px of the view) is not worth a draw of its own; `pad`: kept clear of every light's rim, for the stretch's smoothing */
export const EVEN = { bands: 20, least: 60, pad: 8 } as const;

const blocked: number[] = [];
/**
 * The even runs of the band y0..y1 of a view `vw` wide, as x0, x1, x0, x1, ... into `out` (emptied first). `ring`: the edge shade's clear circle, or null (no shade laid in it):
 * outside of it nothing is even.
 */
export function evenRuns(ovals: readonly Oval[], n: number, ring: { x: number; y: number; r: number } | null, vw: number, y0: number, y1: number, out: number[]): number[] {
  out.length = 0;
  let a = 0, b = vw;
  if (ring) {
    const d = Math.max(Math.abs(y0 - ring.y), Math.abs(y1 - ring.y)), r = ring.r - EVEN.pad;
    if (d >= r) return out;
    const c = Math.sqrt(r * r - d * d);
    a = Math.max(0, ring.x - c); b = Math.min(vw, ring.x + c);
  }
  blocked.length = 0;
  for (let i = 0; i < n; i++) {
    const o = ovals[i], rx = o.rx + EVEN.pad, ry = o.ry + EVEN.pad, d = o.y < y0 ? y0 - o.y : o.y > y1 ? o.y - y1 : 0;
    if (d >= ry) continue;
    const c = rx * Math.sqrt(1 - (d * d) / (ry * ry));
    let k = blocked.length; // (kept in order of where they begin: a handful, so each is slid into its place)
    blocked.push(0, 0);
    while (k > 0 && blocked[k - 2] > o.x - c) { blocked[k] = blocked[k - 2]; blocked[k + 1] = blocked[k - 1]; k -= 2; }
    blocked[k] = o.x - c; blocked[k + 1] = o.x + c;
  }
  for (let i = 0; i < blocked.length && a < b; i += 2) {
    const to = Math.min(b, blocked[i]);
    if (to - a >= EVEN.least) out.push(a, to);
    a = Math.max(a, blocked[i + 1]);
  }
  if (b - a >= EVEN.least) out.push(a, b);
  return out;
}
