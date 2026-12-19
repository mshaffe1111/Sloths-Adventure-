/**
 * 4-9 "Nothing Climbs My Cliffs" (direct/level49.ts): the level as laid; the lead's words verbatim (Dot's two teach lines, one dotLinesData
 * row each; the panel 'spire.look' on the gorge plate; the stage row; the journal row; the snail's line; nothing else laid, so none of the
 * old 4-9's hints shows, and no wayside line exists for 4-9); the design's order (the foot, the six rings each with its one World 4 move
 * and its flag, the doors with the first taught and the dead end on the grown-up's ring, the look down and the panel there, her ledge, the
 * feather, her door, straightOn not set); every ring runs on under the one above it; every back-up vine lands him before a gap, never past
 * one; Easy never harder; the game's own checks (the level check, the spire's kinds, the doors).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Floor, type Setting } from './direct/lay.ts';
import { C, DOOR, FIND_49, LEVEL_49, LINE_IDS_49, LINES_49, MOVES, PANEL_49, SPAWN, START, TURN_SAY, ringY } from './direct/level49.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_HINTS } from './finds.ts';
import { stageLine } from './wayside.ts';
import { validateStage } from './levelCheck.ts';
import { spireKindFaults } from './spire/spireKinds.ts';
import { spireDoorFaults } from './spire/spireDoor.ts';
import { circ, farness, stripU } from './spire/spire.ts';
import { DOUBLE_RISE } from './physics.ts';
import { ROAD_STAGES } from './journalMet.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '4-9')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_49.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
type Built = ReturnType<typeof generateStage> & { proto?: { hints?: Array<{ text: string; teach?: boolean }> } };
const built = (s: Setting) => generateStage(cfg(), s) as Built;
/** a ring's walking floors (thin shelves on its line, not the doors' buttresses) */
const ringFloors = (s: Setting, k: number): Floor[] => all(s, 'floors').filter((f) => f.y === ringY(k) && f.thin).sort((a, b) => a.x0 - b.x0);
/** the gaps along a ring: between its floors, from its first floor's start */
const gapsOf = (s: Setting, k: number) => {
  const f = ringFloors(s, k).filter((q) => !q.crumble), out: Array<[number, number]> = [];
  for (let i = 1; i < f.length; i++) if (f[i].x0 > f[i - 1].x1 + 1) out.push([f[i - 1].x1, f[i].x0]);
  return out;
};

/** the lead's words for 4-9, verbatim (the brief, 12-19): the one place a test holds them */
const WORDS = {
  turn: 'Walk on. Her spire turns as you go!',
  fern: 'A fern! Stand still beside it, and it grows.',
  door: 'A door! Slide your thumb up to go through.',
  panel: [['Pokey', "I'm looking down again."], ['Dot', 'Look at the up! The up is nice!']],
  row: ['sprint', 'Nothing Climbs My Cliffs', 'Her spire turns as you climb. Round and round, up to her door.'],
  journal: 'Round and round her spire, all the way up. I only looked down once.',
  snail: "Early on her spire. He can't have got far.",
} as const;

test('the registry: 4-9 is its hand-made file on both settings, the same stage on every build; its row as the lead gave it', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 4-9 is not the direct level`);
    assert.ok(st.spire, `${s}: 4-9 is not on the turning spire`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(4, 9)?.type, stageSpec(4, 9)?.name, stageSpec(4, 9)?.desc], [...WORDS.row]);
  // (a climb to her door, no count: the old gauntlet's guards went with the old stage)
  assert.equal(cfg().targetCount ?? 0, stageSpec(4, 9)?.count ?? cfg().targetCount ?? 0);
  assert.ok(!(cfg() as { straightOn?: true }).straightOn, "straightOn is 4-10's level's, not set here");
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the words, verbatim: Dot's three teach lines (one row each), the panel, the journal, the snail's line; nothing else is laid", () => {
  for (const k of ['turn', 'fern', 'door'] as const) {
    const rows = DOT_LINES.filter((r) => r[0] === LINE_IDS_49[k]);
    assert.equal(rows.length, 1, `the ${k} line is one row`);
    assert.deepEqual([rows[0][1], rows[0][5]], ['4-9', WORDS[k]]);
    assert.equal(LINES_49[k], WORDS[k]);
  }
  assert.equal(PANEL_49, 'spire.look');
  assert.deepEqual(STAGE_PANELS[PANEL_49].map((p) => [p.speaker, p.text]), WORDS.panel);
  // (the bookend of 4-1's first panel: the same picture, the gorge)
  assert.ok(STAGE_PANELS[PANEL_49].every((p) => p.scene.plate === 'gorge'), 'the panel on the gorge plate');
  assert.equal(STAGE_PANELS['cost.hang'][0].scene.plate, 'gorge');
  assert.equal(STAGE_LINES['4-9'], WORDS.journal);
  assert.equal(DOT_HINTS[FIND_49], WORDS.snail);
  assert.equal(stageLine(4, 9), undefined, 'no wayside line for 4-9 exists: none is laid');
  assert.ok(!(ROAD_STAGES.capuchin as readonly string[]).includes('4-9'), 'no capuchin on the spire: its road card is not met here');
  for (const s of SETTINGS) {
    const says = all(s, 'says');
    assert.deepEqual(says.map((q) => [q.text, q.teach, q.story]), [[WORDS.turn, true, undefined], [WORDS.fern, true, undefined], [WORDS.door, true, undefined]], `${s}: the lines`);
    // (the game lays only these: none of the old 4-9's hints (hint.4-9.*), no look row's own line)
    assert.deepEqual((built(s).proto?.hints ?? []).map((h) => h.text), [WORDS.turn, WORDS.fern, WORDS.door], `${s}: the stage's hints`);
    assert.ok(all(s, 'looks').every((l) => !l.say), `${s}: the look down says nothing of its own (the panel holds the lines)`);
    assert.deepEqual(all(s, 'panels').map((p) => p.id), [PANEL_49], `${s}: the one panel`);
    assert.deepEqual(all(s, 'finds').map((f) => [f.id, f.floor]), [[FIND_49, ringY(0)]], `${s}: the snail, early, on the foot`);
  }
});

test('the design, in order: the foot, six rings each with its one move and its flag, the doors, the look down, her ledge and her door', () => {
  for (const s of SETTINGS) {
    const st = L(s), sp = st.spire!;
    assert.equal(st.spawn.floor, ringY(0), `${s}: he starts on the foot`);
    assert.ok(START.every((x, i) => i === 0 || x > START[i - 1]), `${s}: the rings start in order round`);
    // (the turn taught on the foot, where he first walks, before anything else)
    const [turn, fern, door] = all(s, 'says');
    assert.ok(turn.x === TURN_SAY && turn.x > st.spawn.x && turn.x < START[1] && turn.band![0] < ringY(0) && turn.band![1] > ringY(0), `${s}: the turn's line on the foot`);
    // (the fern taught on ring 1's calm ground before the first frond's stand, no gap between)
    const firstFrond = all(s, 'patience')[0];
    assert.ok(fern.x >= START[1] && fern.x < firstFrond.x0 - 100 && fern.band![0] < ringY(1) && fern.band![1] > ringY(1), `${s}: the fern's line before the first frond`);
    assert.ok(!gapsOf(s, 1).some(([a]) => a > fern.x && a < firstFrond.x0), `${s}: a gap between the fern's line and the frond`);
    // (a flag on each of the six rings, at its start, nothing else's)
    assert.deepEqual(all(s, 'flags').map((f) => f.floor), [1, 2, 3, 4, 5, 6].map(ringY), `${s}: a flag a ring`);
    // (each ring's one move, in its own stretch, the order easiest first)
    const inRing = (k: number, x: number) => x >= START[k] && x < START[k + 1];
    const fr = all(s, 'patience'), crumbles = all(s, 'floors').filter((f) => f.crumble), roots = all(s, 'roots'), gusts = all(s, 'gusts');
    assert.ok(fr.length === 3 && fr.every((p) => p.kind === 'frond' && p.floor === ringY(1) && inRing(1, p.x0)), `${s}: ring 1, three fronds`);
    assert.ok(crumbles.length === 12 && crumbles.every((f) => f.y === ringY(2) && inRing(2, f.x0)), `${s}: ring 2, the crumbling ledges (3, 5, 4)`);
    assert.ok(roots.length === 3 && roots.every((r) => r.floor === ringY(3) && r.required && inRing(3, r.x0)), `${s}: ring 3, three vine bands`);
    assert.ok(gusts.length === 4 && gusts.every((g) => g.floor === ringY(4) && g.chimes.length === 1 && inRing(4, g.x0)), `${s}: ring 4, four gust lanes`);
    assert.deepEqual(gusts.map((g) => g.dir), [1, -1, 1, -1], `${s}: behind him, then against him, then the wind that turns`);
    const g5 = gapsOf(s, 5).filter(([a, b]) => inRing(5, a) && b - a === MOVES.glide.gap);
    assert.equal(g5.length, 3, `${s}: ring 5, three glide ledges`);
    // (nothing of one ring's move on another's: no frond, crumble, band or gust elsewhere)
    assert.ok(!fr.some((p) => !inRing(1, p.x0)) && !roots.some((r) => !inRing(3, r.x0)), `${s}: one move a ring`);
    // (the doors: the first taught before its mouth on ring 2, a door at the end of rings 3-5, on the grown-up's ring the dead end then the
    //  real door more than a turn round; every far mouth on the one far face)
    const d = sp.doors!;
    assert.deepEqual(d.map((q) => q.y), [2, 3, 4, 5, 6, 6].map(ringY), `${s}: the doors' rings`);
    assert.equal(d[DOOR.dead].to, null, `${s}: the dead end`);
    assert.ok(d[DOOR.last].x - d[DOOR.dead].x > C, `${s}: back out of the dead end and go round, more than a turn`);
    assert.ok(d.every((q, i) => i === DOOR.dead || Math.abs(stripU(sp, q.to!) - sp.far!.at) < 1), `${s}: every door out on the one far face`);
    assert.ok(d.every((q, i) => i === DOOR.dead || farness(sp, q.to!) > 0.999), `${s}: the far face at every far mouth`);
    assert.ok(door.x < d[DOOR.first].x && d[DOOR.first].x - door.x >= 600 && door.band![0] < ringY(2) && door.band![1] > ringY(2), `${s}: the first door's line before its mouth, in time to read`);
    // (the door's line on calm ground: after the last crumbling ledge)
    assert.ok(door.x > Math.max(...crumbles.map((f) => f.x1)), `${s}: the door's line among the crumbles`);
    // (the look down on the grown-up's ring past the real door, the panel on its spot; then her ledge, the feather, her door)
    const [look] = all(s, 'looks'), [panel] = all(s, 'panels');
    assert.ok(look.floor === ringY(6) && look.x0 > d[DOOR.last].to! && look.down > ringY(0), `${s}: the look down near the top, down past the foot`);
    assert.ok(panel.floor === ringY(6) && panel.x >= look.x0 && panel.x <= look.x1, `${s}: the panel at the look down`);
    assert.equal(st.exit.floor, ringY(7), `${s}: the exit on her ledge`);
    assert.deepEqual([sp.exitDoor!.x, sp.exitDoor!.y], [st.exit.x, ringY(7)], `${s}: the stage ends at her door`);
    assert.ok(st.exit.x > sp.herLedge!.x0 && st.exit.x < sp.herLedge!.x1, `${s}: her door on her ledge`);
    const [f] = all(s, 'feathers');
    assert.ok(f && f.to.floor === ringY(7) && f.to.x > sp.herLedge!.x0 && f.to.x < st.exit.x, `${s}: the feather lands on her ledge before her door`);
    assert.ok(st.spawn.x === SPAWN && circ(sp) === C, `${s}: the spire's numbers`);
  }
});

test('a miss lands on the ring below: every ring runs on under the one above it, to the end', () => {
  for (const s of SETTINGS) {
    const W = L(s).width;
    for (let k = 1; k <= 6; k++) {
      const below = ringFloors(s, k - 1).filter((f) => !f.crumble);
      // (the ring below runs from before this ring starts to the stage's end, broken only by its own move's gaps, which are before it)
      const under = (x: number) => below.some((f) => f.x0 <= x && f.x1 >= x);
      for (let x = START[k] - 60; x <= W; x += 20) assert.ok(under(x) || x > W - 1, `${s}: ring ${k - 1} is not under ring ${k} at x ${x}`);
    }
    // (her ledge over ring 6)
    const her = L(s).spire!.herLedge!;
    assert.ok(ringFloors(s, 6).some((f) => f.x0 <= her.x0 - 200 && f.x1 >= her.x1 + 200), `${s}: ring 6 under her ledge`);
  }
});

test("every vine up lands him before a gap, never past one, on still ground; no ring's gap is in a jump's reach from the ring below", () => {
  for (const s of SETTINGS) {
    assert.ok(DOUBLE_RISE < ringY(0) - ringY(1), 'a ring is past the double jump');
    for (const v of all(s, 'climbs')) {
      const k = ringY(0) - v.top > 0 ? Math.round((ringY(0) - v.top) / (ringY(0) - ringY(1))) : 0;
      assert.equal(v.bottom, ringY(k - 1), `${s}: the vine at ${v.x} goes up one ring`);
      // (it tops out on still ground, never a crumbling ledge: the lead's 5:23 PM, ENG-SPIRECRUMBLE's trace on run B's back-up)
      const fragile = all(s, 'floors').filter((q) => q.crumble && q.y === v.top && q.x0 - 30 <= v.x && q.x1 + 30 >= v.x);
      assert.deepEqual(fragile.map((q) => `${q.x0}..${q.x1}`), [], `${s}: the vine at ${v.x} tops out on a crumbling ledge`);
      if (k === 7) continue;
      // (it comes out on a floor of ring k (the ring's own climb a little before the floor's start, as the moves toy 4-75 lays it); the
      //  floor's far end is a gap he must still cross, a door's buttress, or the ring's end)
      const f = ringFloors(s, k).find((q) => q.x0 - 30 <= v.x && q.x1 >= v.x && !q.crumble);
      assert.ok(f, `${s}: the vine at ${v.x} comes out on no floor of ring ${k}`);
      const gaps = gapsOf(s, k), up = START[k] - 80;
      // (and the vine stands before the next gap on, not inside one)
      assert.ok(!gaps.some(([a, b]) => v.x > a && v.x < b), `${s}: the vine at ${v.x} stands in a gap`);
      assert.ok(v.x >= START[k] - 80, `${s}: the vine at ${v.x} is before ring ${k} starts`);
      if (v.x === up) continue;
      // (a back-up: the first gap past it is close ahead, the move he fell from; a vine past a gap would come out with no gap near ahead)
      const next = gaps.find(([a]) => a > v.x);
      assert.ok(next && next[0] - v.x <= 400, `${s}: the back-up vine at ${v.x} on ring ${k} is not before a gap`);
    }
  }
});

test('Easy is never harder: the same rows; wider crumbling ledges with shorter hops, the fronds faster, the band lower, the gusts gentler, a heart by every flag', () => {
  const n = L('normal'), e = L('easy');
  const count = (l: DirectLayout) => l.beats.map((b) => Object.entries(b).filter(([, v]) => Array.isArray(v)).map(([k, v]) => `${k}:${(v as unknown[]).length}`).filter((q) => !q.startsWith('hearts')).join(','));
  assert.deepEqual(count(e), count(n), 'the same rows on both');
  const cr = (l: DirectLayout) => l.beats.flatMap((b) => b.floors ?? []).filter((f) => f.crumble);
  assert.ok(cr(e).every((f, i) => f.x1 - f.x0 >= cr(n)[i].x1 - cr(n)[i].x0), 'a crumbling ledge narrower on Easy');
  const runs = (l: DirectLayout) => cr(l).slice(1).map((f, i) => f.x0 - cr(l)[i].x1);
  assert.ok(runs(e).every((h, i) => h <= runs(n)[i]), 'a hop longer on Easy');
  const pe = e.beats.flatMap((b) => b.patience ?? []), pn = n.beats.flatMap((b) => b.patience ?? []);
  assert.ok(pe.every((p, i) => p.fill <= pn[i].fill && p.span === pn[i].span), 'a frond slower on Easy');
  const re = e.beats.flatMap((b) => b.roots ?? []), rn = n.beats.flatMap((b) => b.roots ?? []);
  assert.ok(re.every((r, i) => r.up <= rn[i].up), 'a band higher on Easy');
  const ge = e.beats.flatMap((b) => b.gusts ?? []), gn = n.beats.flatMap((b) => b.gusts ?? []);
  assert.ok(ge.every((g, i) => (g.force ?? 0) <= (gn[i].force ?? 0)), 'a gust stronger on Easy');
  const gaps = (s: Setting) => [3, 5].flatMap((k) => gapsOf(s, k).map(([a, b]) => b - a));
  assert.ok(gaps('easy').every((g, i) => g <= gaps('normal')[i]), 'a gap wider on Easy');
  const flags = e.beats.flatMap((b) => b.flags ?? []), hearts = e.beats.flatMap((b) => b.hearts ?? []);
  assert.ok(flags.every((f) => hearts.some((h) => h.floor === f.floor && Math.abs(h.x - f.x) < 260)), 'a flag with no heart on Easy');
  assert.equal(n.beats.flatMap((b) => b.hearts ?? []).length, 0, 'Normal: no flag hearts');
});

test("the game's own checks, both settings: the level check, the spire draws every kind on it, every door comes out on a floor", () => {
  for (const s of SETTINGS) {
    const st = built(s);
    assert.deepEqual(spireKindFaults(st), [], `${s}: a kind with no round draw`);
    assert.deepEqual(spireDoorFaults(st.spire!, st.platforms), [], `${s}: a door`);
    assert.deepEqual(validateStage(st).errors, [], `${s}: the level check`);
  }
});
