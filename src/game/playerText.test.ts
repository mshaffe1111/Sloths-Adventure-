/**
 * Player-facing text: no repeats, no filler (CONTINUOUS-IMPROVEMENT.md, defects 1 and 2: the journal on an old save showed the same
 * three filler lines down the page, and every locked find hint read "Crouch beside a fern.").
 *
 * For every list the player reads (Dot's lines, find hints and titles, creature cards and stories, medal names and descriptions, the
 * journal's lines and the pages it builds, story beats), three rules:
 *   1. no exact duplicates in a list;
 *   2. no two lines that differ only in a number or a name ("World 3, hidden..." vs "World 4, hidden..."): numbers, number words,
 *      world names and stage names are masked before comparing. Lines of one family (the I/II/III steps of a tiered medal) may differ
 *      only in their number, by design;
 *   3. no banned filler (BANNED below: add a phrase the moment one is caught).
 * A generated journal page (every world, on an old save with no play records and on a save with records) must not repeat a line
 * either, after the same masking.
 *
 * KNOWN (playerText.known.json) lists what failed on main when the test was built, each with an owner. It only shrinks: when a fix
 * lands, the "known failure now passes" test says which entry to delete; knowncheck.mjs fails if one is added. A new failure fails at once.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_DOT_LINES } from './dotLines.ts';
import { FINDS, POCKET_FINDS, NOTCH_FIND, SNAIL_FINDS } from './finds.ts';
import { PREDATOR_ENTRIES, ROAD_ENTRIES } from './journal.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { BADGES, WORLD_NAMES } from './badges.ts';
import { LINES, BEATS, POKEY_JOURNAL, worldEntries, type EntryNames } from './pokeyJournal.ts';
import type { PlayRecord } from './playRecords.ts';
import { INTRO_PANELS, WORLD_STORIES, WORLD_MID, WORLD_GATE, BOSS_STORIES } from './story.ts';
import { MEMORIES } from './storyChapters.ts';
import { KEEPSAKE_LINES, finalePanels } from './storyFinale.ts';
import { WORLDS_DATA, generateAllLevels } from './worldsData.ts';
import { WHATS_NEW } from './whatsNew.ts';
import known from './playerText.known.json' with { type: 'json' };

/** filler that says nothing: never on screen. Add to it freely. */
export const BANNED: readonly string[] = [
  "I didn't write it down",
  'the details are fuzzy',
  'I remember it was green',
  'the ending was good',
];

/**
 * Failing on main when this test was written (2026-11-01): playerText.known.json, keys "<list>: <rule>", each with its kind and owner.
 * Shrink-only (LAWS.md law 5): a listed check that passes fails here until its entry is deleted, and tools/perf/knowncheck.mjs fails
 * when an entry is added.
 */
const KNOWN: ReadonlySet<string> = new Set(known.known.map((k) => k.key));

// ---- the lists ------------------------------------------------------------------------------------------------------------------
interface Item {
  text: string;
  where: string;
  family?: string;
  /** a Satchel replay of a scene shown elsewhere (a memory, a keepsake's lines in the finale): the same words by design */
  replay?: boolean;
}
const LEVELS = generateAllLevels();
const STAGE_NAMES = [...new Set(LEVELS.map((l) => l.name))].sort((a, b) => b.length - a.length);
const WORLD_WORDS = [...new Set([...WORLD_NAMES, ...WORLDS_DATA.map((w) => w.name)])].filter(Boolean).sort((a, b) => b.length - a.length);

const items = (o: Record<string, string | null | undefined>, prefix = ''): Item[] =>
  Object.entries(o).filter(([, t]) => !!t && t.trim()).map(([k, t]) => ({ text: t as string, where: `${prefix}${k}` }));
const panelsText = (ps: readonly { text: string }[] | undefined, where: string): Item[] => (ps ?? []).map((p, i) => ({ text: p.text, where: `${where}#${i}` }));

const ALL_FINDS = [...FINDS, ...POCKET_FINDS, NOTCH_FIND, ...SNAIL_FINDS];
// a tiered medal's id ends in its count (ladder_10, ladder_50, ladder_all) or its world (world_3): those are one family
const family = (id: string) => id.replace(/_(\d+|all)$/, '');

const LISTS: Record<string, Item[]> = {
  // (the control test's copies, ctest.*, are left out: they show only with ?ctest=1 in the address and never in the store build
  // (ctestEnabled, playRecorder.ts), so they are Matt's tester copy of a lesson, not a second line a player meets)
  'Dot lines': ALL_DOT_LINES.filter((l) => !l.id.startsWith('ctest.')).flatMap((l) => [
    ...(l.text ? [{ text: l.text, where: l.id }] : []),
    ...(l.then ? [{ text: l.then, where: `${l.id} (then)` }] : []),
  ]),
  'find hints': ALL_FINDS.map((f) => ({ text: f.hint, where: f.id })),
  'find titles': ALL_FINDS.map((f) => ({ text: f.title, where: f.id })),
  'creature cards': [...Object.values(PREDATOR_ENTRIES), ...ROAD_ENTRIES].map((e) => ({ text: e.tip, where: e.id })),
  'creature names': [...Object.values(PREDATOR_ENTRIES), ...ROAD_ENTRIES].map((e) => ({ text: e.name, where: e.id })),
  'creature stories': items(CREATURE_LORE),
  'medal names': BADGES.map((b) => ({ text: b.name, where: b.id, family: family(b.id) })),
  'medal descriptions': BADGES.map((b) => ({ text: b.desc, where: b.id, family: family(b.id) })),
  'journal lines': [
    ...Object.entries(LINES).flatMap(([k, ls]) => (ls as readonly string[]).map((t, i) => ({ text: t, where: `LINES.${k}[${i}]` }))),
    ...Object.entries(BEATS).flatMap(([w, b]) => items(b as Record<string, string>, `BEATS.${w}.`)),
    ...items(POKEY_JOURNAL as Record<string, string>, 'POKEY_JOURNAL.'),
  ],
  'story beats': [
    ...panelsText(INTRO_PANELS, 'intro'),
    ...Object.entries(WORLD_STORIES).flatMap(([w, s]) => [{ text: s.teaser, where: `world ${w} teaser` }, ...panelsText(s.panels, `world ${w}`)]),
    ...Object.entries(WORLD_MID).flatMap(([w, ps]) => panelsText(ps, `world ${w} mid`)),
    ...Object.entries(WORLD_GATE).flatMap(([w, ps]) => panelsText(ps, `world ${w} gate`)),
    ...Object.entries(BOSS_STORIES).flatMap(([w, s]) => [...panelsText(s.intro, `boss ${w} intro`), ...panelsText(s.defeat, `boss ${w} defeat`)]),
    ...Object.values(MEMORIES).flatMap((m) => panelsText(m.panels, `memory ${m.id}`).map((x) => ({ ...x, replay: true }))),
    ...Object.entries(KEEPSAKE_LINES).flatMap(([id, bs]) => (bs ?? []).map((b, i) => ({ text: b.t, where: `keepsake ${id}#${i}`, replay: true }))),
    ...panelsText(finalePanels(ALL_FINDS.map((f) => f.id)), 'finale'),
  ],
  "What's New items": WHATS_NEW.flatMap((r) => [{ text: r.title, where: `${r.version} title` }, ...r.items.map((t, i) => ({ text: t, where: `${r.version}#${i}` }))]),
};

// ---- the rules ------------------------------------------------------------------------------------------------------------------
const NUMBER_WORDS = /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|thousand|once|twice|thrice|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|i{1,3}|iv|v|vi{0,3}|ix|x)\b/gi;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NAMES_RE = new RegExp(`(${[...WORLD_WORDS, ...STAGE_NAMES].map(esc).join('|')})`, 'gi');
const clean = (s: string) => s.replace(/[“”"‘’']/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
/** the line with every number and name masked: two lines with the same mask differ only in those */
export const mask = (s: string) => clean(s.replace(NAMES_RE, '<name>')).replace(/\d[\d,.]*/g, '#').replace(NUMBER_WORDS, '#');

/** story dialogue: a reply under this many words ("No.", "Dot?", "You came.") may come back; a line of story may not */
const STORY_MIN_WORDS = 5;
const words = (s: string) => s.trim().split(/\s+/).length;
const dupes = (list: Item[], key: (t: string) => string, sameFamilyOk: boolean, minWords = 1): string[] => {
  const by = new Map<string, Item[]>();
  for (const it of list) {
    const k = key(it.text);
    if (k.length < 3 || words(it.text) < minWords) continue;
    by.set(k, [...(by.get(k) ?? []), it]);
  }
  const out: string[] = [];
  for (const [, its] of by) {
    if (its.length < 2) continue;
    if (sameFamilyOk && its.every((x) => x.family && x.family === its[0].family)) continue;
    if (its.filter((x) => !x.replay).length < 2) continue;
    out.push(`${its.map((x) => x.where).join(', ')}: "${its[0].text.slice(0, 80)}"${its.length > 2 ? ` (x${its.length})` : ''}`);
  }
  return out;
};
const banned = (list: Item[]): string[] =>
  list.flatMap((it) => BANNED.filter((b) => clean(it.text).includes(clean(b))).map((b) => `${it.where}: "${b}"`));

// ---- the journal's pages, built by the Satchel's own page builder ------------------------------------------------------------------
const NAMES: EntryNames = {
  creature: (id, n) => `${id}${n === 1 ? '' : 's'}`,
  find: (id) => ALL_FINDS.find((f) => f.id === id)?.title,
  medal: (id) => BADGES.find((b) => b.id === id)?.name,
} as EntryNames;
const record = (n: number): PlayRecord => {
  const ft = 30 + (n % 12), ll = n % 4;
  return { v: 1, n: 1 + (n % 3), w: 1 + (n % 2), bt: 100, bs: 3, first: { t: 70 + ((n * 41) % 230), ll, hl: ll + (n % 2), fl: ft - (n % 7) * 3, ft, st: 3, k: n % 5, kt: 'snake', ch: 0, fr: n % 6 === 0 ? 2 : 0, sw: 0, fd: [], md: [], d: 0 } as PlayRecord['first'] };
};
function journalPages(withRecords: boolean): Record<string, Item[]> {
  const pages: Record<string, Item[]> = {};
  for (const w of WORLDS_DATA.map((x) => x.id)) {
    const stages = LEVELS.filter((l) => l.worldIndex === w && l.miniIndex <= 10).sort((a, b) => a.miniIndex - b.miniIndex);
    const recs: Record<string, PlayRecord> = {};
    stages.forEach((l, i) => withRecords && (recs[l.id] = record(w * 10 + i)));
    // the same builder the Satchel's Journal calls (JournalBook: worldEntries), so the gate judges the page the player sees
    pages[`World ${w}`] = worldEntries(w, stages.map((l) => ({ id: l.id, name: l.name, worldIndex: l.worldIndex, miniIndex: l.miniIndex, stars: 3, completed: true })), recs, NAMES)
      .flatMap((e) => e.lines.map((t, j) => ({ text: t, where: `${e.id}#${j}` })));
  }
  return pages;
}

// ---- the checks, each one a named result so KNOWN can hold it --------------------------------------------------------------------
const results = new Map<string, string[]>();
for (const [name, list] of Object.entries(LISTS)) {
  const minW = name === 'story beats' ? STORY_MIN_WORDS : 1;
  results.set(`${name}: exact duplicates`, dupes(list, clean, false, minW));
  results.set(`${name}: differ only in a number or name`, dupes(list, mask, true, minW).filter((d) => !results.get(`${name}: exact duplicates`)!.some((x) => x.startsWith(d.split(':')[0]))));
  results.set(`${name}: banned filler`, banned(list));
}
for (const [save, recs] of [['old save', false], ['save with records', true]] as const) {
  for (const [page, list] of Object.entries(journalPages(recs))) {
    results.set(`journal page ${page} (${save}): repeated lines`, dupes(list, mask, false));
    results.set(`journal page ${page} (${save}): banned filler`, banned(list));
  }
}

// (PLAYERTEXT_DUMP=1: print every failure in full, known or not)
if (process.env.PLAYERTEXT_DUMP) for (const [k, f] of results) if (f.length) console.log(`\n## ${k}\n  ${f.join('\n  ')}`);

// the dark zone's words (ENG-DARKW, R-165.597/.598's change; the story keeper's reference/story/lines-3-1.md on origin/t-story 3557af5c):
// a dark zone whose lights sleep says 3.dark.fallback word for word, Tips knows it as the dark's first line (dotTips FIRST_OF, D50), and
// the retired words are said nowhere: "Too dark to see. Stand still and listen..." (the zone line) and eng.glow.woke (RETIRE, no replacement)
test("the dark zone's words: darkStill is the keeper's 3.dark.fallback word for word, and the retired zone and glow lines are gone", async () => {
  const { ZONE_LINE, firstOf } = await import('./dotTips.ts');
  assert.equal(ZONE_LINE.darkStill, 'Too dark? Stand still. The glowworms will wake.', '3.dark.fallback');
  assert.equal(firstOf(ZONE_LINE.darkStill), 'dark', "Tips says it as the dark's first line");
  assert.equal(firstOf('Too dark to see. Stand still and listen...'), undefined, 'the retired zone line is keyed nowhere');
  const { readFileSync } = await import('node:fs');
  const engine = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  assert.ok(!engine.includes('The glowworms noticed you!'), 'eng.glow.woke retired (lines-3-1.md:66): the engine never says it');
  assert.ok(!engine.includes('Stand still and listen'), 'no "listen" line in the engine');
});

// the hand-built 3-1 and 3-2's old "listen" hints (protoStage.ts) RETIRE with no replacement (the story keeper's lines-3-1.md on
// origin/t-story 71d7c56b, :35 and :65: "listen" is false, the wake is seen, a muted phone must work; 3-1's lesson is 3-1.teach.still, 3-2's
// is taught in 3-1). Every layout of 3-2, both settings: no stage hint says "listen" about the dark; it keeps its other hints. (The
// hand-built 3-1 is gone with its plan, KIT-W3a-al by the lead's ruling 12-02: new replaces old; the listed 3-1's one line about the dark is
// 3-1.teach.still, w3Teach31.test; the read of protoStage.ts and oldStages.ts below still holds both whole files to no "listen" hint)
test('the retired "listen" hints: the hand-built 3-2 says no "Stand still and listen" line, and keeps its other hints', async () => {
  const { generateAllLevels } = await import('./worldsData.ts');
  const { buildProtoStage } = await import('./oldStages.ts');
  for (const id of ['3-2'] as const) for (const seed of [1, 2, 3]) for (const d of ['normal', 'easy'] as const) {
    // (the hand-built plan itself, whatever stage table a test before this one readied)
    const hints = buildProtoStage({ ...generateAllLevels().find((c) => c.id === id && !c.secret)!, unlocked: true }, seed, id, d === 'easy').proto.hints;
    assert.ok(hints.length > 0, `${id} seed ${seed} ${d}: the stage keeps its other hints`);
    for (const h of hints) for (const t of [h.text, h.pad, h.keys]) assert.ok(!/listen/i.test(t), `${id} seed ${seed} ${d}: a retired "listen" hint: ${t}`);
  }
  const { readFileSync } = await import('node:fs');
  for (const f of ['protoStage.ts', 'oldStages.ts']) assert.ok(!readFileSync(new URL(`./${f}`, import.meta.url), 'utf8').includes('Stand still and listen'), `no "listen" hint left in ${f}`);
});

test('player text: every known entry names a real check (a renamed list must not hide one)', () => {
  const missing = [...KNOWN].filter((k) => !results.has(k));
  assert.deepEqual(missing, [], `entries in playerText.known.json that match no check: delete them:\n  ${missing.join('\n  ')}`);
});

test('player text: every list has lines in it', () => {
  for (const [name, list] of Object.entries(LISTS)) assert.ok(list.length > 0, `${name} is empty: the import broke`);
});

for (const [key, fails] of results) {
  if (KNOWN.has(key)) {
    test(`player text (known, to fix): ${key}`, () => {
      assert.ok(fails.length > 0, `stale known entry: "${key}" passes now, delete it from src/game/playerText.known.json (the list only shrinks)`);
    });
  } else {
    test(`player text: ${key}`, () => {
      assert.deepEqual(fails, [], `${key}:\n  ${fails.join('\n  ')}`);
    });
  }
}

// 3-1's approved words (reference/story/lines-3-1.md, the story keeper 11-28, origin/t-story 0c163652): held equal, word for word
test("3-1's words: the stage card's mission, the Stage Cleared clue and Pokey's page are the keeper's lines word for word", async () => {
  const { STAGE_CLUES } = await import('../components/stageClue.ts');
  const { stageSpec } = await import('./stagePlan.ts');
  assert.equal(stageSpec(3, 1)?.desc, 'Stand still, and the glowworms show the way down.', '3-1.mission');
  assert.equal(STAGE_CLUES['3-1'].title, 'Glowworm Threads', '3-1.clue title (kept)');
  assert.equal(STAGE_CLUES['3-1'].text, 'The glowworms light up as you pass. They seem to like still visitors.', '3-1.clue (changed)');
  const { STAGE_LINES } = await import('./pokeyJournal.ts');
  assert.equal(STAGE_LINES['3-1'], "Followed the glowworm light down into the grotto. I'm dim, but I'm steady. It was enough today.", '3-1.page (kept)');
});

// the glowworm card (lines-3-1.md, origin/t-story 3557af5c: 3.journal.glowworms.tip KEEP, .lore CHANGED), held equal word for word
test("the Glowworms journal card: its tip and its lore are the keeper's lines word for word, on every stage they hang in", async () => {
  const { ROAD_ENTRIES } = await import('./journal.ts');
  const { CREATURE_LORE } = await import('./creatureLore.ts');
  const g = ROAD_ENTRIES.find((r) => r.id === 'glowworms');
  assert.ok(g, 'a Glowworms road card');
  assert.equal(g.name, 'Glowworms');
  assert.equal(g.tip, 'Baby gnats that glow to catch supper. Stand still to see them.', '3.journal.glowworms.tip');
  // (every stage their lights hang in, as they are built: journalCast.test.ts; 12-30)
  assert.deepEqual([...g.stages], ['3-1', '3-2', '3-3', '3-4', '3-5', '3-6', '3-7']);
  assert.equal(CREATURE_LORE.glowworms, "Glowworms are the babies of a tiny fly, the fungus gnat. Each one hangs sticky threads and glows to bring insects to them. Glowing gnat babies live in Brazil's rainforests too. Real ones dim slowly when bothered. These ones wait for a sloth to stand still.", '3.journal.glowworms.lore');
});

// 3-1's Dot lines (lines-3-1.md, origin/t-story 3557af5c): in World 3's kit word for word, the three teaches listed as teach tips (D50),
// and the keeper's three retired rows gone from the catalogue and its first-of map (hint.3-1.dark, hint.3-2.dark, eng.glow.woke)
test("3-1's Dot lines: the kit holds the keeper's words exactly, the three teaches are teach tips, the retired rows are gone", async () => {
  const { W3_TIPS, w3Manifest } = await import('./gen2/worlds/w3.ts');
  assert.equal(W3_TIPS['3-1.teach.still'], 'Stand still. Glowworms wake for still sloths!', '3-1.teach.still');
  // (the old words withdrawn, the id kept: the still teach's second line, its own tip on 3-1's own T, the keeper t-story 71d7c56b)
  assert.equal(W3_TIPS['3-1.teach.drop'], "Then drop! Little drops don't hurt.", '3-1.teach.drop (moved 11-28)');
  assert.ok(!Object.values(W3_TIPS).includes('Stop, look, then drop. The moss is soft!'), 'the withdrawn drop words are gone');
  assert.equal(W3_TIPS['3-1.teach.puff'], "Puffs light up too! Don't land in the cloud!", '3-1.teach.puff');
  assert.equal(W3_TIPS['3-1.dot.sky'], 'Oh. Oh, Pokey. They all woke up for you.', '3-1.dot.sky');
  assert.deepEqual([...(w3Manifest().teachTips ?? [])], ['3-1.teach.still', '3-1.teach.drop', '3-1.teach.puff'], 'the teach tips');
  assert.equal(w3Manifest().tips?.['3-1.dot.sky'], W3_TIPS['3-1.dot.sky'], 'the manifest speaks the kit\'s words');
  const { DOT_LINES } = await import('./dotLinesData.ts');
  const { FIRST_OF } = await import('./dotTips.ts');
  for (const id of ['hint.3-1.dark', 'hint.3-2.dark', 'eng.glow.woke']) {
    assert.ok(!DOT_LINES.some((r) => r[0] === id), `${id} retired from dotLinesData`);
    assert.equal(FIRST_OF[id], undefined, `${id} retired from dotTips FIRST_OF`);
  }
});

// 3-1's own T holds the drop line (w3StillDark is shared: 3-2's pool reads it, w3Noise, so a tip on it would speak in 3-2 too): the copy
// is 3-1's alone, the same brick plus ONE tip at the start of the second shelf, and stays out of the draft manifest's pool (KIT-W3a box k;
// where the engine says it on the built tower, and the first soft drop 800+ px on: probe/droptip.mts)
test("3-1's T: its own copy of the still brick holds 3-1.teach.drop on the second shelf, and the shared brick holds no tip", async () => {
  const { w3StillDark31, w3StillDark, w3Manifest, W3_TIPS } = await import('./gen2/worlds/w3.ts');
  const tips = w3StillDark31.sockets.filter((s) => s.role === 'tip');
  assert.deepEqual(tips.map((s) => [s.allow, s.on]), [[['3-1.teach.drop'], 'b']], "the copy's one tip, on the second shelf");
  assert.ok(W3_TIPS[tips[0].allow![0]], 'the kit has words for it');
  assert.deepEqual(w3StillDark31.sockets.filter((s) => s.role !== 'tip'), w3StillDark.sockets, 'otherwise the same sockets');
  assert.deepEqual(w3StillDark31.pieces, w3StillDark.pieces, 'the same shelves');
  assert.equal(w3StillDark31.teaches, w3StillDark.teaches);
  assert.deepEqual([...(w3StillDark31.feel ?? [])], ['3-1']);
  assert.equal(w3StillDark31.own, true);
  assert.ok(!w3StillDark.sockets.some((s) => s.role === 'tip'), 'the shared brick speaks on no stage');
  assert.ok(!w3Manifest().sections.some((t) => t.id === w3StillDark31.id), "not in the draft's pool: no other World 3 roll moves");
});

// 3-1's own arrival holds the still teach (w3Ledge is World 3's shared start: a tip there would speak on every World 3 start); it is 3-1's
// alone and stays out of the draft manifest's pool, so no other stage's roll moves (the distance on the built tower: probe/tips.mts)
test("3-1's arrival: its own, it holds 3-1.teach.still, and World 3's shared ledge holds no tip", async () => {
  const { w3Arrive31, w3Ledge, w3Manifest, W3_TIPS } = await import('./gen2/worlds/w3.ts');
  const tips = w3Arrive31.sockets.filter((s) => s.role === 'tip');
  assert.deepEqual(tips.map((s) => s.allow), [['3-1.teach.still']], "the arrival's one tip");
  assert.ok(W3_TIPS[tips[0].allow![0]], 'the kit has words for it');
  assert.deepEqual([...(w3Arrive31.feel ?? [])], ['3-1']);
  assert.equal(w3Arrive31.own, true);
  assert.deepEqual([...w3Arrive31.phases], ['start']);
  assert.ok(!w3Ledge.sockets.some((s) => s.role === 'tip'), 'the shared ledge speaks on no stage');
  assert.ok(!w3Manifest().sections.some((t) => t.id === w3Arrive31.id), "not in the draft's pool: no other World 3 roll moves");
});
