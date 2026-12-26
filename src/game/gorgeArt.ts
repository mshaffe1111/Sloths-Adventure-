/**
 * gorgeArt — 4-1's painted gorge (ENG-41A; the lead's Hugging Face cut, reference/art/hf41/cut, sizes.json there; catalog rows w4-41#*):
 *   - 'face'            THE GORGE FACE: opaque cliff rock with crack lines, a tile drawn 512 x 1024 world px that repeats across AND down
 *                       (its ends cross-faded into each other). ONE take: the second (gorge-face-b) does not meet this one at its
 *                       edges, and a checker of the two showed a straight seam at every join (ENG-41A's still 1-ground, 487a882f3);
 *                       it is parked in the catalog
 *   - 'lip'             THE CUT LEDGE's LIP: the broken ledge seen from the side, drawn 738 x 140 world px, its break at the RIGHT and its
 *                       dark underside the creep's ceiling; mirrored for a break at the left
 *   - 'root'            THE LIP's ROOT CAP (the lead's knot-s37, 12-14; sizes.json "lip-root"): a chunky slate rock knuckle drawn 153 x 150
 *                       world px (the lip's depth) over a lip's ROOT end where no rock face holds it (lipRootCaps), its CENTRE on the end,
 *                       LIP_CAP.mid under the lip's top: its top ~5 over the lip's grass, part of the ledge; art only (no solid, no walk
 *                       surface, no hit box)
 *   - 'mist'            THE WHITE MIST: white with alpha from its brightness, drawn 1100 x 320 world px, repeating across; dense in its
 *                       body with a soft fade at its foot; solid white is filled under it from its last dense row, in that row's own
 *                       white, read from the picture (mistFootOf; ENG-W4 1b: the long white nothing)
 * Each is drawn from its own picture at its world size (never a shape, never a tint). A piece that fails to load stays undrawn. Pure of
 * stages: what is drawn where is the stage's data (direct/lay.ts Beat.face, Beat.lips, Beat.mist; pieces/gorgePiece.ts).
 */
const U = (n: string) => new URL(`../assets/w4-41/${n}`, import.meta.url).href;

export type GorgePiece = 'face' | 'lip' | 'mist' | 'root';
/** each piece's drawn size (world px: sizes.json "world") */
export const GORGE_ART: Record<GorgePiece, { w: number; h: number }> = {
  face: { w: 512, h: 1024 }, lip: { w: 738, h: 140 }, mist: { w: 1100, h: 320 }, root: { w: 153, h: 150 },
};
const URLS: Record<GorgePiece, string> = { face: U('gorge-face.webp'), lip: U('ledge-lip.webp'), mist: U('mist-band.webp'), root: U('lip-root.webp') };
const pics: Partial<Record<GorgePiece, HTMLImageElement>> = {};
const started = new Set<GorgePiece>();

/** where the mist band is solid, read from its own picture (ENG-W4 1b): `y` the band's lowest DENSE row (world px from its top: every
 *  row above it down from the dense body is opaque white, the rows under it the band's soft fade-out foot), and `colour` that row's own
 *  white. The fill under the band starts there, in that colour, so the band's fade is drawn over the fill: no rock between, no edge */
export interface MistFoot { y: number; colour: string }
/** a row is dense when its mean alpha is at least this share of opaque (the band's body reads 0.98-1.0; its fade drops fast below it) */
export const MIST_DENSE = 0.98;
/** the band's dense foot from its pixels (RGBA rows, `w` x `h`), drawn `drawnH` world px tall: the lowest row of the run of dense rows
 *  that holds the most of them (the body), and that row's alpha-weighted colour. Null when no row is dense */
export function mistFootOf(px: Uint8ClampedArray, w: number, h: number, drawnH: number): MistFoot | null {
  const dense: boolean[] = [];
  for (let y = 0; y < h; y++) {
    let a = 0;
    for (let x = 0; x < w; x++) a += px[(y * w + x) * 4 + 3];
    dense.push(a / w >= MIST_DENSE * 255);
  }
  let best: [number, number] | null = null;
  for (let y = 0; y < h; ) {
    if (!dense[y]) { y++; continue; }
    let e = y;
    while (e + 1 < h && dense[e + 1]) e++;
    if (!best || e - y > best[1] - best[0]) best = [y, e];
    y = e + 1;
  }
  if (!best) return null;
  const row = best[1];
  let r = 0, g = 0, b = 0, a = 0;
  for (let x = 0; x < w; x++) {
    const i = (row * w + x) * 4, k = px[i + 3];
    r += px[i] * k; g += px[i + 1] * k; b += px[i + 2] * k; a += k;
  }
  const hex = (v: number) => Math.round(v / a).toString(16).padStart(2, '0');
  return { y: ((row + 1) * drawnH) / h, colour: `#${hex(r)}${hex(g)}${hex(b)}` };
}
let mistFoot: MistFoot | null = null;
/** the mist band's dense foot once its picture has loaded and been read, else null */
export function gorgeMistFoot(): MistFoot | null {
  return mistFoot;
}
const readMistFoot = (img: HTMLImageElement): void => {
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const cx = c.getContext('2d', { willReadFrequently: true });
    if (!cx) return;
    cx.drawImage(img, 0, 0);
    mistFoot = mistFootOf(cx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, GORGE_ART.mist.h);
  } catch { /* unreadable: the band draws alone, with no fill under it */ }
};

/** load every piece, or only those named (a turning spire's foot stands in the mist alone: spire/spireFoot.ts); each once a page */
export function warmGorgeArt(only?: readonly GorgePiece[]): void {
  if (typeof Image === 'undefined') return;
  for (const [k, url] of Object.entries(URLS) as Array<[GorgePiece, string]>) {
    if (started.has(k) || (only && !only.includes(k))) continue;
    started.add(k);
    const img = new Image();
    img.onload = () => {
      // (the mist's dense foot is read once, before it is drawn: the fill waits for it)
      if (k === 'mist') readMistFoot(img);
      pics[k] = img;
    };
    img.src = url;
  }
}

/** a piece's picture once it has loaded, else null */
export function gorgePic(k: GorgePiece): HTMLImageElement | null {
  return pics[k] ?? null;
}

/**
 * THE LIP's ROOT CAP (ENG-CAM39 job 13; the lead's painting, sizes.json "lip-root", corrected 12-14 d35ad1675: "scaled to the lip's 140
 * depth (150 tall); its CENTRE on the root's end, ~70 below the lip's top": its top ~5 over the lip's grass, never a column on it). A lip is painted with its ROOT end against rock. Where no rock face holds that end, the root shows as a straight cut and a
 * dark block (4-1's back-to-back lips over the cut ledge and its shelters, each pair on a 60 px root block level with the lip): the cap
 * closes it. A root is HELD BY A FACE when one solid at it (within LIP_ROOT.across) covers the lip's whole depth (from at most
 * LIP_ROOT.top under its top to its foot) and runs on at least `back` px past the end on the root's own side: rock the cap would only
 * repeat (the claw toy's rock mass: 168 and 186 px past). Back-to-back lips whose roots meet get ONE cap over the joint. Pure: what the
 * level already lays decides it, nothing new is laid; drawn art only (pieces/gorgePiece.ts 'world', after the lips)
 */
/** a lip's ROOT END (the end away from its break) sits in rock: a solid within this far of it across, standing from at most `top` px
 *  under the lip's top to at least `foot` px over its underside (the lead, 12-12: "the level line lays each lip with its root end against
 *  rock at its height", never floating in air; direct/lay.ts gorgeFaults) */
export const LIP_ROOT = { across: 12, top: 24, foot: 24 } as const;
export const LIP_CAP = { mid: 70, back: GORGE_ART.root.w / 2, joint: 8 } as const;
export interface LipCap { x: number; y: number; flip: boolean }
export function lipRootCaps(lips: ReadonlyArray<{ x: number; y: number; w?: number; flip?: boolean }>, platforms: ReadonlyArray<{ x: number; y: number; width: number; height: number; type?: string; broken?: boolean }>): LipCap[] {
  const out: LipCap[] = [];
  for (const l of lips) {
    const W = Math.min(GORGE_ART.lip.w, l.w ?? GORGE_ART.lip.w);
    // (its break is at the picture's right: the root end is its left, or its right when mirrored; the rock it comes out of lies beyond)
    const root = l.flip ? l.x + W : l.x;
    const out1 = l.flip ? 1 : -1;
    const faced = platforms.some((p) => !p.broken && p.type !== 'fragile' && root >= p.x - LIP_ROOT.across && root <= p.x + p.width + LIP_ROOT.across
      && p.y <= l.y + LIP_ROOT.top && p.y + p.height >= l.y + GORGE_ART.lip.h
      && (out1 > 0 ? p.x + p.width - root : root - p.x) >= LIP_CAP.back);
    if (faced) continue;
    // (a joint: back-to-back lips whose roots meet share one cap)
    if (out.some((c) => Math.abs(c.x - root) <= LIP_CAP.joint && Math.abs(c.y - l.y) <= LIP_CAP.joint)) continue;
    out.push({ x: root, y: l.y, flip: !!l.flip });
  }
  return out;
}

/**
 * THE MIST BAND's SOFT ENDS (ENG-CAM39 job 13b; DIRECT-41's 11c still: the creep's band started at a hard straight vertical line). The
 * band is drawn in front of everything, so nothing covers its ends. Its middle and the white under it stay exactly as they are over the
 * pit (no fade where he can fall); past each end it CONTINUES over the rock for MIST_END.reach world px, its own painted columns going on
 * as the tiling would, and fades out along an uneven edge: in each row the fade runs out at its own distance (MIST_END.min..1 of the
 * reach, a smooth noise down the band), so no column is a straight line. The fill under the band fades the same way.
 *   mistEndAlpha(dx, y): the share of the band kept `dx` world px past an end, in row `y` (world px from the band's top): 1 at the end,
 *   falling smoothly (smoothstep) to 0 where that row's fade runs out
 */
export const MIST_END = { reach: 180, min: 0.45 } as const;
/** where row `y`'s fade runs out (world px past the end): smooth, uneven, the same on every draw */
export function mistEndRun(y: number): number {
  const n = 0.5 + 0.25 * Math.sin(y * 0.021 + 0.7) + 0.15 * Math.sin(y * 0.047 + 2.1) + 0.08 * Math.sin(y * 0.083 + 4.4);
  return MIST_END.reach * (MIST_END.min + (1 - MIST_END.min) * Math.max(0, Math.min(1, n)));
}
export function mistEndAlpha(dx: number, y: number): number {
  if (dx <= 0) return 1;
  const t = Math.min(1, dx / mistEndRun(y));
  return 1 - t * t * (3 - 2 * t);
}

/** the lip's painted underside fades out above its picture's bottom edge (ENG-CAM39 job 14): the painting's dark wedge reached the
 *  bottom row (548 of 1476 columns opaque there), so the lip ended in a ruler line. In each column the fade runs its own distance up from
 *  the bottom, LIP_FOOT.min..1 of LIP_FOOT.reach world px, smooth along the lip: a torn, soft edge, never a straight one. Only the
 *  underside: the shelf's top, where he stands, is LIP_FOOT.reach and more above it */
export const LIP_FOOT = { reach: 46, min: 0.45 } as const;
export function lipFootRun(x: number): number {
  const n = 0.5 + 0.25 * Math.sin(x * 0.019 + 1.3) + 0.15 * Math.sin(x * 0.043 + 0.4) + 0.08 * Math.sin(x * 0.091 + 2.7);
  return LIP_FOOT.reach * (LIP_FOOT.min + (1 - LIP_FOOT.min) * Math.max(0, Math.min(1, n)));
}
/** how much of the lip's paint stays `dy` world px up from its bottom edge at `x` world px along the picture: 0 at the edge, whole at the run */
export function lipFootAlpha(dy: number, x: number): number {
  const t = Math.max(0, Math.min(1, dy / lipFootRun(x)));
  return t * t * (3 - 2 * t);
}
/** a lip's underside fades out toward its ROOT END too (ENG-CAM39 job 14b): a lip is cropped at its root end (gorgePiece: the right W of
 *  the picture), and under its cap that crop showed as a straight VERTICAL line where the dark underside began (two lips back to back at a
 *  joint showed two different parts of the picture meeting there). In the underside's rows (LIP_ROOT_END.from down, phased in over `ramp`)
 *  each row fades out over its own run toward the root end, LIP_ROOT_END.min..1 of `reach` world px, smooth down the lip: the 13b edge.
 *  The rows above (the lip's face and top, under the cap's rock) are as painted */
export const LIP_ROOT_END = { reach: 70, min: 0.45, from: 56, ramp: 30 } as const;
export function lipRootRun(y: number): number {
  const n = 0.5 + 0.25 * Math.sin(y * 0.11 + 0.9) + 0.15 * Math.sin(y * 0.23 + 2.2) + 0.08 * Math.sin(y * 0.41 + 0.3);
  return LIP_ROOT_END.reach * (LIP_ROOT_END.min + (1 - LIP_ROOT_END.min) * Math.max(0, Math.min(1, n)));
}
/** how much of the lip's paint stays `dx` world px from its root end in row `y` (world px down from its top): whole above the underside */
export function lipRootAlpha(dx: number, y: number): number {
  const s = (v: number) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); };
  const w = s((y - LIP_ROOT_END.from) / LIP_ROOT_END.ramp);
  return 1 - w * (1 - s(dx / lipRootRun(y)));
}
const lipBaked = new Map<number, HTMLCanvasElement | null>();
/** a lip `W` world px wide, its picture cropped as gorgePiece crops it (the right W of it, the break kept), with its underside faded up
 *  from the bottom edge (lipFootAlpha) and toward its root end (lipRootAlpha); baked once per width at the picture's own scale. Null until
 *  the picture has loaded or where its pixels cannot be read (the lip is drawn as painted there) */
export function lipFaded(W: number = GORGE_ART.lip.w): HTMLCanvasElement | null {
  const key = Math.round(W * 100);
  if (lipBaked.has(key)) return lipBaked.get(key)!;
  const pic = pics.lip;
  if (!pic || typeof document === 'undefined') return null;
  const L = GORGE_ART.lip, pw = pic.naturalWidth, ph = pic.naturalHeight;
  const sw = Math.max(1, Math.round((pw * Math.min(W, L.w)) / L.w)), sx = pw - sw;
  const c = document.createElement('canvas');
  c.width = sw; c.height = ph;
  const g = c.getContext('2d');
  if (!g) { lipBaked.set(key, null); return null; }
  g.drawImage(pic, sx, 0, sw, ph, 0, 0, sw, ph);
  try {
    const img = g.getImageData(0, 0, sw, ph), d = img.data;
    const k = L.w / pw;
    const from = Math.floor(Math.min(ph * (1 - LIP_FOOT.reach / L.h), LIP_ROOT_END.from / (L.h / ph)));
    for (let py = Math.max(0, from); py < ph; py++) {
      const y = ((py + 0.5) * L.h) / ph, dy = L.h - y;
      for (let px = 0; px < sw; px++) {
        const i = (py * sw + px) * 4 + 3;
        // (along the whole picture for the foot's run, so a lip's edge is the same at any width; from the root end for the root's)
        d[i] = Math.round(d[i] * lipFootAlpha(dy, (sx + px + 0.5) * k) * lipRootAlpha((px + 0.5) * k, y));
      }
    }
    g.putImageData(img, 0, 0);
  } catch {
    lipBaked.set(key, null);
    return null;
  }
  lipBaked.set(key, c);
  return c;
}

/** a baked end: the band's own columns from `col` (picture px, wrapping) for MIST_END.reach over the fill under its foot, faded by
 *  mistEndAlpha; or the fill's colour (the rows under the band) */
const mistEnds = new Map<string, HTMLCanvasElement | null>();
/** px per world px the ends are baked at */
const END_K = 2;
export function mistEnd(kind: 'band' | 'fill', side: -1 | 1, col: number): HTMLCanvasElement | null {
  const key = `${kind}:${side}:${col}`;
  if (mistEnds.has(key)) return mistEnds.get(key)!;
  const pic = pics.mist, foot = mistFoot;
  if (!pic || typeof document === 'undefined' || (kind === 'fill' && !foot)) return null;
  const M = GORGE_ART.mist, R = MIST_END.reach;
  const c = document.createElement('canvas');
  c.width = Math.round(R * END_K);
  c.height = Math.round(M.h * END_K);
  const g = c.getContext('2d');
  if (!g) { mistEnds.set(key, null); return null; }
  if (kind === 'band') {
    // (its columns on past the end, as the tiling would draw them: right of the band from `col`, left of it up to `col`, wrapping)
    const pw = pic.naturalWidth, k = pw / M.w, span = R * k;
    const start = side > 0 ? col : col - span;
    for (let x = Math.floor(start / pw) * pw; x < start + span; x += pw) {
      const s0 = Math.max(start, x), s1 = Math.min(start + span, x + pw);
      if (s1 > s0) g.drawImage(pic, s0 - x, 0, s1 - s0, pic.naturalHeight, ((s0 - start) / k) * END_K, 0, ((s1 - s0) / k) * END_K, c.height);
    }
    // (the fill under its soft foot, baked in UNDER the band before the fade, as the middle has it: drawn as two faded layers, the band's
    //  foot over the fill's faded end, the rows where both lay came out denser than either, a light strip over the rock: job 14)
    if (foot) {
      g.globalCompositeOperation = 'destination-over';
      g.fillStyle = foot.colour;
      g.fillRect(0, Math.floor(foot.y * END_K), c.width, c.height - Math.floor(foot.y * END_K));
      g.globalCompositeOperation = 'source-over';
    }
  } else {
    g.fillStyle = foot!.colour;
    g.fillRect(0, 0, c.width, c.height);
  }
  // (the fade: each row kept by mistEndAlpha, from the band's end outward; a canvas whose pixels cannot be read draws no end)
  try {
    const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
    for (let py = 0; py < c.height; py++) {
      const y = py / END_K;
      for (let px = 0; px < c.width; px++) {
        const dx = (side > 0 ? px + 0.5 : c.width - px - 0.5) / END_K;
        d[(py * c.width + px) * 4 + 3] = Math.round(d[(py * c.width + px) * 4 + 3] * mistEndAlpha(dx, y));
      }
    }
    g.putImageData(img, 0, 0);
  } catch {
    mistEnds.set(key, null);
    return null;
  }
  mistEnds.set(key, c);
  return c;
}
