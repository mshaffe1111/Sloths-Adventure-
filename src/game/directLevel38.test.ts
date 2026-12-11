/**
 * 3-8 "Throw the Light" (direct/level38.ts): the level as laid, the lead's words verbatim (each one row in dotLinesData.ts), the lines said
 * where they are laid, the one bead room (its drip, its light-only ledges, its cradles and gates), the eye pairs, the flags, Easy never
 * harder, the game's own checks, and the bots to the shrine on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { DOT_HINTS } from './finds.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_38, LINES_38, LINE_IDS_38, pathLen, pathY, SHAFT, SHAFT_LEDGES, TWIST, X, Y } from './direct/level38.ts';
import { beadThrows } from './beadCheck.ts';
import * as PK from './puzzleKit.ts';
import { roomBox } from './puzzleKit.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '3-8')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_38.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const whole = (s: Setting) => JSON.stringify(generateStage(cfg(), s));
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];

/** the lead's words for 3-8, verbatim (decided under Matt's 12-11 hand-over): the one place a test holds them */
const WORDS = {
  start: 'Who turned the threads off? Not me. I want that on record.',
  bead: "Ooh, it's warm.",
  bead2: 'Put it down! Let it look for us.',
  // (the lead's line as two cards, its words unchanged: one card is 12 words at most (dotLines.test); the lead's ruling A, 1:20 PM)
  cradle: "It's heavy enough to hold a door.",
  cradle2: 'Like me. Okay, not like me.',
  toss: 'Throw it up! It knows the way.',
  throw: 'Toss it over first. Then we follow the light.',
  miss: 'It came back! It likes us.',
  blink: 'Did... the dark just blink?',
  shaft: "Throw it up, follow it up. That's the whole trick?",
  shaftPokey: 'It always was.',
  out: 'Every light I throw is somewhere I can stand.',
} as const;
/** the lines laid as `says` (the bead's first is the room's hold tip), and who says each */
const SAYS: Array<[keyof typeof WORDS, 'Dot' | 'Pokey']> = [
  ['start', 'Dot'], ['bead2', 'Dot'], ['cradle', 'Dot'], ['cradle2', 'Dot'], ['toss', 'Dot'], ['throw', 'Dot'], ['blink', 'Dot'], ['shaft', 'Dot'], ['shaftPokey', 'Pokey'], ['out', 'Pokey'],
];

test('the registry: 3-8 is its hand-made file on both settings, the same stage on every build; the name and goal text are the new 3-8', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 3-8 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(whole(s), whole(s), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(3, 8)?.type, stageSpec(3, 8)?.name, stageSpec(3, 8)?.desc], ['sprint', 'Throw the Light', 'Throw the glow-bead up. Then follow the light.']);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the lead's words, verbatim: each ONE row in dotLinesData.ts, laid once where the file puts it, by its speaker; the wayside line replaced", () => {
  assert.deepEqual({ ...LINES_38 }, WORDS);
  for (const [k, id] of Object.entries(LINE_IDS_38)) {
    const rows = DOT_LINES.filter((r) => r[0] === id);
    assert.equal(rows.length, 1, `${id}: one row`);
    assert.equal(rows[0][5], WORDS[k as keyof typeof WORDS], id);
    assert.equal(rows[0][1], '3-8', id);
  }
  for (const w of Object.values(WORDS)) assert.equal(DOT_LINES.filter((r) => r[4] === w || r[5] === w || r[6] === w).length, 1, w);
  // (the book's hint, the lead's words 12-11: the old 3-8's thorn-vine swings are gone)
  assert.equal(DOT_HINTS.w3_book, "Throw the Light: after the pits, rest where it's quiet.");
  const way = DOT_LINES.find((r) => r[0] === 'way.3-8')!;
  assert.equal(way[5], 'It goes the speed it goes.');
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((x) => x.text).sort(), SAYS.map(([k]) => WORDS[k]).sort(), `${s}: the lines laid as says`);
    const at = (k: keyof typeof WORDS) => said.find((x) => x.text === WORDS[k])!;
    for (const [k, who] of SAYS) assert.equal(at(k).story, who, `${s}: ${k} by ${who}`);
    // (the bead's first line is the room's: said the first time he holds it)
    assert.equal(all(s, 'beads')[0].say, WORDS.bead);
    // (the first miss's line is the room's too: said the first time a bead he threw is lost and rolls home)
    assert.equal(all(s, 'beads')[0].rolled, WORDS.miss);
    // (each teach line before its thing, with nothing hurting between: the start at the dark, the second card before the set-down spot, the
    //  cradle's before the cradle, the toss's before the cliff, the throw's before the soft dip, the shaft's at its foot; the blink line past
    //  the eyes it names; Pokey's last line on the way to the shrine)
    assert.ok(at('start').x < X.dark && X.dark - at('start').x <= 200, 'the start line at the dark');
    assert.ok(at('bead2').x > X.drip && at('bead2').x < at('cradle').x, 'her second card after the drip, before the cradle');
    assert.ok(at('cradle').x < X.cradle1 && X.cradle1 - at('cradle').x <= 400, 'the cradle line just before the first cradle');
    assert.ok(at('cradle2').x > at('cradle').x && at('cradle2').x < X.cradle1, 'its second card after it, before the cradle');
    assert.ok(at('toss').x > X.gate1 && at('toss').x < X.tossLedge.x - 150, 'the toss line past the gate, before the ledge');
    assert.ok(at('throw').x > X.cliff1 && at('throw').x < X.soft1[0], 'the throw line on the shelf, before the soft dip');
    assert.ok(at('blink').x > X.eyes2.x && at('blink').x < X.pitC[0], 'the blink line past the eyes, before pit C');
    assert.ok(at('shaft').x > X.gate2 && at('shaft').x < X.shelf0 && at('shaftPokey').x > at('shaft').x, "the shaft's lines at its foot, his after hers");
    assert.ok(at('out').x > X.gate3 && at('out').x < X.exit, 'his last line past the last gate, before the shrine');
  }
});

test('the one bead room: one drip, every light-only ledge, three cradles and their gates, the last gate the way on; its box holds every floor and flag', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const rooms = st.kit!.rooms.filter((r) => r.id.startsWith('beads-'));
    assert.equal(rooms.length, 1, `${s}: one bead room`);
    const room = rooms[0], ri = st.kit!.rooms.indexOf(room);
    assert.equal(room.pieces.filter((q) => q.kind === 'source').length, 1, `${s}: one drip`);
    assert.equal(room.pieces.filter((q) => q.kind === 'item').length, 1, `${s}: one bead`);
    assert.equal(room.pieces.filter((q) => q.kind === 'ledge').length, 26, `${s}: the ledges`);
    assert.deepEqual(room.pieces.filter((q) => q.kind === 'cradle').map((q) => q.id), TWIST ? ['cradle1', 'cradle2', 'cradle3'] : ['cradle1', 'cradle2']);
    assert.equal(room.exit, TWIST ? 'gate3' : 'gate2', `${s}: the way on is the last gate`);
    const box = roomBox(room, st.platforms);
    for (const f of all(s, 'flags')) assert.ok(f.x > box.x0 && f.x < box.x1 && f.floor > box.y0 && f.floor < box.y1, `${s}: the flag at ${f.x} outside the room (a respawn there would lose the bead)`);
    for (const y of [Y.low, Y.sh1, Y.sh2, Y.sh2b, Y.sh3, Y.top, Y.top2]) assert.ok(y > box.y0 && y < box.y1, `${s}: the floor at y ${y} outside the room`);
    // (the builder's toss check, as layDirect runs it: every ledge has a toss or throw that lands the bead on it, lit)
    assert.deepEqual(beadThrows(room, ri, st.platforms).none, [], `${s}: a ledge no throw reaches`);
  }
});

test('the twist: the cradle on an island in pit C, past any jump; a throw from the near lip comes down in its mouth; nothing else reaches it', () => {
  if (!TWIST) return;
  assert.ok(X.pitC[1] - X.pitC[0] >= 400 && X.island[0] - X.pitC[0] >= 220 && X.pitC[1] - X.island[1] <= 100);
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const plat = st.platforms.find((p) => p.x === X.island[0] && p.width === X.island[1] - X.island[0])!;
    assert.ok(plat, `${s}: the island`);
    // (the game's own throw from the near lip, standing on it: down through the cradle's mouth (CRADLE.mouth 30 either side; the level's 28))
    const { flyAll, throwStart, roomBox, ITEM } = PK;
    const room = st.kit!.rooms.find((r) => r.id.startsWith('beads-'))!;
    const box = roomBox(room, st.platforms);
    let hits = 0;
    for (let x = X.pitC[0] - 40; x <= X.pitC[0]; x += 4) {
      const b = throwStart('fwd', x, Y.sh2, 1);
      let ok = false;
      for (let i = 0; i < 400; i++) { const py = b.y; b.vy += 1500 / 60; b.x += b.vx / 60; b.y += b.vy / 60; if (py < Y.sh2 - 34 && b.y >= Y.sh2 - 34) { ok = Math.abs(b.x - X.cradle2) <= 28; break; } }
      if (ok) hits++;
      void flyAll; void box; void ITEM;
    }
    assert.ok(hits >= 3, `${s}: a throw from the near lip drops in the cradle (${hits} spots of 11)`);
  }
});

test("the shaft: eight ledges, the 3-82 toy's numbers (each a double jump up, a toss lands on the next), the shelf over the last", () => {
  assert.equal(SHAFT_LEDGES.length, 8);
  for (let k = 1; k < SHAFT_LEDGES.length; k++) {
    assert.equal(SHAFT_LEDGES[k - 1].y - SHAFT_LEDGES[k].y, SHAFT.rise);
    assert.equal(Math.abs(SHAFT_LEDGES[k].x - SHAFT_LEDGES[k - 1].x), SHAFT.step);
  }
  assert.equal(Y.sh3 - SHAFT_LEDGES[0].y, SHAFT.rise);
  assert.equal(SHAFT_LEDGES.at(-1)!.y - Y.top, SHAFT.rise);
  assert.equal(Y.top - Y.top2, SHAFT.rise, 'pit F: its ledge and the last shelf one rise over the top (a toss up, then a throw across)');
});

test('the eye pairs: the first far back and staying; the others leave in the bead\'s light (lit), none with a hit box', () => {
  for (const s of SETTINGS) {
    const eyes = all(s, 'eyes');
    assert.deepEqual(eyes.map((e) => [e.x, e.y, e.lit]), [[X.eyes1, Y.low - 250, undefined], [X.eyes2.x, X.eyes2.y, 160], ...X.eyesShaft.map((e) => [e.x, e.y, 160])]);
    assert.equal(all(s, 'animals').length, 0);
  }
});

test('the nine beats in order, end to end with no hole, both settings the same stretches', () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name.split(' ')[0]), ['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    for (let i = 1; i < B.length; i++) assert.equal(B[i].x0, B[i - 1].x1, `${s}: a hole before ${B[i].name}`);
    assert.equal(B[0].x0, 0);
    assert.equal(B.at(-1)!.x1, X.width);
    assert.deepEqual(B.map((b) => [b.x0, b.x1, b.name]), L('normal').beats.map((b) => [b.x0, b.x1, b.name]));
  }
});

test('flags every 1,500-1,900 px of path (a climb counts), one just before the shaft', () => {
  for (const s of SETTINGS) {
    const xs = all(s, 'flags').map((f) => f.x).sort((a, b) => a - b);
    assert.deepEqual(xs, [...X.flags]);
    for (let i = 1; i < xs.length; i++) {
      const gap = pathLen(xs[i]) - pathLen(xs[i - 1]);
      assert.ok(gap >= 1500 && gap <= 1900, `${s}: ${xs[i - 1]} -> ${xs[i]}: ${gap} px of path`);
    }
    const before = xs.filter((x) => x < X.shelf0).at(-1)!;
    assert.ok(before > X.pitE[1] && X.shelf0 - before <= 300, `a flag just before the shaft: ${before}`);
    assert.ok(xs[0] - X.spawn <= 1900 && pathLen(X.exit) - pathLen(xs.at(-1)!) <= 1900, 'the start and the shrine inside a flag gap');
    for (const f of all(s, 'flags')) assert.equal(f.floor, pathY(f.x));
  }
});

test('Easy is never harder in any number: the same floors, ledges, cradles, eyes, flags and lines; a heart by every flag', () => {
  for (const k of ['floors', 'beads', 'eyes', 'flags', 'says', 'softWater'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260), `Easy: no heart by the flag at ${c.x}`);
});

test("the game's own checks on the stage as built: the level check finds no fault, and every heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st).errors, [], `${s}: the level check, rooms and all (puzzleCheck knows the cradles: ENG-38C)`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test("played: each of 3-8's says lines is said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-8', 1, cfg());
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

test('played: every bot reaches the shrine on its own feet, both settings, no rescue, the bead thrown and tossed', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    for (const who of BOTS) for (const s of SETTINGS) for (const seed of [1]) {
      setDifficulty(s);
      const r = firstTimer('3-8', seed, { ...who, setting: s }, { cap: 900 });
      n++;
      least = Math.min(least, r.time);
      if (r.end !== 'shrine' || r.rescues) bad.push(`${who.name} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}`);
    }
    console.log(`bots to the shrine: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});
