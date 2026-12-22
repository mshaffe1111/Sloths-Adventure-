/**
 * 5-4'S MUSICAL WEB on toy rows (ENG-W5E; w5Pads.ts, laid by lay.ts Beat.pads, .silkLines, .bow), DEV only, in no world's list. Toy HARNESSES
 * (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's own config (5-1's look).
 *
 * 5-70 (`window.__play('5-70')`, `?fixture=pads`)      THREE NOTES over soft moss, a way back up on the near side only
 * 5-71 (`?fixture=silkline`)  a green liana and a shiny line side by side over a low gap with moss under it, then a liana alone over the same
 * 5-72 (`?fixture=web`)       FIVE over a real gap, two together; bark; a call of three; its ECHO across the next gap; bark; the zigzag of six
 * 5-73 (`?fixture=swingpad`)  a liana that lands on a leaf; then leaves that end at a liana (a lower road under both, up the far side)
 * 5-74 (`?fixture=ring`)      RING THE BELL: three leaves shut until the line beside the bark is pulled, over a real gap; then the spider who bows, in a quiet place
 *      (lay.ts Beat.quiet: the music sinks away, and once it has bowed one line of Meeca's song plays alone)
 *
 * Read by padsRow.test.ts and tools/engine/w5ebar.ts.
 */
import type { Beat, DirectLayout, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';

export const PADS_TOY = '5-70', SILK_TOY = '5-71', WEB_TOY = '5-72', SWING_TOY = '5-73', RING_TOY = '5-74';
const Y = 900, H = 1500;
/** a liana's swing a bar of four, Easy its own (as lianaHarness.ts LIANA_TEMPO; its own copy: that import makes a cycle) */
const TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0, silent: true };
const bark = (x0: number, x1: number, y = Y) => ({ x0, x1, y, style: 'moss_stone' as const });
/** a moss bed under a gap from x0, `deep` under the bark, and the steps back up its near side */
const moss = (x0: number, x1: number, deep: number) => [
  // (the bed runs on under the steps: a body coming down beside a step's side sank between two floors that only met, 5-73)
  { ...bark(x0, x1, Y + deep), soft: true as const },
  ...(deep > 100 ? [bark(x0, x0 + 65, Y + deep - 170), bark(x0 + 65, x0 + 130, Y + deep - 85)] : []),
];

/** the lower road: a moss bed under a swing, and steps up its FAR side (a miss costs the walk) */
const low = (x0: number, x1: number, deep: number) => [{ ...bark(x0, x1, Y + deep), soft: true as const }, bark(x1 - 130, x1 - 65, Y + deep - 85), bark(x1 - 65, x1, Y + deep - 170)];
/** and the way back up to the lip he fell from (5-4 lays the same): short of the first swing he turns round to try again, and there was only a wall */
const back = (lip: number, deep: number) => ({ x: lip + 24, top: Y, bottom: Y + deep });

/** 5-70's group: the lip, the pads, the far bark */
export const THREE = { lip: 1000, pads: [{ x: 1078, y: 850, n: 0 }, { x: 1228, y: 795, n: 2 }, { x: 1378, y: 740, n: 4 }], far: { x: 1452, y: 730 } };

export function padsToyLayout(_s: Setting): DirectLayout {
  return {
    width: 2300, height: H, spawn: { x: 160, floor: Y }, exit: { x: 2050, floor: THREE.far.y },
    beats: [
      { name: 'A the bark', x0: 0, x1: THREE.lip, floors: [bark(0, THREE.lip)] },
      { name: 'B three notes', x0: THREE.lip, x1: THREE.far.x, floors: moss(THREE.lip, THREE.far.x, 250), pads: [{ id: 'three', at: THREE.pads }] },
      { name: 'C home', x0: THREE.far.x, x1: 2300, floors: [bark(THREE.far.x, 2300, THREE.far.y)], flags: [{ x: 1650, floor: THREE.far.y }] },
    ],
  };
}

export const SILK_ROW = { lip: 900, liana: 1088, silk: 1250, bank: 1400, lip2: 2000, liana2: 2188, bank2: 2400 } as const;
export function silkToyLayout(_s: Setting): DirectLayout {
  const T = SILK_ROW;
  return {
    width: 3100, height: H, spawn: { x: 160, floor: Y }, exit: { x: 2900, floor: Y }, tempo: TEMPO,
    beats: [
      { name: 'A the bark', x0: 0, x1: T.lip, floors: [bark(0, T.lip)] },
      { name: 'B green and shiny', x0: T.lip, x1: T.bank, floors: moss(T.lip, T.bank, 95), lianas: [{ x: T.liana, top: 470, bottom: 880 }], silkLines: [{ x: T.silk, top: 470, bottom: 880 }] },
      { name: 'C bark between', x0: T.bank, x1: T.lip2, floors: [bark(T.bank, T.lip2)], flags: [{ x: 1600, floor: Y }] },
      { name: 'D green alone', x0: T.lip2, x1: T.bank2, floors: moss(T.lip2, T.bank2, 95), lianas: [{ x: T.liana2, top: 470, bottom: 880 }] },
      { name: 'E home', x0: T.bank2, x1: 3100, floors: [bark(T.bank2, 3100)] },
    ],
  };
}

/** `n` pads from a lip, `dx` apart: their tops and notes */
const row = (lip: number, dx: number, at: Array<[y: number, n: number | undefined, w?: true]>) => at.map(([y, n, w], k) => ({ x: lip + 66 + k * dx, y, ...(n === undefined ? {} : { n }), ...(w ? { with: true as const } : {}) }));
const after = (lip: number, dx: number, n: number) => lip + 66 + (n - 1) * dx + 48 + 20;
/** every song climbs: its far bark stands high enough that the shut web cannot be flown over (w5Pads.ts SKIP) */
export function webToyLayout(_s: Setting): DirectLayout {
  const a = 700, a1 = after(a, 108, 5), b = a1 + 420, b1 = after(b, 150, 3), c = b1 + 420, c1 = after(c, 150, 3), d = c1 + 420, d1 = after(d, 88, 6), w = d1 + 700;
  const beats: Beat[] = [
    { name: 'A the bark', x0: 0, x1: a, floors: [bark(0, a)], flags: [{ x: a - 260, floor: Y }] },
    { name: 'B five notes', x0: a, x1: a1, pads: [{ id: 'five', at: row(a, 108, [[880, 0], [820, 3], [850, 1, true], [800, 4], [835, 2]]) }] },
    { name: 'C bark', x0: a1, x1: b, floors: [bark(a1, b, 790)], flags: [{ x: a1 + 160, floor: 790 }] },
    { name: 'D the call', x0: b, x1: b1, pads: [{ id: 'call', at: row(b, 150, [[745, 0], [690, 2], [640, 4]]) }] },
    { name: 'E bark', x0: b1, x1: c, floors: [bark(b1, c, 630)], flags: [{ x: b1 + 160, floor: 630 }] },
    { name: 'F the echo', x0: c, x1: c1, pads: [{ id: 'answer', echo: 'call', at: row(c, 150, [[585, undefined], [530, undefined], [480, undefined]]) }] },
    { name: 'G bark', x0: c1, x1: d, floors: [bark(c1, d, 470)], flags: [{ x: c1 + 160, floor: 470 }] },
    { name: 'H the zigzag', x0: d, x1: d1, pads: [{ id: 'six', at: row(d, 88, [[455, 1], [400, 5], [435, 2], [385, 6, true], [420, 3], [402, 4]]) }] },
    { name: 'I home', x0: d1, x1: w, floors: [bark(d1, w, 370)] },
  ];
  return { width: w, height: H, spawn: { x: 160, floor: Y }, exit: { x: w - 220, floor: 370 }, beats };
}

export const SWING_ROW = { lip: 800, liana: 988, pad: 1230, far: 1452, lip2: 1950, pad2: 2016, liana2: 2404, bank2: 2620 } as const;
export function swingToyLayout(_s: Setting): DirectLayout {
  const T = SWING_ROW;
  return {
    width: 3300, height: H, spawn: { x: 160, floor: Y }, exit: { x: 3080, floor: Y }, tempo: TEMPO,
    beats: [
      { name: 'A the bark', x0: 0, x1: T.lip, floors: [bark(0, T.lip)] },
      { name: 'B a swing that lands on a note', x0: T.lip, x1: T.far, floors: low(T.lip, T.far, 250), climbs: [back(T.lip, 250)], lianas: [{ x: T.liana, top: 470, bottom: 880 }], pads: [{ id: 'swing', at: [{ x: T.pad, y: 905, n: 0 }, { x: T.pad + 130, y: 870, n: 3 }] }] },
      { name: 'C bark', x0: T.far, x1: T.lip2, floors: [bark(T.far, T.lip2)], flags: [{ x: T.far + 160, floor: Y }] },
      { name: 'D the tune ends at a liana', x0: T.lip2, x1: T.bank2, floors: low(T.lip2, T.bank2, 250), climbs: [back(T.lip2, 250)], lianas: [{ x: T.liana2, top: 470, bottom: 880 }], pads: [{ id: 'off', at: [{ x: T.pad2, y: 890, n: 1 }, { x: T.pad2 + 150, y: 890, n: 1 }] }] },
      { name: 'E home', x0: T.bank2, x1: 3300, floors: [bark(T.bank2, 3300)] },
    ],
  };
}

export const RING_ROW = { up: 730, lip: 900, line: 790, far: 1334, bow: 2050, width: 2700, quiet: { x0: 1700, x1: 2360, line: 'lullaby.thorn', on: 'bow', once: true } } as const;
export function ringToyLayout(_s: Setting): DirectLayout {
  const T = RING_ROW;
  return {
    width: T.width, height: H, spawn: { x: 160, floor: Y }, exit: { x: 2480, floor: T.up },
    beats: [
      { name: 'A the bark', x0: 0, x1: T.lip, floors: [bark(0, T.lip)], flags: [{ x: 420, floor: Y }], silkLines: [{ id: 'doorbell', x: T.line, top: 420, bottom: 795 }] },
      { name: 'B ring the bell', x0: T.lip, x1: T.far, pads: [{ id: 'gate', ring: { line: 'doorbell' }, at: row(T.lip, 150, [[850, 0], [795, 2], [740, 4]]) }] },
      { name: 'C quiet bark', x0: T.far, x1: T.width, floors: [bark(T.far, T.width, T.up)], flags: [{ x: 1560, floor: T.up }], bow: { x: T.bow, floor: T.up }, quiet: [{ ...T.quiet }] },
    ],
  };
}

export const WEB_TOYS: Record<string, (s: Setting) => DirectLayout> = { [PADS_TOY]: padsToyLayout, [SILK_TOY]: silkToyLayout, [WEB_TOY]: webToyLayout, [SWING_TOY]: swingToyLayout, [RING_TOY]: ringToyLayout };
