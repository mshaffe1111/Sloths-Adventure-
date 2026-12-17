/**
 * 4-3 "Not in a Hurry" (direct/level43.ts): the level as laid; the lead's words verbatim (Meeca's note the find's own page, the great bud's
 * line, the panel 'bloom.hurry' by id, nothing else said); every frond's gap too wide for any jump, every bud's storey over any jump; the
 * shade order (B before A, A first never strands him); Easy never harder; the stage row; World 4's keepsake not here (4-2's); the game's
 * own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type PatienceRow, type Setting } from './direct/lay.ts';
import { CHIME_SAY, FERN_SAY_X, MIST_SAY_X, GAP, LEVEL_43, LINE_IDS_43, LINES_43, PANEL_43, STOREY, X, Y } from './direct/level43.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { ZONE_LINE } from './dotTips.ts';
import { validateStage } from './levelCheck.ts';
import { DOT_HINTS, FIND_BY_ID, findStage } from './finds.ts';
import { DOUBLE_RISE, PHYS, reachGlide } from './physics.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-3')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_43.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const spots = (s: Setting): PatienceRow[] => all(s, 'patience');

/** the lead's words for 4-3, verbatim (the brief and the lead's GO, 12-15): the one place a test holds them */
const WORDS = {
  shut: "A Heartbloom! And it's sitting right on the shrine door.",
  panel: [['Pokey', 'Not in a hurry. I can do that.'], ['Dot', 'Pokey, you were BORN for this.']],
  row: ['sprint', 'Not in a Hurry', 'Take your time: the ferns grow for anyone who waits.'],
  hint: 'Not in a Hurry. Wait by the rolled leaf. Pink bells!',
  fern: 'A curled fern! Ferns open for a sloth who waits.',
  mist: 'Thick mist! Maybe it settles for sloths who wait.',
} as const;

test('the registry: 4-3 is its hand-made file on both settings, the same stage on every build; its row as the lead gave it', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-3 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 3)?.type, stageSpec(4, 3)?.name, stageSpec(4, 3)?.desc], [...WORDS.row]);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the words, verbatim: Meeca's note the find's own page, the great bud's line, the one panel; Dot's fern and mist lines and the kit's chime line the three laid teach lines", () => {
  assert.equal(LINES_43.note, FIND_BY_ID.w4_note.pages[0].text, "the leaf's note is finds.ts's own page");
  assert.equal(LINES_43.shut, WORDS.shut);
  for (const k of ['fern', 'mist'] as const) {
    const rows = DOT_LINES.filter((r) => r[0] === LINE_IDS_43[k]);
    assert.equal(rows.length, 1, `the ${k} line is one row`);
    assert.deepEqual([rows[0][1], rows[0][5]], ['4-3', WORDS[k]]);
    assert.equal(LINES_43[k], WORDS[k]);
  }
  assert.equal(PANEL_43, 'bloom.hurry');
  assert.deepEqual(STAGE_PANELS[PANEL_43].map((p) => [p.speaker, p.text]), WORDS.panel);
  assert.equal(DOT_HINTS.w4_note, WORDS.hint);
  assert.equal(findStage(4, 'note'), 3, "Grandma's note belongs to 4-3");
  assert.equal(findStage(4, 'keepsake'), 2, "World 4's keepsake is 4-2's, never laid here");
  for (const s of SETTINGS) {
    // (Grandma's note is kept off the leaf as it opens, silently; never also a bell: ENG-43A's find)
    assert.deepEqual(spots(s).filter((q) => q.find).map((q) => [q.id, q.find]), [['r5', 'w4_note']], `${s}: the note on the leaf`);
    assert.deepEqual(all(s, 'finds'), [], `${s}: no bell, no keepsake`);
    // (the mist is one band over the room, every hidden ledge in it, and the view drifts to the way's middle)
    const m = spots(s).find((q) => q.kind === 'mist')!;
    assert.ok(m.area && m.view && (m.hides ?? []).every((h) => h.x0 >= (m.area!.x0 ?? 0) && h.x1 <= (m.area!.x1 ?? Infinity) && h.y > m.area!.top && h.y < m.area!.bottom), `${s}: the mist's band`);
  }
  for (const s of SETTINGS) {
    // (the two laid lines, each its stage's TEACH line (so Tips shows it, dotGuideHelp.ts helpAllows): Dot names the fern in room 1 and
    //  the mist in room 4, each before its first spot, on its floor, the mist's over 10 s of walking after the fern's)
    // (and between them the World 4 kit's own chime line, read from dotTips, its thing 'chimes', CHIME_SAY before room 2's first chime and
    //  past the first frond's landing: the lead's ruling C, 12-17 6:20 PM, as 4-4 lays it)
    const chime = X.gust[0] - 60 - CHIME_SAY;
    assert.deepEqual(all(s, 'says').map((q) => [q.x, q.text, q.story, q.teach, q.thing]), [[FERN_SAY_X, WORDS.fern, 'Dot', true, undefined], [chime, ZONE_LINE.windChimes, undefined, true, 'chimes'], [MIST_SAY_X, WORDS.mist, 'Dot', true, undefined]], `${s}: the three laid lines`);
    assert.ok(ZONE_LINE.windChimes && chime > X.edge1 + GAP && chime < Math.min(...all(s, 'gusts').flatMap((g) => g.chimes)), `${s}: the chimes' line on the landing's floor, before the first chime`);
    assert.ok(FERN_SAY_X < spots(s)[0].x0 - 200 && FERN_SAY_X > L(s).spawn.x + 300, `${s}: past the opening seconds, before the fern`);
    const mist = spots(s).find((q) => q.kind === 'mist')!;
    assert.ok(MIST_SAY_X < mist.x0 - 200 && MIST_SAY_X > X.face3 && (MIST_SAY_X - FERN_SAY_X) / PHYS.maxRun >= 10, `${s}: the mist's line before its stand, after the bud`);
    assert.deepEqual(all(s, 'panels').map((p) => p.id), [PANEL_43], `${s}: the one panel`);
    const said = spots(s).filter((q) => q.say).map((q) => [q.id, q.look ?? (q.exit ? 'great' : 'bud'), q.say]);
    assert.deepEqual(said, [['r5', 'leaf', LINES_43.note], ['great', 'great', WORDS.shut]], `${s}: the leaf's note and the great bud's words only`);
    assert.ok(!L(s).beats[0].panels?.length, `${s}: no panel in room 1`);
    // (the panel after the note, on the same floor, nothing between)
    const leaf = spots(s).find((q) => q.id === 'r5')!, panel = all(s, 'panels')[0];
    assert.ok(panel.x > leaf.x1 + 150 && panel.floor === leaf.floor, `${s}: the panel after the leaf, where he is safe`);
  }
});

test("every frond's gap is too wide for any crossing and every storey too tall for any jump, so each spot is needed", () => {
  const cross = reachGlide(0, true);
  for (const s of SETTINGS) {
    for (const q of spots(s)) {
      if (q.kind === 'frond') assert.ok(q.span! >= 600 && q.span! > cross + 100, `${s} ${q.id}: span ${q.span} (a leaf crossing ${Math.round(cross)})`);
      if (q.kind === 'bud' && q.rise) assert.ok(q.rise > DOUBLE_RISE + 40, `${s} ${q.id}: rise ${q.rise}`);
    }
  }
  assert.ok(GAP >= 600 && STOREY > DOUBLE_RISE + 40);
});

test('the order: frond A shades bud B; B before A, and A first loses only the shelf (the way on is over A either way)', () => {
  for (const s of SETTINGS) {
    const a = spots(s).find((q) => q.id === 'A')!, b = spots(s).find((q) => q.id === 'B')!;
    assert.deepEqual(a.shades, ['B']);
    assert.equal(b.kind, 'bud');
    assert.ok(b.x1 < a.x0, `${s}: B stands before A`);
    // (only A shades anything)
    assert.deepEqual(spots(s).filter((q) => q.shades?.length).map((q) => q.id), ['A']);
  }
});

test('Easy is never harder: no fill longer, no spot more, no flag or heart fewer; the crumble room keeps the second spot', () => {
  const n = spots('normal'), e = spots('easy');
  for (const q of e) {
    const m = n.find((r) => r.id === q.id);
    assert.ok(m, `easy ${q.id}: a spot Normal has`);
    assert.ok(q.fill < m.fill, `easy ${q.id}: fill ${q.fill} under Normal's ${m.fill}`);
  }
  assert.ok(e.length <= n.length);
  assert.ok(all('easy', 'flags').length >= all('normal', 'flags').length && all('easy', 'hearts').length >= all('normal', 'hearts').length);
  assert.ok(e.some((q) => q.id === 'r7b') && n.some((q) => q.id === 'r7b'), 'the crumble room\'s second spot on both');
  for (const s of SETTINGS) assert.ok(L(s).beats.some((b) => b.floors?.some((f) => f.crumble)), `${s}: the crumbling ledge`);
});

test("the game's own checks: the level check (the soft-lock search included) passes on both settings; the great bud before the shrine", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
    const great = spots(s).find((q) => q.exit)!;
    assert.ok(great.x1 <= X.exit && great.x1 >= X.exit - 30 && great.floor === L(s).exit.floor, `${s}: the great bud just before the shrine`);
    assert.equal(L(s).height, Y.height);
  }
});
