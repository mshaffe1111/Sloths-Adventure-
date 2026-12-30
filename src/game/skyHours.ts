/**
 * THE HOUR A STAGE STANDS IN, on what stands in front of its sky (ENG-W6A; the lead, 12-23: "nine skies stand on one floor"). A set of painted strips
 * (stageBackdrops.ts) may name an hour here: the earth, the wood in the water, the open water, its sand and the soft light behind Pokey then take it.
 * A stage whose set names none is drawn as ever. The level writes nothing: the hour goes with its sky.
 *
 * ALL OF IT IS BAKED: into the ground's squares as each is painted (protoArt.ts paintTile), into the stilts' and marked roots' own cuts, into the
 * water's pictures as the stage starts. No fill, filter or gradient in a frame.
 *
 *   earth   laid over the banks' paint: their dark stays dark, their colour goes the hour's way
 *   edge    the light along the top he walks on, the clearest line in the picture
 *   clear   clear water top to foot, at 0, 0.1, 0.45 and 1; always the friendliest thing in the picture
 *   gray    gray water top to foot, at 0, 0.45 and 1; flat, never any light in it, and GRAY at every hour, only a breath of the hour in it; darker than the clear by GAP at every hour, and never so dark that it reads as the earth beside it (skyHours.test.ts)
 */
import { isLean } from './lean.ts'; // (ENG-LIGHT)

export type Rgba = readonly [number, number, number, number];
export interface SkyHour {
  earth: Rgba;
  /** how pale the hour lays on the earth and wood (0..1), where more than a thin veil: mist, ink */
  pale?: number;
  edge: Rgba;
  wood: Rgba;
  /** in a dark hour: how much of the edge's light a marked root (clawRoot.ts) keeps over all of it, 0..1: the way on is the lightest wood in the picture */
  mark?: number;
  /** the world's own fireflies drift in this hour (scenery.ts): at dusk and under the shut roof. By day there are none, and at night the only ones are those a level lays */
  flies?: true;
  /** rain falls in this hour, so many drops of it, BEHIND everything he plays on (scenery.ts renderDrift): over the court, never between him and the eye */
  rain?: number;
  /** behind Pokey, soft (scenery.ts lanePool): light at every hour, so he is the dark shape on it and never stands in a smudge */
  pool: { col: string; a: number };
  /** how much of its soft light an unlit flag has (readable.ts drawFlagAura; unset: all): in the dark it is a place to go, never the brightest thing there */
  flag?: number;
  /** what falls through a hole in the crowns: this hour's sun or moon (waterLightArt.ts, roofLeafArt.ts) */
  sun: string;
  clear: readonly [string, string, string, string];
  /** the clear water's surface, its wide band and its narrow one, under the white line */
  top: readonly [Rgba, Rgba];
  gray: readonly [string, string, string];
  /** what the near strip's foot sinks into, where no water lies under it (scenery.ts sinkInDark; unset: the gray water's foot, with its far lights) */
  deep?: string;
  /** THE COUNTRY SINKS under him as he climbs (a shaft in the open, 9-2): how far each strip has gone down when he is at the very top, a share of the view's height; how high he is his piece says (setSunk). Unset: it stays */
  sinks?: { far: number; mid: number; near: number };
  /** the sand, top to foot, at 0, 0.35, 0.62 (0.75 on the bed) and 1 */
  sand: readonly [string, string, string, string];
  /** what the trees of an earlier hour are dyed with as this one comes over them (hourRow.ts): their paint times this, against its low light */
  dye?: string;
}
export const SKY_HOURS: Readonly<Record<string, SkyHour>> = {
  // (World 9 at noon: 9-2, ART-W6; no water lies in it: its water's colors are World 6's noon, never shown)
  w9noon: {
    sun: '#fffbe4', deep: '#12301f', sinks: { far: 0.42, mid: 1, near: 1.5 },
    earth: [120, 112, 78, 0.12], edge: [255, 246, 200, 0.36], wood: [196, 184, 138, 0.18], pool: { col: '#eefbe8', a: 0.1 },
    clear: ['#c8f4f0', '#86dfe0', '#3ea9bd', '#1f7a96'], top: [[172, 246, 228, 0.55], [220, 255, 242, 0.8]], gray: ['#7f8789', '#676f71', '#4b5254'],
    sand: ['#fff3c8', '#f3dca0', '#d8ba80', '#ae9262'],
  },
  // (9-5's noon over the lava, ART-W6: its black columns bleached by the sun; no water lies in it: its water's colors are World 6's noon, never shown)
  w9crust: {
    sun: '#fffbe4', deep: '#a04a1e',
    earth: [198, 146, 92, 0.42], pale: 0.16, edge: [255, 240, 196, 0.6], wood: [214, 170, 116, 0.36], pool: { col: '#fffdf0', a: 0.34 },
    clear: ['#c8f4f0', '#86dfe0', '#3ea9bd', '#1f7a96'], top: [[172, 246, 228, 0.55], [220, 255, 242, 0.8]], gray: ['#7f8789', '#676f71', '#4b5254'],
    sand: ['#fff3c8', '#f3dca0', '#d8ba80', '#ae9262'],
  },
  // (World 9 in the morning, deep under the leaves: 9-3, ART-W6; no water lies in it: its water's colors are World 6's noon, never shown)
  w9leaf: {
    sun: '#fdf2b8',
    deep: '#12211b', earth: [66, 88, 62, 0.12], edge: [214, 226, 150, 0.36], wood: [150, 160, 104, 0.24], pool: { col: '#f2f0b8', a: 0.1 },
    clear: ['#c8f4f0', '#86dfe0', '#3ea9bd', '#1f7a96'], top: [[172, 246, 228, 0.55], [220, 255, 242, 0.8]], gray: ['#7f8789', '#676f71', '#4b5254'],
    sand: ['#fff3c8', '#f3dca0', '#d8ba80', '#ae9262'],
  },
  w6noon: {
    sun: '#fffbe4',
    earth: [126, 108, 66, 0.16], edge: [255, 244, 190, 0.38], wood: [196, 184, 138, 0.18], pool: { col: '#eefbe8', a: 0.3 },
    clear: ['#c8f4f0', '#86dfe0', '#3ea9bd', '#1f7a96'], top: [[172, 246, 228, 0.55], [220, 255, 242, 0.8]], gray: ['#7f8789', '#676f71', '#4b5254'],
    sand: ['#fff3c8', '#f3dca0', '#d8ba80', '#ae9262'],
  },
  w6white: {
    sun: '#fffdf2',
    earth: [204, 194, 166, 0.3], pale: 0.24, edge: [255, 252, 232, 0.55], wood: [232, 224, 198, 0.36], pool: { col: '#fffdf2', a: 0.34 },
    clear: ['#f6f6e2', '#d2ecd8', '#8fc9b6', '#5a9f92'], top: [[214, 248, 232, 0.55], [246, 255, 246, 0.85]], gray: ['#919593', '#7b7f7c', '#5b5f5d'],
    sand: ['#fffaea', '#f6ead0', '#ddcda8', '#b9a884'],
  },
  w6honey: {
    dye: '#e0aa60',
    sun: '#ffeaa6',
    earth: [148, 104, 50, 0.32], edge: [255, 208, 116, 0.52], wood: [204, 156, 92, 0.38], pool: { col: '#fff0c4', a: 0.32 },
    clear: ['#ffe6a4', '#d6dc9c', '#7fae7e', '#3a7a62'], top: [[255, 232, 168, 0.5], [255, 246, 212, 0.78]], gray: ['#878885', '#6f706d', '#4b4d4a'],
    sand: ['#ffe9ac', '#f2cd7e', '#d2a558', '#a47c3e'],
  },
  // (the water and the sand: DIRECT-64's, the lead's pick)
  w6copper: {
    sun: '#ffd08c',
    earth: [142, 78, 46, 0.34], edge: [255, 160, 96, 0.52], wood: [190, 118, 82, 0.4], pool: { col: '#ffe0b8', a: 0.3 },
    clear: ['#eab68c', '#c08d72', '#3f6f74', '#143c48'], top: [[255, 206, 160, 0.5], [255, 232, 204, 0.75]], gray: ['#5c5b5d', '#4c4c4e', '#38383a'],
    sand: ['#e0955c', '#d4864a', '#bc723b', '#97582d'],
  },
  w6plum: {
    sun: '#ffd3a4',
    flag: 0.8,
    flies: true, earth: [92, 62, 102, 0.4], edge: [236, 170, 216, 0.38], wood: [134, 102, 150, 0.4], pool: { col: '#ffd6ec', a: 0.24 },
    clear: ['#ecb8e6', '#a8a6e4', '#5a78c2', '#2e4a8c'], top: [[226, 186, 244, 0.5], [246, 226, 255, 0.78]], gray: ['#5e6068', '#4d4f57', '#383a42'],
    sand: ['#e6c2d8', '#cfa0c0', '#a87aa0', '#7c567c'],
  },
  w6night: {
    mark: 0.16,
    sun: '#dce9ff',
    earth: [40, 58, 92, 0.46], edge: [138, 178, 226, 0.4], wood: [76, 100, 138, 0.46], pool: { col: '#9cc0f0', a: 0.22 },
    flag: 0.62,
    clear: ['#8ed4e2', '#46acc2', '#227892', '#124560'], top: [[128, 206, 226, 0.5], [204, 240, 250, 0.78]], gray: ['#5c656d', '#4d565e', '#394249'],
    sand: ['#a6bcd8', '#8aa2c4', '#677fa2', '#475a7a'],
  },
  w6predawn: {
    sun: '#e8effc',
    flag: 0.85,
    earth: [78, 92, 120, 0.4], edge: [200, 214, 236, 0.44], wood: [124, 138, 166, 0.4], pool: { col: '#e2ecf8', a: 0.28 },
    clear: ['#dfe8f0', '#a6c8dc', '#5a90ac', '#2a5a78'], top: [[190, 226, 236, 0.5], [234, 248, 252, 0.8]], gray: ['#5a6168', '#4b5258', '#33393e'],
    sand: ['#a9a298', '#8e887f', '#6f6c69', '#525254'],
  },
  w6ink: {
    sun: '#fffcf2',
    earth: [86, 90, 94, 0.46], pale: 0.18, edge: [230, 226, 218, 0.46], wood: [132, 130, 126, 0.42], pool: { col: '#fbf9f4', a: 0.32 },
    clear: ['#eef4f0', '#c2dcd8', '#86b4b4', '#4c7c82'], top: [[206, 240, 234, 0.5], [242, 254, 250, 0.8]], gray: ['#787d7f', '#65696b', '#464a4c'],
    sand: ['#e6e2d8', '#cdc8bc', '#a8a398', '#7e7a70'],
  },
  w6gold: {
    sun: '#ffedb8',
    earth: [156, 94, 58, 0.24], edge: [255, 216, 140, 0.55], wood: [222, 162, 110, 0.32], pool: { col: '#fff0cc', a: 0.32 },
    clear: ['#ffe2a0', '#f3b596', '#94688e', '#2f3560'], top: [[255, 226, 158, 0.5], [255, 248, 220, 0.82]], gray: ['#83858a', '#6e6f75', '#4d4e54'],
    sand: ['#ffeab8', '#f4d08e', '#d6aa6a', '#a9824e'],
  },
  w6roof: {
    mark: 0.24,
    sun: '#fff8d2',
    flag: 0.62,
    flies: true, earth: [36, 74, 54, 0.44], edge: [134, 214, 160, 0.36], wood: [74, 110, 86, 0.44], pool: { col: '#a8ecc4', a: 0.22 },
    clear: ['#a8f4d0', '#58c8a0', '#2c9074', '#14584a'], top: [[150, 240, 200, 0.5], [216, 255, 236, 0.78]], gray: ['#5a6365', '#4b5456', '#374042'],
    sand: ['#b6d0ac', '#94b48e', '#6c8c6c', '#4a664c'],
  },
  // World 7, one day (SCOUT-W6, 12-24; tools/art/w7/hours.py): dawn, gold morning and late gold are the painted sets as they are; 7-2 and 7-7 stand in no hour, the lead's word
  w7dawn: {
    sun: '#ffdfb0',
    earth: [150, 96, 84, 0.2], edge: [255, 176, 128, 0.46], wood: [196, 132, 116, 0.34], pool: { col: '#ffd9b4', a: 0.3 },
    clear: ['#ffd2b0', '#e0a79a', '#8f7c92', '#4c4a68'], top: [[255, 214, 176, 0.5], [255, 238, 216, 0.78]], gray: ['#6e686c', '#5b565b', '#423e44'],
    sand: ['#f0c49c', '#dca880', '#b98662', '#8c6148'],
  },
  w7long: {
    sun: '#f4fbf2',
    earth: [142, 160, 128, 0.28], edge: [214, 244, 230, 0.5], wood: [158, 188, 178, 0.36], pool: { col: '#eefaf4', a: 0.32 },
    clear: ['#ccf4e8', '#90d2c4', '#469a94', '#235f62'], top: [[206, 242, 230, 0.5], [242, 254, 248, 0.8]], gray: ['#6e7876', '#5a6462', '#424a49'],
    sand: ['#d6e2ce', '#b8c8b2', '#8fa28e', '#677a6a'],
  },
  w7rain: {
    sun: '#eef6f2', rain: 64,
    earth: [62, 78, 92, 0.42], edge: [180, 202, 208, 0.44], wood: [106, 124, 134, 0.42], pool: { col: '#e4f0ea', a: 0.28 },
    clear: ['#c4e2de', '#86c0bc', '#418086', '#204f5a'], top: [[190, 216, 210, 0.5], [230, 244, 240, 0.78]], gray: ['#5f6a6c', '#4f595b', '#383f42'],
    sand: ['#b4bcae', '#969e90', '#737a70', '#535852'],
  },
  w7noon: {
    sun: '#fffdf0',
    earth: [172, 146, 86, 0.28], pale: 0.14, edge: [255, 246, 204, 0.6], wood: [232, 210, 154, 0.32], pool: { col: '#fffdf0', a: 0.34 },
    clear: ['#d8f8f0', '#96e2d8', '#46b0b0', '#207e88'], top: [[190, 246, 232, 0.55], [240, 255, 248, 0.82]], gray: ['#868b88', '#6e7370', '#50544f'],
    sand: ['#fff4cc', '#f6dea2', '#dcbe82', '#b09664'],
  },
  w7dust: {
    sun: '#fffaf0',
    earth: [206, 188, 158, 0.38], pale: 0.3, edge: [255, 248, 230, 0.56], wood: [226, 212, 186, 0.42], pool: { col: '#fffaf0', a: 0.34 },
    clear: ['#f0ecdc', '#cfd0be', '#93a094', '#5f6e66'], top: [[236, 232, 216, 0.5], [254, 252, 244, 0.8]], gray: ['#7c7973', '#67645f', '#4d4a46'],
    sand: ['#fbf2dc', '#ecdcbc', '#cdb994', '#a2906e'],
  },
  w7blue: {
    sun: '#cfe4ff', flag: 0.62, mark: 0.2,
    earth: [34, 54, 98, 0.46], edge: [126, 176, 232, 0.46], wood: [70, 98, 146, 0.48], pool: { col: '#9cc6f4', a: 0.26 },
    clear: ['#8cd0ea', '#46a0cc', '#226494', '#12365f'], top: [[128, 198, 232, 0.5], [204, 236, 252, 0.78]], gray: ['#575e66', '#494f57', '#353a41'],
    sand: ['#9eb2d2', '#7f94b8', '#5d7296', '#40516e'],
  },
};

/** the soft light behind him in a sky that has no hour of its own yet: World 9's pink dawn (its dark pool, scenery.ts POOL, was a brown smudge on the rose; ART-W6, 12-25). Drawn on the levels laid
 *  new (lean.ts) only; the shipped ones keep theirs */
const SOFT: Readonly<Record<string, SkyHour['pool']>> = { w9dawn: { col: '#ffeee4', a: 0.4 }, w9rose: { col: '#ffeee4', a: 0.4 }, w9field: { col: '#fff4e4', a: 0.34 }, w9dusk: { col: '#e8b8b0', a: 0.22 } };
let soft: SkyHour['pool'] | null = null;
export const softLight = (): SkyHour['pool'] | null => (isLean() ? soft : null);

/** UPRIGHT the view shows less than half of a far painting. One with a landmark stands there by itself: `from`, how far into the painting (0 to 1 of its width) the view begins; `far`, the share of his way it goes. World 9's rose
 *  dawn: its volcano is in the picture from the first step to the last; it came into sight after 85 s (READ-1, 12-28). Sideways it goes as everywhere */
const UPRIGHT: Readonly<Record<string, { far: number; from: number }>> = { w9rose: { far: 0.0095, from: 0.55 }, w9field: { far: 0.007, from: 0.5 }, w9dusk: { far: 0.004, from: 0.5 }, w9crust: { far: 0.004, from: 0.5 } };
let tall: { far: number; from: number } | null = null;
export const uprightFar = (): { far: number; from: number } | null => (isLean() ? tall : null); // (as softLight: the shipped levels keep theirs)

let now: { stem: string; hour: SkyHour } | null = null;
let byPlace: ((x: number, coarse?: boolean, y?: number) => SkyHour) | null = null, shown: SkyHour | null = null;
/** as a stage starts: the set of strips it plays in, or null */
export function setSkyHour(stem: string | null): void { byPlace = shown = null; soft = (stem !== null && SOFT[stem]) || null; tall = (stem !== null && UPRIGHT[stem]) || null; now = stem !== null && SKY_HOURS[stem] ? { stem, hour: SKY_HOURS[stem] } : null; }
export const skyHour = (): SkyHour | null => now?.hour ?? null;
let sunk = 0;
/** how high he is on his way up, 0 to 1 (SkyHour.sinks) */
export function setSunk(u: number): void { sunk = Math.min(1, Math.max(0, u)); }
/** so far has a strip of the hour that is shown gone down (a share of the view's height) */
export const sunkBy = (part: 'far' | 'mid' | 'near'): number => (sunk > 0 ? (skyHour()?.sinks?.[part] ?? 0) * sunk : 0);
/** its name, for what keeps a baked picture ('' : none) */
export const skyHourKey = (): string => now?.stem ?? '';
/** a #rrggbb with an opacity of its own */
export const thin = (hex: string, a: number): string => `rgba(${[1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).join(', ')}, ${a})`;
export const css = (c: Rgba, k = 1): string => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${+(c[3] * k).toFixed(3)})`;

const hex3 = (h: string): number[] => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mixHex = (a: string, b: string, k: number): string => { const p = hex3(a), q = hex3(b); return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
const mixRgba = (a: Rgba, b: Rgba, k: number): Rgba => a.map((v, i) => +(v + (b[i] - v) * k).toFixed(3)) as unknown as Rgba;
const mixed = new Map<string, SkyHour>();
/** the hour between two, `k` of the way (in steps no eye finds), for what stands where one passes into the other (hourRow.ts): the earth, its lit edge and the soft light behind
 *  him. All else is the nearer one's */
export function mixHours(a: string, b: string, k: number, coarse = false): SkyHour {
  const n = coarse ? Math.round(k * 6) * 8 : Math.round(k * 48), A = SKY_HOURS[a], B = SKY_HOURS[b];
  if (n <= 0) return A;
  if (n >= 48) return B;
  const key = `${a}|${b}|${n}`, u = n / 48;
  let h = mixed.get(key);
  if (!h) {
    const pale = (q: SkyHour) => q.pale ?? q.earth[3] * VEIL;
    h = { ...(u < 0.5 ? A : B), earth: mixRgba(A.earth, B.earth, u), pale: pale(A) + (pale(B) - pale(A)) * u, edge: mixRgba(A.edge, B.edge, u), wood: mixRgba(A.wood, B.wood, u), pool: { col: mixHex(A.pool.col, B.pool.col, u), a: +(A.pool.a + (B.pool.a - A.pool.a) * u).toFixed(3) }, rain: Math.round((A.rain ?? 0) * (1 - u) + (B.rain ?? 0) * u) };
    mixed.set(key, h);
  }
  return h;
}
/** as a stage starts: the hour by place, on a level whose hour turns (hourRow.ts); null: one hour, as ever */
export function setHourByPlace(at: ((x: number, coarse?: boolean, y?: number) => SkyHour) | null): void { byPlace = at; }
export const hourAtPlace = (x: number, y?: number): SkyHour | null => byPlace?.(x, false, y) ?? skyHour();
/** ... for a picture stamped at many places: of a few hours only, each made once (`hourId`: a name for it in a list of pictures) */
export const hourNear = (x: number, y?: number): SkyHour | null => byPlace?.(x, true, y) ?? skyHour();
const ids = new WeakMap<SkyHour, number>();
let idCount = 0;
export function hourId(h: SkyHour | null): number { if (!h) return 0; let n = ids.get(h); if (!n) ids.set(h, (n = ++idCount)); return n; }
/** ... and the one shown now, for the soft light behind him */
export function setHourShown(h: SkyHour | null): void { shown = h; }
export const hourShown = (): SkyHour | null => shown ?? skyHour();

let keep: HTMLCanvasElement | null = null;
/**
 * the hour laid on what is painted already in this box, and on nothing else: its HUE goes over the paint, whose own lights and darks stay (a plain wash of
 * colour made the earth one flat brown and took its lines), then a thin veil of it (VEIL of its weight; `veil`: so much). For baking, never in a frame:
 * the hue is laid over the whole canvas and what was clear is cut clear again
 */
const HUE = 1.35, VEIL = 0.34;
export function layHour(g: CanvasRenderingContext2D, c: Rgba, x: number, y: number, w: number, h: number, veil = c[3] * VEIL): void {
  const was = g.globalCompositeOperation, cv = g.canvas;
  // (the tests' page has no real canvas: it answers every question with itself, headlessDom.ts)
  if (typeof cv?.width === 'number' && cv.width > 0 && typeof document !== 'undefined') {
    keep ??= document.createElement('canvas');
    if (keep.width < cv.width || keep.height < cv.height) { keep.width = Math.max(keep.width, cv.width); keep.height = Math.max(keep.height, cv.height); }
    const k = keep.getContext('2d');
    if (k) {
      // (drawn lean, lean.ts: kept, and cut clear again, only in the box itself, in whole px. A square of ground whose hour turns is laid in 24 rows, and each copied the whole
      //  square twice: 25 ms a square; and each cut made what is half clear in all the OTHER rows clearer once more, so the earth's soft edges went hard)
      let X = 0, Y = 0, W = cv.width, H = cv.height;
      const m = isLean() ? g.getTransform() : null;
      if (m && Math.abs(m.b) < 1e-9 && Math.abs(m.c) < 1e-9) {
        const xs = [m.a * x + m.e, m.a * (x + w) + m.e], ys = [m.d * y + m.f, m.d * (y + h) + m.f];
        X = Math.max(0, Math.floor(Math.min(...xs) + 1e-3)); Y = Math.max(0, Math.floor(Math.min(...ys) + 1e-3));
        W = Math.min(cv.width, Math.ceil(Math.max(...xs) - 1e-3)) - X; H = Math.min(cv.height, Math.ceil(Math.max(...ys) - 1e-3)) - Y;
        if (W <= 0 || H <= 0) return;
      }
      k.clearRect(X, Y, W, H);
      k.drawImage(cv, X, Y, W, H, X, Y, W, H);
      g.globalCompositeOperation = 'color';
      g.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${Math.min(0.92, c[3] * HUE).toFixed(3)})`;
      g.fillRect(x, y, w, h);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      if (m) { g.beginPath(); g.rect(X, Y, W, H); g.clip(); }
      g.drawImage(keep, X, Y, W, H, X, Y, W, H);
      g.restore();
    }
  }
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${veil.toFixed(3)})`;
  g.fillRect(x, y, w, h);
  g.globalCompositeOperation = was;
}
/** the big scratch let go once a stage is ready */
export function hourDone(): void { if (keep) { keep.width = keep.height = 0; keep = null; } }
