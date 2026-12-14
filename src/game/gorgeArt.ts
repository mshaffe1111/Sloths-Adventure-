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
 *   - 'mist'            THE WHITE MIST: white with alpha from its brightness, drawn 1100 x 320 world px, repeating across; dense at its
 *                       foot, and solid white is filled under it (the long white nothing)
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
let started = false;

/** load every piece (once a page) */
export function warmGorgeArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const [k, url] of Object.entries(URLS) as Array<[GorgePiece, string]>) {
    const img = new Image();
    img.onload = () => { pics[k] = img; };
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
