/**
 * 4-2 "First Glide" (direct/level42.ts): the level as laid; the lead's words verbatim (Dot's line one row in dotLinesData.ts, the leaf's
 * lesson the kit's own, the two falls panels by id from storyStage.ts); the feather shown before the first gap; the leaf taught over soft
 * hollows; the three gaps above too wide for any jump and crossed with the leaf on the way back; no way up that skips the way back; the
 * data moves that go with it (the leaf required from 4-2, the keepsake on 4-2); Easy never harder; the game's own checks; the lines said
 * where they are laid; and the bots to the shrine on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { typedSecs, PANEL } from './stagePanel.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, featherFaults, sprayFaults, showFaults, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { EASY, LEVEL_42, LINES_42, LINE_IDS_42, PANEL_IDS_42, TOP_CATCH, TOP_CATCH_PAST, X, Y, gaps42, hollows42, topGaps42 } from './direct/level42.ts';
import { LEAF_TEACH } from './direct/leafHarness.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { PHYS, reachGlide, reachJump } from './physics.ts';
import { SKILL_BY_ID } from './skills.ts';
import { findStage } from './finds.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-2')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_42.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];
/** a double jump's flown climb (px: physics.ts DOUBLE_RISE's note, ENG-41A's Learned): nothing he may not reach stands this close over him */
const FLOWN_UP = 214;

/** the lead's words for 4-2, verbatim (the brief, 12-14): the one place a test holds them */
const WORDS = { got: "I've got you.", teach: 'Your leaf! Flick up, then keep your thumb on the glass as you fall' } as const;

test('the registry: 4-2 is its hand-made file on both settings, the same stage on every build; its row keeps its name and line', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-2 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 2)?.type, stageSpec(4, 2)?.name, stageSpec(4, 2)?.desc], ['sprint', 'First Glide', 'Open your leaf and drift across the falls to the shrine.']);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the lead's words, verbatim: Dot's line ONE row in dotLinesData.ts; the leaf's lesson the kit's own; the two falls panels by id, in order", () => {
  assert.deepEqual({ ...LINES_42 }, WORDS);
  assert.equal(LINES_42.teach, LEAF_TEACH);
  for (const [k, id] of Object.entries(LINE_IDS_42)) {
    const rows = DOT_LINES.filter((r) => r[0] === id);
    assert.equal(rows.length, 1, `${id}: one row`);
    assert.equal(rows[0][5], WORDS[k as keyof typeof WORDS], id);
    assert.equal(rows[0][1], '4-2', id);
  }
  assert.equal(DOT_LINES.filter((r) => r[4] === WORDS.got || r[5] === WORDS.got || r[6] === WORDS.got).length, 1, WORDS.got);
  for (const s of SETTINGS) {
    const said = all(s, 'says').sort((a, b) => a.x - b.x);
    assert.deepEqual(said.map((q) => [q.text, q.story, q.teach]), [[WORDS.teach, undefined, true], [WORDS.got, 'Dot', undefined]], `${s}: the two lines laid`);
    const panels = all(s, 'panels').sort((a, b) => a.x - b.x);
    assert.deepEqual(panels.map((p) => p.id), [...PANEL_IDS_42], `${s}: the two panels, in order`);
    for (const p of panels) assert.ok(STAGE_PANELS[p.id]?.length, `${p.id}: a panel storyStage.ts holds`);
    // (no old 4-2 line: the stage's hints are exactly the two lines laid)
    assert.deepEqual((generateStage(cfg(), s) as unknown as { proto: { hints: Array<{ text: string }> } }).proto.hints.map((h) => h.text), [WORDS.teach, WORDS.got], `${s}: the stage's hints`);
  }
});

test('the leaf lesson is up long enough before the first step-off; the feather lets go ahead of him and lands across it; the panels where it lies, on firm ground', () => {
  for (const s of SETTINGS) {
    const [h1] = hollows42(s);
    const read = typedSecs({ speaker: 'Dot', text: WORDS.teach }) + PANEL.read;
    assert.ok((h1.x0 - X.teach) / PHYS.maxRun >= read + 1, `${s}: the lesson is on screen ${(h1.x0 - X.teach) / PHYS.maxRun} s before the step-off`);
    const [f] = all(s, 'feathers');
    assert.ok(f.x <= f.from.x && f.from.x - f.x <= 300, `${s}: let go just before he reaches it (in view, ahead of him)`);
    assert.ok(Y.low - f.from.y <= 220, `${s}: let go low enough to be on a sideways screen with him`);
    assert.ok(f.to.x > h1.x1 && f.to.floor === h1.far, `${s}: lands across the step-off`);
    const st = layDirect(cfg(), L(s), s);
    assert.deepEqual(featherFaults(all(s, 'feathers'), st.platforms, { width: X.width, height: Y.height }), []);
    const [p1, p2] = all(s, 'panels').sort((a, b) => a.x - b.x);
    assert.ok(p1.x > f.to.x + 60 && p1.floor === h1.far, `${s}: 'falls.feather' beside the feather, never on it`);
    assert.ok(p2.x > p1.x && p2.x < hollows42(s)[1].x0 - 300, `${s}: 'falls.sovereign' on firm ground before the next hollow`);
  }
});

test('the leaf taught over soft hollows: a step-off, a wider one, a real gap, each by its own move, each over moss deeper than a jump with a vine back up', () => {
  for (const s of SETTINGS) {
    const H = hollows42(s);
    const [a, b, c] = H.map((g) => ({ w: g.x1 - g.x0, dy: g.far - g.near }));
    assert.ok(a.w < reachJump(-a.dy, true), `${s}: the step-off: a double jump crosses it`);
    assert.ok(b.w > reachJump(-b.dy, true) && b.w < reachGlide(-b.dy, false), `${s}: the wider one: past any jump, a jump and the leaf`);
    assert.ok(c.w > reachGlide(-c.dy, false) && c.w < reachGlide(-c.dy, true), `${s}: the real gap: a double jump and the leaf`);
    const st = generateStage(cfg(), s);
    for (const g of H) {
      assert.ok(st.platforms.some((p) => p.x === g.x0 && p.x + p.width === g.x1 && p.y === g.hollow), `${s}: the hollow under ${g.x0}`);
      assert.equal(reachJump(g.hollow - g.far, true), -1, `${s}: no jump out of the hollow at ${g.x0}`);
      assert.ok(st.vines.some((v) => v.x === g.x0 + 30 && v.topY === g.near && v.bottomY === g.hollow), `${s}: the climb back up at ${g.x0}`);
    }
  }
});

test('the first gust is on flat moss with its chime before it, no gap in its lane; every gust shown by a chime first', () => {
  for (const s of SETTINGS) {
    const gusts = all(s, 'gusts');
    const first = gusts.sort((a, b) => a.x0 - b.x0).find((g) => g.floor > Y.high[3])!;
    for (const g of gusts) assert.ok(g.chimes.length && g.chimes.every((x) => x < g.x0), `${s}: the gust at ${g.x0} has its chime before it`);
    assert.ok(!hollows42(s).some((h) => h.x1 > first.x0 && h.x0 < first.x1), `${s}: no hollow in the first gust's lane`);
  }
});

test('the way back: three gaps above, too wide for any jump, a step down each going west; the fence at gap A\'s lip; Dot shows gap A from it, once', () => {
  for (const s of SETTINGS) {
    const G = gaps42(s);
    const st = generateStage(cfg(), s);
    const fence = st.platforms.find((p) => p.x === G.A[1] && p.width === X.fence.w)!;
    assert.ok(fence && fence.y === Y.high[0] - X.fence.h, `${s}: the fence stands on the shelf at gap A's east lip`);
    for (const [g, dy] of [[G.A, Y.high[1] - (Y.high[0] - X.fence.h)], [G.B, Y.high[2] - Y.high[1]], [G.C, Y.high[3] - Y.high[2]]] as const) {
      const w = g[1] - g[0];
      assert.ok(dy > 0, `${s}: each gap a step down going west`);
      assert.ok(w > reachJump(-dy, true) && w <= 400, `${s}: the gap at ${g[0]} (${w} px) past any jump, within the toy's 400`);
    }
    const shows = all(s, 'shows');
    assert.equal(shows.length, 1, `${s}: one show`);
    assert.ok(shows[0].x >= G.A[1] && shows[0].x <= G.A[1] + X.fence.w && shows[0].to.x < G.A[0], `${s}: from the fence, across gap A`);
    assert.deepEqual(showFaults(shows, st.platforms), []);
    // (the low road lies under the high path deeper than a double jump: a miss lands soft on it, and no climb leads up from it but the one at the rock)
    assert.ok(Y.low - Y.high[3] > FLOWN_UP + 40);
    const up = st.vines.filter((v) => v.bottomY >= Y.low && v.topY <= Y.high[3]);
    assert.deepEqual(up.map((v) => v.x), [X.vine], `${s}: the only climb from the low road up is at the rock`);
  }
});

test('no way up skips the way back: the top stands out of a double jump over everything under it (the fence too); every top door over a soft catch with a climb back', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const T = topGaps42(s);
    const tops = st.platforms.filter((p) => p.y <= Y.top.at(-1)! + TOP_CATCH && p.x >= X.topVine);
    const under = st.platforms.filter((p) => p.y >= Y.high[0] - X.fence.h && p.x + p.width > X.column[1]);
    for (const t of tops) for (const u of under) {
      if (u.x < t.x + t.width && u.x + u.width > t.x) assert.ok(u.y - t.y > FLOWN_UP + 10, `${s}: the top's ledge at x ${t.x} y ${t.y} is ${u.y - t.y} px over the ledge at x ${u.x} y ${u.y}`);
    }
    for (const g of T) {
      assert.ok(g.x1 + TOP_CATCH_PAST < gaps42(s).A[0] - 400, `${s}: the door at ${g.x0} well west of gap A (no catch over the vine top or over gap A's landing)`);
      assert.ok(st.platforms.some((p) => p.x === g.x0 && p.x + p.width === g.x1 + TOP_CATCH_PAST && p.y === g.far + TOP_CATCH), `${s}: the catch under the door at ${g.x0}, reaching past its far edge`);
      assert.equal(reachJump(TOP_CATCH, true), -1, `${s}: the door still needs the leaf`);
      assert.ok(st.vines.some((v) => v.x === g.x0 + 30 && v.topY === g.near && v.bottomY === g.far + TOP_CATCH), `${s}: the climb back at ${g.x0}`);
    }
  }
});

test('the grown-up\'s route: spray at a fall\'s foot rises past the highest ledge, where the keepsake is; a vine back out of the basin; the keepsake and the leaf moved here', () => {
  for (const s of SETTINGS) {
    const st = layDirect(cfg(), L(s), s);
    const sprays = all(s, 'sprays');
    assert.equal(sprays.length, 1);
    assert.ok(sprays[0].top < Y.keep && sprays[0].floor === Y.basin, `${s}: the spray rises over the keepsake's ledge`);
    assert.deepEqual(sprayFaults(all(s, 'cascades').map((c) => ({ x0: c.x0, x1: c.x1, top: c.top, bottom: c.floor })), sprays.map((c) => ({ x0: c.x0, x1: c.x1, top: c.top, bottom: c.floor })), st.platforms, { width: X.width, height: Y.height }), []);
    assert.ok(Math.min(...st.platforms.map((p) => p.y)) === Y.keep, `${s}: the keepsake's ledge is the highest`);
    assert.deepEqual(all(s, 'finds').map((f) => [f.id, f.floor]), [['w4_keepsake', Y.keep]]);
    assert.ok(st.vines.some((v) => v.x === X.basinVine && v.bottomY === Y.basin && v.topY === Y.high[3]), `${s}: the vine out of the basin`);
  }
  assert.equal(findStage(4, 'keepsake'), 2, "World 4's keepsake is on 4-2");
  assert.equal(SKILL_BY_ID.glide.requiredFromStage, '4-2', 'the leaf is required from 4-2, the stage that teaches it');
});

test('the leaf is needed: without it (the level check as a stage before the leaf may be required) the shrine is out of reach', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    try {
      const without = validateStage(layDirect({ ...cfg(), miniIndex: cfg().miniIndex - 1 }, L(s), s));
      assert.ok(without.errors.some((e) => /not reachable/.test(e)), `${s}: ${JSON.stringify(without.errors)}`);
    } finally { setDifficulty('normal'); }
  }
});

test('Easy is never harder in any number: every gap narrower by EASY, every Normal flag and heart, a heart by every flag', () => {
  const pairs = [[hollows42('normal'), hollows42('easy')], [topGaps42('normal'), topGaps42('easy')]] as const;
  for (const [n, e] of pairs) n.forEach((g, i) => assert.ok(e[i].x1 - e[i].x0 < g.x1 - g.x0, `Easy's gap at ${g.x0} is not narrower`));
  for (const k of ['A', 'B', 'C'] as const) assert.equal((gaps42('normal')[k][1] - gaps42('normal')[k][0]) - (gaps42('easy')[k][1] - gaps42('easy')[k][0]), k === 'A' ? EASY.gapA : EASY.gap);
  for (const f of all('normal', 'flags')) assert.ok(all('easy', 'flags').some((q) => q.x === f.x), `Easy lacks the flag at ${f.x}`);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260 && h.floor === c.floor), `Easy: no heart by the flag at ${c.x}`);
  // (flags before the last gap and the exit)
  const T = topGaps42('normal').at(-1)!;
  assert.ok(all('normal', 'flags').some((f) => f.x < T.x0 && f.x > T.x0 - 400 && f.floor === T.near), 'a flag before the last gap');
  assert.ok(all('normal', 'flags').some((f) => f.x < X.exit && f.x > X.exit - 400), 'a flag before the exit');
});

test("the game's own checks on the stage as built: the level check finds no fault, and every heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test("played: the leaf's lesson and Dot's line are each said once, where the file put them, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('4-2', 1, cfg());
      for (let i = 0; i < 30 * 7; i++) sim.frame({ right: true });
      for (const [w, x] of [[WORDS.teach, X.teach], [WORDS.got, X.hollows[0].at - X.got]] as const) {
        const said = sim.said.filter((q) => q.text === w);
        assert.equal(said.length, 1, `${s}: '${w}' said ${said.length} times`);
        assert.ok(said[0].x >= x - 40, `${s}: '${w}' said at x ${Math.round(said[0].x)}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('played: every bot reaches the shrine on its own feet, both settings, no rescue, none under the 2-minute floor', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    for (const who of BOTS) for (const s of SETTINGS) {
      setDifficulty(s);
      const r = firstTimer('4-2', 1, { ...who, setting: s }, { cap: 1200 });
      n++;
      least = Math.min(least, r.time);
      if (r.end !== 'shrine' || r.rescues || r.time < 120) bad.push(`${who.name} ${s}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}`);
    }
    console.log(`bots to the shrine: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});
