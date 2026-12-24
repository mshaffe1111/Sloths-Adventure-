/** THE HOUR TURNS AS HE GOES (hourRow.ts; ENG-LIGHT 12-23, for 6-2): by his place alone, never at a cut; the level keeps its own trees; every other level as ever. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hourFaults, hourOf, hourOver, hourPlace, HOURS, newHour, stepHour, type HourStop, HOUR_OUT_DEEP, newOut, outAt, outFaults, outShown, stepOut, type HourOut } from './hourRow.ts';
import { mixHours, hourAtPlace, hourShown, setHourByPlace, setHourShown, setSkyHour, SKY_HOURS, skyHour } from './skyHours.ts';

const row: HourStop[] = [{ set: 'w6white', x: 0 }, { set: 'w6honey', x: 15900, over: 2880 }];

test('the first hour before the passage, the second from its stop on, and evenly between', () => {
  for (const [x, s] of [[0, 0], [13019, 0], [14460, 0.5], [15900, 1], [20000, 1]] as const) assert.ok(Math.abs(hourPlace(row, x) - s) < 1e-3, `x ${x}: ${hourPlace(row, x)}`);
  assert.equal(hourOver(row, 13000), SKY_HOURS.w6white);
  assert.equal(hourOver(row, 16000), SKY_HOURS.w6honey);
});
test('the ground never steps an eye could find: under 3 of 255 in any colour over 48 px, and its edge light too', () => {
  for (let x = 12900; x < 16000; x += 48) {
    const a = hourOver(row, x), b = hourOver(row, x + 48);
    for (const k of ['earth', 'edge'] as const) for (let i = 0; i < 3; i++) assert.ok(Math.abs(a[k][i] * a[k][3] - b[k][i] * b[k][3]) < 3, `${k} at ${x}`);
  }
});
test('what is no colour of the earth is one hour or the other, so the gray stays gray', () => {
  for (const s of [0.2, 0.5, 0.8]) assert.ok([SKY_HOURS.w6white.gray, SKY_HOURS.w6honey.gray].includes(hourOf(row, s).gray));
});
test('walked there and back the shown hour follows him, the next strips are asked for before the passage, the first let go at the stop and asked for again on the way back', () => {
  let st = newHour(row, 200), asked = 0, gone = 0, most = 0;
  assert.deepEqual(st, { s: 0, pair: 0, two: false });
  for (let x = 200; x < 17000; x += 9.5) { const was = st.s; st = stepHour(row, st, x, 1 / 30); most = Math.max(most, Math.abs(st.s - was)); if (st.two && !asked) asked = x; if (st.pair === 1 && !gone) gone = x; }
  assert.ok(asked <= 13020 && asked >= 13020 - HOURS.ahead - 10);
  assert.ok(gone >= 15900 && gone < 16900, `let go at ${gone}`);
  assert.ok(most < 0.02, `a step of ${most}`);
  assert.equal(st.s, 1);
  for (let x = 17000; x > 12000; x -= 9.5) st = stepHour(row, st, x, 1 / 30);
  assert.equal(st.pair, 0);
  assert.ok(st.s < 0.001);
});
test('put back at a flag far off it is that place\'s hour at once', () => assert.equal(stepHour(row, { s: 1, pair: 1, two: false }, 9000, 1 / 30).s, 0));

test('a row is refused that would be a switch, begins elsewhere, or passes to an hour with no dye', () => {
  assert.deepEqual(hourFaults(row, 'w6white', 20732), []);
  assert.match(hourFaults([row[0], { set: 'w6honey', x: 15900, over: 800 }], 'w6white', 20732).join(), /a switch/);
  assert.match(hourFaults(row, 'w6noon', 20732).join(), /plays in/);
  assert.match(hourFaults([row[0], { set: 'w6night', x: 15900 }], 'w6white', 20732).join(), /no colour/);
  assert.match(hourFaults([row[0], { set: 'w6honey', x: 30000 }], 'w6white', 20732).join(), /outside/);
});
test('a stage with one hour asks for that and nothing else, and a new stage forgets the last one\'s row', () => {
  setSkyHour('w6white');
  setHourByPlace((x) => hourOver(row, x)); setHourShown(hourOf(row, 1));
  assert.equal(hourAtPlace(17000), SKY_HOURS.w6honey);
  assert.equal(hourShown(), SKY_HOURS.w6honey);
  assert.equal(skyHour(), SKY_HOURS.w6white, 'what is stamped again and again keeps the first');
  setSkyHour('w6noon');
  assert.equal(hourAtPlace(17000), SKY_HOURS.w6noon);
  assert.equal(hourShown(), SKY_HOURS.w6noon);
  setSkyHour(null);
  assert.equal(hourAtPlace(17000), null);
});
test('what is stamped at many places takes one of a few hours, never one of its own a px', () => {
  const seen = new Set(Array.from({ length: 300 }, (_, i) => hourOver(row, 12900 + i * 11, true)));
  assert.ok(seen.size >= 5 && seen.size <= 7, `${seen.size}`);
});

// ── at a moment, once and for good (HourOut; the lead for 7-4: "rain to noon at the moment he comes out, not at a place; it must hold after a put-back and never flash") ──
const out: HourOut = { set: 'w7noon', over: 7000, from: 6600, to: 6900 };
const run = (feet: number[], st = newOut()) => feet.map((y) => (st = stepOut(out, st, y, 1 / 30)));
test('the hour turns only for one who has been below and climbs out: his way down past the same line leaves it as it is', () => {
  const down = run(Array.from({ length: 300 }, (_, i) => 6000 + i * 5));
  assert.ok(down.every((q) => q.k === 0)); assert.ok(down.at(-1)!.been);
  // (a hop over the line on the way down, and he has not been below)
  assert.ok(run([6990, 7010, 6990, 7000 + HOUR_OUT_DEEP, 6990]).every((q) => q.k === 0));
});
test('it passes over in one smooth run, by his clock and not his place, and holds through a put-back, a fall and a walk back down', () => {
  let st = run([7000 + HOUR_OUT_DEEP + 1]).at(-1)!, was = 0, most = 0, frames = 0;
  // (put back to the last flag, high over the line, in the middle of it; then down again and up again)
  for (const y of [...Array(20).fill(6995), ...Array(30).fill(5200), ...Array(30).fill(7600), ...Array(60).fill(6900)]) {
    st = stepOut(out, st, y, 1 / 30); const k = outShown(st.k);
    assert.ok(k >= was, 'never back'); most = Math.max(most, k - was); was = k; if (k < 1) frames++;
  }
  assert.equal(was, 1); assert.ok(most < 0.03, `a step of ${most}`); assert.ok(frames >= 60 && frames <= 90, `${frames} frames`);
  assert.equal(newOut().k, 0, 'and a level begun anew begins in its first hour');
});
test('what is baked: the halls above in the first hour, the way out in the new one, smooth between them', () => {
  assert.equal(outAt('w7rain', out, undefined), SKY_HOURS.w7rain); assert.equal(outAt('w7rain', out, 6600), SKY_HOURS.w7rain); assert.equal(outAt('w7rain', out, 6900), SKY_HOURS.w7noon);
  for (let y = 6600; y < 6900; y += 20) { const a = outAt('w7rain', out, y), b = outAt('w7rain', out, y + 20); for (let i = 0; i < 3; i++) assert.ok(Math.abs(a.earth[i] - b.earth[i]) < 14); }
});
test('the rain thins out as the noon comes, and noon has none', () => {
  const drops = Array.from({ length: 49 }, (_, i) => mixHours('w7rain', 'w7noon', i / 48).rain ?? 0);
  assert.ok(drops[0] >= 40); assert.equal(drops.at(-1), 0); for (let i = 1; i < drops.length; i++) assert.ok(drops[i] <= drops[i - 1] && drops[i - 1] - drops[i] <= 3);
});
test('a turn that cannot be is told by name', () => {
  assert.deepEqual(outFaults(out, 'w7rain', 9000), []);
  assert.match(outFaults(out, 'w7noon', 9000).join(), /begins in/); assert.match(outFaults(out, null, 9000).join(), /no hour of its own/);
  assert.match(outFaults({ ...out, over: 8900 }, 'w7rain', 9000).join(), /under it/); assert.match(outFaults({ ...out, to: 6000 }, 'w7rain', 9000).join(), /passes over/); assert.match(outFaults({ ...out, s: 0.5 }, 'w7rain', 9000).join(), /a switch/);
});
