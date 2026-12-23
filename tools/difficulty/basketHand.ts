/**
 * THE SHARED HAND ON THE BASKET'S NEW MOVES (ENG-W6BASKET): hand.ts measures leaps between floors; these are not leaps, so its three hands (HANDS, its habits
 * unchanged: how late, and how often they go without looking) do them here, over and over on the real engine through its own input, 300 tries a hand.
 *   freeze   shuffling along a watched stretch: the ears go up, he lets go, his lateness after he sees it. A miss: caught in that look
 *   hop      at the lip between two looks: out, over the gap and into the next basket. A miss: caught, or in the water
 *   line     on the front raft's middle as a look ends: off from over the rings. A miss: the spear
 *   queue    the whole line, from the dock to the broken lid. Counted: caught, speared, and the seconds it takes
 *   npx tsx tools/difficulty/basketHand.ts <freeze|hop|line|queue> <normal|easy> [--n 300]
 * READ IT AS ROUGH, as hand.ts says: the habits are guesses.
 */
import '../../src/game/headlessDom.ts';
import { HABITS, HANDS, VERSION, type Who } from './hand.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { basketRow, LUNCH_TOY, LUNCH_TOYS, QUEUE_TOY, queueRow } from '../../src/game/direct/basketHarness.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { BasketPiece } from '../../src/game/pieces/basketPiece.ts';

const DT = 1 / 30, [move, setting] = process.argv.slice(2) as ['freeze' | 'hop' | 'line' | 'queue', 'normal' | 'easy'];
const N = Number(process.argv[process.argv.indexOf('--n') + 1]) || 300, id = move === 'line' || move === 'queue' ? QUEUE_TOY : LUNCH_TOY, lay = LUNCH_TOYS.find(([k]) => k === id)![1];
let seed = 58;
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
setDifficulty(setting);
DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
withFixtureConfig(threadFixtureLevel(id), () => {
  const r = new RealPlay(id, 1), w = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'basket') as unknown as BasketPiece, p = r.p;
  r.safe = false;
  const L = basketRow(setting), Q = queueRow(setting), row = w.rows[move === 'freeze' ? 1 : move === 'hop' ? 2 : 0];
  const host = (r.e as unknown as { pieceHost: never }).pieceHost;
  /** everything as it starts, him in his basket at (x, y), that row's clock at `c` */
  const start = (x: number, y: number, c: number) => {
    w.respawn(host); p.x = x; p.y = y; p.vx = p.vy = 0; p.grounded = true; p.hp = 5; p.invincibleTimer = 0; r.died = false;
    (r.e as unknown as { lives: number }).lives = 9;
    const b = w.baskets.find((q) => w.rows[q.row] === row)!;
    b.x = x; b.y = y; w.worn = b; w.wornT = 1; w.back = { x, y, basket: b, row };
    for (const q of w.rows) q.slept = true;
    row.clock = c;
  };
  const bad = (hp: number) => !!w.caught || p.hp < hp || r.died;
  for (const who of ['sure', 'ordinary', 'child'] as Who[]) {
    const H = HANDS[who]; let miss = 0, caught = 0, spear = 0, secs = 0, lost = 0, stuck = 0;
    /** his lateness for one thing he does, and is it one he does without looking */
    const late = () => HABITS.see + rnd() * H.late, blind = () => rnd() < 1 / H.early;
    const every = row.t.ears + row.t.look + row.t.free;
    for (let n = 0; n < N; n++) {
      if (move === 'freeze') {
        start(L.b.x0 + 60 + rnd() * 100, 770, row.t.first - 0.5 - rnd() * 0.4);
        // (going without looking: he sees it only as the otter turns)
        const go = late() + (blind() ? row.t.ears : 0); let seen = 0, was = '';
        for (let i = 0; i < 30 * 6; i++) { r.frame(seen > go ? {} : { right: true }); if (row.phase !== 'free') seen += DT; if (w.caught) { miss++; break; } if (was === 'look' && row.phase === 'free') break; was = row.phase; }
      } else if (move === 'hop') {
        const lip = L.c.gap[0];
        start(lip - 14, L.c.low, row.t.first + row.t.ears + row.t.look - 0.05);
        const hp = p.hp, go = blind() ? row.t.free * rnd() : late(), flick = rnd() * H.late * HABITS.flick, stop = late();
        let t = -1, since = 0, freeze = -1, end = '';
        for (let i = 0; i < 30 * 9 && !end; i++) {
          const pad: Pad = {}, was = t;
          if (row.since >= 0) since += DT;
          if (since > go && t < 0) t = 0;
          if (t >= 0) { t += DT; pad.right = true; if (was < flick && t >= flick) pad.press = true; if (t >= flick && t < flick + HABITS.hold) pad.jump = true; }
          // (the next ears: he lets go, late, if he is in a basket by then)
          if (row.phase !== 'free' || freeze >= 0) { freeze = Math.max(0, freeze) + DT; if (freeze > stop && w.worn) pad.right = false; }
          r.frame(pad);
          if (bad(hp)) { miss++; if (w.caught) caught++; else lost++; end = 'bad'; } else if (freeze > row.t.ears + row.t.look && w.worn?.home.x === L.c.next) end = 'ok';
        }
        // (never in the next basket in all that time: a miss too)
        if (!end) { miss++; stuck++; }
      } else if (move === 'line') {
        start(Q.q.x0 + Q.q.pitch / 2 + (rnd() - 0.5) * 30, Q.q.floor, row.t.first + row.t.ears + row.t.look - 0.05);
        const hp = p.hp, go = late() + (blind() ? 0.6 : 0); let since = 0;
        for (let i = 0; i < 30 * 4; i++) { if (row.since >= 0) since += DT; r.frame(since > go ? { right: true } : {}); if (p.hp < hp || p.x < Q.q.x0 - 20) { miss++; break; } if (since > row.t.free - 0.3) break; }
      } else {
        start(Q.basket, 770, 0);
        let go = 0.2, seen = 0, phase = row.phase, i = 0;
        for (; i < 30 * 120; i++) {
          if (row.phase !== phase) { phase = row.phase; seen = 0; go = phase === 'free' ? late() : phase === 'ears' ? late() + (blind() ? row.t.ears : 0) : go - row.t.ears; }
          seen += DT;
          const walk = phase === 'free' ? seen > go : seen < go, hp = p.hp, had = !!w.caught;
          r.frame(walk ? { right: true } : {});
          if (p.hp < hp) { spear++; p.hp = 5; }
          if (w.caught && !had) caught++;
          if (row.done) break;
          // (put back on the dock by the spear: he goes to his basket and on)
        }
        secs += i * DT; if (!row.done) miss++;
      }
    }
    if (move === 'queue') console.log(`${setting} ${who}: caught ${(caught / N).toFixed(2)} a crossing, speared ${(spear / N).toFixed(2)}, ${Math.round(secs / N)} s each, ${miss} of ${N} not over in 120 s`);
    else console.log(`${setting} ${move} ${who}: about ${Math.round((100 * miss) / N)} in 100 miss (${miss} of ${N}${move === 'hop' ? `: ${caught} caught, ${lost} in the water, ${stuck} never in it` : ''})`);
    void every;
  }
  console.log(`(${VERSION})`);
});
