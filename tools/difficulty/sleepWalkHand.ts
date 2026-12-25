/**
 * 8-7 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (tools/testlink/sleephand.ts, ENG-W6HERD), in the bare engine: for whoever asks how long the level is (tools/inspect/wayHands.ts: handMadePace.test.ts,
 * stageQuality.test.ts). The loop is tools/testlink/sleepsim.ts's: what he sees of them is `late` s old, and his thumb goes a little later still, never twice alike. By real touches: sleepplay.mjs --id 8-7
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { SLEEP_TOY, sleepPainted } from '../../src/game/direct/sleepwalkHarness.ts';
import type { Sleepwalk, Walker } from '../../src/game/sleepwalk.ts';
import { hand as newHand } from '../testlink/sleephand.ts';

type Act = { do: string; dir?: number; stop?: number };
/** how old what he sees is (s): he knows the way; an ordinary child */
export const LATE87 = { quick: 0.2, typical: 0.5 } as const;
export function playSleep(s: Setting, who: keyof typeof LATE87, seed = 1): { out: boolean; at: string } {
  const r = chairToy(SLEEP_TOY, (q) => sleepPainted('level', q), s), late = LATE87[who], run = () => (r.e as unknown as { pieces: Array<{ kind: string; run: Sleepwalk }> }).pieces.find((q) => q.kind === 'sleepwalk')!.run, over = () => (r.e as unknown as { exitTotemReached: boolean }).exitTotemReached;
  let n = seed * 91; const d = () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; };
  const hand = newHand(4, true, false), seen: Walker[][] = []; let hung = false, was = '', last = 0, wait = 0, act: Act = { do: 'stand' }, next = act, two = 0;
  r.frame({});
  for (let k = 0; k < 30 * 240 && !run().done; k++) {
    const q = run(), p = r.p; seen.push(q.walkers.map((w) => ({ ...w }))); const old = seen[Math.max(0, seen.length - 1 - Math.round(late * 30))];
    // (he hangs: the thumb that ran him in lifts)
    if (q.hangs && !hung && act.do === 'run') { act = next = { do: 'stand' }; was = ''; } hung = !!q.hangs;
    const want = hand({ t: q.t, x: p.x, y: p.y, vx: p.vx, g: p.grounded, hangs: q.hangs?.gap ?? null, walkers: old, crossed: q.crossed, row: q.row, easy: q.easy, noses: q.noses }) as Act;
    if (want.do !== 'keep' && JSON.stringify(want) !== JSON.stringify(next)) { next = want; wait = Math.round((late * 0.35 + d() * late * 0.5) * 30); }
    if (!(act.do === 'twice' && two > 0) && wait-- <= 0) { const key = JSON.stringify(next); if (key !== was) { act = next; was = key; last = q.t; if (act.do === 'flick') { r.frame({ ...(act.dir === 1 ? { right: true } : act.dir === -1 ? { left: true } : {}), press: true, jump: true }); continue; } } }
    if (act.do === 'run' && act.stop !== undefined && (act.stop - p.x) * act.dir! < 25) { act = { do: 'stand' }; was = JSON.stringify(act); if (next.do === 'run') next = act; }
    if (act.do === 'flick' && q.t - last > 0.35) { act = next = { do: 'stand' }; was = ''; }
    if (act.do === 'twice') { if (q.hangs) two = 99; r.frame(two > 24 ? {} : { press: two === 0 || two === 10, jump: true }); if (++two > 24) { two = 0; act = next = { do: 'stand' }; was = ''; } continue; }
    two = 0;
    r.frame({ ...(act.do !== 'stand' && act.dir === 1 ? { right: true } : act.do !== 'stand' && act.dir === -1 ? { left: true } : {}), jump: act.do === 'flick', ...(act.do === 'down' || act.do === 'slide' ? { down: true } : {}) });
  }
  // (they are in bed: he lies down beside them, and the level ends by itself)
  for (let k = 0; k < 30 * 20 && run().done && !over(); k++) r.frame({});
  return { out: over(), at: `x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)}, ${run().walkers.map((w) => w.how).join(' ')}` };
}
