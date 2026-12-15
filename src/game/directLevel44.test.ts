/**
 * 4-4 "Both Hands" (direct/level44.ts): the level as laid; the lead's words verbatim (Dot's three lines, one dotLinesData row each; the
 * panel 'hands.rest'; the stage row; nothing else said, so none of the old 4-4's hints shows); no ground but the works and the far cliff
 * (the rest is what the soldiers hung); the order of the design's beats; every catch a hop the engine's own flight reaches, in one upright
 * screen; each chime on a line's post; no gust over a hanging line; a winch line crossed in one quiet spell; Easy never harder; the
 * game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, CHIME_POST, HUNG, LINE, type Beat, type DirectLayout, type LineRow, type Setting } from './direct/lay.ts';
import { BROKEN_GAP, CATCH, DECK_W, GAP, LEVEL_44, LINE_IDS_44, LINES_44, PANEL_44, TEMPO_44, WINCH, Y } from './direct/level44.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { validateStage } from './levelCheck.ts';
import { lineHop } from './lineReach.ts';
import { ROPE_SPEED } from './rope.ts';
import { PORTRAIT_VIEW_W } from './cameraFollow.ts';
import { tempoBar } from './tempo.ts';
import type { Rope } from './types.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-4')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_44.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
/** the lines he must take over the white, in order (the works' teach line over its ledge, and Easy's catch lines, under the lines'
 *  height, left out) */
const way = (s: Setting): LineRow[] => all(s, 'lines').filter((l) => l.y === Y.line && l.x1 > L(s).beats[0].x1).sort((a, b) => a.x0 - b.x0);
const rope = (l: LineRow, id: number): Rope => ({ id, x0: l.x0, x1: l.x1, y: l.y, look: 'line', required: true } as unknown as Rope);

/** the lead's words for 4-4, verbatim (the brief, 12-15): the one place a test holds them */
const WORDS = {
  ropes: "Soldiers' ropes! Grab on. Tap once to let go.",
  horn: 'Hear a horn? Hang still till the rope settles.',
  somebody: "Somebody's on the other end of that.",
  panel: [['Pokey', 'Hanging IS resting. Every sloth knows that.'], ['Dot', "Then rest fast. The storm won't wait."]],
  row: ['vine_runner', 'Both Hands', "No ground below. Just the soldiers' ropes, and the storm."],
} as const;

test('the registry: 4-4 is its hand-made file on both settings, the same stage on every build; its row as the lead gave it', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-4 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 4)?.type, stageSpec(4, 4)?.name, stageSpec(4, 4)?.desc], [...WORDS.row]);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the words, verbatim: Dot's three lines (two teach lines, then the horn's story line, never one moment), the one panel; nothing else is said", () => {
  for (const k of ['ropes', 'horn', 'somebody'] as const) {
    const rows = DOT_LINES.filter((r) => r[0] === LINE_IDS_44[k]);
    assert.equal(rows.length, 1, `the ${k} line is one row`);
    assert.deepEqual([rows[0][1], rows[0][5]], ['4-4', WORDS[k]]);
    assert.equal(LINES_44[k], WORDS[k]);
  }
  assert.equal(PANEL_44, 'hands.rest');
  assert.deepEqual(STAGE_PANELS[PANEL_44].map((p) => [p.speaker, p.text]), WORDS.panel);
  for (const s of SETTINGS) {
    const says = all(s, 'says');
    assert.deepEqual(says.map((q) => [q.text, q.teach, q.story]), [[WORDS.ropes, true, undefined], [WORDS.horn, true, undefined], [WORDS.somebody, undefined, 'Dot']], `${s}: the three lines`);
    // (the ropes line on the works' ledge, before the teach line; the horn's teach on the line before the first winch's, its story line
    //  at that line's end, seconds of shimmy after the teach)
    const [ropes, horn, somebody] = says;
    const teachLine = all(s, 'lines').filter((l) => l.foot === Y.floor).sort((a, b) => a.x0 - b.x0)[0];
    assert.ok(teachLine.x1 <= L(s).beats[0].x1, `${s}: the first line over the works' ledge`);
    assert.ok(ropes.x < teachLine.x0, `${s}: Dot names the ropes before the first one`);
    const firstWinch = all(s, 'winches').sort((a, b) => a.x - b.x)[0];
    const before = way(s).filter((l) => l.x1 < firstWinch.x).pop()!;
    assert.ok(horn.x >= before.x0 && somebody.x <= before.x1 && somebody.x > horn.x, `${s}: both horn lines on the line before the first winch`);
    assert.ok((somebody.x - horn.x) / ROPE_SPEED >= 8, `${s}: the story line ${(somebody.x - horn.x) / ROPE_SPEED} s of shimmy after the teach`);
    // (the game says only these: none of the old 4-4's hints)
    const st = generateStage(cfg(), s) as unknown as { proto?: { hints?: Array<{ text: string }> } };
    assert.deepEqual((st.proto?.hints ?? []).map((h) => h.text), [WORDS.ropes, WORDS.horn, WORDS.somebody], `${s}: the stage's hints`);
    assert.deepEqual(all(s, 'panels').map((p) => p.id), [PANEL_44], `${s}: the one panel`);
  }
});

test("no ground at all: the works' ledge and the far cliff are the only floors; every rest is a soldiers' deck hung under a line", () => {
  for (const s of SETTINGS) {
    const floors = all(s, 'floors');
    assert.equal(floors.length, 2, `${s}: the works and the far cliff`);
    assert.equal(floors[0].x0, 0);
    assert.equal(floors[1].x1, L(s).width);
    for (const h of all(s, 'hung')) {
      assert.equal(h.x1 - h.x0, DECK_W);
      assert.ok(h.y - h.line >= HUNG.room && way(s).some((l) => (h.x0 + h.x1) / 2 >= l.x0 && (h.x0 + h.x1) / 2 <= l.x1), `${s}: the deck at ${h.x0} hangs under a line`);
    }
    // (every flag but the works' and the far cliff's on a deck; the rest deck carries the panel and a heart)
    const decks = all(s, 'hung');
    for (const f of all(s, 'flags').slice(1, -1)) assert.ok(f.floor === Y.deck && decks.some((h) => f.x >= h.x0 && f.x <= h.x1), `${s}: the flag at ${f.x} on a deck`);
    const panel = all(s, 'panels')[0];
    const rest = decks.find((h) => panel.x >= h.x0 && panel.x <= h.x1);
    assert.ok(rest && panel.floor === Y.deck && all(s, 'hearts').some((q) => q.x >= rest.x0 && q.x <= rest.x1), `${s}: the panel and a heart on the rest deck`);
  }
});

test("the design's order: off the edge three lines (a hanging one between), the long line, the storm, the first horn, the rest, the broken line, the master", () => {
  for (const s of SETTINGS) {
    const b = L(s).beats;
    assert.deepEqual(b.map((q) => q.name), ['1 the works', '2 off the edge', '3 both hands', '4 the storm', '5 the first horn', '6 the rest', '7 the broken line', '8 the master', '9 the far cliff']);
    assert.equal(b[1].lines!.filter((l) => l.y === Y.line).length + b[1].lianas!.length, 3, `${s}: three lines over the white`);
    assert.ok(b[2].lines![0].x1 - b[2].lines![0].x0 >= 2000, `${s}: the long line`);
    assert.ok(b[3].gusts?.length && !b[3].winches?.length, `${s}: the storm`);
    assert.ok(b[4].winches?.length === 1 && b[5].panels?.length === 1, `${s}: the first horn, then the rest`);
    assert.ok(b[6].lines!.some((l) => l.broken === 'right') && b[6].gusts?.length, `${s}: the broken line in its gust`);
    assert.ok(b[7].winches?.length === 1 && b[7].lianas?.length === 1 && b[7].gusts?.length === 1, `${s}: the master: horn, swing and gust`);
    assert.equal(all(s, 'lines').filter((l) => l.broken).length, 1);
  }
});

test('every catch is reached by the engine\'s own hop (tapped), in one upright screen, the broken one only with the gust; a winch line crossed in one quiet spell', () => {
  for (const s of SETTINGS) {
    const ls = way(s), swings = all(s, 'lianas');
    const ropes = ls.map(rope);
    for (let i = 0; i + 1 < ls.length; i++) {
      const a = ls[i], b = ls[i + 1], gap = b.x0 - a.x1;
      const swing = swings.find((v) => v.x > a.x1 && v.x < b.x0);
      if (a.broken) { assert.equal(gap, BROKEN_GAP[s], `${s}: the broken gap`); continue; }
      if (swing) { assert.ok(swing.x - a.x1 === GAP.swing && b.x0 - swing.x === GAP.swing, `${s}: the swing at ${swing.x}`); continue; }
      assert.equal(gap, GAP.hop, `${s}: the hop ${a.x1} -> ${b.x0}`);
      const h = lineHop(ropes[i], a.x1, 1, { hold: 0, leaf: false, wind: 0 }, { ropes, ledges: [] });
      assert.ok(h && 'rope' in h && h.rope === ropes[i + 1], `${s}: a tapped hop off ${a.x1} catches the next line`);
    }
    // (in one upright screen: every catch ahead within ~70% of the upright view, where the camera keeps him ~30% from its left)
    const ahead = PORTRAIT_VIEW_W * 0.7;
    for (let i = 0; i + 1 < ls.length; i++) {
      const swing = swings.find((v) => v.x > ls[i].x1 && v.x < ls[i + 1].x0);
      // (the broken gap is the piece's own least (its calm hop reaches 290): its far line's post at the screen's edge, its chime in view)
      const slack = ls[i].broken ? 10 : 0;
      assert.ok((swing ? swing.x : ls[i + 1].x0) - ls[i].x1 <= ahead + slack, `${s}: the catch after ${ls[i].x1} out of an upright screen`);
    }
    // (a winch line is crossed in its quiet spell: cycle less the horn (doubled on Easy) and the jerk)
    const quiet = WINCH.every * tempoBar(TEMPO_44, s === 'easy') - WINCH.warn * (s === 'easy' ? 2 : 1) - WINCH.jerk;
    for (const w of all(s, 'winches')) {
      const l = ls.find((q) => w.x >= q.x0 && w.x <= q.x1)!;
      assert.ok((l.x1 - l.x0) / ROPE_SPEED < quiet, `${s}: the winch line at ${l.x0} takes ${(l.x1 - l.x0) / ROPE_SPEED} s, the quiet ${quiet} s`);
    }
  }
});

test('each chime stands on a line\'s post (no ground under it), where he lets go or on the line he must reach; no gust over a hanging line or a deck', () => {
  for (const s of SETTINGS) {
    const ls = way(s);
    for (const g of all(s, 'gusts')) {
      const post = (x: number) => ls.some((l) => (l.broken !== 'left' && Math.abs(l.x0 - x) <= CHIME_POST) || (l.broken !== 'right' && Math.abs(l.x1 - x) <= CHIME_POST));
      for (const x of g.chimes) assert.ok(post(x), `${s}: the chime at ${x} on a post`);
      for (const v of all(s, 'lianas')) assert.ok(v.x + 260 < g.x0 || v.x - 260 > g.x1, `${s}: the lane ${g.x0}..${g.x1} over the swing at ${v.x}`);
      for (const h of all(s, 'hung')) assert.ok(h.x1 < g.x0 || h.x0 > g.x1, `${s}: the lane ${g.x0}..${g.x1} over the deck at ${h.x0}`);
    }
    for (const l of all(s, 'lines')) assert.ok(l.x1 - l.x0 >= LINE.min);
  }
});

test('Easy is never harder: the same lines (the broken gap shorter), a catch line under each long gap, the horn warns twice as long (lay.ts), no flag or heart fewer', () => {
  const n = way('normal'), e = way('easy');
  assert.equal(n.length, e.length);
  assert.ok(BROKEN_GAP.easy < BROKEN_GAP.normal);
  for (let i = 0; i < n.length; i++) assert.equal(e[i].x1 - e[i].x0, n[i].x1 - n[i].x0, `line ${i}: the same length`);
  const catches = all('easy', 'lines').filter((l) => l.y > Y.line);
  assert.deepEqual(catches.map((l) => l.y - Y.line).sort(), [CATCH.broken, CATCH.swing, CATCH.swing].sort());
  assert.deepEqual(all('normal', 'lines').filter((l) => l.y > Y.line), []);
  for (const k of ['flags', 'hearts'] as const) assert.ok(all('easy', k).length >= all('normal', k).length, k);
  assert.ok(all('easy', 'hearts').length > all('normal', 'hearts').length, 'a heart on every Easy deck');
  const wn = generateStage(cfg(), 'normal').winches!, we = generateStage(cfg(), 'easy').winches!;
  assert.deepEqual(we.map((w) => w.warn), wn.map((w) => w.warn * 2));
});

test("the game's own checks: the level check passes on both settings (the lines flown); the far cliff's exit", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
    const cliff = all(s, 'floors')[1];
    assert.ok(L(s).exit.x > cliff.x0 && L(s).exit.floor === cliff.y, `${s}: the exit on the far cliff`);
    assert.equal(L(s).sky, 'storm');
    assert.ok(L(s).waterY! > Y.mist, `${s}: a fall into the white is the water under it`);
  }
});
