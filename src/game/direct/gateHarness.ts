/**
 * THE WINCH-GATE on one toy row (ENG-48A P3; 4-8 "Her Cliff, Floor by Floor" in World 4's mix, floor III: "a winch-gate worked from above
 * lifts after the horn; go under"; on 4-4's horn clock): `window.__play('4-62')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 * One floor: the gate across it, hung from its pulley above; the shrine past it.
 * Read by gateRow.test.ts (the real engine, both settings) and tools/inspect/bots48.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const GATE_TOY = '4-62';
/** (Easy's cycle is longer: the lay doubles its warn and its open spell, and a shut spell still comes between) */
export const GATE_ROW = { floor: 700, width: 2400, spawn: 160, gate: 1100, period: 8, easyPeriod: 11, warn: 1.5, open: 2.5, offset: 0, exit: 1800 } as const;

export function gateToyLayout(setting: Setting): DirectLayout {
  const T = GATE_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [{
      name: 'A the winch-gate', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }],
      winchGates: [{ x: T.gate, floor: T.floor, period: setting === 'easy' ? T.easyPeriod : T.period, warn: T.warn, open: T.open, offset: T.offset }],
    }],
  };
}
