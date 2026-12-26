/**
 * 7-6's LAST FLOOR in gray on one toy row (DIRECT-58; the lead's GO of 12-23): `window.__play('7-96')` or `?fixture=palm`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. World 7's own config, flat gray, no words.
 *
 * He drops down a shaft on to a FINGER of the buried hand (a shaft, for on a bank beside it he stepped on, stepped back, and waited in safety for the palm to pass). It bends away under him in half a second, so nobody waits on it. The palm hears it, and comes a breath later, flat, from far under
 * the hole. Till then he has only his tiles, each gone CRACK.hold after his first foot: HIS TILES ARE HIS MONEY. Run on over them and there is no floor left when it comes;
 * spend them one by one and it is there. A light climbs the hole ahead of it: when it stands under
 * his feet the palm is out of the dark and he may fall. The palm takes him up and out. A miss is a heart (Easy: a put-back), and everything is whole again.
 *
 * Nothing runs on a clock without him: the finger, each tile and the palm start by his own foot. px over the floor of the hall (F).
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const PALM_TOY = '7-96';
const F = 1400;
export interface PalmDials { /** how many tiles, how wide */ tiles: number; tile: number; /** the finger: how wide (the shaft and its far wall, PALM_ROW.wall), how soon it bends away (s) */ finger: number; bends: number; /** the palm waits this far under the world's foot, and comes this fast (px, px/s) */ deep: number; speed: number }
/**
 * Tuned by practice hands (tools/difficulty/palmHand.ts). `deep` over `speed` sets the soonest it can catch him, falling: 4.6 s after his foot on the finger (Easy 3.5). Running straight on
 * he has a floor for 2.1 s and is lost at 2.9; his four tiles, each spent to its end, give him 5. The leaf, opened after a run, is worth about two tiles: it is money too, and does not pay for all.
 */
export const PALM: Readonly<Record<Setting, PalmDials>> = {
  normal: { tiles: 4, tile: 62, finger: 104, bends: 0.5, deep: 1120, speed: 400 },
  // (a face breathes half a second longer on Easy: so it comes from less than half as far)
  easy: { tiles: 4, tile: 62, finger: 104, bends: 0.7, deep: 520, speed: 400 },
};
/** px over the floor F: the `sill` he comes from, the shaft's far `wall` hanging to `head`, the way out `up`, its stone on past the door (`beyond`: the opened view looks that far) */
export const PALM_ROW = { floor: F, hole: 460, spawn: 180, flag: 330, bank: 560, sill: 230, wall: 22, head: 120, up: 620, out: 420, beyond: 700 } as const;

/** after the SECOND miss on Normal it is there as its breath is out, right under the line he is lost at (px over the palm's rest), and so till he is through (the lead, 12-23: two hearts at the most on this floor). As soon
 *  as on Easy was not enough: whoever waits on the first tile till it goes, or runs straight over all four, is past that line half a second before it */
export const palmSoon = (s: Setting) => (s === 'normal' ? { soon: { after: 2, up: PALM.normal.deep - 120 } } : {});
/** seen whole as he nears the edge: the finger, the four tiles and the black hole under them (the lead, 12-23) */
export const palmRoom = (a: number, end: number, F: number) => ({ x0: a - 150, x1: end + 16, y0: F - PALM_ROW.sill - 95, y1: F + 160 });

export function palmToyLayout(s: Setting, dials: PalmDials = PALM[s]): DirectLayout {
  const T = PALM_ROW, d = dials, height = F + T.hole, a = T.bank, b = a + d.finger, w = d.tiles * d.tile, end = b + w, base = height + d.deep;
  const block = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin });
  return {
    width: end + T.out + T.beyond, height, spawn: { x: T.spawn, floor: F - T.sill }, exit: { x: end + T.out, floor: F - T.up }, gray: true, fall: 'heart',
    beats: [{
      name: 'the last floor', x0: 0, x1: end + T.out + T.beyond,
      floors: [
        block(0, a, F - T.sill, T.sill + T.hole),
        // (the shaft's far wall: he comes down on to the finger and nowhere else, and there is no way back up)
        block(b - T.wall, b, F - T.up - 260, T.up + 260 - T.head),
        // (the wall past the last tile: no way out but up; the way out on its top)
        block(end, end + T.out + T.beyond, F - T.up, T.up + T.hole),
        // (far under the world's foot, where nobody comes: what the palm rests in and what the tiles fall to)
        block(a, end, base, 100),
      ],
      flags: [{ x: T.flag, floor: F - T.sill }], whole: palmRoom(a, end, F),
      petals: [1, 2, 3].map((k) => ({ x: (b + end) / 2, floor: F - 130 - 130 * k, n: 1 })),
      faces: [{ x: a + d.finger / 2, floor: F, w: d.finger, bends: d.bends, hand: true, rise: base - F + T.up, speed: d.speed, ...palmSoon(s), shines: { from: height, to: F, out: height + 120 }, answer: { x: b + w / 2, floor: base, w: w - 4 }, groove: [{ x: a + d.finger / 2, y: F + 20 }, { x: a + d.finger / 2, y: base }] }],
      cracks: Array.from({ length: d.tiles }, (_, k) => ({ x0: b + k * d.tile + 1, x1: b + (k + 1) * d.tile - 1, y: F, lands: base })),
    }],
  };
}
