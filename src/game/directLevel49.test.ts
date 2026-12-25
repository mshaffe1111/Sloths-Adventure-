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
import { ARC_UP, C, DOOR, STRICT, FIND_49, LEVEL_49, LINE_IDS_49, LINES_49, MOVES, PANEL_49, SPAWN, LEAD, START, UNDER, TURN_SAY, ringY } from './direct/level49.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_HINTS } from './finds.ts';
import { stageLine } from './wayside.ts';
import { validateStage } from './levelCheck.ts';
import { spireKindFaults } from './spire/spireKinds.ts';
import { LADDER } from './spire/spireClimb.ts';
import { spireDoorFaults } from './spire/spireDoor.ts';
import { circ, farness, stripU } from './spire/spire.ts';
import { DOUBLE_RISE } from './physics.ts';
import { ROAD_STAGES } from './journalMet.ts';
import { RealPlay } from './realPlay.ts';
import { PAD_HOP_MS } from './padControl.ts';
import { setDifficulty } from './difficulty.ts';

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
  glide: 'Jump, jump, then hold the leaf.',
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

test("the words, verbatim: Dot's four teach lines (one row each), the panel, the journal, the snail's line; nothing else is laid", () => {
  for (const k of ['turn', 'fern', 'door', 'glide'] as const) {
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
    assert.deepEqual(says.map((q) => [q.text, q.teach, q.story]), [[WORDS.turn, true, undefined], [WORDS.fern, true, undefined], [WORDS.door, true, undefined], [WORDS.glide, true, undefined]], `${s}: the lines`);
    // (the game lays only these: none of the old 4-9's hints (hint.4-9.*), no look row's own line)
    assert.deepEqual((built(s).proto?.hints ?? []).map((h) => h.text), [WORDS.turn, WORDS.fern, WORDS.door, WORDS.glide], `${s}: the stage's hints`);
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
    const [turn, fern, door, glide] = all(s, 'says');
    // (the glide's line: a must on every help setting, up while he climbs to ring 5, read before its first gap; nothing between)
    const firstGlide = gapsOf(s, 5)[0], climb5 = all(s, 'climbs').find((c) => c.top === ringY(5) && c.x < START[5])!;
    assert.ok(glide.warn && glide.x <= climb5.x && firstGlide[0] - climb5.x >= 350 && glide.band![0] < ringY(5) && glide.band![1] > ringY(5) + 200 && glide.band![1] < ringY(4), `${s}: the glide's line up the climb to ring 5, before its first gap`);
    assert.ok(turn.x === TURN_SAY && turn.x > st.spawn.x && turn.x < START[1] && turn.band![0] < ringY(0) && turn.band![1] > ringY(0), `${s}: the turn's line on the foot`);
    // (the fern taught on ring 1's calm ground before the first frond's stand, no gap between)
    const firstFrond = all(s, 'patience')[0];
    assert.ok(fern.x >= START[1] && fern.x < firstFrond.x0 - 100 && fern.band![0] < ringY(1) && fern.band![1] > ringY(1), `${s}: the fern's line before the first frond`);
    assert.ok(!gapsOf(s, 1).some(([a]) => a > fern.x && a < firstFrond.x0), `${s}: a gap between the fern's line and the frond`);
    // (each ring's one move, in its own stretch, the order easiest first)
    const inRing = (k: number, x: number) => x >= START[k] && x < START[k + 1];
    // (a flag at the start of each of the six rings; every flag in its ring's own stretch, on its ring's own solid shelf (no crumbling
    //  ledge, no stone), never in a gust lane or on a frond's stand; in the order he meets them never 2300 apart, the last under 2000 from
    //  her door (levels.test's flag rule, DIRECT-49B))
    const fl = all(s, 'flags');
    // (the first flag of each ring: every one of the six rings has a flag, and he meets the rings' flags ring by ring)
    assert.deepEqual([...new Set(fl.map((f) => f.floor))], [1, 2, 3, 4, 5, 6].map(ringY), `${s}: the first flag of each ring, ring by ring`);
    const ringOf = (y: number) => [1, 2, 3, 4, 5, 6].find((k) => ringY(k) === y);
    for (const f of fl) {
      const k = ringOf(f.floor);
      assert.ok(k !== undefined && inRing(k, f.x), `${s}: the flag at ${f.x} stands in its own ring's stretch`);
      const under = all(s, 'floors').filter((q) => q.y === f.floor && q.x0 <= f.x && q.x1 >= f.x);
      assert.ok(under.length > 0 && under.every((q) => !q.crumble) && under.some((q) => q.x1 - q.x0 >= 300), `${s}: the flag at ${f.x} on solid shelf, not a crumbling ledge or a stone`);
      assert.ok(!all(s, 'gusts').some((g) => g.floor === f.floor && f.x >= g.x0 && f.x <= g.x1), `${s}: the flag at ${f.x} in a gust lane`);
      assert.ok(!all(s, 'patience').some((p) => p.floor === f.floor && f.x >= p.x0 && f.x <= p.x1), `${s}: the flag at ${f.x} on a frond's stand`);
    }
    // (a flag whose next thing is a move stands 80 to 130 px before that move's mouth, so he comes back where it shows (the spire is round);
    //  its mouth is the first after it of: its solid shelf's end, a frond's stand, a gust lane, a door. A door, or the shelf's end at the
    //  ring's end (its climb), is no move: that flag stands free. The lead's 6:42 PM)
    for (const f of fl) {
      const k = ringOf(f.floor)!;
      const solid = all(s, 'floors').filter((q) => q.y === f.floor && !q.crumble).sort((p, q) => p.x0 - q.x0);
      let end = f.x;
      for (const q of solid) if (q.x0 <= end && q.x1 > end) end = q.x1;
      const doorX = (st.spire!.doors ?? []).filter((d) => d.y === f.floor && d.x > f.x).map((d) => d.x);
      const mouth = Math.min(end, ...doorX, ...all(s, 'patience').filter((p) => p.floor === f.floor && p.x0 > f.x).map((p) => p.x0), ...all(s, 'gusts').filter((g) => g.floor === f.floor && g.x0 > f.x).map((g) => g.x0));
      const ringEnd = k < 6 ? START[k + 1] - LEAD + UNDER : st.width;
      if (doorX.includes(mouth) || (mouth === end && Math.abs(end - ringEnd) <= 1)) continue;
      assert.ok(mouth - f.x >= 80 && mouth - f.x <= 130, `${s}: the flag at ${f.x} stands ${mouth - f.x} px before its move's mouth at ${mouth} (80 to 130)`);
    }
    let prev = st.spawn.x;
    for (const f of fl) { assert.ok(Math.abs(f.x - prev) < 2300, `${s}: flags ${prev} -> ${f.x} too far apart`); prev = f.x; }
    assert.ok(Math.abs(st.exit.x - prev) < 2000, `${s}: the last flag ${prev} too far from her door`);
    // (on Easy a heart within 260 px of every flag, on its floor)
    if (s === 'easy') for (const f of fl) assert.ok(all(s, 'hearts').some((h) => h.floor === f.floor && Math.abs(h.x - f.x) < 260), `easy: no heart by the flag at ${f.x}`);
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

/** a ring's zones below it: the ring below's floors under its stretch (blocks), between its pillars (blocks on its own line) */
const zonesOf = (s: Setting, k: number) => all(s, 'floors').filter((f) => f.y === ringY(k - 1) && !f.thin && f.x0 >= START[k] - 60).sort((a, b) => a.x0 - b.x0);
const pillarsOf = (s: Setting, k: number) => all(s, 'floors').filter((f) => f.y === ringY(k) && !f.thin && !f.crumble).sort((a, b) => a.x0 - b.x0);

test('a miss lands on the ring below: under every gap of a ring, a zone of the ring below, from before the gap to 175 px past it', () => {
  for (const s of SETTINGS) {
    for (let k = 1; k <= 6; k++) {
      const zones = zonesOf(s, k);
      const under = (x: number) => zones.some((f) => f.x0 <= x && f.x1 >= x);
      for (const [a, b] of gapsOf(s, k)) for (let x = a; x <= b + 175; x += 10) assert.ok(under(x), `${s}: ring ${k}'s gap ${a}..${b}: no ring below at x ${x}`);
    }
    const her = L(s).spire!.herLedge!;
    assert.ok(zonesOf(s, 7).some((f) => f.x0 <= her.x0 - 175 && f.x1 >= her.x1 + 175) || ringFloors(s, 6).some((f) => f.x0 <= her.x0 - 175 && f.x1 >= her.x1 + 175), `${s}: ring 6 under her ledge`);
  }
});

test("no way round a move: a pillar where each ring starts and between each two uses of its move; each zone below has one back-up vine, its own use's, never one past a gap he has not crossed", () => {
  assert.ok(DOUBLE_RISE < ringY(0) - ringY(1), 'a ring is past the double jump');
  for (const s of SETTINGS) {
    const climbs = all(s, 'climbs');
    const her = L(s).spire!.herLedge!;
    for (let k = 1; k <= 6; k++) {
      // (the ring's own climb, before its first pillar: the ring below's own stretch ends at that pillar, so nothing walks in under it)
      const own = climbs.filter((v) => v.top === ringY(k) && v.x === START[k] - 80);
      assert.equal(own.length, 1, `${s}: ring ${k}'s own climb`);
      const pil = pillarsOf(s, k);
      assert.ok(pil[0] && pil[0].x0 === START[k] - 60, `${s}: ring ${k} starts with a pillar`);
      // (every zone of the ring below: the vines up from it to this ring stand in it, at most one, and lead to before a gap that is in it)
      const zones = zonesOf(s, k), gaps = gapsOf(s, k);
      for (const z of zones) {
        const vs = climbs.filter((v) => v.top === ringY(k) && v.bottom === ringY(k - 1) && v.x >= z.x0 && v.x <= z.x1);
        assert.ok(vs.length <= 1, `${s}: ring ${k}: ${vs.length} vines up from the zone ${z.x0}..${z.x1}`);
        for (const v of vs) {
          const next = gaps.find(([a]) => a > v.x);
          assert.ok(next && next[0] - v.x <= 400 && next[0] <= z.x1, `${s}: ring ${k}: the vine at ${v.x} is not before a gap of its own zone`);
          // (no gap between the vine and the zone's start: a miss lands past the vine, never past a gap the vine would let him skip)
          assert.ok(!gaps.some(([a, b]) => b <= v.x && a >= z.x0), `${s}: ring ${k}: the vine at ${v.x} is past a gap in its zone`);
        }
      }
    }
    for (const v of climbs) {
      // (it tops out on still ground, never a crumbling ledge: the lead's 5:23 PM, ENG-SPIRECRUMBLE's trace on run B's old back-up)
      const fragile = all(s, 'floors').filter((q) => q.crumble && q.y === v.top && q.x0 - 30 <= v.x && q.x1 + 30 >= v.x);
      assert.deepEqual(fragile.map((q) => `${q.x0}..${q.x1}`), [], `${s}: the vine at ${v.x} tops out on a crumbling ledge`);
      const f = all(s, 'floors').find((q) => q.y === v.top && !q.crumble && q.x0 - 30 <= v.x && q.x1 >= v.x);
      assert.ok(f, `${s}: the vine at ${v.x} comes out on no floor`);
    }
    // (the climb to her ledge comes up at its near end, the ladder leaning wholly on its stone: ENG-SPIREFOOT 2)
    assert.ok(climbs.some((v) => v.top === ringY(7) && v.x - LADDER.w / 2 >= her.x0 && v.x - her.x0 <= 60), `${s}: the climb to her ledge`);
  }
});

test('the first use of each move that bridges a gap is strict: wider than a double jump with the leaf (615 px from the lip), by a clear margin', () => {
  assert.ok(STRICT >= 680, `STRICT ${STRICT}`);
  for (const s of SETTINGS) {
    const fr = all(s, 'patience')[0], band = all(s, 'roots')[0];
    const g1 = gapsOf(s, 1).find(([a]) => a === fr.x1)!;
    assert.ok(g1 && g1[1] - g1[0] >= STRICT, `${s}: the first frond's gap ${g1 && g1[1] - g1[0]}`);
    const g3 = gapsOf(s, 3).find(([a, b]) => a >= band.x0 && b <= band.x1)!;
    assert.ok(g3 && g3[1] - g3[0] >= STRICT, `${s}: the first band's gap ${g3 && g3[1] - g3[0]}`);
    const g2 = gapsOf(s, 2)[0];
    assert.ok(g2[1] - g2[0] >= STRICT, `${s}: the first crumbling run spans ${g2[1] - g2[0]}`);
  }
});

test('every zone of the ring below has its top exactly on the ring grid (ENG-SPIRECRUMBLE: a landing re-forms the crumbles above only there)', () => {
  for (const s of SETTINGS) {
    const sp = L(s).spire!;
    for (let k = 1; k <= 6; k++) for (const z of zonesOf(s, k)) {
      const r = (sp.ringY - z.y) / sp.ringH;
      assert.ok(Number.isInteger(r) && r === k - 1, `${s}: ring ${k}'s zone ${z.x0}..${z.x1} at y ${z.y} is off the ring grid`);
    }
  }
});

test('Easy is never harder: the same rows; wider crumbling ledges with shorter hops, the fronds faster, the band lower, the gusts gentler, a heart by every flag', () => {
  const n = L('normal'), e = L('easy');
  const count = (l: DirectLayout) => l.beats.map((b) => Object.entries(b).filter(([, v]) => Array.isArray(v)).map(([k, v]) => `${k}:${(v as unknown[]).length}`).filter((q) => !q.startsWith('hearts')).join(','));
  assert.deepEqual(count(e), count(n), 'the same rows on both');
  const cr = (l: DirectLayout) => l.beats.flatMap((b) => b.floors ?? []).filter((f) => f.crumble);
  assert.ok(cr(e).every((f, i) => f.x1 - f.x0 >= cr(n)[i].x1 - cr(n)[i].x0), 'a crumbling ledge narrower on Easy');
  assert.ok(cr(e).every((f, i) => (f.crumbleAfter ?? 1.1) >= (cr(n)[i].crumbleAfter ?? 1.1)) && cr(e).every((f) => (f.crumbleAfter ?? 1.1) > 1.1), 'Easy\'s crumbling ledges hold no longer than Normal\'s');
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

test("the petals on the walk to the first door (ENG-49REDS): two arcs, each a rise and a fall, the last petal at the door's mouth; all taken in the real engine by a walk and the pad's shortest hop, both settings", () => {
  assert.ok(ARC_UP >= 50, `an arc's rise ${ARC_UP} px reads as one`);
  try {
    for (const s of SETTINGS) {
      const door = L(s).spire!.doors![DOOR.first], y = ringY(2);
      const lastLedge = Math.max(...all(s, 'floors').filter((f) => f.crumble && f.y === y).map((f) => f.x1));
      setDifficulty(s);
      const r = new RealPlay('4-9', 1);
      const flag = (r.stage.checkpoints ?? []).map((c) => c.x).filter((x) => x > lastLedge && x < door.x)[0];
      const walk = r.stage.collectibles.filter((c) => c.type === 'flower' && c.x > flag && c.x < door.x && c.y < y && c.y > y - 200).sort((a, b) => a.x - b.x);
      assert.deepEqual(walk.map((c) => walk[0].y - c.y), [0, ARC_UP, 0, 0, ARC_UP, 0], `${s}: two arcs, a rise and a fall each`);
      assert.ok(door.x - walk[5].x > 0 && door.x - walk[5].x <= 200, `${s}: the last petal ${door.x - walk[5].x} px before the mouth, in view of it`);
      // (he walks right from the flag and taps the pad's Jump before each raised petal)
      r.useRealInput(PAD_HOP_MS);
      r.stand(flag, y);
      const live = () => r.stage.collectibles.filter((c) => walk.some((w) => w.id === c.id));
      let hold = 0;
      for (let i = 0; i < 600 && r.p.x < door.x - 60; i++) {
        const next = live().some((c) => !c.collected && c.y < walk[0].y && c.x > r.p.x && c.x - r.p.x < 90);
        const press = next && r.p.grounded && !hold;
        if (press) hold = 2;
        r.frame({ right: true, jump: hold > 0, press });
        if (hold) hold--;
      }
      assert.deepEqual(live().filter((c) => !c.collected).map((c) => c.x), [], `${s}: petals left behind`);
    }
  } finally {
    setDifficulty('normal');
  }
});

test('nobody gets on to a door\'s two walls, for between them is a shaft with no way out: leaps back left off the next ring, his leaf open, both settings (DIRECT-64, 12-24: live on Easy, 58 of 144 leaps at each of four doors)', () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const walls = all(s, 'floors').filter((f) => !f.thin && f.x1 - f.x0 === MOVES.buttress.w && START.every((_, k) => f.y !== ringY(k))).sort((a, b) => a.x0 - b.x0);
      assert.equal(walls.length, 10, `${s}: five doors, two walls each`);
      let asked = 0;
      for (let i = 1; i < walls.length; i += 2) {
        const w = walls[i], next = START.findIndex((x) => x > w.x1), y = ringY(next), edge = Math.min(...ringFloors(s, next).map((f) => f.x0));
        // (no leap goes 900 px: the last door's next floor is her ledge's, 1,000 away)
        if (edge - w.x1 > 900) continue;
        for (const off of [0, -8, -14]) for (const second of [16, 20, 22, 24]) {
          const r = new RealPlay('4-9', 1);
          r.stand(edge + 60, y); asked++;
          let at = -1;
          for (let n = 0; n < 160 && !(at >= 0 && r.p.grounded && n > at + 40); n++) {
            if (at < 0 && r.p.x < edge + off) at = n;
            const k = at < 0 ? -1 : n - at;
            r.frame({ left: true, jump: k >= 0 && k !== second - 1, press: k === 0 || k === second });
            assert.ok(!(r.p.grounded && r.p.x < w.x1 + 19 && r.p.y < y + 60), `${s}: a leap off ring ${next} (from ${off}, the second after ${second} frames) comes down on the wall at x ${w.x0}, y ${Math.round(r.p.y)}`);
          }
        }
      }
      assert.equal(asked, 48, `${s}: four doors asked`);
    }
  } finally {
    setDifficulty('normal');
  }
});
