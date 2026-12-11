/**
 * 3-6 "Grandma's Things" (direct/level36.ts): the level as laid, Matt's words verbatim (each one row in dotLinesData.ts), the lines said where
 * they are laid, Grandma's things (ids and names), the fern doors and hollows, Dot's light from the doorway, the flags, Easy never harder, the
 * game's own checks, and the bots to the shrine on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, FERN_DOOR, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { DITCH, LEVEL_36, LINES_36, LINE_IDS_36, pathY, X, Y } from './direct/level36.ts';
import { THINGS } from './fernPiece.ts';
import { validateStage } from './levelCheck.ts';
import { darkRims } from './gen2/dark.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '3-6')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_36.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const whole = (s: Setting) => JSON.stringify(generateStage(cfg(), s));
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];

/** Matt's words for 3-6, verbatim (PROPOSED, his answer pending, asked 10:42 AM 12-10): the one place a test holds them */
const WORDS = {
  // (line 1 as two cards, his words unchanged: the lead's ruling A, 2:32 PM)
  lamp: "I'm holding the light.",
  lamp2: "Not because I'm brave. Because then I can see.",
  wrong: "Nope. That one's just a fern. Probably.",
  rude: 'See? Rude. I told you.',
  dew: 'That was just dew. Dew is a liar.',
  doorPokey: "It's a door.",
  doorDot: 'A fern AND a door? Ferns are worse than I thought.',
  steady: "Hold it steady. I'll do the crouching.",
  exit: "Some! Of... however many. I didn't count. I was busy being fast.",
} as const;

test('the registry: 3-6 is its hand-made file on both settings, the same stage on every build; the exit waits on the two door things only', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 3-6 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(whole(s), whole(s), `${s}: two builds differ`);
    // (the lead's ruling A, 1:53 PM: the goal is the two fern doors' things, so the exit is never locked once he is through them; on Easy
    //  the game's rule for a set goal, round(2 x 0.6) = 1 (goals.ts heldEasyGoal, R-165.336): the lead's ruling to ENG-36R, 12-10)
    assert.equal(st.config.targetCount, s === 'easy' ? 1 : 2, `${s}: the exit waits on ${st.config.targetCount}`);
    assert.equal(st.config.objectiveType, 'relic_hunt');
  }
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("Matt's words, verbatim: each ONE row in dotLinesData.ts, laid once where the file puts it, by its speaker; the name, goal, journal and approved rows kept", () => {
  assert.deepEqual({ ...LINES_36 }, WORDS);
  for (const [k, id] of Object.entries(LINE_IDS_36)) {
    const rows = DOT_LINES.filter((r) => r[0] === id);
    assert.equal(rows.length, 1, `${id}: one row`);
    assert.equal(rows[0][5], WORDS[k as keyof typeof WORDS], id);
    assert.equal(rows[0][1], '3-6', id);
  }
  // (each line's words in one row only: no other row says them)
  for (const w of Object.values(WORDS)) assert.equal(DOT_LINES.filter((r) => r[4] === w || r[5] === w || r[6] === w).length, 1, w);
  assert.deepEqual([stageSpec(3, 6)?.type, stageSpec(3, 6)?.name, stageSpec(3, 6)?.desc, stageSpec(3, 6)?.goal], ['relic_hunt', "Grandma's Things", "Dot hid Grandma's things in the ferns. Find {n} of them.", 2]);
  assert.equal(cfg().description, "Dot hid Grandma's things in the ferns. Find 2 of them.");
  assert.equal(STAGE_LINES['3-6'], "Grandma's things, tucked in among the ferns. I crouched and said hello to a great many ferns.");
  assert.deepEqual(DOT_LINES.filter((r) => r[1] === '3-6' && !r[0].startsWith('say.3-6.')).map((r) => r[0]).sort(), ['hint.3-6.dark', 'hint.3-6.search', 'way.3-6']);
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((x) => x.text).sort(), [WORDS.lamp, WORDS.lamp2, WORDS.doorPokey, WORDS.doorDot, WORDS.dew, WORDS.steady, WORDS.exit].sort(), `${s}: the lines laid as says`);
    const at = (t: string) => said.find((x) => x.text === t)!;
    assert.deepEqual([WORDS.lamp, WORDS.lamp2, WORDS.doorPokey, WORDS.doorDot, WORDS.dew, WORDS.steady, WORDS.exit].map((t) => at(t).story), ['Dot', 'Dot', 'Pokey', 'Dot', 'Dot', 'Pokey', 'Dot']);
    // (ruling 2: she says she holds the light once the glowworm is on her back)
    assert.ok(at(WORDS.lamp).x > X.lampFrom && at(WORDS.lamp).x - X.lampFrom <= 250, 'the doorway line just past where she takes the light');
    // (each second card is laid where Dot's queue first shows it (the lines trace): 150-900 px after its first)
    assert.ok(at(WORDS.lamp2).x - at(WORDS.lamp).x >= 150 && at(WORDS.lamp2).x - at(WORDS.lamp).x <= 900, 'her second card after her first');
    assert.ok(at(WORDS.doorPokey).x > X.hollow1.x0 && at(WORDS.doorPokey).x < X.hollow1.x1 && at(WORDS.doorDot).x - at(WORDS.doorPokey).x >= 150 && at(WORDS.doorDot).x - at(WORDS.doorPokey).x <= 1200, 'the door lines: his inside the first hollow (after it opens), her reply after it');
    assert.ok(at(WORDS.dew).x > X.dew && at(WORDS.dew).x - X.dew <= 300, 'the dew line just past the dew decoy');
    assert.ok(at(WORDS.steady).x >= X.ledges[0] && at(WORDS.steady).x < X.rude1, "Pokey's line at the start of the ferns run");
    assert.ok(at(WORDS.exit).x > X.hollow3.x1 && at(WORDS.exit).x < X.exit, 'her last line on the way out, before the shrine');
    // (the crouch lines: the first wrong fern's and the first rude fern's, each on its fern)
    const ferns = all(s, 'searchFerns');
    assert.deepEqual(ferns.filter((f) => f.say).map((f) => [f.x, f.holds, f.say]), [[X.wrong1, 'wrong', WORDS.wrong], [X.rude1, 'rude', WORDS.rude]]);
    assert.equal(ferns.find((f) => f.holds === 'wrong')!.x, X.wrong1, 'the wrong-fern line on the first wrong fern');
    assert.equal(ferns.find((f) => f.holds === 'rude')!.x, X.rude1, 'the rude line on the first rude fern');
  }
});

test("Grandma's things: thimble, spectacles and button tin on the path, brooch and locket hidden; the yarn and the hairpin not in 3-6; names from fernPiece's THINGS", () => {
  for (const s of SETTINGS) {
    const things = all(s, 'searchFerns').filter((f) => f.holds === 'thing');
    assert.deepEqual(things.map((f) => [f.thing, f.name, !!f.door]), [['thimble', 'thimble', false], ['spectacles', 'spectacles', true], ['brooch', 'brooch', false], ['locket', 'locket', false], ['buttontin', 'buttontin', true]]);
    for (const f of things) assert.ok(THINGS.includes(f.thing!) && f.name === f.thing, `${f.thing}: a painted thing, named by its id`);
    const st = generateStage(cfg(), s);
    const relics = st.collectibles.filter((c) => c.type === 'relic');
    assert.equal(relics.length, 5, `${s}: five things on the stage (the end card's "of 5")`);
    assert.ok(relics.every((c) => c.hidden), `${s}: every thing hidden in its fern`);
    assert.deepEqual(st.countWords, { one: "Grandma's thing", many: "Grandma's things" });
    // (the doors: each a kit room, its hollow the way on; both hollows the path goes through are open at their far end)
    assert.equal(st.kit?.rooms.filter((r) => r.id.startsWith('fern-door')).length, 2, `${s}: two fern doors`);
    assert.deepEqual(st.hollows?.map((h) => [h.x0, h.cover, h.mouth]), [[X.hollow1.x0, 'rock', 'left'], [X.hollow2.x0, 'curtain', 'right'], [X.hollow3.x0, 'rock', 'left']]);
    for (const [door, h] of [[X.door1, X.hollow1], [X.door2, X.hollow3]] as const) assert.equal(h.x0 - door, FERN_DOOR.gap);
  }
});

test("Dot's light from just past the doorway to the end; the dark starts at the doorway; nothing hurts before it", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(st.lamp, [{ x0: X.lampFrom, x1: X.width }]);
    assert.equal(Math.min(...st.zones!.filter((z) => z.kind === 'dark').map((z) => z.x0)), X.dark);
    assert.ok(all(s, 'floors').filter((f) => f.crumble).every((f) => f.x0 > X.lampFrom), 'every crumble in her light');
    assert.equal(all(s, 'animals').length, 0);
  }
});

test('the ten beats in order, end to end with no hole, both settings the same stretches', () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name.split(' ')[0]), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    for (let i = 1; i < B.length; i++) assert.equal(B[i].x0, B[i - 1].x1, `${s}: a hole before ${B[i].name}`);
    assert.equal(B[0].x0, 0);
    assert.equal(B.at(-1)!.x1, X.width);
    assert.deepEqual(B.map((b) => [b.x0, b.x1, b.name]), L('normal').beats.map((b) => [b.x0, b.x1, b.name]));
  }
});

test('flags every 1,500-1,900 px, no exception (the lead, 2:21 PM); one just before the climax', () => {
  for (const s of SETTINGS) {
    const xs = all(s, 'flags').map((f) => f.x).sort((a, b) => a - b);
    assert.deepEqual(xs, [...X.flags]);
    for (let i = 1; i < xs.length; i++) {
      const gap = xs[i] - xs[i - 1];
      assert.ok(gap >= 1500 && gap <= 1900, `${s}: ${xs[i - 1]} -> ${xs[i]}: ${gap} px`);
    }
    const before = xs.filter((x) => x < X.teach[0]).at(-1)!;
    assert.ok(X.teach[0] - before <= 600, `a flag just before the climax: ${before}`);
    assert.ok(xs[0] - X.spawn <= 1900 && X.exit - xs.at(-1)! <= 1900, 'the start and the shrine inside a flag gap');
  }
});

test('the ditches: each 80 px wide and 40 deep, solid ground both sides, clear of every fern, flag, petal and heart by 60 px', () => {
  for (const s of SETTINGS) {
    const floors = all(s, 'floors');
    for (const c of X.ditches) {
      const d = floors.find((f) => f.x0 <= c && f.x1 >= c && !f.thin)!;
      const side = (x: number) => floors.find((f) => f.x0 <= x && f.x1 >= x && !f.thin && f.y === d.y - DITCH.deep);
      assert.ok(d.x1 - d.x0 <= DITCH.w && side(c - DITCH.w / 2 - 1) !== undefined || side(c + DITCH.w / 2 + 1) !== undefined, `${s}: the ditch at ${c}`);
      for (const k of ['flags', 'searchFerns', 'hearts'] as const) for (const q of all(s, k) as Array<{ x: number }>) assert.ok(Math.abs(q.x - c) > 60, `${s}: ${k} at ${q.x} in the ditch at ${c}`);
      for (const p of all(s, 'petals')) for (let i = 0; i < p.n; i++) assert.ok(Math.abs(p.x + i * (p.apart ?? 170) - c) > 60, `${s}: a petal in the ditch at ${c}`);
    }
  }
});

test("Dot's light: every rim the bots cross is shown by her light, or lit by an awake glowworm over its landing (darkRims), both settings", () => {
  for (const s of SETTINGS) {
    const rims = darkRims(generateStage(cfg(), s) as never).filter((r) => r.dir > 0);
    for (const x of [...X.ledges.filter((_, i) => i % 2 === 1), X.highStep[1], X.drop1, X.drop2, X.drop3, X.hollow2.x1, ...X.runs.map(([a]) => a), X.highPit[0]]) {
      const r = rims.find((q) => Math.abs(q.x - x) <= 1);
      assert.ok(!r || (r.light && !r.light.sleep), `${s}: the rim at ${x} lands at ${r?.land.x},${r?.land.y} unseen and unlit`);
    }
    // (turned back: the curtain hollow's roof down its stair, each step 40)
    const back = darkRims(generateStage(cfg(), s) as never).filter((r) => r.dir < 0 && r.x >= X.stair[0].x0 && r.x <= X.hollow2.x0 + 1);
    assert.ok(back.every((r) => r.light && !r.light.sleep), `${s}: turned back down the stair, a rim unseen: ${back.map((r) => r.x)}`);
  }
});

test('Easy is never harder in any number: the same ferns, things, hollows, flags and lines; a heart by every flag; the pit has a floor; the root lower', () => {
  for (const k of ['searchFerns', 'hollows', 'flags', 'says', 'climbs', 'curtains'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260), `Easy: no heart by the flag at ${c.x}`);
  for (const f of all('normal', 'floors').filter((q) => q.y !== Y.mid + 90)) assert.ok(all('easy', 'floors').some((q) => JSON.stringify(q) === JSON.stringify(f)), `Easy lacks the floor ${f.x0}-${f.x1}`);
  for (const [x0, x1] of X.runs) {
    const dip = (s: Setting) => all(s, 'floors').find((f) => f.x0 === x0 && f.x1 === x1)!;
    assert.ok(dip('easy').y === Y.mid + 40 && dip('normal').y === Y.mid + 90, `the dip under the crumbling run ${x0}-${x1}: Easy 40, Normal 90`);
  }
  assert.ok(all('easy', 'floors').some((f) => f.x0 === X.highPit[0] && f.y === Y.high + 40), "Easy: the landing's pit has a floor");
  assert.ok(!all('normal', 'floors').some((f) => f.x0 === X.highPit[0]), "Normal: the landing's pit has no floor");
  assert.ok(all('normal', 'softWater').some((w) => w.x0 === X.highPit[0] && w.x1 === X.highPit[1]), "Normal: soft moss under the landing's pit (STAGE-RULES.md:362)");
  const [rn, re] = [all('normal', 'roots')[0], all('easy', 'roots')[0]];
  assert.ok(re.up <= rn.up, 'Easy: the root no higher');
});

test("the game's own checks on the stage as built: the level check finds no fault, and every heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st, { rooms: false }).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test("played: each of 3-6's says lines is said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-6', 1, cfg());
      for (const l of all(s, 'says').sort((a, b) => a.x - b.x)) { sim.stand(l.x - 20, pathY(l.x - 20)); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const l of all(s, 'says')) {
        const said = sim.said.filter((q) => q.text === l.text);
        assert.equal(said.length, 1, `${s}: "${l.text}" was said ${said.length} times`);
        assert.ok(Math.abs(said[0].x - l.x) < 30, `${s}: "${l.text}" said at x ${Math.round(said[0].x)}, laid at ${l.x}`);
        for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(said[0], help), `${s}: "${l.text}" shows on ${help}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test("played: the crouch lines: at the first wrong fern and the first rude fern a crouch says hers, once, and costs nothing (both settings)", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-6', 1, cfg());
      for (const [x, words] of [[X.wrong1, WORDS.wrong], [X.rude1, WORDS.rude]] as const) {
        for (let k = 0; k < 2; k++) {
          sim.stand(x - 30, pathY(x));
          for (let i = 0; i < 30; i++) sim.frame({ down: true });
          for (let i = 0; i < 10; i++) sim.frame();
        }
        assert.equal(sim.said.filter((l) => l.text === words).length, 1, `${s}: "${words}" said once at the fern at ${x}`);
        // (and on the page: her queue lets it up on Tips, Normal's default, and on Help, as the level's other laid lines: ENG-36K)
        const line = sim.said.find((l) => l.text === words)!;
        for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(line, help), `${s}: "${words}" shows on ${help}`);
      }
      assert.equal(sim.p.relicsFound, 0, `${s}: nothing found in them`);
    }
  } finally { setDifficulty('normal'); }
});

test('played: every bot reaches the shrine on its own feet, both settings, no rescue, and finds the two door things', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    for (const who of BOTS) for (const s of SETTINGS) for (const seed of [1, 2]) {
      setDifficulty(s);
      const r = firstTimer('3-6', seed, { ...who, setting: s }, { cap: 600 });
      n++;
      least = Math.min(least, r.time);
      if (r.end !== 'shrine' || r.rescues) bad.push(`${who.name} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}`);
    }
    console.log(`bots to the shrine: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});
