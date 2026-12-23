/** 6-1 "The Root Maze" (DIRECT-61): GRAY DRAFT, for plan (a) only: floors, water, rings. No petals, words or dress yet */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

/** the water's top, one sea all through the level; heights below are px OVER it */
export const SEA = 1600;
const BED = SEA + 330;
const up = (u: number): number => SEA - u;
const ground = (x0: number, x1: number, u: number): Floor => ({ x0, x1, y: up(u), style: 'moss_stone' });
const bough = (x0: number, x1: number, u: number): Floor => ({ ...ground(x0, x1, u), thin: 24 });
const boards = (x0: number, x1: number, u: number): Floor => ({ ...bough(x0, x1, u), crumble: true });
const at = (x: number, u: number) => ({ x, floor: up(u) });
const bed = (x0: number, x1: number): Floor => ({ x0, x1, y: BED });

export function build61(s: Setting): DirectLayout {
  const easy = s === 'easy', g = easy ? 70 : 84;
  const gray = (x0: number, x1: number, roots?: Array<{ x0: number; x1: number; up: number }>) => ({ kind: 'gray' as const, x0, x1, y: SEA, bed: BED, ...(roots ? { roots } : {}) });
  const row = (x: number, n: number, w: number, gap: number, u: number) => Array.from({ length: n }, (_, i) => ({ x0: x + gap + i * (w + gap), x1: x + (i + 1) * (w + gap), up: u }));
  const beats: Beat[] = [];
  beats.push({ name: '1 the gate', x0: 0, x1: 1500, floors: [ground(0, 520, 60), ground(520, 820, 110), ground(820, 1060, 160), ground(1060, 1500, 60)] });
  beats.push({ name: '2 the high root', x0: 1500, x1: 2560, floors: [bough(1060, 2560, 200)], water: [gray(1500, 2560)], rings: [{ at: 1760, up: 'otter', high: 150 }, { at: 2260, up: 'otter', high: 150 }] });
  const s3 = 3420, w3 = 130, e3 = s3 + 3 * (w3 + g) + g;
  beats.push({ name: '3 three stumps', x0: 2560, x1: e3, floors: [ground(2560, 2800, 150), ground(2800, 3060, 100), ground(3126, s3, 60)], flags: [at(2900, 100)],
    water: [gray(3060, 3126), gray(s3, e3, row(s3, 3, w3, g, 22))], rings: [{ at: [0, 1, 2, 3].map((i) => Math.round(s3 + g / 2 + i * (w3 + g))), up: 'otter', every: 3.6 }] });
  const b4 = 4460;
  beats.push({ name: '4 the stairs', x0: e3, x1: 5500, floors: [ground(e3, b4, 40), ground(b4 + g, 4760, 110), ground(4760 + g, 5060, 190), ground(5060, 5240, 275), ground(5240, 5500, 360)], flags: [at(5330, 360)],
    water: [gray(b4, b4 + g), gray(4760, 4760 + g)], rings: [{ at: 4760 + g / 2, up: 'fish' }] });
  const P1 = 11700;
  beats.push({ name: '5 the floor breaks', x0: 5500, x1: P1, floors: [bough(5500, 5600, 360), boards(5600, 6340, 360), { ...ground(6340, 6460, 660), thin: 590 }, bed(5500, P1)],
    water: [{ kind: 'clear', x0: 5500, x1: P1, y: SEA, bed: BED, fish: 9, roots: [{ x0: 5500, x1: 5590, up: 20 }, { x0: 7900, x1: 8100, up: 20 }, { x0: 9700, x1: 9850, up: 22 }] }] });
  const st = [12150, 12480, 12800, 13120];
  const s6 = 13500, r6 = row(s6, 4, 120, g + 4, 24), e6 = s6 + 4 * (120 + g + 4) + g + 4;
  beats.push({ name: '6a the big stair', x0: P1, x1: s6, floors: [ground(P1, st[0], 50), ground(st[0] + g, st[1], 120), ground(st[1] + g, st[2], 200), ground(st[2] + g, st[3], 280), ground(st[3] + g, s6, 190)], flags: [at(11880, 50)],
    water: st.map((x) => gray(x, x + g)), rings: st.map((x) => ({ at: x + g / 2, up: 'otter' as const, high: 178 })) });
  beats.push({ name: '6b the otter who sat', x0: s6, x1: e6, water: [gray(s6, e6, r6)], rings: [{ at: [1, 3].map((i) => Math.round(s6 + (g + 4) / 2 + i * (120 + g + 4))), up: 'otter' }] });
  const l6 = e6 + 300, n6 = 6, L = row(l6, n6, 100, g + 8, 20), le = l6 + n6 * (100 + g + 8) + g + 8;
  beats.push({ name: '6c two roads', x0: e6, x1: le + 300, floors: [ground(e6, l6, 60), bough(l6 - 160, l6 + 360, 200), bough(l6 + 520, le + 60, 230), ground(le, le + 300, 40)], flags: [at(e6 + 90, 60)],
    water: [gray(l6, le, L)], rings: [{ at: [1, 3, 5].map((i) => Math.round(l6 + (g + 8) / 2 + i * (100 + g + 8))), up: 'otter' }], climbs: [{ x: le + 276, top: up(220), bottom: up(40) }] });
  const p7 = le + 300, w7 = p7 + 300, e7 = w7 + 2600, m7 = w7 + 860, g7 = easy ? 120 : 146;
  beats.push({ name: '7 the second boards, the mud', x0: p7, x1: e7, floors: [ground(p7, w7, 220), bough(w7, w7 + 100, 220), boards(w7 + 100, w7 + 460, 220), bough(w7 + 460, w7 + 800, 220), bed(w7, e7)], flags: [at(p7 + 120, 220)],
    water: [{ kind: 'clear', x0: w7, x1: e7, y: SEA, bed: BED, fish: 6, mud: { from: 'right', at: m7 }, roots: [{ x0: w7, x1: w7 + 90, up: 20 }, ...[w7 + 310, w7 + 660].map((x) => ({ x0: x, x1: x + 140, up: 22 })), ...Array.from({ length: 6 }, (_, k) => ({ x0: e7 - (6 - k) * (140 + g7), x1: e7 - (6 - k) * (140 + g7) + 140, up: 22 }))] }] });
  const c = e7 + 460, wc = easy ? 130 : 110, gc = (i: number) => Math.round(c + g / 2 + i * (wc + g)), stumps = row(c, 6, wc, g, 24), ce = c + 6 * (wc + g) + g;
  beats.push({ name: '8 the crux', x0: e7, x1: ce, floors: [ground(e7, c, 60), ...(easy ? [] : [boards(stumps[4].x0, stumps[4].x1, 24)])], flags: [at(c - 100, 60)],
    water: [gray(c, ce, easy ? stumps : stumps.filter((_, i) => i !== 4))], rings: [{ at: easy ? gc(2) : [gc(2), gc(5)], up: 'otter' }] });
  beats.push({ name: '9 the last stair', x0: ce, x1: ce + 2300, floors: [ground(ce, ce + 280, 60), ground(ce + 280, ce + 560, 150), ground(ce + 560, ce + 860, 240), ground(ce + 860, ce + 1180, 330), ground(ce + 1180, ce + 2300, 420)], flags: [at(ce + 700, 240)] });
  return { width: ce + 2300, height: 2300, spawn: at(160, 60), exit: at(ce + 2000, 420), beats };
}
export const LEVEL_61: DirectLevel = { id: '6-1', layouts: [{ normal: build61('normal'), easy: build61('easy') }] };
