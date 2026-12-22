/**
 * THE FEAST ON THE REAL ENGINE (ENG-W5D; w5Feast.ts run by w5Play.ts and engine.ts, on the toys of direct/feastHarness.ts), both settings:
 *   - the jelly bridge from every start speed, walking or hopping onto it, and with the thumb let go: he never falls between two
 *   - a swell throws him higher; the hidden petal is taken by it
 *   - nobody is stranded by a broken cookie: with every cookie gone he goes on, from the ledge and from the low floor
 *   - LET IT BREAK: every fall flown for real; no jump and no plain bounce clears the cliff; with the cookie gone the jelly still throws him
 *   - the sniff never moves him off the ground, never happens twice, and a Jump ends it
 *   - a shell and sugar hold him for as long as he likes; cream sits him; the ribbon and the icing take him down
 *   - restartRoom in the middle of anything equals a fresh start, frame by frame, for 10 s
 * Planted in place: the swell off, the heave off, a sniff in the air.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { guideShown, takeGuideShown } from './guideShown.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { COOKIE_ROW, COOKIE_TOY, FEAST_ROW, FEAST_TOY, FEAST_TOYS, HILL_ROW, HILL_TOY, JELLY_ROW, JELLY_TOY, RUN_ROW, RUN_TOY, SNIFF_ROW, SNIFF_TOY } from './direct/feastHarness.ts';
import { BEETLE, COOKIE, CUBE, DROP, FEAST_TEACH, FeastPlay, JELLY, newFeast, RUN, SNIFF } from './w5Feast.ts';
import type { Collectible, Platform } from './types.ts';

function toy(id: string, s: Setting): RealPlay {
  setDifficulty(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: FEAST_TOYS[id]('normal'), easy: FEAST_TOYS[id]('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1));
  } finally {
    delete DIRECT_LEVELS[id];
  }
}
type W5 = { feast: FeastPlay; held: boolean; calm(): void };
const w5 = (sim: RealPlay) => (sim.e as unknown as { w5: W5 }).w5;
const plats = (sim: RealPlay) => (sim.e as unknown as { platforms: Platform[] }).platforms;
const things = (sim: RealPlay) => (sim.e as unknown as { collectibles: Collectible[] }).collectibles;
const plat = (sim: RealPlay, id: number) => plats(sim).find((q) => q.id === id)!;
const whole = (sim: RealPlay) => { for (const q of plats(sim)) if (q.type === 'fragile') Object.assign(q, { broken: false, fragileTimer: undefined, regrowAt: undefined }); };
const BOTH = ['normal', 'easy'] as const;

for (const s of BOTH) {
  test(`the jelly bridge (${s}): from every start speed, thumb on, hopping, or let go: never down between two, always over`, (t) => {
    const sim = toy(JELLY_TOY, s), low = JELLY_ROW.top + JELLY.h;
    let runs = 0, fell = 0, slowest = 0;
    for (const b of w5(sim).feast.row.bridges) {
      const lip = b.x0 - 14, end = b.x0 + b.n * JELLY.w + (b.n - 1) * b.gap + 14;
      for (let v = 0; v <= 285; v += 15) for (const how of ['walk', 'hop', 'tap on'] as const) {
        sim.stand(lip - 12, JELLY_ROW.floor);
        w5(sim).calm();
        sim.p.vx = v;
        let k = 0;
        for (; k < 30 * 20 && !(sim.p.grounded && sim.p.x > end); k++) {
          // (tap on: the thumb on for a moment, off for a moment, so he drifts down anywhere on it)
          const on = how !== 'tap on' || k % 9 < 4;
          sim.frame({ ...(on ? { right: true } : {}), ...(how === 'hop' && k === 0 ? { jump: true, press: true } : {}) });
          if (sim.p.grounded && sim.p.x > lip + 12 && sim.p.x < end - 12 && sim.p.y >= low - 1) fell++;
        }
        assert.ok(sim.p.grounded && sim.p.x > end && Math.abs(sim.p.y - JELLY_ROW.floor) < 1, `${how} at ${v} px/s: over (he is at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
        runs++;
        slowest = Math.max(slowest, k / 30);
      }
    }
    assert.equal(fell, 0, 'never on the floor between two jellies');
    t.diagnostic(`COUNTS ${s}: runs ${runs} over ${runs} fell between ${fell}; the slowest ${slowest.toFixed(1)} s`);
  });

  test(`the wobble (${s}): a straight hop onto the next jelly is thrown higher, bouncing on the spot is not; it takes the hidden petal`, (t) => {
    const sim = toy(JELLY_TOY, s), b = w5(sim).feast.row.bridges[1], mid = (i: number) => b.x0 + i * (JELLY.w + b.gap) + JELLY.w / 2;
    // from the middle of one onto the middle of the next, steered as a thumb would; the highest he then goes over the jelly's top
    const hop = (from: number, to: number, double: boolean): number => {
      const petal = things(sim).find((c) => c.type === 'flower' && Math.abs(c.x - mid(1)) < 2 && c.y < b.y - 200)!;
      petal.collected = false;
      Object.assign(sim.p, { x: mid(from), y: b.y - 30, vx: 0, vy: 100, grounded: false, climbing: false });
      w5(sim).calm();
      let throws = 0, top = Infinity, was = sim.p.vy, jumped = false;
      for (let k = 0; k < 30 * 5 && throws < 3; k++) {
        const aim = throws ? mid(to) : mid(from), dx = aim - sim.p.x - sim.p.vx * 0.12;
        const press: boolean = double && throws === 2 && !jumped && sim.p.vy > -50;
        jumped ||= press;
        sim.frame({ ...(dx > 5 ? { right: true } : dx < -5 ? { left: true } : {}), ...(press ? { jump: true, press: true } : {}) });
        if (was >= 0 && sim.p.vy < -600) throws++;
        was = sim.p.vy;
        if (throws === 2) top = Math.min(top, sim.p.y);
      }
      return petal.collected ? Infinity : b.y - top;
    };
    const spot = hop(1, 1, false), next = hop(0, 1, false);
    assert.ok(next > spot + 40 && next < spot + 75, `on the spot ${spot.toFixed(0)} px, onto the next ${next.toFixed(0)} px`);
    assert.equal(hop(0, 1, true), Infinity, 'with a second jump at the top he has the petal');
    assert.notEqual(hop(1, 1, true), Infinity, 'bouncing on the spot, with a second jump, he does not');
    t.diagnostic(`COUNTS ${s}: on the spot ${spot.toFixed(0)} px, the next as it swells ${next.toFixed(0)} px`);
    const thrown = FeastPlay.prototype.thrown;
    FeastPlay.prototype.thrown = () => 1;
    try { assert.ok(Math.abs(hop(0, 1, false) - spot) < 3, 'planted (no swell): the next is no higher'); } finally { FeastPlay.prototype.thrown = thrown; }
  });

  test(`cookies (${s}): one holds him 1.1 s and breaks; with every cookie gone he still goes on, from the ledge and from the low floor`, (t) => {
    const sim = toy(COOKIE_TOY, s), C = w5(sim).feast.row.cookies;
    sim.stand(C[0].x, C[0].y);
    let k = 0;
    while (!plat(sim, C[0].id).broken && k < 90) { sim.frame(); k++; }
    assert.ok(k / 30 > 0.9 && k / 30 < 1.3, `it held ${(k / 30).toFixed(2)} s`);
    // (a breath later it is still gone: Matt's rule, 30 s and off screen)
    for (let i = 0; i < 30 * 8; i++) sim.frame();
    assert.ok(plat(sim, C[0].id).broken, 'still gone 8 s on, in view');
    let runs = 0;
    const rows = [{ x0: COOKIE_ROW.one, x1: C[0].x + COOKIE.w / 2 + COOKIE_ROW.side }, { x0: COOKIE_ROW.four, x1: C[4].x + COOKIE.w / 2 + COOKIE_ROW.side }];
    for (const r of rows) for (const start of ['ledge', 'low'] as const) for (const dir of [1, -1] as const) for (let u = 0; u < (start === 'low' ? 8 : 1); u++) {
      for (const c of C) Object.assign(plat(sim, c.id), { broken: true, fragileTimer: undefined, regrowAt: Infinity });
      const from = start === 'ledge' ? (dir > 0 ? r.x0 - 60 : r.x1 + 60) : r.x0 + 40 + (u * (r.x1 - r.x0 - 80)) / 7;
      sim.stand(from, start === 'ledge' ? COOKIE_ROW.floor : COOKIE_ROW.low);
      const out = () => sim.p.grounded && Math.abs(sim.p.y - COOKIE_ROW.floor) < 1 && (dir > 0 ? sim.p.x > r.x1 - 5 : sim.p.x < r.x0 + 5);
      for (let i = 0; i < 30 * 12 && !out(); i++) {
        // (he walks, and hops when a face stops him)
        const press: boolean = !!sim.p.grounded && Math.abs(sim.p.vx) < 5 && i % 10 === 0 && i > 5;
        sim.frame({ ...(dir > 0 ? { right: true } : { left: true }), jump: !sim.p.grounded || press, press });
      }
      assert.ok(out(), `cookies gone, from the ${start} at ${from.toFixed(0)}, dir ${dir}: out (he is at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
      runs++;
    }
    assert.ok(!sim.died);
    t.diagnostic(`COUNTS ${s}: ways on with every cookie gone ${runs} of ${runs}, lives 0`);
  });

  test(`LET IT BREAK (${s}): every fall from the breaking cookie clears the cliff, or he is back on the ledge; nothing else clears it`, (t) => {
    const sim = toy(FEAST_TOY, s), d = w5(sim).feast.row.drops[0];
    const on = (y: number) => sim.p.grounded && Math.abs(sim.p.y - y) < 1;
    let falls = 0, over = 0, back = 0, lip = 0;
    const thumb: Record<string, (thrown: boolean) => -1 | 0 | 1> = { still: () => 0, toward: () => 1, 'toward once thrown': (u) => (u ? 1 : 0), away: () => -1, 'away once thrown': (u) => (u ? -1 : 0), 'away, then toward': (u) => (u ? 1 : -1) };
    for (let x = d.x0 + 14; x <= d.x0 + DROP.gap + COOKIE.w + 8; x += 18) for (const [name, f] of Object.entries(thumb)) {
      whole(sim);
      sim.stand(x, d.y);
      w5(sim).calm();
      for (let k = 0; k < 60 && !plat(sim, d.cookie).broken; k++) sim.frame();
      assert.ok(plat(sim, d.cookie).broken, `from ${x.toFixed(0)}: it breaks under him`);
      let thrown = false;
      // (the frame it goes he still stands, on nothing: the next one he falls)
      sim.frame();
      for (let k = 0; k < 30 * 10 && !on(d.cliff) && !on(d.y); k++) {
        thrown ||= sim.p.vy < -900;
        const u = f(thrown);
        sim.frame(u > 0 ? { right: true } : u < 0 ? { left: true } : {});
      }
      falls++;
      // (his foot still on the ledge as it went: he never fell, and the jelly heaves in front of him)
      if (!thrown && on(d.y) && x < d.x0 + 24) { lip++; continue; }
      if (on(d.cliff)) over++;
      else { back++; assert.ok(on(d.y) && (name.startsWith('away')), `from ${x.toFixed(0)}, steered ${name}: at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}`); }
      if (!name.startsWith('away')) assert.ok(on(d.cliff), `from ${x.toFixed(0)}, steered ${name}: over the cliff`);
    }
    assert.ok(sim.passed.some((l) => l.text === FEAST_TEACH.cookie), 'the cookie breaking takes "Don\'t stand about" down');
    assert.ok(!sim.died && sim.said.some((l) => l.text === FEAST_ROW.fly), 'never a life; and Dot says her line as he sails over');
    // back on the ledge with the cookie gone: a walk off onto the jelly throws him over all the same
    Object.assign(plat(sim, d.cookie), { broken: true, regrowAt: Infinity });
    sim.stand(d.x0 - 60, d.y);
    for (let k = 0; k < 30 * 6 && !on(d.cliff); k++) sim.frame({ right: true });
    assert.ok(on(d.cliff), 'the cookie gone: over the cliff by the jelly alone');
    // the cookie whole: jumps from the ledge and the cookie, and bounces on the jelly with a second jump, never clear it
    let tries = 0;
    for (const from of [d.x0 - 60, d.x0 - 10, d.x0 + 40, d.x0 + 100]) for (let at = 0; at < 24; at += 2) {
      whole(sim);
      sim.stand(from, d.y);
      w5(sim).calm();
      for (let k = 0; k < 28; k++) {
        sim.frame({ right: true, jump: true, ...(k === 0 || k === at ? { press: true } : {}) });
        assert.ok(!on(d.cliff), `a double jump from ${from} (the second ${at} frames on) does not reach it`);
      }
      tries++;
    }
    for (let at = 4; at < 24; at += 2) {
      whole(sim);
      Object.assign(sim.p, { x: d.x1 - 40, y: d.y + 20, vx: 0, vy: 100, grounded: false, climbing: false });
      w5(sim).calm();
      let since = -1;
      for (let k = 0; k < 45; k++) {
        if (since < 0 && sim.p.vy < -600) since = 0; else if (since >= 0) since++;
        plat(sim, d.cookie).fragileTimer = undefined;
        sim.frame({ right: true, jump: true, ...(since === at ? { press: true } : {}) });
        assert.ok(!on(d.cliff), `a plain bounce and a second jump ${at} frames on does not reach it`);
      }
      tries++;
    }
    t.diagnostic(`COUNTS ${s}: falls ${falls} over the cliff ${over} back on the ledge ${back} (all steered away) held by the ledge's lip ${lip} lives 0; tries without the drop ${tries} over 0`);
    const heaving = FeastPlay.prototype.heaving;
    FeastPlay.prototype.heaving = () => false;
    try {
      whole(sim);
      sim.stand(d.x0 + 70, d.y);
      for (let k = 0; k < 30 * 5; k++) sim.frame(k > 40 ? { right: true } : {});
      assert.ok(!on(d.cliff), 'planted (the jelly never heaves): he does not clear it');
    } finally { FeastPlay.prototype.heaving = heaving; }
  });

  test(`the sniff (${s}): bumped at any speed he is held on the ground under 1.2 s, half a step back, once a cake; a Jump ends it`, (t) => {
    const sim = toy(SNIFF_TOY, s), F = () => w5(sim).feast;
    let sniffs = 0, air = 0, longest = 0;
    const lines: string[] = [];
    for (const from of [60, 90, 150, 300]) for (const dir of [1, -1] as const) for (const x of SNIFF_ROW.cakes) {
      F().st.sniff = newFeast(F().row).sniff;
      const y = SNIFF_ROW.floor, side = x - dir * (SNIFF.w / 2 + 19);
      sim.stand(side - dir * from, y);
      let on = 0, x0 = NaN;
      for (let k = 0; k < 30 * 5; k++) {
        sim.frame(dir > 0 ? { right: true } : { left: true });
        if (F().held) { on++; if (Number.isNaN(x0)) x0 = sim.p.x; if (!sim.p.grounded || Math.abs(sim.p.y - y) > 1) air++; }
        else if (on === 0 && k > 120) assert.fail('no sniff');
      }
      assert.ok(on > 0 && on / 30 < 1.2 && Math.abs(sim.p.y - y) < 1, `from ${from} px, dir ${dir}: ${(on / 30).toFixed(2)} s, on the ground`);
      assert.ok(F().st.sniff.n === 1, 'pushing on into the same cake: only once');
      longest = Math.max(longest, on / 30);
      sniffs++;
    }
    assert.equal(air, 0);
    // from the air onto its top or against its side: no sniff
    F().st.sniff = newFeast(F().row).sniff;
    sim.stand(SNIFF_ROW.cakes[0] - 120, SNIFF_ROW.floor);
    for (let k = 0; k < 40; k++) { sim.frame({ right: true, jump: true, ...(k === 2 ? { press: true } : {}) }); assert.ok(!(F().held && !sim.p.grounded)); }
    assert.ok(F().st.sniff.n === 0 && !F().st.sniff.done.some(Boolean), 'hopped over: no sniff');
    // a Jump during it is his at once
    sim.stand(SNIFF_ROW.cakes[1] - 100, SNIFF_ROW.floor);
    for (let k = 0; k < 60 && !F().held; k++) sim.frame({ right: true });
    for (let k = 0; k < 4; k++) sim.frame({ right: true });
    sim.frame({ right: true, jump: true, press: true });
    sim.frame({ right: true, jump: true });
    assert.ok(!F().held && sim.p.vy < -200, 'a Jump ends it and he is in the air');
    // a Jump on any frame of the walk up to it, the frame he touches it too, is a whole jump: a sniff never takes it (the middle bot, seed 3)
    let jumps = 0;
    for (let at = 0; at < 26; at++) {
      F().st.sniff = newFeast(F().row).sniff;
      sim.stand(SNIFF_ROW.cakes[1] - 130, SNIFF_ROW.floor);
      let top = Infinity;
      for (let k = 0; k < at + 14; k++) {
        sim.frame({ right: true, ...(k >= at ? { jump: true } : {}), ...(k === at ? { press: true } : {}) });
        assert.ok(!(F().held && !sim.p.grounded), `pressed ${at} frames on: held in the air`);
        if (k >= at) top = Math.min(top, sim.p.y);
      }
      assert.ok(SNIFF_ROW.floor - top > 90, `pressed ${at} frames on: ${(SNIFF_ROW.floor - top).toFixed(0)} px up`);
      jumps++;
    }
    t.diagnostic(`COUNTS ${s}: jumps at a cake ${jumps} whole ${jumps}`);
    // the three lines, in order, once each
    for (const l of sim.said) if ((Object.values(FEAST_TEACH) as string[]).includes(l.text)) lines.push(l.text);
    assert.deepEqual([...new Set(lines)], [FEAST_TEACH.sniff1]);
    F().st.sniff = newFeast(F().row).sniff;
    for (const x of SNIFF_ROW.cakes) { F().st.sniff.since = 99; sim.stand(x - 100, SNIFF_ROW.floor); for (let k = 0; k < 90; k++) sim.frame({ right: true }); }
    assert.deepEqual([...new Set(sim.said.map((l) => l.text))].filter((l) => l.includes('smell') || l.startsWith('Pokey. No')), [FEAST_TEACH.sniff1, FEAST_TEACH.sniff2, FEAST_TEACH.sniff3]);
    // the lines count the tugs, not the sniffs begun: a Jump before the first cake's tug says nothing, and the next cake still opens with line
    // one (DIRECT-53, a kid's play of 5-3). A fresh game: a line is said once a game
    const kid = toy(SNIFF_TOY, s), K = () => w5(kid).feast;
    const said = () => kid.said.map((l) => l.text).filter((l) => ([FEAST_TEACH.sniff1, FEAST_TEACH.sniff2, FEAST_TEACH.sniff3] as string[]).includes(l));
    kid.stand(SNIFF_ROW.cakes[0] - 100, SNIFF_ROW.floor);
    for (let k = 0; k < 120 && !K().held; k++) kid.frame({ right: true });
    assert.ok(K().held);
    for (let k = 0; k < 14; k++) kid.frame({ right: true, jump: true, ...(k === 0 ? { press: true } : {}) });
    assert.ok(!K().held && K().st.sniff.done[0]);
    assert.deepEqual(said(), [], 'jumped out before the tug: no line');
    for (const x of SNIFF_ROW.cakes.slice(1)) { K().st.sniff.since = 99; kid.stand(x - 100, SNIFF_ROW.floor); for (let k = 0; k < 90; k++) kid.frame({ right: true }); }
    assert.deepEqual(said(), [FEAST_TEACH.sniff1, FEAST_TEACH.sniff2]);
    // a line is said once it has been on the screen long enough to read (Dot's own report, guideShown.ts), not when it is sent: one her queue
    // never showed is said again at the next cake, and nobody hears line two first (the lead, from DIRECT-53's six plays)
    const slow = toy(SNIFF_TOY, s), cake = (i: number) => { w5(slow).feast.st.sniff.since = 99; slow.stand(SNIFF_ROW.cakes[i] - 100, SNIFF_ROW.floor); for (let k = 0; k < 90; k++) slow.frame({ right: true }); };
    const sent: string[] = [];
    (slow.e as unknown as { guide(l: string): void }).guide = (l) => { sent.push(l); }; // (a page whose queue has not shown it yet)
    cake(0);
    cake(1);
    assert.deepEqual(sent, [FEAST_TEACH.sniff1, FEAST_TEACH.sniff1], 'sent and never shown: the next cake says it');
    guideShown(FEAST_TEACH.sniff1);
    slow.frame({});
    cake(2);
    assert.deepEqual(sent, [FEAST_TEACH.sniff1, FEAST_TEACH.sniff1, FEAST_TEACH.sniff2], 'shown: the next cake answers it');
    t.diagnostic(`COUNTS ${s}: sniffs ${sniffs} in the air ${air} falls 0; the longest ${longest.toFixed(2)} s`);
  });

  test(`hard and soft (${s}): a shell and sugar hold him 12 s, riding the breath; the cream sits him and a wiggle sets him down on hard ground`, () => {
    const sim = toy(HILL_TOY, s), R = w5(sim).feast.row;
    for (const b of R.beetles) {
      sim.stand(b.x, plat(sim, b.id).y);
      let lo = Infinity, hi = -Infinity;
      for (let k = 0; k < 30 * 12; k++) {
        sim.frame();
        assert.ok(sim.p.grounded && !w5(sim).held && Math.abs(sim.p.y - plat(sim, b.id).y) < 0.6, `on the shell at ${(k / 30).toFixed(1)} s: ${sim.p.y.toFixed(2)} on ${plat(sim, b.id).y.toFixed(2)}`);
        lo = Math.min(lo, sim.p.y); hi = Math.max(hi, sim.p.y);
      }
      assert.ok(hi - lo > 2 * BEETLE.amp - 0.5, `it breathes ${(hi - lo).toFixed(1)} px under him`);
    }
    const c = R.cubes[1];
    sim.stand(c.x, c.y - c.n * CUBE.h);
    for (let k = 0; k < 30 * 12; k++) sim.frame();
    assert.ok(sim.p.grounded && !w5(sim).held && !sim.p.sleepy, 'sugar: wide awake');
    for (const q of R.cream) {
      sim.stand(q.x0 - 60, q.y);
      let sat = false;
      for (let k = 0; k < 30 * 4 && !sat; k++) { sim.frame(sim.p.x < q.x0 + 40 ? { right: true } : {}); sat = w5(sim).held; }
      assert.ok(sat, 'walked onto the cream and stopped: he sits');
      for (let k = 0; k < 30 * 8 && w5(sim).held; k++) sim.frame(Math.floor(k / 4) % 2 ? { right: true } : { left: true });
      for (let k = 0; k < 15; k++) sim.frame();
      assert.ok(!w5(sim).held && sim.p.grounded && Math.abs(sim.p.y - HILL_ROW.floor + 4 * CUBE.h) < 1 && (sim.p.x < q.x0 || sim.p.x > q.x1), 'the wiggle sets him down on the hard ground past it');
    }
  });

  test(`the ribbon and the icing (${s}): down the ribbon to the floor and up again; the icing slides him to its foot, and he walks on`, () => {
    const sim = toy(SNIFF_TOY, s), r = w5(sim).feast.row.ribbons[0];
    sim.stand(r.x - 30, r.top);
    for (let k = 0; k < 60 && !sim.p.climbing; k++) sim.frame({ right: true, up: k % 2 === 0 });
    if (!sim.p.climbing) { sim.stand(r.x, r.bottom); for (let k = 0; k < 30 && !sim.p.climbing; k++) sim.frame({ up: true }); }
    assert.ok(sim.p.climbing, 'he takes hold of it');
    for (let k = 0; k < 30 * 6 && !(sim.p.grounded && !sim.p.climbing); k++) sim.frame({ down: true });
    assert.ok(Math.abs(sim.p.y - SNIFF_ROW.low) < 2, `down on the floor (${sim.p.y.toFixed(0)})`);
    for (let k = 0; k < 30 && !sim.p.climbing; k++) sim.frame({ up: true });
    for (let k = 0; k < 30 * 6 && sim.p.climbing; k++) sim.frame({ up: true, ...(sim.p.y < r.top + 20 ? { left: true } : {}) });
    for (let k = 0; k < 20; k++) sim.frame({ left: true });
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - r.top) < 2, `and up again onto its ledge (${sim.p.y.toFixed(0)})`);
    const f = toy(FEAST_TOY, s), T = FEAST_ROW, foot = T.floor - T.drop.cliff + T.slope.down;
    f.stand(T.slope.x0 - 40, T.floor - T.drop.cliff);
    let slid = 0;
    for (let k = 0; k < 30 * 12 && f.p.x < T.slope.foot + 60; k++) { f.frame(f.p.sliding === undefined || f.p.x > T.slope.x1 ? { right: true } : {}); if (f.p.sliding !== undefined) slid++; }
    assert.ok(slid > 20 && f.p.grounded && Math.abs(f.p.y - foot) < 1 && !f.died, `slid ${slid} frames, walked off its foot`);
  });
}

for (const s of BOTH) test(`the cookie run over a real drop (${s}): never back up to its ledge, always down onto a cookie, on from every one, and a fall makes them whole`, (t) => {
  const sim = toy(RUN_TOY, s), T = RUN_ROW, y = T.near + T.up;
  const ck = plats(sim).filter((q) => q.type === 'fragile').sort((a, b) => a.x - b.x), near = plats(sim).find((q) => q.type === 'solid' && q.x === 0)!, home = ck[2].x + COOKIE.w + T.side;
  assert.equal(ck.length, T.n);
  const fresh = () => { whole(sim); sim.died = false; }; // (a fall into the drop ends a run here: each try is a new one)
  // (the near ledge moved up and down under the same jumps: every take-off, every moment for the second jump, turned to it early or late, held)
  const back = (up: number): number => {
    near.y = y - up;
    let got = 0;
    for (const c of ck) for (const at of [0, 12, 30, 60, 100]) for (const second of [4, 6, 7, 8, 9, 10, 11, 12, 14]) for (const lead of [0, 4, 8, 12, 16]) {
      fresh();
      sim.stand(c.x + at, y);
      for (let k = 0; k < 60 && (k === 0 || !sim.p.grounded); k++) sim.frame({ ...(k >= lead ? { left: true } : {}), jump: true, ...(k === 0 || k === second ? { press: true } : {}) });
      if (sim.p.grounded && Math.abs(sim.p.y - near.y) < 2) got++;
    }
    near.y = T.near;
    return got;
  };
  const tries = 3 * 5 * 9 * 5, low = back(180), at218 = back(218), atUp = back(RUN.up);
  assert.ok(low > 0, 'planted: a ledge 180 px over it he does get back up to (the flights are real)');
  assert.deepEqual([at218, atUp], [0, 0], 'never back up');
  // off the ledge at any speed, thumb on or let go: down onto a cookie
  let down = 0;
  for (let v = 0; v <= 285; v += 15) for (const thumb of [true, false]) {
    fresh();
    sim.stand(T.edge - 6, T.near);
    sim.p.vx = v;
    sim.frame({ right: true });
    for (let k = 0; k < 60 && !(sim.p.grounded && sim.p.y > T.near + 20) && sim.p.y < y + 50; k++) sim.frame(thumb || sim.p.grounded ? { right: true } : {});
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - y) < 2, `off it at ${v} px/s, thumb ${thumb}: at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}`);
    down++;
  }
  // the first holds RUN.hold s, to land and look; the others as every cookie does
  const holds = ck.map((c) => { fresh(); sim.stand(c.x + 60, y - 4); sim.p.grounded = false; let k = 0; for (; k < 90 && !plat(sim, c.id).broken; k++) sim.frame({}); return k / 30; });
  assert.ok(Math.abs(holds[0] - RUN.hold) < 0.15 && holds.slice(1).every((h) => Math.abs(h - 1.1) < 0.15), `holds ${holds.map((h) => h.toFixed(2)).join(', ')}`);
  // on from every cookie with every one behind him gone: a hop at the edge of each, home
  let on = 0;
  for (let i = 0; i < 3; i++) {
    fresh();
    ck.slice(0, i).forEach((c) => { plat(sim, c.id).broken = true; });
    sim.stand(ck[i].x + 40, y);
    for (let k = 0; k < 150 && !(sim.p.grounded && sim.p.x > home + 20); k++) { const edge = ck.some((c) => sim.p.grounded && sim.p.x > c.x + 105 && sim.p.x < c.x + 145); sim.frame({ right: true, ...(edge || sim.p.vy < 0 ? { jump: true } : {}), ...(edge ? { press: true } : {}) }); }
    assert.ok(sim.p.grounded && sim.p.x > home && Math.abs(sim.p.y - y) < 2, `on from cookie ${i + 1}: at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}`);
    on++;
  }
  // every cookie gone under him: Normal, he falls, and it is all whole again with him back before it; Easy, the low floor, and on
  fresh();
  const real = sim.e as unknown as { softFall(): boolean; respawnAtCheckpoint(): void };
  ck.forEach((c) => { plat(sim, c.id).broken = true; });
  if (s === 'normal') {
    real.respawnAtCheckpoint();
    assert.ok(ck.every((c) => !plat(sim, c.id).broken), 'a set-back makes every cookie whole');
    assert.ok(sim.p.x < T.edge, `and he is before the run (x ${sim.p.x.toFixed(0)})`);
  } else {
    sim.stand(ck[1].x + 60, y + T.low);
    for (let k = 0; k < 30 * 6 && !(sim.p.grounded && sim.p.x > home + 20); k++) { const at = sim.p.grounded && sim.p.x > home - 60; sim.frame({ right: true, ...(at || sim.p.vy < 0 ? { jump: true } : {}), ...(at ? { press: true } : {}) }); }
    assert.ok(sim.p.x > home && Math.abs(sim.p.y - y) < 2, 'off the low floor and on');
  }
  t.diagnostic(`COUNTS ${s}: tries back up ${tries} a height: at 180 px ${low}, at 218 px ${at218}, at ${RUN.up} px ${atUp}; off the ledge ${down} on a cookie ${down}; on from every cookie ${on} of 3; holds ${holds.map((h) => h.toFixed(2)).join(', ')} s`);
});

test("a fall off the run costs what World 5's drops cost (fallPrice.ts): one heart, back on solid ground before it, every cookie whole", () => {
  const sim = toy(RUN_TOY, 'normal'), T = RUN_ROW, y = T.near + T.up;
  const ck = plats(sim).filter((q) => q.type === 'fragile').sort((a, b) => a.x - b.x);
  sim.stand(T.edge - 200, T.near);
  for (let k = 0; k < 20; k++) sim.frame();
  const hp = sim.p.hp;
  // (down onto the first, and he stands about till it goes, and falls)
  for (let k = 0; k < 90 && !(sim.p.grounded && Math.abs(sim.p.y - y) < 2); k++) sim.frame({ right: true });
  assert.ok(sim.p.grounded && Math.abs(sim.p.y - y) < 2, 'on the first cookie');
  let broke = false, k = 0;
  for (; k < 30 * 8 && !(broke && sim.p.y <= T.near + 1); k++) { sim.frame(); broke ||= !!plat(sim, ck[0].id).broken; }
  for (let i = 0; i < 20; i++) sim.frame();
  assert.ok(broke, 'it broke under him');
  assert.deepEqual([sim.died, hp - sim.p.hp], [false, 1], 'a heart, not a life');
  assert.ok(sim.p.grounded && sim.p.x < T.edge && Math.abs(sim.p.y - T.near) < 2, `back on the ledge (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
  assert.ok(ck.every((c) => !plat(sim, c.id).broken), 'every cookie whole');
});

test('ROOM-RESTART: a room he is not in, restarted on every frame, touches nothing of his: his sniff, his throw, the clock (ENG-W5JOIN)', () => {
  const away = { x0: -5000, x1: -4000, y0: -1e4, y1: 1e5 };
  for (const s of BOTH) {
    const run = (restart: boolean, id: string, from: (sim: RealPlay) => void, n: number) => {
      takeGuideShown();
      const sim = toy(id, s), F = w5(sim).feast, out: unknown[] = [];
      from(sim);
      for (let k = 0; k < n; k++) { if (restart) F.restartRoom(away, k / 30); sim.frame({ right: true }); out.push([sim.p.x, sim.p.y, structuredClone(F.st)]); }
      return out;
    };
    const cake = (sim: RealPlay) => sim.stand(SNIFF_ROW.cakes[0] - 100, SNIFF_ROW.floor);
    const plain = run(false, SNIFF_TOY, cake, 90);
    assert.ok(plain.some((o) => (o as [number, number, { sniff: { on: unknown } }])[2].sniff.on), 'a sniff is in it');
    assert.deepEqual(run(true, SNIFF_TOY, cake, 90), plain, `the sniff (${s})`);
    const fall = (sim: RealPlay) => { const d = w5(sim).feast.row.drops[0]; plat(sim, d.cookie).broken = true; sim.fly(d.x0 + 100, d.y, 0, 200); };
    const thrown = run(false, FEAST_TOY, fall, 90);
    assert.ok(thrown.some((o) => (o as [number, number, { fling: unknown }])[2].fling), 'a throw is in it');
    assert.deepEqual(run(true, FEAST_TOY, fall, 90), thrown, `the throw (${s})`);
  }
  setDifficulty('normal');
});

test('ROOM-RESTART: in the middle of a wobble, a sniff, a throw, a crack or a breath, restartRoom is a fresh start, frame by frame, for 10 s', (t) => {
  const box = { x0: -1e4, x1: 1e5, y0: -1e4, y1: 1e5 };
  let frames = 0, rows = 0;
  for (const id of Object.keys(FEAST_TOYS)) for (const s of BOTH) {
    const fresh = toy(id, s), used = toy(id, s), F = w5(used).feast, R = F.row;
    const start = { x: 200, y: (used.stage as unknown as { spawnY: number }).spawnY };
    const put = (sim: RealPlay) => sim.stand(start.x, start.y);
    // something under way in each row
    const mess = () => {
      R.bridges.forEach((_, i) => F.thrown(R.bridges[i].ids[1], 0));
      R.drops.forEach((d) => { plat(used, d.cookie).broken = true; F.thrown(d.jelly, d.x0 + 60); });
      R.cookies.forEach((c) => { const q = plat(used, c.id); if (!q.broken) q.fragileTimer = 0.4; });
      if (R.sniffs.length) { used.stand(R.sniffs[0].x - 60, R.sniffs[0].y); for (let k = 0; k < 40 && !F.held; k++) used.frame({ right: true }); assert.ok(F.held); }
      for (let k = 0; k < 7; k++) used.frame();
    };
    mess();
    assert.notDeepEqual(F.st, newFeast(R), `${id}: something is under way`);
    // (the room puts the platforms back first: ROOM-RESTART.txt)
    whole(used);
    F.restartRoom(box, 0);
    assert.deepEqual(F.st, newFeast(R), `${id} ${s}: the state is newFeast's`);
    put(used); put(fresh);
    w5(fresh).feast.restartRoom(box, 0);
    w5(used).calm(); w5(fresh).calm();
    // (two games at once here, one on a page: each reads only its own "shown" reports, guideShown.ts)
    takeGuideShown();
    const shown = new Map<RealPlay, readonly string[]>();
    const own = (sim: RealPlay, pad: Parameters<RealPlay['frame']>[0]) => { shown.get(sim)?.forEach(guideShown); sim.frame(pad); shown.set(sim, takeGuideShown()); };
    // the same thumb on both for 10 s, over the first of whatever the toy has
    const from = R.bridges[0]?.x0 ?? R.cookies[0]?.x ?? R.sniffs[0]?.x ?? R.beetles[0]?.x;
    const y = R.bridges[0] ? JELLY_ROW.floor : R.cookies[0]?.y ?? R.sniffs[0]?.y ?? (R.beetles[0]?.y);
    for (const sim of [used, fresh]) sim.stand(from - 160, y);
    for (let k = 0; k < 300; k++) {
      const pad = k % 40 < 25 ? { right: true } : k % 40 < 30 ? { left: true } : {};
      own(used, pad); own(fresh, pad);
      assert.deepEqual([used.p.x, used.p.y, used.p.vx, used.p.vy], [fresh.p.x, fresh.p.y, fresh.p.vx, fresh.p.vy], `${id} ${s} frame ${k}`);
      assert.deepEqual(F.st, w5(fresh).feast.st, `${id} ${s} frame ${k}: the state`);
      for (const q of plats(used)) assert.equal(q.y, plat(fresh, q.id).y);
      frames++;
    }
    rows++;
  }
  t.diagnostic(`COUNTS toys x settings ${rows}, frames the same ${frames}`);
  // planted: a wobble left running is not a fresh start
  const sim = toy(JELLY_TOY, 'normal'), F = w5(sim).feast;
  F.thrown(F.row.bridges[1].ids[0], 0);
  F.restartRoom({ x0: 0, x1: 900, y0: 0, y1: 2000 }, 0);
  assert.notDeepEqual(F.st, newFeast(F.row), 'planted (a bridge outside the box): its wobble runs on');
  setDifficulty('normal');
});
