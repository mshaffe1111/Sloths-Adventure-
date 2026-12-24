/**
 * THE LIANA-OVER-WATER TOY ROW (ENG-38A P0): `window.__play('3-84')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts
 * exempts *Harness.ts): it names its id. One liana over DEADLY water (no safeWater: a let-go is a lost life and a respawn at the flag),
 * the ledge before it and the bank past it, laid as a level lays them (direct/lay.ts). helpRungFlight.test.ts's let-go tests fly here;
 * they read 3-8's GENERATED roll 1 until the hand-made 3-8 replaced it (the lead's ruling 12-10). Its sizes are that roll's own:
 * the ledge's lip 188 px short of the liana (its swing on the bar toy's tempo, as every liana of a direct level is on one), the liana 410 px long hanging to 17 px over the ledge's top, the water 150 px under it.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';

export const LIANA_TOY = '3-84';
export const LIANA_ROW = { floor: 580, water: 730, lip: 900, liana: 1088, top: 153, bottom: 563, bank: 1300, width: 2200, flag: 400, exit: 2000 } as const;

/** the toy's tempo: a liana's swing a bar of four, Easy the liana's own bar (TIMED.period 3.3 s), as the bar toy's (barHarness.ts
 *  BAR_TEMPO; its own copy: importing that harness here makes an import cycle through the stage loader) */
const LIANA_TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };

export function lianaToyLayout(_setting: Setting): DirectLayout {
  const R = LIANA_ROW;
  return {
    width: R.width, height: 1000, spawn: { x: 140, floor: R.floor }, exit: { x: R.exit, floor: R.floor }, waterY: R.water, tempo: LIANA_TEMPO,
    beats: [
      { name: 'A the ledge', x0: 0, x1: R.lip, floors: [{ x0: 0, x1: R.lip, y: R.floor }], flags: [{ x: R.flag, floor: R.floor }] },
      { name: 'B the liana', x0: R.lip, x1: R.bank, lianas: [{ x: R.liana, top: R.top, bottom: R.bottom }] },
      { name: 'C the bank', x0: R.bank, x1: R.width, floors: [{ x0: R.bank, x1: R.width, y: R.floor }] },
    ],
  };
}

/** A CHAIN on a hand-made stage (ENG-STEPFOOT, for 6-8's long curve): three lianas over deadly water, no perch between, to the right or (`dir` -1) to the left.
 *  `wall`: a wall stood between the second and the third, as a storey's side might. The lianas' x's are asked of lianaChainRow */
export const lianaChainRow = (dir: 1 | -1) => {
  const W = 2600, X = (x: number) => (dir > 0 ? x : W - x);
  return { W, floor: 580, water: 900, lip: X(900), bank: X(1912), x: [1088, 1388, 1700].map(X), top: 153, bottom: 563, X };
};
export function lianaChainLayout(dir: 1 | -1, o: { without?: number; wall?: boolean } = {}): DirectLayout {
  const R = lianaChainRow(dir), span = (a: number, b: number) => { const [p, q] = [R.X(a), R.X(b)]; return { x0: Math.min(p, q), x1: Math.max(p, q) }; };
  return {
    width: R.W, height: 1300, spawn: { x: R.X(140), floor: R.floor }, exit: { x: R.X(2400), floor: R.floor }, waterY: R.water, tempo: LIANA_TEMPO,
    beats: [
      { name: 'the ledge', ...span(0, 900), floors: [{ ...span(0, 900), y: R.floor }], flags: [{ x: R.X(400), floor: R.floor }] },
      {
        name: 'the chain', ...span(900, 1912), lianas: R.x.filter((_, i) => i !== o.without).map((x) => ({ x, top: R.top, bottom: R.bottom })),
        ...(o.wall ? { floors: [{ ...span(1520, 1560), y: 100, thin: 700 }] } : {}),
      },
      { name: 'the bank', ...span(1912, R.W), floors: [{ ...span(1912, R.W), y: R.floor }] },
    ],
  };
}
