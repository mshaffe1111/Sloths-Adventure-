/**
 * THE FEAST'S RULES (ENG-W5D; w5Feast.ts): the jelly's wobble, the hidden petal, the sniff, LET IT BREAK's flights and the maker's faults,
 * pure (no engine). feastPlay.test.ts plays them on the real engine; feastRow.test.ts runs the bots.
 * Planted: every fault the maker names, one bad row each: it throws.
 */
import './headlessDom.ts';
import { drawFeastFar, drawFeastGround, farShown } from './w5FeastLook.ts';
import { CAKE, CLOTHS, standings, TABLE, tables } from './w5FeastTable.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { coatsOf, ICING, JOINS } from './w5FeastIcing.ts';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type Beat, type DirectLayout } from './direct/lay.ts';
import type { Platform } from './types.ts';
import { cookieToyLayout, COOKIE_TOY, FEAST_ROW, feastToyLayout, FEAST_TOY, FEAST_TOYS, hillToyLayout, HILL_TOY, HILL_ROW, jellyToyLayout, JELLY_ROW, JELLY_TOY, RUN_ROW, RUN_TOY, runToyLayout, sniffToyLayout, SNIFF_TOY } from './direct/feastHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { generateAllLevels } from './worldsData.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { PHYS } from './physics.ts';
import {
  FAR, type FeastRow,
  BEETLE, COOKIE, CREAM, CUBE, DROP, DROP_STEERS, DROP_V, dropFaults, FEAST_TEACH, flyDrop, hopTime, JELLY, landJelly, newFeast, newJelly, PETAL_OVER, RUN, riseOf, shellTop, SNIFF, newSniff,
  stepJelly, stepSniff, swelling, throwFor, type SniffCake,
} from './w5Feast.ts';
import { ALL_DOT_LINES } from './dotLines.ts';

const DT = 1 / 30;

test("the words are the lead's, each held once, each in Dot's approved set", () => {
  assert.deepEqual(FEAST_TEACH, {
    jelly: 'Jelly! Land on it and bounce.', cookie: 'Cookies crack. Don\'t stand about.', shell: 'Shells, yes. Cream, no.',
    sniff1: 'Pokey. No.', sniff2: 'I was only smelling it.', sniff3: 'No smelling either.',
  });
  for (const text of Object.values(FEAST_TEACH)) assert.equal(ALL_DOT_LINES.filter((l) => l.text === text).length, 1, text);
});

test('the wobble: a landing sends it on, it reaches the next jelly as a straight hop does, and only a hop that lands then goes higher', () => {
  let b = Array.from({ length: 4 }, newJelly);
  const first = landJelly(b, 0);
  assert.equal(first.k, 1, 'the first landing is a plain bounce');
  b = first.b;
  const T = hopTime(PHYS.bounceV), n = Math.round(T / DT);
  const at: number[][] = [[], [], [], []];
  for (let k = 1; k <= 3 * n + 20; k++) { b = b.map((j) => stepJelly(j, DT)); b.forEach((j, i) => { if (swelling(j)) at[i].push(k * DT); }); }
  assert.equal(at[0].length, 0, 'the one he left does not swell: bouncing on the spot goes no higher');
  for (const i of [1, 2, 3]) assert.ok(at[i][0] <= i * T && at[i].at(-1)! >= i * T, `jelly ${i} swells from ${at[i][0]?.toFixed(2)} to ${at[i].at(-1)?.toFixed(2)} s: ${(i * T).toFixed(2)} s is in it`);
  // (a full run flies over the next one, 233 px on a 112 px pitch, and lands on the third as it lies still: the road never needs the swell)
  assert.ok(!(at[2][0] <= T + 0.1), 'landing two on after one hop is a plain bounce');
  // planted: no wobble sent, no jelly ever swells
  let dead = landJelly(Array.from({ length: 4 }, newJelly), 0).b.map((j) => ({ ...j, due: Infinity })), any = false;
  for (let k = 0; k < 90; k++) { dead = dead.map((j) => stepJelly(j, DT)); any ||= dead.some(swelling); }
  assert.ok(!any, 'planted (no wobble): never a swell');
});

test('the hidden petal: a swell and a second jump take it, a plain bounce and a second jump do not', () => {
  // (the engine picks a petal within 34 px of the point 20 over his feet)
  const top = (v: number) => riseOf(v) + riseOf(PHYS.doubleV) + 20 + 34;
  assert.ok(top(PHYS.bounceV) < PETAL_OVER - 20, `plain reaches ${top(PHYS.bounceV).toFixed(0)}, the petal is ${PETAL_OVER} up`);
  assert.ok(top(PHYS.bounceV * JELLY.swell) > PETAL_OVER + 20, `a swell reaches ${top(PHYS.bounceV * JELLY.swell).toFixed(0)}`);
});

test('the shell breathes a few px, slowly, under a plain hop, on its own clock', () => {
  let lo = Infinity, hi = -Infinity, most = 0;
  for (let k = 0; k < 300; k++) { const y = shellTop({ y: 900 }, k * DT); lo = Math.min(lo, y); hi = Math.max(hi, y); most = Math.max(most, Math.abs(y - shellTop({ y: 900 }, (k + 1) * DT))); }
  assert.ok(Math.abs(hi - lo - 2 * BEETLE.amp) < 0.1 && 900 - lo <= 70, `from ${(900 - hi).toFixed(1)} to ${(900 - lo).toFixed(1)} px up`);
  assert.ok(most < 0.4, `at most ${most.toFixed(2)} px a frame`);
});

test('the sniff: under 1.2 s, half a step back, once a cake, never in the air, never two in a row', () => {
  assert.ok(SNIFF.lean + SNIFF.tug < 1.2);
  const cakes = [500, 1100].map((x, i) => ({ x, y: 900, id: i, take: 0 })) as SniffCake[];
  const side = (i: number) => ({ x: cakes[i].x - SNIFF.w / 2 - 19, y: 900, grounded: true });
  assert.ok(!stepSniff(newSniff(2), cakes, { ...side(0), grounded: false }, 1, DT).began, 'in the air: nothing');
  assert.ok(!stepSniff(newSniff(2), cakes, side(0), 0, DT).began, 'standing by it, no thumb: nothing');
  assert.ok(!stepSniff(newSniff(2), cakes, side(0), -1, DT).began, 'walking away: nothing');
  let r = stepSniff(newSniff(2), cakes, side(0), 1, DT), x = side(0).x, t = 0;
  assert.ok(r.began);
  while (r.s.on) { r = stepSniff(r.s, cakes, { x, y: 900, grounded: true }, 1, DT); x = r.x!; t += DT; }
  assert.ok(t < 1.2 && Math.abs(side(0).x - x - SNIFF.back) < 0.5, `${t.toFixed(2)} s, ${(side(0).x - x).toFixed(1)} px back`);
  assert.ok(!stepSniff({ ...r.s, since: 99 }, cakes, side(0), 1, DT).began, 'the same cake: never again');
  assert.ok(!stepSniff(r.s, cakes, side(1), 1, DT).began, 'the next cake straight after: nothing');
  assert.ok(stepSniff({ ...r.s, since: SNIFF.again }, cakes, side(1), 1, DT).began, `${SNIFF.again} s on: the next one may`);
});

test('LET IT BREAK: every fall, from every spot on the cookie, clears the cliff or lands back on the ledge; no jump and no plain bounce does', (t) => {
  const D = FEAST_ROW.drop, d = { x0: D.x0, x1: D.x1, y: 1000, cliff: 1000 - D.cliff, dir: 1 as const };
  assert.deepEqual(dropFaults(d), []);
  assert.ok(Math.abs(riseOf(DROP_V) - DROP.rise) < 0.01 && Math.abs(riseOf(throwFor(200)) - 200) < 1e-6);
  let falls = 0, over = 0, back = 0, least = Infinity;
  for (const easy of [false, true]) for (let x = d.x0; x <= d.x0 + DROP.gap + COOKIE.w + 11; x += 6) for (const vx of [-285, -140, 0, 140, 285]) for (const s of Object.values(DROP_STEERS)) {
    const f = flyDrop(d, x, s.f, { easy, vx });
    falls++;
    if (f.end === 'cliff') { over++; least = Math.min(least, f.past); } else { assert.equal(f.end, 'ledge', `from ${x} at ${vx}`); back++; }
  }
  t.diagnostic(`COUNTS falls ${falls} over the cliff ${over} back on the ledge ${back} left bouncing 0; the shortest lands ${least.toFixed(0)} px past the edge (his middle)`);
  // every cliff the maker allows, both ways round
  for (const w of [DROP.min, DROP.max]) for (const r of [DROP.cliffMin, DROP.cliffMax]) for (const dir of [1, -1] as const) assert.deepEqual(dropFaults({ x0: 2000, x1: 2000 + dir * w, y: 1000, cliff: 1000 - r, dir }), [], `${w} wide, ${r} high, dir ${dir}`);
  // planted: the crumbs do not set it heaving: nobody clears it
  assert.ok(Object.values(DROP_STEERS).every((s) => flyDrop(d, d.x0 + 70, s.f, { easy: false, heaving: false, jump2: true }).end !== 'cliff'), 'planted (a plain jelly): no fall clears it');
  assert.match(dropFaults({ ...d, cliff: 1000 - 180 }).join(), /in reach of a jump/);
  assert.match(dropFaults({ ...d, cliff: 1000 - 300 }).join(), /over the throw/);
  assert.match(dropFaults({ ...d, x1: d.x0 + 320 }).join(), /px from its ledge to the cliff/);
});

test('a far thing never hangs in the air and is never cut off: each stands whole on the far table, everywhere the camera goes, drops too, and moves at one pace', () => {
  for (const [id, lay] of [[FEAST_TOY, feastToyLayout('normal')], [RUN_TOY, runToyLayout('normal')]] as const) {
    const { row } = { row: (layDirect(threadFixtureLevel(id), lay, 'normal') as unknown as { proto: { w5: { feast: FeastRow } } }).proto.w5.feast };
    assert.ok(row.far.length > 0);
    for (const [vw, vh] of [[620, 1340], [1500, 700]]) {
      let was: ReturnType<typeof farShown> = [], seen = 0;
      for (let x = 0; x < lay.width - vw; x += 10) {
        const v = { x0: x, x1: x + vw, y0: 200, y1: 200 + vh }, now = farShown(row, v), top = v.y0 + vh * FAR.line;
        assert.ok(now.length > 0, `${id}: nothing far off at ${x}`);
        for (const f of now) {
          assert.ok(Math.abs(f.y0 + f.h - top - FAR.sit) < 0.01, `${id} at ${x}: a ${f.n}'s foot ${(f.y0 + f.h - top).toFixed(1)} from the table's edge`);
          assert.ok(f.y0 > v.y0, `${id} at ${x}: a ${f.n} cut off by the top of the view`);
          // (on the screen it goes back by FAR.par of the way he comes on, never a jump)
          const b = was.find((q) => q.n === f.n && q.w === f.w && Math.abs(q.x + 10 * (1 - FAR.par) - f.x) < 0.01);
          if (was.length && f.x > v.x0 + 120 && f.x < v.x1 - 120) assert.ok(b, `${id} at ${x}: a ${f.n} from nowhere`);
          seen++;
        }
        was = now;
      }
      assert.ok(seen > 400);
    }
  }
});

test('what the feast stands on: a cake is a few layers deep, its foot on a table by it, one plate under cakes against each other; no table under a floor of his is drawn over a bough', () => {
  const cake = (x0: number, x1: number, y: number, c = true) => ({ x0, x1, y, bottom: 900, ...(c ? { cake: true as const } : {}) });
  // (over a drop: CAKE.deep; by a lower table: down to it; a stair of two: one foot, under both)
  assert.deepEqual(standings({ cloths: [cake(0, 200, 300)], icing: [] }).map((s) => [s.foot, s.left, s.right]), [[300 + CAKE.deep, true, true]]);
  assert.equal(standings({ cloths: [cake(0, 200, 300), cake(200, 600, 520, false)], icing: [] })[0].foot, 520);
  const [a, b] = standings({ cloths: [cake(0, 200, 300), cake(200, 400, 420)], icing: [] });
  assert.deepEqual([a.foot === b.foot, a.foot >= 420 + CAKE.under, a.right, b.left], [true, true, false, false]);
  let cakes = 0, looked = 0;
  const levels = generateAllLevels();
  for (const l of Object.values(DIRECT_LEVELS)) for (const o of l.layouts) for (const s of ['normal', 'easy'] as const) {
    if (!o[s].beats.some((q) => q.cloths?.length)) continue;
    const own = levels.find((q) => q.id === l.id), st = layDirect(own ? { ...own, unlocked: true } : threadFixtureLevel(l.id), o[s], s) as unknown as { platforms: Platform[]; proto: { w5: { feast: FeastRow } } }, row = st.proto.w5.feast;
    // (a beat's `cloths` are ENG-W5G's tables to creep under on 5-6: no feast there)
    if (!row) continue;
    const on = standings(row), laid = tables(row, on);
    for (const c of on) { cakes++; assert.ok(c.foot - c.y >= CAKE.deep, `${l.id} ${s}: the cake at ${c.x0} is ${c.foot - c.y} deep`); }
    // (neighbours never in the same cloth, and every floor of cloth has its table at its own height)
    const across = [...laid].sort((p, q) => p.x0 - q.x0);
    across.forEach((t, i) => { if (i) assert.notEqual(t.cloth, across[i - 1].cloth, `${l.id} ${s} at ${t.x0}`); assert.ok(t.cloth < CLOTHS.length); });
    for (const c of row.cloths) if (!c.cake) assert.ok(laid.some((t) => t.x0 <= c.x0 && t.x1 >= c.x1 && Math.abs(t.y - c.y) < 8), `${l.id} ${s}: no table at ${c.x0}`);
    // (5-3's boughs over the hollow at 2240 to 2730: once hidden; a table's round end may reach TABLE.cake over a floor's end, no more)
    for (const p of st.platforms) {
      if (p.type !== 'solid' || row.cloths.some((c) => p.x < c.x1 && p.x + p.width > c.x0 && Math.abs(c.y - p.y) < 8)) continue;
      looked++;
      for (const t of laid) assert.ok(!(t.y < p.y + 20 && t.x0 - t.left.out + TABLE.cake < p.x + p.width && t.x1 + t.right.out - TABLE.cake > p.x) || row.cloths.some((c) => c.y <= p.y && c.x0 < p.x + p.width && c.x1 > p.x), `${l.id} ${s}: the table at ${t.x0} hides the floor at ${p.x}`);
    }
  }
  assert.ok(cakes > 60 && looked > 10, `${cakes} cakes, ${looked} floors`);
});

test('the level check passes all five toys, both settings', () => {
  for (const [id, lay] of Object.entries(FEAST_TOYS)) for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(id), lay(s), s));
    assert.ok(v.ok, `${id} ${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

test('newFeast twice gives the same state, and nothing in it is shared', () => {
  for (const [id, lay] of Object.entries(FEAST_TOYS)) {
    const st = layDirect(threadFixtureLevel(id), lay('normal'), 'normal') as unknown as { proto: { w5: { feast: Parameters<typeof newFeast>[0] } } };
    const a = newFeast(st.proto.w5.feast), b = newFeast(st.proto.w5.feast);
    assert.deepEqual(a, b);
    assert.notEqual(a.sniff.done, b.sniff.done);
  }
});

// ───────────────────────────── the maker's faults, one bad row each ─────────────────────────────

/** a toy's layout with one beat changed */
const changed = (L: DirectLayout, beat: number, f: (b: Beat) => Partial<Beat>): DirectLayout => ({ ...L, beats: L.beats.map((b, i) => (i === beat ? { ...b, ...f(b) } : b)) });
const bad = (id: string, L: DirectLayout, re: RegExp) => assert.throws(() => layDirect(threadFixtureLevel(id), L, 'normal'), (e: Error) => { assert.match(e.message, re); return true; });

test('planted: a bad row of each piece, and the maker throws', () => {
  const J = jellyToyLayout('normal'), H = hillToyLayout('normal'), C = cookieToyLayout('normal'), S = sniffToyLayout('normal'), F = feastToyLayout('normal');
  // sugar: a step of two cubes; four high; over an edge
  bad(HILL_TOY, changed(H, 0, (b) => ({ cubes: b.cubes!.slice(1) })), /a step of 112 px on the way on, over one cube/);
  bad(HILL_TOY, changed(H, 0, (b) => ({ cubes: [...b.cubes!, { x: 300, floor: HILL_ROW.floor, n: 4 as 3 }] })), /4 high/);
  // cream: too short, no hard ground past its end, two run together
  bad(HILL_TOY, changed(H, 1, (b) => ({ cream: [{ ...b.cream![0], x1: b.cream![0].x0 + CREAM.min - 10 }] })), /px long/);
  bad(HILL_TOY, changed(H, 1, (b) => ({ cream: [{ x0: HILL_ROW.hill.x1 - 200, x1: HILL_ROW.hill.x1 - 20, floor: b.cream![0].floor }] })), /no hard floor under it and 60 px past/);
  bad(HILL_TOY, changed(H, 1, (b) => ({ cream: [{ x0: 1240, x1: 1420, floor: b.cream![0].floor }] })), /another piece stands within 60 px/);
  // jelly: a gap he could fall in, five of them, a bank too far, a far bank too short
  bad(JELLY_TOY, changed(J, 1, (b) => ({ jellies: [{ ...b.jellies![0], gap: 40 }] })), /px between its jellies/);
  bad(JELLY_TOY, changed(J, 3, (b) => ({ jellies: [{ ...b.jellies![0], n: 3 }] })), /no hard bank within 20 px of its right end/);
  bad(JELLY_TOY, changed(J, 1, (b) => ({ jellies: [{ ...b.jellies![0], y: JELLY_ROW.top - 60 }] })), /no floor under its jellies/);
  // cookies: nothing under them; a low floor too deep to climb out of; a gap too wide
  bad(COOKIE_TOY, changed(C, 1, () => ({ cloths: [] })), /with it gone he could not go on/);
  bad(COOKIE_TOY, changed(C, 3, (b) => ({ cloths: [{ ...b.cloths![0], y: (b.cloths![0] as { y: number }).y + 60 }] })), /he cannot climb out/);
  bad(COOKIE_TOY, changed(C, 3, (b) => ({ cookies: [{ ...b.cookies![0], n: 2 }] })), /a gap of \d+ px in its row/);
  // the drop: no ledge, no cliff, the cliff the wrong way
  bad(FEAST_TOY, changed(F, 1, (b) => ({ cookieDrops: [{ ...b.cookieDrops![0], cliff: 860 }] })), /in reach of a jump/);
  bad(FEAST_TOY, changed(F, 1, (b) => ({ cookieDrops: [{ ...b.cookieDrops![0], x0: 1510 }] })), /no hard ledge/);
  // beetles: over an edge, inside the cream
  bad(HILL_TOY, changed(H, 1, (b) => ({ beetles: [{ x: HILL_ROW.hill.x1 - 20, floor: b.beetles![0].floor }] })), /the beetle .*no floor under all of it/);
  bad(HILL_TOY, changed(H, 1, (b) => ({ beetles: [{ x: HILL_ROW.cream[0].x0 + 60, floor: b.beetles![0].floor }] })), /the beetle .*inside another piece/);
  // sniffs: beside an edge, two close together, five in a level, on a flag
  bad(SNIFF_TOY, changed(S, 0, () => ({ sniffs: [{ x: 2620, floor: 800 }] })), /never beside an edge/);
  bad(SNIFF_TOY, changed(S, 0, () => ({ sniffs: [{ x: 600, floor: 800 }, { x: 1000, floor: 800 }] })), /never twice in a row/);
  bad(SNIFF_TOY, changed(S, 0, () => ({ sniffs: [200, 800, 1400, 2000, 2600].map((x) => ({ x, floor: 800 })) })), /5 in the level/);
  bad(SNIFF_TOY, changed(S, 0, () => ({ sniffs: [{ x: 2350, floor: 800 }] })), /a flag stands in it/);
  // the ribbon: no ledge at its top, no floor under its foot; the icing: too steep, no floor at its foot
  bad(SNIFF_TOY, changed(S, 1, (b) => ({ ribbons: [{ ...b.ribbons![0], x: 2800 }] })), /no ledge ending/);
  bad(SNIFF_TOY, changed(S, 1, (b) => ({ ribbons: [{ ...b.ribbons![0], bottom: 1000 }] })), /no floor within/);
  bad(FEAST_TOY, changed(F, 3, (b) => ({ icing: [{ pts: b.icing![0].pts.map((q, i) => (i === 1 ? { x: 2900, y: q.y } : q)) }] })), /steep, over 32/);
  void CUBE;
});

test('planted: a cookie run over a real drop, laid wrong each way, and the maker throws', () => {
  const lay = (o: Parameters<typeof runToyLayout>[1], s: 'normal' | 'easy' = 'normal') => layDirect(threadFixtureLevel(RUN_TOY), runToyLayout(s, o), s);
  const no = (o: Parameters<typeof runToyLayout>[1], re: RegExp, s: 'normal' | 'easy' = 'normal') => assert.throws(() => lay(o, s), (e: Error) => { assert.match(e.message, re); return true; });
  // as laid it is right on both settings: a real drop on Normal, a low floor on Easy
  lay({}); lay({}, 'easy');
  const T = RUN_ROW, y = T.near + T.up, b = T.edge + 2 * T.side + T.n * COOKIE.w + (T.n - 1) * T.apart;
  // without `drop` nothing changes: a cookie over nothing is still refused
  no({ drop: false }, /no hard ledge either side of it|nothing under it/);
  // a near ledge he could hop back up to, from the first cookie
  for (const up of [0, 60, 150, 200, 218, RUN.up - 1]) no({ up }, /hop back up/);
  lay({ up: RUN.up });
  no({ up: RUN.down + 1 }, /drop onto it is a guess/);
  // a step between, from any cookie of the run: he is back up by way of it, or stands there with the way on gone
  no({ floors: [{ x0: T.edge, x1: T.edge + 40, y: y - 60 }] }, /stands? (safe )?.*way on gone/);
  no({ floors: [{ x0: T.edge + 200, x1: T.edge + 320, y: y - 180 }] }, /stands? (safe )?.*way on gone/);
  // ground in the drop that does not lead on: a shelf, a floor too deep to climb out of at the far end
  no({ floors: [{ x0: T.edge, x1: T.edge + 200, y: y + 80 }] }, /stands? (safe )?.*way on gone/);
  no({ floors: [{ x0: T.edge, x1: b, y: y + 200 }] }, /stands? (safe )?.*way on gone/);
  // the row: too long, a gap too wide, no flag before it, a far ledge too high
  no({ n: 5 }, /5 cookies/);
  no({ side: COOKIE.most + 10 }, /no hard ledge/);
  no({ flag: 300 }, /no flag/);
});

test('the icing: one coat over cakes and slopes that meet at one height, each end round where the cake ends, whole drips between', () => {
  const cake = (x0: number, x1: number, y: number, c = true) => ({ x0, x1, y, bottom: 900, ...(c ? { cake: true as const } : {}) });
  const slope = { pts: [{ x: 430, y: 300 }, { x: 800, y: 700 }, { x: 1000, y: 700 }] };
  const one = coatsOf({ cloths: [cake(100, 430, 300), cake(1000, 1300, 700), cake(1300, 1500, 700)], icing: [slope] });
  assert.equal(one.length, 1, 'a cake, the slope off it, the cake it comes down on and the one beside that');
  assert.deepEqual([one[0].x0, one[0].x1, one[0].parts.length], [100, 1500, 4]);
  assert.equal(coatsOf({ cloths: [cake(100, 430, 260)], icing: [slope] }).length, 2, 'a step: two coats');
  // (up against something higher it runs to it, and the higher one's end hangs over: a bare side only as deep as the step)
  const [hi, lo] = coatsOf({ cloths: [cake(0, 400, 200), cake(400, 800, 300)], icing: [] });
  assert.deepEqual([hi.right!.drop, lo.left!.wall, lo.left!.drop, lo.right!.drop], [100, true, 0, Infinity], 'the lower one turns up round against the wall, no square stub');
  // (every width: both ends in whole, the drips between them never drawn out or in by more than a third, and they meet the ends at an arch)
  const join = (u: number) => Math.min(...JOINS.map((j) => { const d = (((u - j) % ICING.w) + ICING.w) % ICING.w; return Math.min(d, ICING.w - d); }));
  for (let w = 60; w <= 1500; w += 7) for (const x of [0, 333, 9100]) {
    const [c] = coatsOf({ cloths: [cake(x, x + w, 300)], icing: [] }), mid = w - c.left!.reach - c.right!.reach;
    assert.ok(mid >= 0 && c.left!.reach / ICING.end <= 1.6, `${w}: ends ${c.left!.reach}`);
    if (mid < 1) continue;
    assert.ok(c.k > 0.66 && c.k < 1.5, `${w} at ${x}: drips ${c.k.toFixed(2)}`);
    for (const at of [c.left!.reach, w - c.right!.reach]) assert.ok(join(c.u0 + at * c.k) < 0.01, `${w} at ${x}: no arch where an end joins`);
  }
});

test("the ground and the far things are drawn enlarged with 'low' smoothing, and the canvas gets its own back (5-3's frame, 12-22)", () => {
  const f = { row: { cloths: [{ x0: 0, x1: 900, y: 300, bottom: 900, cake: true }], icing: [{ pts: [{ x: 900, y: 300 }, { x: 1300, y: 500 }] }], far: [{ kind: 'cup', x: 500, y: 300, h: 460 }] } };
  for (const draw of [drawFeastFar, drawFeastGround]) {
    const set: string[] = [], during: string[] = [];
    let q = 'high';
    const ctx = new Proxy({}, {
      get: (_t, k) => (k === 'imageSmoothingQuality' ? q : k === 'globalAlpha' ? 1 : () => { during.push(q); }),
      set: (_t, k, v) => { if (k === 'imageSmoothingQuality') set.push((q = v)); return true; },
    }) as unknown as CanvasRenderingContext2D;
    draw(ctx, f as unknown as Parameters<typeof draw>[1], { x0: 0, x1: 1300, y0: 0, y1: 900 });
    assert.deepEqual(set, ['low', 'high'], draw.name);
    assert.ok(during.every((v) => v === 'low'), draw.name);
  }
});

test("a cookie's crumbs are its own: every cookie of a level says so, and the engine throws no earth where one breaks", () => {
  const st = layDirect(threadFixtureLevel(COOKIE_TOY), cookieToyLayout('normal'), 'normal') as unknown as { platforms: Platform[]; proto: { w5: { feast: FeastRow } } };
  const ids = st.proto.w5.feast.cookies.map((c) => c.id);
  assert.ok(ids.length > 0 && ids.every((id) => st.platforms.find((p) => p.id === id)!.ownCrumbs));
  assert.match(readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), /if \(!plat\.ownCrumbs\) this\.spawnDebrisBurst\(plat\.x/);
});
