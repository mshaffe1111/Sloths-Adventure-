/**
 * 4-2 "First Glide" (direct/level42.ts): the level as laid; the lead's words verbatim (Dot's line one row in dotLinesData.ts, the leaf's
 * lesson the kit's own, the two falls panels by id from storyStage.ts); the feather shown before the first gap; the leaf taught over soft
 * hollows; the three gaps above too wide for any jump and crossed with the leaf on the way back; no way up that skips the way back; the
 * data moves that go with it (the leaf required from 4-2, the keepsake on 4-2); Easy never harder; the game's own checks; the lines said
 * where they are laid; and the bots to the shrine on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { typedSecs, PANEL } from './stagePanel.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, featherFaults, sprayFaults, showFaults, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { CATCH, EASY, FENCE_DROP, HOLLOW, LEVEL_42, LINES_42, LINE_IDS_42, PANEL_IDS_42, SHELF_MAX, SPRAY_UP, BACK_SPRAY_UP, STEP, WAY, X, Y, back42, backPlan, lowUnder, hollows42, softUnder, top42, type LaidDoor } from './direct/level42.ts';
import { LEAF_TEACH } from './direct/leafHarness.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { PHYS, reachGlide, reachJump } from './physics.ts';
import { SKILL_BY_ID } from './skills.ts';
import { DOT_HINTS, FINDS, findStage } from './finds.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-2')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_42.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];
/** a double jump's flown climb (px: physics.ts DOUBLE_RISE's note, ENG-41A's Learned): nothing he may not reach stands this close over him */
const FLOWN_UP = 214;

/** the lead's words for 4-2, verbatim (the brief, 12-14): the one place a test holds them */
const WORDS = { got: "I've got you.", gust: 'Hear the chimes? A gust is coming. Ride it!', warm: 'Warm air off the spray! Glide into it and up you go.', teach: 'Your leaf! Flick up, then keep your thumb on the glass as you fall' } as const;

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
    assert.deepEqual(said.map((q) => [q.text, q.story, q.teach]), [[WORDS.teach, undefined, true], [WORDS.got, 'Dot', undefined], [WORDS.gust, undefined, true], [WORDS.warm, undefined, true]], `${s}: the four lines laid (the warm-air line a teach line: on Tips, Normal's default, too)`);
    // (warm air where he first meets it, going west: on the way back's spray door's near shelf only, never at the start)
    const sb = back42(s).find((d) => d.kind === 'spray')!;
    const warm = said.find((q) => q.text === WORDS.warm)!;
    assert.ok(warm.x > sb.x1 && warm.beforeX! > warm.x && warm.beforeX! < sb.x1 + 700 && warm.band![0] < sb.near && warm.band![1] > sb.near && warm.band![1] < Y.low, `${s}: the warm-air line's place`);
    const panels = all(s, 'panels').sort((a, b) => a.x - b.x);
    assert.deepEqual(panels.map((p) => p.id), [...PANEL_IDS_42], `${s}: the two panels, in order`);
    for (const p of panels) assert.ok(STAGE_PANELS[p.id]?.length, `${p.id}: a panel storyStage.ts holds`);
    // (no old 4-2 line: the stage's hints are exactly the two lines laid)
    const hints = (generateStage(cfg(), s) as unknown as { proto: { hints: Array<{ text: string; teach?: boolean }> } }).proto.hints;
    assert.deepEqual(hints.map((h) => h.text), [WORDS.teach, WORDS.got, WORDS.gust, WORDS.warm], `${s}: the stage's hints`);
    // (the pin, REL-42 12-15: the gust's first appearance is taught, on Tips too: a teach line, on the low road before the first chime)
    assert.equal(hints.find((h) => h.text === WORDS.gust)?.teach, true, `${s}: the gust line is a teach line (said on Tips)`);
    const gl = said.find((q) => q.text === WORDS.gust)!, c1 = X.gusts[0].chime;
    assert.ok(gl.x < c1 && gl.x > c1 - 600 && gl.beforeX === c1 && gl.band![0] < hollows42(s)[1].far && gl.band![1] > hollows42(s)[1].far && gl.band![1] < hollows42(s)[1].hollow, `${s}: the gust line's place (${gl.x})`);
    // (the pin, REL-42 12-15: laid without `teach` the warm-air line was dropped on Tips as chatter, dotGuideHelp.ts helpAllows; never on the card)
    assert.equal(hints.find((h) => h.text === WORDS.warm)?.teach, true, `${s}: the warm-air line is a teach line (said on Tips)`);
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

test('the first gust is on flat moss with its chime before it, no gap in its lane; every gust shown by a chime first, in the wind\'s way', () => {
  for (const s of SETTINGS) {
    const gusts = all(s, 'gusts');
    const first = gusts.filter((g) => g.floor >= Y.low).sort((a, b) => a.x0 - b.x0)[0];
    for (const g of gusts) assert.ok(g.chimes.length && g.chimes.every((x) => (g.dir > 0 ? x < g.x0 : x > g.x1)), `${s}: the gust at ${g.x0} has its chime before it`);
    assert.ok(!hollows42(s).some((h) => h.x1 > first.x0 && h.x0 < first.x1), `${s}: no hollow in the first gust's lane`);
    assert.ok(first.x0 > hollows42(s)[1].x1, `${s}: the first gust after the leaf is taught`);
  }
});

const kindsOf = (ds: LaidDoor[]) => ds.map((d) => d.kind);
const shelvesBetween = (ds: LaidDoor[]) => ds.slice(1).map((d, i) => (d.dir > 0 ? d.x0 - ds[i].x1 : ds[i].x0 - d.x1));

test('the doors: seven on the way back and seven on the top, kinds mixed (no two neighbours alike), the two orders not one copy, no shelf between two doors over SHELF_MAX', () => {
  for (const s of SETTINGS) {
    const B = back42(s), T = top42(s);
    assert.equal(B.length, 7);
    assert.equal(T.length, 7);
    assert.equal(B[0].kind, 'fence', 'the fence\'s door first');
    for (const ds of [B, T]) {
      ds.slice(1).forEach((d, i) => assert.notEqual(d.kind, ds[i].kind, `${s}: two ${d.kind} doors side by side at ${d.x0}`));
      for (const k of ['plain', 'gust', 'spray'] as const) assert.ok(ds.some((d) => d.kind === k), `${s}: a ${k} door`);
      for (const w of shelvesBetween(ds)) assert.ok(w > 0 && w <= SHELF_MAX, `${s}: a ${w} px shelf between doors`);
    }
    assert.notDeepEqual(kindsOf(T), kindsOf(B), 'the top is not the way back\'s order');
    assert.notDeepEqual(kindsOf(T), [...kindsOf(B)].reverse(), 'nor its order backwards');
    assert.ok(X.top.at(-1)!.x0 < X.rockGust.lane[0] && X.rockGust.lane[1] < X.exit, 'the top ends with the tailwind over the rock');
  }
});

test('every way-back door is a gap he walked under: right over a hollow or a gust lane of the low road', () => {
  for (const s of SETTINGS) {
    const under = [...hollows42(s).map((h) => [h.x0, h.x1]), ...X.gusts.map((g) => [...g.lane])];
    for (const d of back42(s)) assert.ok(under.some(([a, b]) => a < d.x1 && b > d.x0), `${s}: the ${d.kind} door at ${d.x0} is over nothing he crossed`);
  }
});

test('each door by its kind: past any jump without the leaf; a plain door STEP down; a gust door a real gap the leaf crosses without the gust; a spray door lifts to a higher shelf; the fence\'s door from the fence\'s top', () => {
  for (const s of SETTINGS) {
    for (const d of [...back42(s), ...top42(s)]) {
      const w = d.x1 - d.x0, dy = d.far - d.near;
      const at = `${s}: the ${d.kind} door at ${d.x0} (${w} px)`;
      if (d.kind === 'spray') {
        assert.equal(dy, d.dir < 0 ? -BACK_SPRAY_UP : -SPRAY_UP, at);
        continue;
      }
      if (d.kind === 'fence') {
        assert.equal(d.far - (d.near - X.fence.h), FENCE_DROP, at);
        assert.ok(w > reachJump(-FENCE_DROP, true) && w < reachGlide(-FENCE_DROP, false), `${at}: past a double jump from the fence's top, a jump and the leaf`);
        continue;
      }
      assert.equal(dy, STEP, at);
      assert.ok(w > reachJump(-dy, true), `${at}: past any jump`);
      if (d.kind === 'gust') assert.ok(w < reachGlide(-dy, true), `${at}: the leaf crosses it with a double jump, gust or no gust`);
      else assert.ok(w < reachGlide(-dy, false), `${at}: a jump and the leaf`);
    }
  }
});

test('the fence: a waist-high wall on the vine top\'s shelf at the fence door\'s lip; Dot shows that door from it, once', () => {
  for (const s of SETTINGS) {
    const A = back42(s)[0];
    const st = generateStage(cfg(), s);
    const fence = st.platforms.find((p) => p.x === A.x1 && p.width === X.fence.w);
    assert.ok(fence && fence.y === backPlan(s).h0 - X.fence.h && fence.height === X.fence.h, `${s}: the fence stands on H0 at the door's east lip`);
    const shows = all(s, 'shows');
    assert.equal(shows.length, 1, `${s}: one show`);
    assert.ok(shows[0].x >= A.x1 && shows[0].x <= A.x1 + X.fence.w && shows[0].to.x < A.x0 && shows[0].to.floor === A.far, `${s}: from the fence, across its door`);
    assert.deepEqual(showFaults(shows, st.platforms), []);
  }
});

test('a miss is soft: the low road under the way back (and no climb up from it but the rock\'s); a catch or basin under every top door and spray door, reaching on under the far shelf, with a climb back', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    // (the way back in view from the low road, out of his reach from it: each shelf WAY.min..WAY.over+WAY.step over the walk under it)
    for (const q of backPlan(s).shelves) {
      const over = lowUnder(q.x0, q.x1) - q.y;
      // (the one exception, named: the far shelf of the way back's spray door, lifted BACK_SPRAY_UP over a basin that stays WAY.min over the low road)
      const afterSpray = back42(s).some((d) => d.kind === 'spray' && Math.abs(q.x1 - d.x0) < 1 && Math.abs(q.y - d.far) < 1);
      assert.ok(over >= WAY.min && over <= WAY.over + (afterSpray ? BACK_SPRAY_UP : WAY.step), `${s}: the way back's shelf at ${q.x0}..${q.x1} is ${over} px over the low road`);
    }
    // (no low gust lane's box reaches a shelf over it)
    for (const g of all(s, 'gusts').filter((q) => q.floor >= Y.low)) for (const q of backPlan(s).shelves.filter((r) => r.x0 < g.x1 && r.x1 > g.x0)) assert.ok(g.floor - (g.up ?? 560) > q.y, `${s}: the low lane at ${g.x0} reaches the shelf at ${q.x0}`);
    const up = st.vines.filter((v) => v.bottomY >= Y.low && v.topY < Y.low);
    assert.deepEqual(up.map((v) => v.x), [X.vine], `${s}: the only climb from the low road up is at the rock`);
    for (const d of [...top42(s), ...back42(s).filter((q) => q.kind === 'spray')]) {
      const soft = softUnder(d);
      assert.ok(st.platforms.some((p) => p.x === soft.x0 && p.x + p.width === soft.x1 && p.y === soft.y), `${s}: soft ground under the ${d.kind} door at ${d.x0}`);
      assert.ok(d.dir > 0 ? soft.x1 >= d.x1 + 300 : soft.x0 <= d.x0 - 300, `${s}: it reaches on under the far shelf`);
      if (d.kind !== 'spray') assert.equal(reachJump(CATCH, true), -1, `${s}: no jump from the catch to the far side`);
      const nearX = d.dir > 0 ? d.x0 : d.x1;
      assert.ok(st.vines.some((v) => Math.abs(v.x - nearX) <= 40 && v.topY === d.near && v.bottomY === soft.y), `${s}: the climb back at the ${d.kind} door at ${d.x0}`);
    }
  }
});

test('no way up skips a pass: every ledge of the top and the way back stands out of a double jump over whatever is under it (the fence\'s top too)', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const P = st.platforms.filter((p) => p.type !== 'fragile');
    for (const t of P) for (const u of P) {
      if (u === t || !(u.x < t.x + t.width && u.x + u.width > t.x) || u.y <= t.y) continue;
      // (a block standing on a ledge (the fence on H0) is one with it)
      if (Math.abs(t.y + t.height - u.y) < 1) continue;
      // (a ledge he may climb to from u is fine: the same pass, joined by a vine)
      const joined = st.vines.some((v) => v.topY === t.y && v.bottomY >= u.y && v.x >= Math.max(t.x, u.x) - 40 && v.x <= Math.min(t.x + t.width, u.x + u.width) + 40);
      if (joined) continue;
      assert.ok(u.y - t.y > FLOWN_UP + 5 || u.y - t.y < 1, `${s}: the ledge at x ${t.x} y ${t.y} is ${u.y - t.y} px over the ledge at x ${u.x} y ${u.y}`);
    }
  }
});

test('the spray doors and the grown-up\'s route: each spray stands on its basin, clear, rising past the shelf it lifts him to; the keepsake on the highest ledge; the keepsake and the leaf moved here', () => {
  for (const s of SETTINGS) {
    const st = layDirect(cfg(), L(s), s);
    const sprays = all(s, 'sprays');
    assert.equal(sprays.length, 1 + [...back42(s), ...top42(s)].filter((d) => d.kind === 'spray').length);
    assert.deepEqual(sprayFaults(all(s, 'cascades').map((c) => ({ x0: c.x0, x1: c.x1, top: c.top, bottom: c.floor })), sprays.map((c) => ({ x0: c.x0, x1: c.x1, top: c.top, bottom: c.floor })), st.platforms, { width: X.width, height: Y.height }), []);
    for (const d of [...back42(s), ...top42(s)].filter((q) => q.kind === 'spray')) assert.ok(sprays.some((p) => p.top < d.far && p.x0 < d.x1 && p.x1 > d.x0), `${s}: the spray at ${d.x0} rises past the shelf it lifts him to`);
    assert.ok(Math.min(...st.platforms.map((p) => p.y)) === Y.keep, `${s}: the keepsake's ledge is the highest`);
    assert.deepEqual(all(s, 'finds').map((f) => [f.id, f.floor]), [['w4_keepsake', Y.keep]]);
    assert.ok(st.vines.some((v) => v.x === X.basinVine && v.topY === backPlan(s).west), `${s}: the vine out of the keepsake's basin`);
  }
  assert.equal(findStage(4, 'keepsake'), 2, "World 4's keepsake is on 4-2");
  assert.equal(findStage(4, 'note'), 3, "World 4's note moved to 4-3 (the lead's ruling 12-14)");
  assert.equal(SKILL_BY_ID.glide.requiredFromStage, '4-2', 'the leaf is required from 4-2, the stage that teaches it');
  // (the lead's words for the two finds, verbatim; the note's on 4-3 as DIRECT-43 wrote it for the hand-made 4-3, the lead's word
  //  12-17 at REL-44's union: the old hint named the old 4-3)
  assert.equal(DOT_HINTS.w4_note, 'Not in a Hurry. Wait by the rolled leaf. Pink bells!');
  assert.equal(DOT_HINTS.w4_keepsake, 'First Glide. Ride the spray up, leaf open. Way up!');
  // (the keepsake's card hint as finds.ts writes it; at load a find with a tip shows the tip as its hint, finds.ts DOT_HINTS)
  assert.ok(readFileSync(new URL('./finds.ts', import.meta.url), 'utf8').includes("hint: 'World 4, hidden. Up where the spray goes.',"));
  assert.ok(FINDS.some((f) => f.id === 'w4_keepsake'));
});

test('the leaf is needed: without it (the level check as 4-1, a stage where the leaf is not yet required) the shrine is out of reach', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    try {
      const without = validateStage(layDirect({ ...cfg(), miniIndex: cfg().miniIndex - 1 }, L(s), s));
      assert.ok(without.errors.some((e) => /not reachable/.test(e)), `${s}: ${JSON.stringify(without.errors)}`);
    } finally { setDifficulty('normal'); }
  }
});

test('Easy is never harder in any number: every gap narrower by its kind\'s EASY, every Normal flag and heart, a heart by every flag; flags before the last door and the exit', () => {
  const pairs = [[hollows42('normal'), hollows42('easy')], [back42('normal'), back42('easy')], [top42('normal'), top42('easy')]] as const;
  for (const [n, e] of pairs) n.forEach((g, i) => assert.ok(e[i].x1 - e[i].x0 < g.x1 - g.x0, `Easy's gap at ${g.x0} is not narrower`));
  back42('normal').forEach((d, i) => assert.equal((d.x1 - d.x0) - (back42('easy')[i].x1 - back42('easy')[i].x0), EASY[d.kind === 'plain' ? 'backPlain' : d.kind]));
  for (const f of all('normal', 'flags')) assert.ok(all('easy', 'flags').some((q) => q.x === f.x), `Easy lacks the flag at ${f.x}`);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260 && h.floor === c.floor), `Easy: no heart by the flag at ${c.x}`);
  const T = top42('normal').at(-1)!;
  assert.ok(all('normal', 'flags').some((f) => f.x < T.x0 && f.x > T.x0 - 600 && f.floor === T.near), 'a flag before the last door');
  assert.ok(all('normal', 'flags').some((f) => f.x < X.exit && f.x > X.exit - 400), 'a flag before the exit');
});

test("the game's own checks on the stage as built: the level check finds no fault, and every heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test('petals spread out on EACH pass of the loop (Matt 10-30: at most 2 screens + 400 px without one, petals.test), the same on both settings', () => {
  const MAX = 2 * 840 + 400;
  // (each pass end to end: the low road from the spawn to the rock, the way back from the rock to the column, the top from its vine to the shrine)
  const ends = { low: [X.spawn, X.rock], back: [X.column[1], X.rock], top: [X.topVine, X.exit] } as const;
  const laid = (s: Setting) => generateStage(cfg(), s).collectibles.filter((c) => c.type === 'flower').map((c) => `${c.x},${c.y}`).sort();
  assert.deepEqual(laid('easy'), laid('normal'), 'Easy has the same petals');
  for (const pass of ['low', 'back', 'top'] as const) {
    const xs = [ends[pass][0], ...X.petals[pass].flatMap(([x, n]) => Array.from({ length: n }, (_, i) => x + i * 170)), ends[pass][1]].sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= MAX, `${pass}: ${xs[i] - xs[i - 1]} px without a petal from ${xs[i - 1]}`);
  }
  assert.equal(laid('normal').length, Object.values(X.petals).flat().reduce((n, [, k]) => n + k, 0), 'every listed petal is laid');
});

test("played: the leaf's lesson, Dot's line and the warm-air line are each said once, where the file put them, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('4-2', 1, cfg());
      for (let i = 0; i < 30 * 11; i++) sim.frame({ right: true });
      for (const [w, x] of [[WORDS.teach, X.teach], [WORDS.got, X.hollows[0].at - X.got]] as const) {
        const said = sim.said.filter((q) => q.text === w);
        assert.equal(said.length, 1, `${s}: '${w}' said ${said.length} times`);
        assert.ok(said[0].x >= x - 40, `${s}: '${w}' said at x ${Math.round(said[0].x)}`);
      }
      // (the warm-air line: walking west along the way back's spray door's near shelf, said once, before the door)
      const sb = back42(s).find((d) => d.kind === 'spray')!;
      const back = new RealPlay('4-2', 1, cfg());
      back.stand(sb.x1 + X.warmTo + 30, sb.near);
      for (let i = 0; i < 30 * 8 && back.p.x > sb.x1 + 20; i++) back.frame({ left: true });
      const warm = back.said.filter((q) => q.text === WORDS.warm);
      assert.equal(warm.length, 1, `${s}: the warm-air line said ${warm.length} times`);
      assert.ok(warm[0].x > sb.x1 && Math.abs(warm[0].y - sb.near) < 2, `${s}: the warm-air line said at (${Math.round(warm[0].x)}, ${Math.round(warm[0].y)})`);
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
