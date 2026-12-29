import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { isSaveKey } from './saveFile.ts';
import {
  WAYSIDE,
  HURT_DELAY_MS,
  HURT_FLAGS,
  HURT_WINDOW_MS,
  START_AFTER_MS,
  dueLine,
  hurtLine,
  hurtLines,
  laidThings,
  markShown,
  setWaysidePref,
  showMs,
  stageLine,
  wasShown,
  wayCard,
  waysideApplies,
  waysideEnabled,
  type WayFlag,
} from './wayside.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { swapLine } from './dotLines.ts';
import { FADE_K, GuideQueue, TIPS_GAP_MS, type GuideLine } from './dotGuide.ts';
import { lessonDotLine } from './lessons.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LEVEL_98 } from './direct/level98.ts';
import { layDirect } from './direct/lay.ts';

const levels = generateAllLevels();
const memStore = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    m,
  };
};

/** is Dot in the story at this point? Away from the second half of world 6 (after the Last Note), through world 7, and in world 10 until its halfway scene */
const dotHere = (world: number, mini: number) => !(world === 6 && mini >= 6) && world !== 7 && !(world === 10 && mini <= 5);

test('every world has lines, in the right places and the right lengths', () => {
  for (let w = 1; w <= 10; w++) {
    const way = WAYSIDE[w];
    assert.ok(way, `world ${w} has lines`);
    const minis = Object.keys(way.stages).map(Number);
    // (a level laid by hand may speak for itself, its story in its own lines and none here: say.6-2.jack)
    const selves = new Set(DOT_LINES.filter((r) => r[1].startsWith(`${w}-`) && r[0].startsWith(`say.${r[1]}.`) && r[3] === 'story' && !minis.includes(Number(r[1].split('-')[1]))).map((r) => r[1]));
    assert.ok(minis.length + selves.size >= 4, `world ${w} has at least four stage lines`);
    for (const m of minis) assert.ok(m >= 2 && m <= 9, `world ${w} stage ${m} is a playable stage after the first`);
    assert.ok(way.hurt.length >= 3, `world ${w} has a pool of fall lines`);
    for (const s of Object.values(way.stages)) {
      assert.ok(s.text.length >= 20 && s.text.length <= 125, `world ${w}: "${s.text}" fits a glance`);
    }
  }
});

test('the story decides who can speak: Dot is not where he is not, and the petal tells it in the third person', () => {
  for (let w = 1; w <= 10; w++) {
    for (const [m, s] of Object.entries(WAYSIDE[w].stages)) {
      const mini = Number(m);
      if (s.who === 'Dot') assert.ok(dotHere(w, mini), `Dot speaks at ${w}-${mini} but is away`);
      if (s.who === 'Petal') assert.ok(!/\b(I|I'm|I've|my|me)\b/.test(s.text.replace(/"[^"]*"/g, '')), `${w}-${mini}: the petal does not say "I": ${s.text}`);
      if (s.who === 'Pokey') assert.ok(/\b(I|I'm|I've|my|me|I'd)\b/.test(s.text), `${w}-${mini}: Pokey's own thought is in the first person: ${s.text}`);
    }
    for (let mini = 1; mini <= 9; mini++) {
      const line = hurtLine(w, mini);
      assert.ok(line, `${w}-${mini} has a fall line`);
      if (line.who === 'Dot') assert.ok(dotHere(w, mini), `Dot answers a fall at ${w}-${mini} but is away`);
      if (line.who === 'Petal') assert.ok(!/\b(I|I'm|my|me)\b/.test(line.text.replace(/"[^"]*"/g, '')), `${w}-${mini}: ${line.text}`);
    }
  }
});

test('no line is used twice, and none leans on the habits that read as machine-made', () => {
  const all: string[] = [];
  for (let w = 1; w <= 10; w++) {
    for (const s of Object.values(WAYSIDE[w].stages)) all.push(s.text);
    for (const h of WAYSIDE[w].hurt) all.push(h.text);
  }
  assert.equal(new Set(all).size, all.length, 'every line is its own');
  const tells = [/\bchoos(e|ing) to\b/i, /\bcouldn't help but\b/i, /\bheart (skipped|sank|swelled)\b/i, /\btestament\b/i, /\bsomething shifted\b/i, /\bfelt a\b/i];
  for (const t of all) for (const re of tells) assert.ok(!re.test(t), `"${t}" has a tell: ${re}`);
});

test('the first stage, the guardians and the hidden Hollow stay quiet; the rest speak', () => {
  const find = (id: string) => levels.find((l) => l.id === id)!;
  assert.equal(waysideApplies(find('1-1')), false, 'the guided first stage');
  assert.equal(waysideApplies(find('1-10')), false, 'a guardian fight');
  assert.equal(waysideApplies(find('10-10')), false);
  assert.equal(waysideApplies({ worldIndex: 3, miniIndex: 4, secret: 'thornbark' }), false);
  assert.equal(waysideApplies(find('1-2')), true);
  assert.equal(waysideApplies(find('2-1')), true);
  assert.equal(waysideApplies(find('10-9')), true);
  // and every stage that applies has a way to be answered after a fall
  for (const l of levels) if (waysideApplies(l)) assert.ok(hurtLine(l.worldIndex, l.miniIndex), l.id);
});

test('the lines know which stage they are in: flowers, cages, sneaking', () => {
  // (each world's stages follow its chapter, stagePlan.ts)
  assert.match(stageLine(1, 2)!.text, /petals/);
  assert.match(stageLine(1, 7)!.text, /bush/, '1-7 is A Very Good Bush');
  assert.match(stageLine(2, 3)!.text, /cage/, '2-3 is a rescue');
  // (5-5 is the golden orchid posts and the teapots now, direct/level55.ts: nobody caught in silk)
  assert.match(stageLine(5, 5)!.text, /teapot/, '5-5 rides the teapots\' steam');
  // (3-7 is the hidden door now, direct/level37.ts: its wayside line is the hum's, DIRECT-37; the bell line went with the old relic hunt)
  assert.match(stageLine(3, 7)!.text, /humming/, '3-7 is the hidden door: the hum past the dead end');
  assert.equal(hurtLine(6, 3)!.who, 'Dot');
  assert.deepEqual([hurtLine(6, 5)!.who, hurtLine(6, 5)!.text], ['Pokey', "Something smells like lunch. I hope it isn't me."], '6-5 has its own (the lead, 12-23)');
  assert.equal(hurtLine(6, 8)!.who, 'Petal');
  assert.equal(hurtLine(8, 9)!.who, 'Dot');
  assert.match(hurtLine(8, 9)!.text, /One branch/);
});

test('plants and payoffs are where the story needs them', () => {
  // Dot's pouch is seen before the scene that explains it (world 5 halfway), and again after
  assert.match(stageLine(3, 3)!.text, /pouch/);
  // (said on 5-7, not 5-8, since the lead's ruling of 12-22: the plant is kept word for word, only its place moved)
  assert.match(stageLine(5, 7)!.text, /still there/);
  assert.match(stageLine(9, 6)!.text, /pouch/);
  // his tail: denial before the halfway scene in world 4, the bare patch after it
  assert.match(stageLine(4, 3)!.text, /tail/);
  assert.ok(Number(Object.entries(WAYSIDE[4].stages).find(([, s]) => /bare patch/.test(s.text))![0]) > 5);
  // the joke he saves for the halfway of world 6 is a line before stage 5 ends, and he has lost it by world 8
  // (6-5 says it itself since it is a direct level, direct/level65.ts, on its first long bank, in the first quarter: laid once)
  const joke = LEVEL_65.layouts[0].normal.beats.flatMap((b) => b.says ?? []).filter((q) => /joke/.test(q.text));
  assert.deepEqual(joke.map((q) => [q.story, q.x < LEVEL_65.layouts[0].normal.exit.x * 0.25]), [['Dot', true]]);
  assert.equal(stageLine(6, 5), undefined);
  assert.match(stageLine(8, 2)!.text, /joke/);
  // someone on the iron road is helping, badly: a net tied with a bow, a thread dropped where he will find it, a hole sewn shut
  // (the net hangs in 8-5 since that level is laid by hand, and Dot says it there: the lead, 12-26)
  assert.match(NET_SAYS, /bow/); assert.ok(LEVEL_85.layouts[0].normal.moths!.some((m) => m.quiet?.net)); assert.equal(stageLine(8, 9), undefined);
  // (9-8 says it without a word since it was laid by hand; the lead, 12-28: a loose thread lies on the ground before the tower, on his way from where he starts to its first knot, and he takes it up)
  assert.equal(stageLine(9, 8), undefined);
  for (const s of ['normal', 'easy'] as const) {
    const l = LEVEL_98.layouts[0][s], b = l.beats.flatMap((q) => (q.behind ? [q.behind] : []))[0], first = b.knots[0], t = b.lies!;
    assert.ok(t && t.floor === l.spawn.floor && t.floor === first.floor && l.spawn.x < t.x0 && t.x1 - t.x0 > 300 && t.x1 >= first.x - 20 && t.x1 <= first.x + 20, `9-8 ${s}: the dropped thread leads him from the start to its first knot`);
  }
  assert.match(stageLine(10, 8)!.text, /sewn/);
});

test('a scripted line waits for its moment', () => {
  const base = { world: 2, mini: 5, ratio: 0, playedMs: 0, shownL: false, shownH: false };
  // world 2 stage 5 is a "half" line
  assert.equal(dueLine({ ...base, ratio: 0.3, playedMs: 30_000 }), null);
  const half = dueLine({ ...base, ratio: 0.5 });
  assert.equal(half?.flag, 'L');
  assert.match(half!.line.text, /Gruntlewick/);
  assert.equal(dueLine({ ...base, ratio: 0.9, shownL: true }), null, 'once heard, never again');
  // a "start" line (world 1 stage 2) comes a couple of seconds in, not at once
  const start = { world: 1, mini: 2, ratio: 0, shownL: false, shownH: false };
  assert.equal(dueLine({ ...start, playedMs: START_AFTER_MS - 1 }), null);
  assert.equal(dueLine({ ...start, playedMs: START_AFTER_MS })?.flag, 'L');
  // a "near" line (the first stage that has one: it was 5-5's till its new level landed)
  const [world, mini] = Array.from({ length: 90 }, (_, k) => [1 + Math.floor(k / 9), 1 + (k % 9)]).find(([w, m]) => stageLine(w, m)?.at === 'near')!;
  const near = { world, mini, playedMs: 60_000, shownL: false, shownH: false };
  assert.equal(dueLine({ ...near, ratio: 0.8 }), null);
  assert.equal(dueLine({ ...near, ratio: 0.86 })?.flag, 'L');
});

test('a line can wait on a moment of play, by data: 1-3\'s "excuse me" waits on the first punch that sends a snake off (P13, 11-12)', () => {
  const s = stageLine(1, 3)!;
  assert.equal(s.at, 'on');
  assert.equal(s.on, 'cast:punch', 'the moment is named in the line\'s data, never by its stage in code');
  assert.match(s.text, /excuse me/, 'the words are the story keeper\'s, unchanged');
  const base = { world: 1, mini: 3, playedMs: 120_000, shownL: false, shownH: false };
  // no punch, no line: not at the start, not at halfway, not at the exit, not after a trap
  for (const ratio of [0, 0.5, 0.86, 1]) assert.equal(dueLine({ ...base, ratio }), null, `no punch: quiet at ${ratio}`);
  assert.equal(dueLine({ ...base, ratio: 0.5, moments: ['cast:trap'] }), null, 'a trap is not a punch');
  // the first punch that sends one off: the line, wherever he is
  const due = dueLine({ ...base, ratio: 0.1, moments: ['cast:trap', 'cast:punch'] });
  assert.equal(due?.flag, 'L');
  assert.equal(due!.line.text, s.text);
  assert.equal(dueLine({ ...base, ratio: 0.9, moments: ['cast:punch'], shownL: true }), null, 'once heard, never again');
  // a place line ignores the moments
  assert.equal(dueLine({ world: 2, mini: 5, ratio: 0.3, playedMs: 30_000, shownL: false, shownH: false, moments: ['cast:punch'] }), null);
});

test('a fall is answered a beat later, once, and before the scripted line', () => {
  // a stage with a "start" line and a fall line, found by the property (never by its id: 4-3's line left 'start', DIRECT-43, the lead's
  // ruling 12-15); before it is due, only a fall can bring a line
  const at = Object.keys(WAYSIDE).map(Number).flatMap((w) => Object.entries(WAYSIDE[w].stages).map(([m, s]) => ({ w, m: Number(m), s })))
    .find(({ w, m, s }) => s.at === 'start' && !!hurtLine(w, m));
  assert.ok(at, 'a stage has a start line and a fall line');
  const early = { world: at.w, mini: at.m, ratio: 0, playedMs: 1000, shownL: false, shownH: false };
  assert.equal(dueLine({ ...early, hurtAgoMs: HURT_DELAY_MS - 1 }), null, 'not in the middle of the knock-back');
  const h = dueLine({ ...early, hurtAgoMs: HURT_DELAY_MS });
  assert.equal(h?.flag, 'H');
  assert.equal(h?.line.who, hurtLine(at.w, at.m)!.who);
  // once the scripted line is due as well, the fall is answered first, then the scripted line, then nothing
  const late = { ...early, playedMs: 8000 };
  assert.equal(dueLine({ ...late, hurtAgoMs: HURT_DELAY_MS })?.flag, 'H');
  assert.equal(dueLine({ ...late, hurtAgoMs: HURT_DELAY_MS, shownH: true })?.flag, 'L');
  assert.equal(dueLine({ ...late, hurtAgoMs: HURT_DELAY_MS, shownH: true, shownL: true }), null);
  assert.equal(dueLine({ ...late, hurtAgoMs: HURT_WINDOW_MS + 1, shownL: true }), null, 'old news is dropped');
});

test('a line about a hurt waits till he stands: not in the air, nor in the water; still news, it comes as he is up; too late, it is dropped, and is not used up', () => {
  const at = Object.keys(WAYSIDE).map(Number).flatMap((w) => Object.keys(WAYSIDE[w].stages).map((m) => ({ w, m: Number(m) }))).find(({ w, m }) => !!hurtLine(w, m))!;
  const p = { world: at.w, mini: at.m, ratio: 0, playedMs: 1000, shownL: true, shownH: false };
  assert.equal(dueLine({ ...p, hurtAgoMs: HURT_DELAY_MS + 500, offFeet: true }), null);
  assert.equal(dueLine({ ...p, hurtAgoMs: HURT_WINDOW_MS - 1, offFeet: false })?.flag, 'H');
  assert.equal(dueLine({ ...p, hurtAgoMs: HURT_WINDOW_MS + 1, offFeet: false }), null);
  // (and one that waits in the queue behind another card does not come up over his jump)
  const q = new GuideQueue(), up = () => q.cur?.line.key ?? null, env = (offFeet: boolean) => ({ danger: false, moveCount: () => 0, offFeet });
  q.push({ key: 'story:H', text: 'Ouch.', kind: 'story', who: 'Pokey', source: 'story', ...wayCard('H') }, 0);
  for (let t = 0; t < 4000; t += 33) q.tick(t, env(true));
  assert.equal(up(), null, 'off his feet');
  for (let t = 4000; t < 6000; t += 33) q.tick(t, env(false));
  assert.equal(up(), 'story:H', 'on his feet');
  // (every line about a hurt, and no other wayside card)
  for (const f of ['H', 'I', 'J', 'K', 'M', 'N', 'P'] as const) assert.equal(wayCard(f).stands, true, f);
  for (const f of ['L', 'F'] as const) assert.equal(wayCard(f).stands, undefined, f);
});

test('held till he stands, talk falls away and A LESSON NEVER: it is there however long he hangs, and comes as he is up', () => {
  const env = (offFeet: boolean) => ({ danger: false, moveCount: () => 0, offFeet });
  const after = (l: Partial<GuideLine>, secs: number) => {
    const q = new GuideQueue(), up = () => q.cur?.line.key ?? null;
    let t = 0;
    q.push({ key: 'k', text: 'Hold on with both.', kind: 'story', who: 'Pokey', source: 'story', stands: true, waitMs: 9000, ...l } as GuideLine, 0);
    for (; t < secs * 1000; t += 33) { q.tick(t, env(true)); assert.equal(up(), null, 'not off his feet'); }
    for (const end = t + 4000; t < end; t += 33) { q.tick(t, env(false)); if (up()) return up(); }
    return null;
  };
  assert.equal(after({}, 6), 'k', 'talk, inside its time');
  assert.equal(after({}, 20), null, 'talk, too late');
  for (const l of [{ kind: 'teach' }, { source: 'lesson' }, { stageTeach: true }, { kind: 'must' }] as Array<Partial<GuideLine>>) assert.equal(after(l, 40), 'k', JSON.stringify(l));
});

test('the same stage always says the same thing', () => {
  for (let w = 1; w <= 10; w++) for (let m = 1; m <= 9; m++) assert.deepEqual(hurtLine(w, m), hurtLine(w, m));
});

test('lines stay up long enough to read, but not forever', () => {
  for (let w = 1; w <= 10; w++) {
    for (const s of Object.values(WAYSIDE[w].stages)) {
      const ms = showMs(s.text);
      assert.ok(ms >= 4500 && ms <= 7600, `${ms}ms for "${s.text}"`);
      // at 250 words a minute (about 20 characters a second) it can be read well inside the time
      assert.ok(ms / 1000 > s.text.length / 20, s.text);
    }
  }
});

test('what has been heard is remembered per stage, and the switch is a device setting', () => {
  const st = memStore();
  assert.equal(wasShown(3, 4, 'L', st), false);
  markShown(3, 4, 'L', st);
  assert.equal(wasShown(3, 4, 'L', st), true);
  assert.equal(wasShown(3, 4, 'H', st), false);
  markShown(3, 4, 'H', st);
  markShown(3, 4, 'H', st);
  assert.equal(st.getItem('sloth_way_3-4'), 'LH');
  assert.equal(wasShown(3, 5, 'L', st), false);
  // a broken or missing store never throws
  const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  assert.equal(wasShown(1, 2, 'L', broken), false);
  assert.doesNotThrow(() => markShown(1, 2, 'L', broken));
  assert.equal(wasShown(1, 2, 'L', null), false);
  // on by default; off when turned off; on again
  assert.equal(waysideEnabled(st), true);
  setWaysidePref(false, st);
  assert.equal(waysideEnabled(st), false);
  setWaysidePref(true, st);
  assert.equal(waysideEnabled(st), true);
});

test('a saved game carries what was heard, but the switch stays on the device', () => {
  assert.equal(isSaveKey('sloth_way_3-7'), true);
  assert.equal(isSaveKey('sloth_way_10-9'), true);
  assert.equal(isSaveKey('sloth_wayside_off'), false);
  assert.equal(isSaveKey('sloth_way_3-10x'), false);
});

// ---- the Hush Fern hint ----
import { dotPresent, fernFind, fernLine, wayBox } from './wayside.ts';
import { RealPlay } from './realPlay.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { setDifficulty } from './difficulty.ts';
import { findForStage } from './finds.ts';

type LaidRow = { type: string; findId?: string; hidden?: boolean; plain?: true };
/** the hint a stage gives, with nothing found yet, by what the engine tells the guide: at its start, or, where its line belongs to a place (wayBox: 6-8's shelf), as he stands there */
const hintOf = (world: number, mini: number, fern: string | undefined) => { const at = wayBox(world, mini), d = dueLine({ world, mini, ...(at ? { px: (at.x0 + at.x1) / 2, py: at.y1 } : {}), ratio: 0, playedMs: START_AFTER_MS, shownL: true, shownH: false, shownF: false, fernOpen: !!fern }); return d?.flag === 'F' ? d.line : undefined; };
/** a hint and no fern, or a fern and no hint: what is wrong, in words */
const hintFaults = (id: string, laid: readonly LaidRow[], line: { text: string } | undefined): string[] => {
  const fern = laid.some((c) => c.type === 'find' && c.hidden && !c.plain); // (hidden and plain: buried in the rock of a hall he digs, no plant there; types.ts Collectible.plain)
  return line && !fern ? [`${id}: the hint is said and no fern is laid`] : fern && !line ? [`${id}: a fern is laid and nobody hints at it`] : [];
};

test('in World 7 only 7-2 and 7-6 have a line on the way: the others are silent on purpose, or say their own', () => {
  // (the lines hang on the level's NUMBER, so an old level's line would be said in the new one that stands in its place: SCOUT-W7, 12-24)
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((m) => stageLine(7, m)), [2, 6]);
});

test('the fern hint is said where the level lays a fern, and nowhere else: every level, both settings, as the engine tells the guide', () => {
  const bad: string[] = [], ferned: string[] = [], buried = new Set<string>();
  try {
    for (const setting of ['normal', 'easy'] as const) for (const l of generateAllLevels().filter((q) => !q.secret && q.objectiveType !== 'boss_lair' && q.miniIndex <= 9)) {
      setDifficulty(setting);
      const e = new RealPlay(l.id, 1).e as unknown as { currentStage: { collectibles: LaidRow[] }; guideView(v: object): { fern?: string } };
      const laid = e.currentStage.collectibles, line = hintOf(l.worldIndex, l.miniIndex, e.guideView(emptyGuideView()).fern), id = `${l.id} ${setting}`;
      bad.push(...hintFaults(id, laid, line));
      if (laid.some((c) => c.type === 'find' && c.hidden && c.plain)) buried.add(l.id);
      if (!line) continue;
      if (setting === 'normal') ferned.push(l.id);
      assert.ok(!/crouch|duck|hold|down|where|under|behind|left|right/i.test(line.text), `${id}: gives nothing away: ${line.text}`);
      assert.equal(line.who === 'Dot', dotPresent(l.worldIndex, l.miniIndex), `${id}: Dot speaks only while he is with Pokey`);
    }
  } finally { setDifficulty('normal'); }
  assert.deepEqual(bad, []);
  // (the ones that lay one: a keepsake in 5, in World 4 on 4-2, up the spray (DIRECT-42, the lead's ruling 12-14); a book in 8; Dot's pocket in 6 of Worlds 4-9; the Notch in 1-4.
  //  Not 6-6: her feather lies in plain sight there, and its hint sent him to look for a plant that is not there; the lead, 12-23. Nor 6-5: her rattle does too. Nor 8-6: her map hangs on the dead top, 12-25)
  const want = generateAllLevels().filter((q) => !q.secret && q.objectiveType !== 'boss_lair' && q.miniIndex <= 9).filter((q) => { const w = q.worldIndex, m = q.miniIndex, k = findForStage(w, m)?.kind; return q.id !== '6-6' && q.id !== '6-5' && q.id !== '8-6' && !buried.has(q.id) /* (7-6's ribbon, in the rock: the lead, 12-24) */ && !!k && k !== 'note' && k !== 'snail' && (m === (w === 4 ? 2 : 5) || m === 8 || (m === 6 && w >= 4 && w <= 9) || (w === 1 && m === 4)); }).map((q) => q.id);
  assert.deepEqual(ferned, want);
});

test('planted: a hint with no fern, and a fern with no hint; and the find is read off the row, not off the level\'s number', () => {
  const fern: LaidRow[] = [{ type: 'heart' }, { type: 'find', findId: 'w5_keepsake', hidden: true }], plain: LaidRow[] = [{ type: 'find', findId: 'w6_pocket', hidden: false, plain: true }], idol: LaidRow[] = [{ type: 'relic', hidden: true }], rock: LaidRow[] = [{ type: 'find', findId: 'w7_pocket', hidden: true, plain: true }];
  assert.deepEqual([fernFind(rock), hintFaults('7-6', rock, hintOf(7, 6, fernFind(rock))), hintFaults('7-6', rock, hintOf(7, 6, 'w7_pocket'))], [undefined, [], ['7-6: the hint is said and no fern is laid']]);
  assert.deepEqual([fernFind(fern), fernFind(plain), fernFind(idol), fernFind([])], ['w5_keepsake', undefined, undefined, undefined]);
  // (6-6 as it was: its number was on the list, and its feather lies open)
  assert.deepEqual(hintFaults('6-6', plain, hintOf(6, 6, 'w6_pocket')), ['6-6: the hint is said and no fern is laid']);
  assert.deepEqual(hintFaults('6-5', fern, hintOf(6, 5, undefined)), ['6-5: a fern is laid and nobody hints at it']);
  assert.deepEqual([hintFaults('6-6', plain, hintOf(6, 6, fernFind(plain))), hintFaults('6-5', fern, hintOf(6, 5, fernFind(fern)))], [[], []]);
});

test('the fern hint comes first at the start, once, and only while the fern is still waiting', () => {
  const probe = { world: 1, mini: 5, ratio: 0, playedMs: START_AFTER_MS, shownL: false, shownH: false, fernOpen: true, shownF: false };
  const due = dueLine(probe);
  assert.equal(due?.flag, 'F');
  assert.equal(due?.line.who, 'Dot');
  // not before the start beat, not twice, not once the fern's find is in the Library
  assert.equal(dueLine({ ...probe, playedMs: START_AFTER_MS - 1 }), null);
  assert.notEqual(dueLine({ ...probe, shownF: true })?.flag, 'F');
  assert.notEqual(dueLine({ ...probe, fernOpen: false })?.flag, 'F');
  // the stage's own scripted line still follows after it
  assert.equal(dueLine({ ...probe, shownF: true })?.flag, 'L');
});

test('where Dot is away, the thought is Pokey\'s own', () => {
  assert.equal(fernLine(7, 5).who, 'Pokey');
  assert.equal(fernLine(6, 8).who, 'Pokey');
  assert.equal(fernLine(8, 5).who, 'Dot');
});

import { GUIDE_MAX_MS, guideShowMs } from './wayside.ts';
import { LEVEL_85 } from './direct/level85.ts';
import { NET_SAYS } from './pieces/mothQuietPiece.ts';
import { LEVEL_65 } from './direct/level65.ts';

test("a guiding line stays up long enough to read (the journal note waits that long too), and never past the cap", () => {
  const line = 'That vine is tied up out of reach. Walk up to the knot and wait there';
  assert.equal(guideShowMs(line, 1000), Math.min(GUIDE_MAX_MS, showMs(line)));
  assert.ok(guideShowMs(line, 1000) > 1000);
  assert.equal(guideShowMs('Hi', 99999), GUIDE_MAX_MS);
});

// ── the lead, 12-22: World 5's three were about webs and cake, said in levels with neither, and one stood about 8 s over play ──

test('World 5 after a fall: the lead\'s three lines, each once a stage, never two within 60 s, and "one heart" only when it was one', () => {
  const WORDS = ['Ow. I felt that from up here.', "Shake it off, Pokey. I'm right here.", "That's one heart. You've still got me."];
  const TEA = ['Hot! Hot! Blow on it next time.', "He says sorry. He doesn't mean it."];
  const LAID = { web: "Careful! Webs are sticky. Don't ask how I know.", cake: "Careful! Cake is sticky. Don't ask how I know." };
  assert.deepEqual(WAYSIDE[5].hurt.map((h) => h.text), [...WORDS, ...TEA, LAID.web, LAID.cake]);
  for (const [i, t] of [...WORDS, ...TEA, LAID.web, LAID.cake].entries()) assert.deepEqual([DOT_LINES.find((l) => l[0] === `way.5.hurt${i}`)![5], swapLine(t)?.text ?? t], [t, t]);
  // (a fall every 5 s for six minutes, a run at a time on every stage; two hearts at once on every third)
  for (let mini = 1; mini <= 9; mini++) for (const hard of [false, true]) {
    const shown: Partial<Record<WayFlag, boolean>> = {}, said: Array<{ t: number; text: string; lost: number }> = [];
    let last = -1;
    for (let t = 0; t < 360000; t += 5000) {
      const lost = hard || t % 15000 === 0 ? 2 : 1;
      const due = dueLine({ world: 5, mini, ratio: 0, playedMs: t, hurtAgoMs: HURT_DELAY_MS, lost, lastHurtMs: last < 0 ? undefined : t - last, shownL: true, shownH: !!shown.H, shownI: shown.I, shownJ: shown.J });
      if (!due) continue;
      shown[due.flag] = true;
      last = t;
      said.push({ t, text: due.line.text, lost });
    }
    assert.deepEqual(said.map((q) => q.text).sort(), WORDS.filter((w) => !hard || !/one heart/.test(w)).sort(), `5-${mini}`);
    said.forEach((q, i) => assert.ok(i === 0 || q.t - said[i - 1].t >= 60000, `5-${mini}: ${JSON.stringify(said)}`));
    for (const q of said) if (/one heart/.test(q.text)) assert.equal(q.lost, 1);
  }
  // (HOT TEA: its own two first, and only when tea took the heart; then the three that name nothing)
  for (let mini = 1; mini <= 9; mini++) {
    const shown: Partial<Record<WayFlag, boolean>> = {};
    const fall = (by: 'tea' | null) => {
      const due = dueLine({ world: 5, mini, ratio: 0, playedMs: 1e6, hurtAgoMs: HURT_DELAY_MS, lost: 1, by, shownL: true, shownH: !!shown.H, shownI: shown.I, shownJ: shown.J, shownK: shown.K, shownM: shown.M });
      if (due) shown[due.flag] = true;
      return due?.line.text;
    };
    assert.ok(WORDS.includes(fall(null)!), 'a plain fall names nothing');
    assert.deepEqual([fall('tea'), fall('tea')], TEA);
    assert.ok(WORDS.includes(fall('tea')!) && WORDS.includes(fall(null)!));
    assert.deepEqual([fall('tea'), fall(null)], [undefined, undefined], 'each once');
  }
  // (A WEB, A CAKE: said once too where one is laid, and only there)
  for (let mini = 1; mini <= 9; mini++) for (const things of [[], ['web'], ['cake'], ['web', 'cake']] as Array<Array<'web' | 'cake'>>) {
    const shown: Partial<Record<WayFlag, boolean>> = {}, said: string[] = [];
    for (let k = 0; k < 12; k++) {
      const due = dueLine({ world: 5, mini, ratio: 0, playedMs: 1e6, hurtAgoMs: HURT_DELAY_MS, lost: 1, things, shownL: true, shownH: !!shown.H, shownI: shown.I, shownJ: shown.J, shownK: shown.K, shownM: shown.M, shownN: shown.N, shownP: shown.P });
      if (due) { shown[due.flag] = true; said.push(due.line.text); }
    }
    assert.deepEqual(said.sort(), [...WORDS, ...things.map((t) => LAID[t])].sort(), `5-${mini} ${things.join(' and ')}`);
  }
  assert.deepEqual([laidThings({ web: {} }), laidThings({ feast: {} }), laidThings({ web: {}, feast: {} }), laidThings({}), laidThings(undefined)], [['web'], ['cake'], ['web', 'cake'], [], []]);
  // (the other worlds are as they were: one a stage)
  for (let w = 1; w <= 10; w++) if (w !== 5) for (let m = 1; m <= 9; m++) assert.equal(hurtLines(w, m).length, 1);
});

test('no line after a fall stands over play longer than 4 s, in any world, left untapped on the phone; a stage\'s own story line still has its reading time', () => {
  const up = (text: string, card: ReturnType<typeof wayCard>) => {
    const q = new GuideQueue(true);
    q.fadeK = FADE_K;
    q.readDone = true;
    const env = { grounded: true, airMs: 0, inputMs: 0, idle: true, danger: false, moveCount: () => 0 } as never;
    q.push({ key: 'story:H', text, kind: 'story', who: 'Dot', source: 'story', ...card }, 0);
    let ms = 0;
    for (let t = 0; t < 60000; t += 33) if (q.tick(t, env)) ms += 33;
    return ms;
  };
  for (let w = 1; w <= 10; w++) for (const h of WAYSIDE[w].hurt) for (const f of HURT_FLAGS) {
    const ms = up(swapLine(h.text)?.text ?? h.text, wayCard(f));
    assert.ok(ms > 3500 && ms <= 4100, `${h.text}: ${ms} ms`);
  }
  // (5-2's: 5-4's went with its old level, 12-22)
  assert.ok(up(WAYSIDE[5].stages[2].text, wayCard('L')) > 6000);
});

test('World 5\'s first bounce is a flower, and its lesson says so; every other world\'s still says mushroom', () => {
  assert.equal(lessonDotLine('bounce', 'screen', false, 5)!.text, 'Flick up onto the bloom to bounce.');
  for (const w of [0, 1, 2, 3, 4, 6, 7, 8, 9, 10]) assert.equal(lessonDotLine('bounce', 'screen', false, w)!.text, 'Flick up onto the mushroom to bounce.');
  const { text: _a, ...bloom } = lessonDotLine('bounce', 'screen', false, 5)!, { text: _b, ...mush } = lessonDotLine('bounce', 'screen', false, 1)!;
  assert.deepEqual(bloom, mush, 'the same lesson, taught once a save');
});

// ── the lead, 12-22, from 5-6: he was hit by hot tea and Dot spoke of webs and cake, in a level with neither ──
/** what a World 5 line may name, and the pieces that make it true in a level */
type W5Of = { vines: Array<{ silk?: boolean }>; dare?: { steams?: unknown[] }; proto?: { hints?: Array<{ text: string }>; w5?: Record<string, unknown> & { feast?: { cakes?: unknown[]; bridges?: unknown[] }; rude?: { pourers?: unknown[]; cuppers?: unknown[] } } } };
const THINGS: ReadonlyArray<[name: string, words: RegExp, laid: (s: W5Of, w: NonNullable<NonNullable<W5Of['proto']>['w5']>) => boolean]> = [
  ['a web', /\b(webs?|silk)\b/i, (s, w) => !!(w.web || w.sheets || w.cocoons || w.threads) || s.vines.some((v) => v.silk)],
  ['cake', /\bcakes?\b/i, (_s, w) => !!(w.cakes || w.feast)],
  ['tea', /\b(tea|teapots?|hot)\b/i, (s, w) => !!(w.rude || w.pots || w.butlers || w.tables || w.trolleys || s.dare?.steams?.length)], // (5-5's steam pots are teapots)
  ['a humming thread', /\bthreads?\b.*\bhums?\b/i, (_s, w) => !!w.threads],
  ['a bridge', /\bbridges?\b/i, (_s, w) => !!w.feast?.bridges?.length],
  ['a chair', /\bchairs?\b/i, (_s, w) => !!(w.chairs || w.followers || w.dining || w.tables)],
];
// (what a line reads out or tells of someone else's words, in quotes, may name anything: 5-2's "The cakes are fresh.")
const notHere = (stage: W5Of, lines: readonly string[]): string[] => lines.flatMap((t) => THINGS.filter(([, re, laid]) => re.test(t.replace(/"[^"]*"/g, '')) && !laid(stage, stage.proto?.w5 ?? {})).map(([n]) => `"${t}" names ${n}`));

test('World 5: a line after a fall names a thing only where it is said for that thing (HurtWay.by) or where it is laid (HurtWay.where), so never in a level without it; planted: the old web and cake line, RED', () => {
  const loose = (pool: ReadonlyArray<{ text: string; by?: string; where?: string }>) => pool.filter((h) => !h.by && !h.where && notHere({ vines: [] }, [swapLine(h.text)?.text ?? h.text]).length).map((h) => h.text);
  assert.deepEqual(loose(WAYSIDE[5].hurt), []);
  // (and a line that is said where a thing is laid names that thing and no other)
  for (const h of WAYSIDE[5].hurt) if (h.where) assert.deepEqual(notHere({ vines: [], proto: { w5: h.where === 'web' ? { web: {} } : { feast: {} } } }, [h.text]), []);
  assert.equal(loose([{ text: "Careful! Webs are sticky. The cake's stickier. Don't ask how I know." }]).length, 1);
});

test('every hand-laid level of World 5: its story lines and its wayside line name only things laid in it; planted: a cake in 5-1, RED', () => {
  let n = 0;
  for (const [id, d] of Object.entries(DIRECT_LEVELS)) {
    const cfg = levels.find((l) => l.id === id);
    if (cfg?.worldIndex !== 5) continue;
    for (const set of ['normal', 'easy'] as const) for (const lay of d.layouts) {
      const st = layDirect(cfg, lay[set], set) as unknown as W5Of, way = stageLine(5, cfg.miniIndex);
      const lines = [...(st.proto?.hints ?? []).map((h) => h.text), ...(way ? [way, ...(way.more ?? [])].map((w) => swapLine(w.text)?.text ?? w.text) : [])];
      assert.deepEqual(notHere(st, lines), [], `${id} ${set}`);
      if (id === '5-1') assert.equal(notHere(st, ['Mind the cake.']).length, 1);
      n++;
    }
  }
  assert.ok(n >= 2, `${n} layouts read`);
});

test('a line after a fall is not lost behind a lesson that is only waiting out Tips\' gap (5-6 on the page); planted, not brief: lost; a warning still goes first', () => {
  let stood = 0;
  const run = (card: object, extra?: 'danger' | 'teach' | 'soon') => {
    const q = new GuideQueue(true, TIPS_GAP_MS), said: string[] = [];
    stood = 0;
    q.fadeK = FADE_K;
    q.readDone = true;
    const env = { danger: false, moveCount: () => 0, px: 0 };
    q.push({ key: 'one', text: 'Slide down and creep under the cloth.', kind: 'info', who: 'Dot', source: 'engine', capMs: 4000 }, 0);
    for (let t = 0; t < 26000; t += 33) {
      if (t === 5016) q.push({ key: 'two', text: 'He pours, then he rests. Go then.', kind: 'info', who: 'Dot', source: 'engine', waitMs: 60000 }, t);
      if (t === 9900) {
        q.push({ key: 'story:K', text: 'Hot! Hot! Blow on it next time.', kind: 'story', who: 'Dot', source: 'story', ...card }, t);
        if (extra === 'danger') q.push({ key: 'warn', text: 'Look out!', kind: 'danger', who: 'Dot', source: 'engine' }, t);
      }
      if ((extra === 'teach' || extra === 'soon') && t === 11022) q.push({ key: 'lesson', text: 'Flick up onto the bloom to bounce.', kind: 'teach', move: 'bounce', who: 'Dot', source: 'lesson', ...(extra === 'soon' ? { soon: true } : {}), waitMs: 30000 }, t);
      const s = q.tick(t, env);
      if (s?.line.key === 'story:K') stood += 33;
      if (s && said[said.length - 1] !== s.line.key) said.push(s.line.key);
    }
    return said;
  };
  assert.deepEqual(run(wayCard('K')), ['one', 'story:K']);
  assert.ok(stood > 3500 && stood < 3900, `${stood} ms`);
  assert.deepEqual(run(wayCard('K'), 'teach'), ['one', 'story:K'], 'a lesson that comes while it is up (and has its own gap to wait out) does not cut it short, and it does not come back after');
  assert.ok(stood > 3500 && stood < 3900, `${stood} ms`);
  assert.deepEqual(run(wayCard('K'), 'soon'), ['one', 'story:K', 'lesson', 'two'], 'a hazard about to hit comes in over it, and it does not come back either');
  assert.ok(stood >= 1500 && stood < 3500, `${stood} ms`);
  assert.deepEqual(run({ waitMs: 9000, capMs: 4000 }), ['one']);
  assert.deepEqual(run(wayCard('K'), 'danger').slice(0, 2), ['one', 'warn']);
});
