/**
 * R-165.207 (buildcheck's slow first builds): the reach memo (physics.ts) fills a whole table in one pass per flight instead of one full
 * simulation per height asked.
 *   - Every entry equals the old height-at-a-time simulation, written out here frozen as it was (simulateReach before R-165.207), for
 *     every table the game asks (jump, bounce, held jump, tree hop and leap, the 190/160 vault, the leaf: both ticks): densely over the
 *     heights stages use, sparsely over the table's whole range, and past it (the per-height path).
 *   - maxDropReach reads the tables: every key equals the old one, which simulated each drop again (frozen here as it was).
 *   - Filling 1-1's eight tables costs a bounded number of air frames: the height-at-a-time memo flew millions for the same asks.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { airStep, EASY_HOLD, flightReach, maxDropReach, PHYS, reachFramesFlown, SIM_DTS, type AirBody, type FlightOpts } from './physics.ts';
import { GLIDE } from './glide.ts';

/** simulateReach as it was before R-165.207 (physics.ts), frozen: the oracle */
function oldSimulateReach(dy: number, v0: number, vx: number, dbl: boolean, dt: number, glide = false): number {
  const o: FlightOpts = { v0, vx, dbl, dt, glide };
  const target = -dy;
  const tries = o.dbl ? Array.from({ length: 36 }, (_, i) => i * o.dt * (1 / 30 / o.dt)) : [-1];
  let best = -1;
  for (const tD of tries) {
    const b: AirBody = { x: 0, y: 0, vx: o.vx, vy: -o.v0 };
    let t = 0;
    let doubled = !o.dbl;
    let fallT = 0;
    let left: number = GLIDE.maxTime;
    for (let i = 0; i < 600; i++) {
      if (!doubled && t >= tD - 1e-9) {
        b.vy = -PHYS.doubleV;
        doubled = true;
      }
      const prev = b.y;
      if (glide) {
        const x0 = b.x, y0 = b.y;
        airStep(b, o.dt, 1, false);
        b.x = x0;
        b.y = y0;
        if (b.vy <= -GLIDE.refillUp) left = GLIDE.maxTime;
        fallT = b.vy > GLIDE.minFall ? fallT + o.dt : 0;
        if (fallT >= GLIDE.onset && left > 0) {
          left = Math.max(0, left - o.dt);
          if (b.vy > GLIDE.fallSpeed) b.vy = Math.max(GLIDE.fallSpeed, b.vy - GLIDE.brake * o.dt);
        }
        b.x += b.vx * o.dt;
        b.y += b.vy * o.dt;
      } else airStep(b, o.dt, 1, false);
      t += o.dt;
      if (b.vy >= 0 && prev <= target + 14 && b.y >= target) {
        if (b.x > best) best = b.x;
        break;
      }
      if (b.y > target + 400) break;
    }
  }
  return best;
}

type Kind = Omit<FlightOpts, 'dt'> & { name: string };
/** the tables 1-1's build asks (reachJump, reachBounce: physics.ts) */
const ONE_ONE: Kind[] = [
  { name: 'jump', v0: PHYS.jumpV, vx: PHYS.maxRun, dbl: false },
  { name: 'jump+double', v0: PHYS.jumpV, vx: PHYS.maxRun, dbl: true },
  { name: 'bounce', v0: PHYS.bounceV, vx: PHYS.maxRun, dbl: false },
  { name: 'bounce+double', v0: PHYS.bounceV, vx: PHYS.maxRun, dbl: true },
];
/** every other table a caller asks (reachJumpHeld, levelCheck's vault, tree hop and leap, the leaf) */
const OTHERS: Kind[] = [
  { name: 'held jump', v0: Math.round(PHYS.jumpV * Math.sqrt(EASY_HOLD)), vx: PHYS.maxRun, dbl: true },
  { name: 'vault', v0: 190, vx: 160, dbl: false },
  { name: 'tree hop', v0: PHYS.treeHopV, vx: 240, dbl: true },
  { name: 'tree leap', v0: PHYS.treeLeapV, vx: 330, dbl: true },
  { name: 'leaf jump', v0: PHYS.jumpV, vx: PHYS.maxRun, dbl: true, glide: true },
  { name: 'leaf bounce', v0: PHYS.bounceV, vx: PHYS.maxRun, dbl: false, glide: true },
  { name: 'leaf drop', v0: 0, vx: PHYS.maxRun, dbl: false, glide: true },
];

function check(k: Kind, dt: number, heights: Iterable<number>): number {
  let n = 0;
  for (const dy of heights) {
    const got = flightReach(dy, { ...k, dt });
    // (the memo answers each height at its 2 px step: physics.ts reachAt)
    const want = oldSimulateReach(Math.round(dy / 2) * 2, k.v0, k.vx, k.dbl, dt, !!k.glide);
    if (!Object.is(got, want)) assert.fail(`${k.name} at 1/${Math.round(1 / dt)} s, dy ${dy}: ${got}, the old simulation ${want}`);
    n++;
  }
  return n;
}
const span = (a: number, b: number, step: number) => ({ *[Symbol.iterator]() { for (let v = a; v <= b; v += step) yield v; } });

test('R-165.207: filling 1-1\'s eight reach tables flies a bounded number of air frames (the height-at-a-time memo flew millions)', () => {
  const before = reachFramesFlown();
  for (const k of ONE_ONE) for (const dt of SIM_DTS) for (let dy = -2000; dy <= 1200; dy += 2) flightReach(dy, { ...k, dt });
  const flown = reachFramesFlown() - before;
  assert.ok(flown <= 120_000, `filling 1-1's tables flew ${flown} air frames (ceiling 120,000)`);
});

test('R-165.207: every reach table entry equals the old height-at-a-time simulation (1-1\'s tables densely, every 2 px stages use)', () => {
  let n = 0;
  for (const k of ONE_ONE) for (const dt of SIM_DTS) n += check(k, dt, span(-2400, 1200, 2));
  assert.ok(n > 14_000);
});

test('R-165.207: every other table the game asks equals the old simulation (every 6 px over the heights stages use)', () => {
  for (const k of OTHERS) for (const dt of SIM_DTS) check(k, dt, span(-2400, 1200, 6));
});

test('R-165.207: the whole table range and past it (the per-height path) equal the old simulation, sampled', () => {
  for (const k of [...ONE_ONE, ...OTHERS]) for (const dt of SIM_DTS) {
    check(k, dt, span(-8192, 8192, 194));
    check(k, dt, [-8192, -8191, -8190, 8190, 8191, 8192, -8193, -8194, -9000, 8193, 8194, 9000, -0.9, 0.9, 1, -1, 3, -3]);
  }
});

test('R-165.207: maxDropReach, read from the tables, equals the old one that simulated every drop (every key to past the table range)', () => {
  // (the old maxDropReach, frozen: the most of 0 and every drop's reach to (key + 1) x 80 px, jump and bounce, single and double, both
  // ticks, plus 32; its running most is kept per drop here so each key is not flown again)
  let most = 0;
  const old: number[] = [];
  for (let d = 0; d <= 122; d++) {
    for (const dt of SIM_DTS) for (const dbl of [false, true]) most = Math.max(most, oldSimulateReach(-d * 80, PHYS.jumpV, PHYS.maxRun, dbl, dt), oldSimulateReach(-d * 80, PHYS.bounceV, PHYS.maxRun, dbl, dt));
    old.push(most);
  }
  for (let key = 0; key <= 121; key++) {
    for (const maxDrop of key ? [key * 80, key * 80 - 79, key * 80 - 33.5] : [0, -50]) {
      assert.equal(maxDropReach(maxDrop), old[key + 1] + 32, `maxDropReach(${maxDrop})`);
    }
  }
});

// ENG-AIRFAST: heights past the table's range are filled in one pass per flight too (physics.ts fillFar), not flown one at a time
test('ENG-AIRFAST: heights past the table\'s range equal the old simulation (every table, both ticks; one table densely)', () => {
  for (const k of [...ONE_ONE, ...OTHERS]) for (const dt of SIM_DTS) {
    check(k, dt, span(-24000, -8194, 258));
    check(k, dt, span(8194, 12000, 950));
    check(k, dt, [-8193, -8193.1, -8194.9, -60000, 60000]);
  }
  for (const dt of SIM_DTS) check(ONE_ONE[1], dt, span(-12400, -12000, 2));
});

test('ENG-AIRFAST: asking 3,900 heights past the table flies one table\'s flights once, not a flight set per height', () => {
  const k = { v0: PHYS.jumpV + 1, vx: PHYS.maxRun, dbl: true, dt: SIM_DTS[0] };
  const before = reachFramesFlown();
  for (let dy = -8194; dy >= -16000; dy -= 2) flightReach(dy, k);
  const flown = reachFramesFlown() - before;
  // (36 tries x 600 frames: the whole far fill; one height at a time flew up to that per height)
  assert.ok(flown <= 36 * 600, `asking 3,900 heights past the table flew ${flown} air frames (ceiling ${36 * 600})`);
});

/**
 * ENG-AIRFAST2 (the lead's 4:18 PM condition): past the table, EVERY 2 px height from the table's edge to LCDUMP_DEEPEST + 8192 px under
 * the take-off (and as far over it), for every table reachAt serves, both ticks, equals the old one-height flight. LCDUMP_DEEPEST: the
 * deepest height `lcdump --layouts 16` asks reachAt (all 3264 builds, instrumented, reference/qa-reports/ENG-AIRFAST2/logs). The oracle
 * flies each try once with oldSimulateReach's own frames (they never depend on the height) and replays oldSimulateReach's per-height loop
 * over them, frame for frame: the same answer as flying it again per height (held to oldSimulateReach itself on a sample, below).
 */
const LCDUMP_DEEPEST = -27363;
/** the highest it asks (+11,275 px) */
const LCDUMP_HIGHEST = 11275;
/** every table lcdump asks reachAt (the same run: 14 kinds, both ticks, 28 tables): ONE_ONE and OTHERS, and these three */
const MORE: Kind[] = [
  { name: 'held jump, no double', v0: Math.round(PHYS.jumpV * Math.sqrt(EASY_HOLD)), vx: PHYS.maxRun, dbl: false },
  { name: 'leaf jump, no double', v0: PHYS.jumpV, vx: PHYS.maxRun, dbl: false, glide: true },
  { name: 'leaf bounce, double', v0: PHYS.bounceV, vx: PHYS.maxRun, dbl: true, glide: true },
];
interface Path { prev: Float64Array; y: Float64Array; x: Float64Array; vy: Float64Array; deepest: number; highest: number }
function oldPaths(v0: number, vx: number, dbl: boolean, dt: number, glide: boolean): Path[] {
  const tries = dbl ? Array.from({ length: 36 }, (_, i) => i * dt * (1 / 30 / dt)) : [-1];
  return tries.map((tD) => {
    const p: Path = { prev: new Float64Array(600), y: new Float64Array(600), x: new Float64Array(600), vy: new Float64Array(600), deepest: -Infinity, highest: Infinity };
    const b: AirBody = { x: 0, y: 0, vx, vy: -v0 };
    let t = 0, doubled = !dbl, fallT = 0, left: number = GLIDE.maxTime;
    for (let i = 0; i < 600; i++) {
      if (!doubled && t >= tD - 1e-9) { b.vy = -PHYS.doubleV; doubled = true; }
      p.prev[i] = b.y;
      if (glide) {
        const x0 = b.x, y0 = b.y;
        airStep(b, dt, 1, false);
        b.x = x0;
        b.y = y0;
        if (b.vy <= -GLIDE.refillUp) left = GLIDE.maxTime;
        fallT = b.vy > GLIDE.minFall ? fallT + dt : 0;
        if (fallT >= GLIDE.onset && left > 0) {
          left = Math.max(0, left - dt);
          if (b.vy > GLIDE.fallSpeed) b.vy = Math.max(GLIDE.fallSpeed, b.vy - GLIDE.brake * dt);
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      } else airStep(b, dt, 1, false);
      t += dt;
      p.y[i] = b.y; p.x[i] = b.x; p.vy[i] = b.vy;
      if (b.y > p.deepest) p.deepest = b.y;
      if (b.y < p.highest) p.highest = b.y;
    }
    return p;
  });
}
/** oldSimulateReach's per-height loop over the flown frames (a try whose feet never get down to the height can neither land on it nor
 *  fall 400 px past it: its loop runs out, -1) */
function replay(paths: Path[], dy: number): number {
  const target = -dy;
  let best = -1;
  for (const p of paths) {
    if (p.deepest < target) continue;
    for (let i = 0; i < 600; i++) {
      if (p.vy[i] >= 0 && p.prev[i] <= target + 14 && p.y[i] >= target) { if (p.x[i] > best) best = p.x[i]; break; }
      if (p.y[i] > target + 400) break;
    }
  }
  return best;
}

test('ENG-AIRFAST2: every 2 px height past the table, to 8192 px past the deepest lcdump asks, equals the old flight (every table, both ticks)', () => {
  let n = 0, landed = 0;
  const kinds = [...ONE_ONE, ...OTHERS, ...MORE];
  assert.equal(kinds.length, 14);
  for (const k of kinds) for (const dt of SIM_DTS) {
    const paths = oldPaths(k.v0, k.vx, k.dbl, dt, !!k.glide);
    // (every height any of its flights comes to lies inside the range checked: past it both answer -1, the old flight never getting there
    // and fillFar landing only heights a frame crosses)
    for (const p of paths) assert.ok(p.deepest < -(LCDUMP_DEEPEST - 8192) && -p.highest < LCDUMP_HIGHEST + 8192, `${k.name}: a flight leaves the range checked`);
    // (the replay is the old flight: held to oldSimulateReach itself every 514 px)
    for (let dy = -8194; dy >= LCDUMP_DEEPEST - 8192; dy -= 514) assert.equal(replay(paths, dy), oldSimulateReach(dy, k.v0, k.vx, k.dbl, dt, !!k.glide), `${k.name} replay at ${dy}`);
    const check1 = (dy: number) => {
      const got = flightReach(dy, { ...k, dt }), want = replay(paths, dy);
      if (!Object.is(got, want)) assert.fail(`${k.name} at 1/${Math.round(1 / dt)} s, dy ${dy}: ${got}, the old flight ${want}`);
      n++;
      if (want >= 0) landed++;
    };
    for (let dy = -8194; dy >= LCDUMP_DEEPEST - 8192; dy -= 2) check1(dy);
    for (let dy = 8194; dy <= LCDUMP_HIGHEST + 8192; dy += 2) check1(dy);
  }
  console.log(`# ${n} heights past the table (-8194 to ${LCDUMP_DEEPEST - 8192}, 8194 to ${LCDUMP_HIGHEST + 8192}, every 2 px, 28 tables): ${landed} land, all equal`);
  assert.ok(n > 300_000 && landed > 10_000, `${n} heights, ${landed} landed`);
});
