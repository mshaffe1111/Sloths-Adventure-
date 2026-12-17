/**
 * 4-5 "Together" (direct/level45.ts): the level as laid; the lead's words verbatim (Dot's four teach lines, one dotLinesData row each; the
 * panel 'together.rest'; the stage row; the journal row; nothing else laid, so none of the old 4-5's hints shows); the design's order; the
 * first net over solid ground; every knot the only way on (the ledge it opens out of a leap's reach); every knot in one screen with the
 * spot he asks from; the scouted holds holdable; the timed trips really timed; the tangle once; the last net's three knots; Easy never
 * harder; the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { GUST_45, LEVEL_45, LINE_IDS_45, LINES_45, PANEL_45, X, Y } from './direct/level45.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { ROAD_STAGES } from './journalMet.ts';
import { STAGE_DRAWS } from './stageSheets.ts';
import { validateStage } from './levelCheck.ts';
import { holdable, NET, type Net } from './net.ts';
import { tripBox } from './w4Net.ts';
import type { DotKnot } from './w4Kit.ts';
import { PORTRAIT_VIEW_W, WORLD_VIEW_H } from './cameraFollow.ts';
import { PHYS } from './physics.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-5')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_45.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
type Built = ReturnType<typeof generateStage> & { nets?: Net[]; proto?: { w4?: { knots?: DotKnot[]; slits?: Array<{ x: number; y: number; feet: number; x0: number; x1: number; knot: number }> }; hints?: Array<{ text: string }> } };
const built = (s: Setting) => generateStage(cfg(), s) as Built;

/** the lead's words for 4-5, verbatim (the brief, 12-15; the journal row 12-17): the one place a test holds them */
const WORDS = {
  net: 'A net! Climb it any way: up, down or across.',
  scout: "I'll sit on the next hold. Follow me up!",
  slit: 'Too tight for me! Hang still by the tear and hold it.',
  rocks: "Rocks! Wait till they stop, then hang still. I'll go.",
  panel: [['Pokey', "You untie. I hang on. That's teamwork."], ['Dot', 'Mostly I untie. But you hang on beautifully.']],
  row: ['ascent', 'Together', 'Rope nets across the falls. Climb them together.'],
  journal: "Climbed the soldiers' old nets across the falls. Dot untied the knots. I hung on. We take turns.",
} as const;

test('the registry: 4-5 is its hand-made file on both settings, the same stage on every build; its row as the lead gave it', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-5 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 5)?.type, stageSpec(4, 5)?.name, stageSpec(4, 5)?.desc], [...WORDS.row]);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the words, verbatim: Dot's four teach lines (one row each), the one panel, the journal row; nothing else is laid", () => {
  for (const k of ['net', 'scout', 'slit', 'rocks'] as const) {
    const rows = DOT_LINES.filter((r) => r[0] === LINE_IDS_45[k]);
    assert.equal(rows.length, 1, `the ${k} line is one row`);
    assert.deepEqual([rows[0][1], rows[0][5]], ['4-5', WORDS[k]]);
    assert.equal(LINES_45[k], WORDS[k]);
  }
  assert.equal(PANEL_45, 'together.rest');
  assert.deepEqual(STAGE_PANELS[PANEL_45].map((p) => [p.speaker, p.text]), WORDS.panel);
  assert.equal(STAGE_LINES['4-5'], WORDS.journal);
  for (const s of SETTINGS) {
    const says = all(s, 'says');
    assert.deepEqual(says.map((q) => [q.text, q.teach, q.story]), [[WORDS.net, true, undefined], [WORDS.scout, true, undefined], [WORDS.slit, true, undefined], [WORDS.rocks, true, undefined]], `${s}: the four teach lines`);
    // (each teach before its thing: the nets' before the first net, the scouting's before the scouted net, the slit's before the slit's
    //  net, the rocks' before the first timed knot's spot)
    const [net, scout, slit, rocks] = says;
    assert.ok(net.x < X.n1.x0 && scout.x < X.n6.x0 && slit.x < X.n7.x0 && rocks.x < X.k3Spot.x0, `${s}: a teach after its thing`);
    // (the game lays only these: none of the old 4-5's hints)
    assert.deepEqual((built(s).proto?.hints ?? []).map((h) => h.text), [WORDS.net, WORDS.scout, WORDS.slit, WORDS.rocks], `${s}: the stage's hints`);
    assert.deepEqual(all(s, 'panels').map((p) => p.id), [PANEL_45], `${s}: the one panel`);
  }
  // (the old 4-5's eagle and lookouts are gone: no capuchin met here, no eagle sheet preloaded)
  assert.ok(!(ROAD_STAGES.capuchin as readonly string[]).includes('4-5'));
  assert.ok(!(STAGE_DRAWS['4-5'] ?? []).includes('foe:eagle'));
});

test("the design's order: the first net, the first knot, the cascade, she scouts, hold it open, timed trips, the rest, the tangle, the last net", () => {
  for (const s of SETTINGS) {
    const b = L(s).beats;
    assert.deepEqual(b.map((q) => q.name), ['1 the start', '2 the first net', '3 the first knot', '4 the cascade', '5 she scouts', '6 hold it open', '7 timed trips', '8 the rest', '9 the tangle', '10 the last net', '11 the exit']);
    // (the first net strung over SOLID ground: its foot on the ground, and the ground runs under all of it)
    const n1 = b[1].nets![0];
    assert.ok(b[1].floors!.some((f) => f.y === n1.bottom && f.x0 <= n1.x0 && f.x1 >= n1.x1) && !n1.off && !n1.holes, `${s}: the first net over solid ground`);
    assert.ok(!b[1].knots?.length && !b[0].nets?.length, `${s}: nothing before the first net but the ground`);
    assert.ok(b[2].knots?.length === 1 && b[2].knots[0].mesh, `${s}: the first knot hangs over a net`);
    assert.ok(b[3].cascades?.length === 1 && b[3].nets!.every((n) => n.holes?.length === 1 && n.bottom === Y.ground), `${s}: the cascade's nets reach its basin`);
    assert.ok(b[4].nets?.length === 1 && (b[4].nets[0].scout?.length ?? 0) >= 3, `${s}: the scouted net`);
    assert.ok(b[5].slits?.length === 1 && b[5].knots?.[0].via === 0, `${s}: the slit and its far knot`);
    assert.ok(b[6].knots?.length === 2 && b[6].knots.every((k) => k.timed) && b[6].rocks?.length === 1 && b[6].gusts?.length === 1, `${s}: the two timed trips`);
    assert.ok(b[7].panels?.length === 1 && b[7].hearts?.length === 1 && b[7].flags?.length === 1, `${s}: the rest`);
    assert.deepEqual(all(s, 'knots').filter((k) => k.snag).map((k) => [k.id, L(s).beats.findIndex((q) => q.knots?.includes(k))]), [['tangle', 8]], `${s}: the tangle, once`);
    assert.equal(b[9].knots?.length, 3, `${s}: the last net's three knots`);
    assert.ok(!b[10].says?.length && !b[10].panels?.length, `${s}: the ending says nothing`);
    assert.ok(L(s).exit.floor === Y.l9 && L(s).exit.x > X.l9[0], `${s}: the exit on the top`);
  }
});

/** the ledge a freed net leads to (its top's: the vault onto a floor at its top, net.ts netJoins) */
const ledgeAtTop = (st: Built, n: Net) => st.platforms.filter((p) => !p.broken && p.x + p.width > n.x0 - 44 && p.x < n.x1 + 44 && p.y >= n.top - 24 && p.y <= n.top + NET.hands + 12).sort((a, b) => a.y - b.y)[0];
/** how high a leap off a net (and the double jump) lifts his feet, with the hoist: no ledge higher than this over his feet is his */
const LEAP_RISE = (PHYS.treeLeapV ** 2) / (2 * PHYS.gravUp) + (PHYS.doubleV ** 2) / (2 * PHYS.gravUp) + 26;

test('every knot is the only way on: the ledge its net leads to stands out of a leap off the net he waits on, and of a jump from his ground', () => {
  for (const s of SETTINGS) {
    const st = built(s);
    const nets = st.nets!;
    const knots = st.proto!.w4!.knots!;
    assert.equal(knots.length, 8, `${s}: eight knots`);
    for (const k of knots) {
      const freed = nets.find((n) => k.releases.kind === 'net' && n.id === k.releases.id)!;
      assert.ok(freed?.off, `${s}: the knot at ${k.x} frees a tied net`);
      const ledge = ledgeAtTop(st, freed);
      if (!ledge) continue; // (the freed net leads on to another net, the last net's M1 / M2: judged as nets below)
      // (the highest his feet get without it: the top of any untied net he can be on near it, plus a leap)
      // (the nets he comes from: untied, before the freed one, within a long leap of it)
      const near = nets.filter((n) => !n.off && n.x1 <= freed.x0 + 4 && n.x1 >= freed.x0 - 700);
      const reach = Math.min(...near.map((n) => n.top + NET.hands - LEAP_RISE));
      assert.ok(ledge.y < reach, `${s}: the ledge at ${ledge.x} (y ${ledge.y}) is in a leap's reach (${reach.toFixed(0)}) without the knot at ${k.x}`);
    }
    // (the last net: each net he waits on hangs out of a leap off the one before it, and out of a jump from the ledge)
    const [m0, m1, m2] = [X.m0, X.m1, X.m2];
    assert.ok(m1.bottom < m0.top + NET.hands - LEAP_RISE - NET.hands, `${s}: M1 in a leap off M0`);
    assert.ok(m2.bottom < m1.top + NET.hands - LEAP_RISE - NET.hands, `${s}: M2 in a leap off M1`);
    // (the top's catch shelf, under B3 and M2's end: out of a leap off M1, so B2's knot is still the way to M2)
    assert.ok(X.catch.y < m1.top + NET.hands - LEAP_RISE - 26, `${s}: the catch shelf in a leap off M1`);
  }
});

test('every knot in one screen with the spot he asks from (upright and sideways); the slit too; the scouted holds holdable', () => {
  for (const s of SETTINGS) {
    const st = built(s);
    for (const k of st.proto!.w4!.knots!) {
      const sx = k.from ? k.from.x : (k.x0 + k.x1) / 2;
      const sy = k.from ? k.from.y : k.ground - NET.hands;
      assert.ok(Math.abs(k.x - sx) <= PORTRAIT_VIEW_W * 0.75, `${s}: the knot at ${k.x} is ${Math.abs(k.x - sx)} px across from where he asks`);
      // (sideways the world is WORLD_VIEW_H tall: his feet and the knot both in it, with a margin for her and the HUD)
      const feet = k.from ? k.from.y + NET.hands : k.ground;
      assert.ok(feet - k.y <= WORLD_VIEW_H * 0.8, `${s}: the knot at ${k.x} is ${feet - k.y} px over his feet`);
      assert.ok(Math.abs(k.y - sy) <= 360, `${s}: the knot at ${k.x}`);
    }
    // (the scouted holds: each one a hold of its net, in order up)
    const n6 = st.nets!.find((n) => n.scout?.length)!;
    for (const q of n6.scout!) assert.ok(holdable(n6, q.x, q.y + NET.hands), `${s}: the scouted hold (${q.x}, ${q.y})`);
    assert.ok(n6.scout!.every((q, i, a) => i === 0 || q.y <= a[i - 1].y), `${s}: the holds go up`);
  }
});

test('the timed trips are timed: a rock falls across her way to the first, a gust lane blows over her way to the second', () => {
  for (const s of SETTINGS) {
    const st = built(s);
    const [k3, k4] = st.proto!.w4!.knots!.filter((k) => k.timed);
    const b3 = tripBox(k3), b4 = tripBox(k4);
    const rock = all(s, 'rocks')[0];
    assert.ok(rock.x >= b3.x0 && rock.x <= b3.x1 && (rock.top ?? 0) < b3.y1, `${s}: the rock across her first trip`);
    // (never on him at the spot he asks from: the rock's x clear of his body there)
    assert.ok(rock.x - k3.x1 > 22 + 19 + 14, `${s}: the rock clear of him at the spot`);
    const g = all(s, 'gusts')[0];
    assert.ok(g.x0 < b4.x1 && g.x1 > b4.x0 && g.floor - 560 < b4.y1 && g.floor + 40 > b4.y0, `${s}: the gust lane over her second trip`);
  }
});

test('Easy is never harder: the same nets and knots, the tangle\'s climb one turn shorter (no hole), the gust gentler, no flag or heart fewer', () => {
  const n = all('normal', 'nets'), e = all('easy', 'nets');
  assert.equal(n.length, e.length);
  for (let i = 0; i < n.length; i++) assert.deepEqual([e[i].x0, e[i].x1, e[i].top, e[i].bottom, !!e[i].off], [n[i].x0, n[i].x1, n[i].top, n[i].bottom, !!n[i].off], `net ${i}`);
  const holes = (s: Setting) => all(s, 'nets').reduce((a, q) => a + (q.holes?.length ?? 0), 0);
  assert.equal(holes('easy'), holes('normal') - 1, 'the tangle\'s hole gone on Easy');
  assert.ok(!L('easy').beats[8].nets![0].holes && L('normal').beats[8].nets![0].holes?.length === 1);
  assert.ok(GUST_45.easy.force < GUST_45.normal.force && GUST_45.easy.active <= GUST_45.normal.active);
  for (const k of ['flags', 'hearts', 'knots', 'slits'] as const) assert.ok(all('easy', k).length >= all('normal', k).length, k);
});

test("the game's own checks: the level check passes on both settings (the nets joined); flags no more than 2,300 apart", () => {
  for (const s of SETTINGS) {
    const v = validateStage(built(s) as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
    const xs = [L(s).spawn.x, ...all(s, 'flags').map((f) => f.x), L(s).exit.x];
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= 2300 && xs[i] > xs[i - 1], `${s}: flags ${xs[i - 1]} -> ${xs[i]}`);
  }
});

test('every ledge he vaults onto off a net stands at its top + NET.hands; every ledge he takes a net from stands out of its top vault', () => {
  for (const s of SETTINGS) {
    const st = built(s);
    for (const n of st.nets!) {
      const beside = st.platforms.filter((p) => !p.broken && (Math.abs(p.x + p.width - n.x0) <= NET.grabSide || Math.abs(p.x - n.x1) <= NET.grabSide));
      for (const p of beside) {
        // (onto it off the top: the vault's band, his feet at top + hands)
        if (p.y >= n.top - 24 && p.y <= n.top + NET.hands + 12 && p.y > n.top) assert.equal(p.y, n.top + NET.hands, `${s}: the ledge at ${p.x} beside the net at ${n.x0} is not at its top + hands`);
        // (taken from it: out of the top's vault, or pressing up as he takes it vaults him back)
        if (p.y >= n.top + NET.hands && p.y <= n.bottom + 2 && p.y !== n.top + NET.hands) assert.ok(p.y > n.top + NET.hands + 12, `${s}: the ledge at ${p.x} (y ${p.y}) is in the top vault of the net at ${n.x0} (top ${n.top})`);
      }
    }
  }
});
