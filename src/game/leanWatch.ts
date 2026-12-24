/**
 * leanWatch — ONE PLAY OF THE LEAN TOY, WRITTEN DOWN (ENG-W6HERD; roller.ts): what waiting looks like, told from leaning. Every row: how long its breath was,
 * whether he let go before it went, how long he then rolled it; and over all of it how long his shoulder was to a stone that did not move. Reads the piece's own
 * log, changes nothing. For the toy's page (toy/LeanToyApp.tsx), its hand (tools/difficulty/leanHand.ts) and the tests.
 */
import { LEAN } from './roller.ts';
import type { RollerPiece } from './pieces/rollerPiece.ts';

export interface LeanSay { rows: number; let: number; laughs: number; still: number; rolling: number; lines: string[] }
export function sayLean(w: RollerPiece, ended: number | null): LeanSay {
  const lines: string[] = [], t0 = w.log[0]?.t ?? 0, at = (t: number) => `${(t - t0).toFixed(1).padStart(5)} s`;
  let caught = 0, rows = 0, lets = 0, laughs = 0;
  const went = new Map<string, number>();
  for (const e of w.log) {
    if (e.what === 'go') { rows++; went.set(e.id, e.t); lines.push(`${at(e.t)}  the ${e.id} one goes, after a breath of ${e.s!.toFixed(1)} s`); }
    else if (e.what === 'let') { lets++; lines.push(`${at(e.t)}  LET GO of the ${e.id} one before it went, after ${Math.max(0, e.s! - LEAN.slack).toFixed(1)} s`); }
    else if (e.what === 'no') lines.push(`${at(e.t)}  the ${e.id} one can't go that way`);
    else if (e.what === 'caught') lines.push(`${at(e.t)}  CAUGHT the ${e.id} one, after standing in its way ${(w.waits[caught++] ?? 0).toFixed(1)} s`);
    else if (e.what === 'laugh') { laughs++; lines.push(`${at(e.t)}  the ${e.id} one wakes, laughs, and goes home`); }
    else if (e.what === 'in') lines.push(`${at(e.t)}  the ${e.id} one lies where it belongs`);
    if (['settle', 'drop', 'in', 'wake', 'no'].includes(e.what) && went.has(e.id)) { lines[lines.length - (e.what === 'settle' || e.what === 'drop' || e.what === 'wake' ? 0 : 1)] = `${at(e.t)}  rolled for ${(e.t - went.get(e.id)!).toFixed(1)} s${e.what === 'in' ? ', and lies where it belongs' : e.what === 'drop' ? ', and drops' : e.what === 'wake' ? ', and is stuck' : ''}`; went.delete(e.id); }
  }
  if (w.rows[0].catch) lines.push(`shoves ${rows}, caught ${caught}, laughed at ${laughs}`, ended === null ? 'not finished' : `${at(ended)}  at the way out`);
  else lines.push(`rows ${rows}, let go too soon ${lets}, laughed at ${laughs}`, `leaning through its breaths: ${w.lean.still.toFixed(1)} s; rolling it: ${w.lean.rolling.toFixed(1)} s`, ended === null ? 'not finished' : `${at(ended)}  at the way out`);
  return { rows, let: lets, laughs, still: w.lean.still, rolling: w.lean.rolling, lines };
}
