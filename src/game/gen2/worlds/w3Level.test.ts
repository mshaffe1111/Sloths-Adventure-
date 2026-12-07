/**
 * w3Level.test — World 3's LEVEL bricks (KIT-W3b, R-165.505), counted where a level's TRIMMED code asks for them (AUDIT-W3,
 * codes-trim-rolled.txt), through the real pipeline (buildGen2Stage), never placed by hand.
 *
 * THE OCELOT'S GROUND (w3-prowl-floor, w3-prowl-pair): 3-2's C beat, a ground node asking two ocelots ('Cg1&>:&ocelot*2'), is laid from
 * them with both ocelots, and no refusal names it. The pool is the audit's "nearest piece" pool (World 3's bricks over every typed World
 * 1-2 section) until World 3's own climb and rope bricks land: the other beats' refusals are those bricks' to clear, not this test's.
 * PLANTED RED: the same roll without World 3's level bricks refuses the C node by name (no ground section left / its sections floating /
 * its ocelots not laid).
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from '../../worldsData.ts';
import { buildGen2Stage, planBudget } from '../pipeline.ts';
import { parseCode } from '../nodeCode.ts';
import { TYPE_OF_LETTER } from '../nodeAsks.ts';
import type { ContentType, GraphBrief, SectionTemplate, WorldKit } from '../types.ts';
import { w1World } from './w1.ts';
import { w2World } from './w2.ts';
import { SHELF, W3_CLIMBS, W3_FLOATS, W3_LEVEL, W3_LEVEL_STAGES, W3_ROOTS, w3Ledge, w3World } from './w3.ts';
import { W3_BRICK_KIND as BRICK_KIND } from './w3LevelBricks.ts';

/** 3-2's trimmed code as the audit rolls it (codes-trim-rolled.txt: the asks the base can check; #dark joins with ENG-ASKS-b) */
const CODE_32 = 'A Tc1< Pg1> Pf1< Xc1&<:&ocelot*1 R Pg1< Wf1&>:&ocelot*1 R Pc1&<:&ocelot*1 Cg1&>:&ocelot*2 R Sf1&<:&ocelot*3 E';
const BOTH = ['normal', 'easy'] as const;
const SEEDS = [1, 2, 3];

/** the audit's "nearest piece" kit for one stage and one code: World 3's arrival/rest/exit ledge, `own` (World 3's typed bricks), and
 *  every typed World 1-2 section as a stand-in for the bricks still to come (their tips left off: World 3 has none) */
function rollKit(stage: string, code: string, own: readonly SectionTemplate[]): WorldKit {
  const k = w3World(), M = k.manifest;
  const cap = 20;
  const arrive: SectionTemplate = { ...w3Ledge, id: 'lv-arrive', jobs: ['arrive'], content: 'structural', phases: ['start'] };
  const rest: SectionTemplate = { ...w3Ledge, id: 'lv-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: cap };
  const exit: SectionTemplate = { ...w3Ledge, id: 'lv-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] };
  const typed = (s: SectionTemplate) => !!s.jobs?.length && !!s.content && s.content !== 'structural';
  const wide = [...w1World().manifest.sections, ...w2World().manifest.sections].filter(typed)
    .map((s) => ({ ...s, feel: undefined, own: undefined, maxPerStage: cap, sockets: (s.sockets ?? []).filter((q) => q.role !== 'tip') }));
  const deal: Partial<Record<ContentType, number>> = {};
  for (const t of parseCode(code)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
  const brief = { ends: 'quiet', trend: 'level', branching: 'none', teaches: [], deal, dealExact: true } as unknown as GraphBrief;
  return { ...k, manifest: { ...M, sections: [arrive, rest, exit, ...own, ...wide] as SectionTemplate[], required: {},
    graphs: { list: [{ id: `lv-${stage}`, archetype: 'stealth' as never, code }], briefs: { [stage]: brief }, maxPerStage: cap } } } as WorldKit;
}

type Built = { gen2: { errors?: string[]; nodes: Array<{ token: string }>; graph: { nodes: Array<{ id: string }> }; sections: Array<{ uid: string; template: string; node?: string }>; fills: Array<{ role: string; section: string; socket: string; what?: string }> } };
type Rolled = { errors: string[]; secs: string[]; onSockets: number; node?: string; token?: string };
/** one roll of a code; a stand-in World 1-2 section that throws on World 3's budget by name is left out and the seed re-rolled (the
 *  audit's raw.ts way). Returns the C node's laid sections and the ocelots standing on `own`'s OWN sockets there (not a top-up) */
function roll(stage: string, code: string, own: readonly SectionTemplate[], seed: number, d: (typeof BOTH)[number], at: string | number = 'C'): Rolled {
  const config = generateAllLevels().find((c) => c.id === stage && !c.secret)!;
  const out = new Set<string>();
  for (let tries = 0; tries < 60; tries++) {
    try {
      const k = rollKit(stage, code, own);
      k.manifest.sections = k.manifest.sections.filter((q) => !out.has(q.id));
      const st = buildGen2Stage({ config, kit: k, seed, difficulty: d });
      const g = (st as unknown as Built).gen2;
      // (a node by its place in the code, or by its first letters AS LAID: a node's token is its laid code)
      const i = typeof at === 'number' ? at : g.nodes.findIndex((n) => n.token.startsWith(at));
      assert.equal(g.nodes.length, code.split(' ').length, 'one laid node per token of the code');
      const id = g.graph.nodes[i].id;
      const here = g.sections.filter((q) => q.node === id);
      const uids = new Set(here.map((q) => q.uid));
      const mine = new Set(own.flatMap((q) => q.sockets.filter((x) => x.role === 'enemy').map((x) => x.id)));
      const onSockets = g.fills.filter((f) => f.role === 'enemy' && f.what === 'ocelot' && uids.has(f.section) && mine.has(f.socket)).length;
      return { errors: [...(g.errors ?? [])], secs: here.map((q) => q.template), onSockets, node: id, token: g.nodes[i].token };
    } catch (e) {
      // (a roll the pipeline cannot finish for want of a node's content is a refusal too: "no section fits node")
      const m = String((e as Error).message);
      const w = /^gen2 section (w[12]-\S+?):? |section (w[12]-\S+) is \d+ px wide, wider than the tower/.exec(m);
      if (!w) return { errors: [m], secs: [], onSockets: 0 };
      out.add(w[1] ?? w[2]);
    }
  }
  return { errors: ['60 stand-ins thrown'], secs: [], onSockets: 0 };
}

/** the refusals that name 3-2's C node (the ground beat with two ocelots) or the pool's ground at it */
const cRefusals = (r: Rolled) => r.errors.filter((e) => /node n\d+ "C[^"]*": (threat ocelot|creatures|content 'g')|no ground section left|no section fits/.test(e));
const LEVEL_IDS = new Set(W3_LEVEL.map((s) => s.id));
// (World 3's own climbs: the climb out and the shared rising / falling climbs, w3LevelBricks.ts, each with its ocelot on its foot)
const OWN_CLIMBS = [...W3_CLIMBS, ...W3_LEVEL.filter((q) => BRICK_KIND.get(q.id) === 'climb')];
const CLIMB_IDS = new Set(OWN_CLIMBS.map((q) => q.id));
const DARK_CLIMB_IDS = new Set(OWN_CLIMBS.filter((q) => q.sockets.some((k) => k.id === 'darkFrom')).map((q) => q.id));
/** the same bricks with no animal socket (planted red 1: the count on them drops to 0) */
const NO_SOCKETS = W3_LEVEL.map((s) => ({ ...s, sockets: s.sockets.filter((q) => q.role !== 'enemy') }));

test("World 3's level bricks are in its level stages' pools only (feel), so the towers' rolls (3-1, 3-4, 3-5) never move", () => {
  assert.deepEqual([...W3_LEVEL_STAGES], ['3-2', '3-3', '3-6', '3-7', '3-8', '3-9']);
  for (const s of W3_LEVEL) assert.deepEqual([...(s.feel ?? [])], [...W3_LEVEL_STAGES], s.id);
  // (the prowl bricks: the ocelot's ground and the climb out, and the shared bounce / shaped-climb bricks, w3LevelBricks.ts; the FLOATING
  //  bricks are held by their own block below; the roof roots by w3Root.test: rope, their ocelots bounded by the watch rule, the teach
  //  root with nothing below)
  for (const s of W3_LEVEL.filter((q) => !W3_FLOATS.includes(q) && !W3_ROOTS.includes(q))) {
    assert.equal(s.content, BRICK_KIND.get(s.id) ?? (CLIMB_IDS.has(s.id) ? 'climb' : 'ground'), s.id);
    assert.ok(!s.jobs?.includes('teach'), `${s.id}: the first ocelot is the build's (level.md rule 7)`);
    const foes = s.sockets.filter((q) => q.role === 'enemy');
    assert.ok(foes.length >= 1 && foes.every((q) => q.allow?.length === 1 && q.allow[0] === 'ocelot'), `${s.id}: ocelot sockets only`);
    // (the ocelot prowls its own floor: past its minGround and its sight ahead, W3_CAST / predators/world3.ts)
    for (const q of foes) { const p = s.pieces.find((x) => x.key === q.on)!; assert.ok((p.w as [number, number])[0] >= 240, `${s.id}: ${q.on} floor`); }
    // (the shared bounce and shaped-climb bricks keep their own steps, drops and exits: w3LevelBricks.test.ts, each with its plant)
    if (BRICK_KIND.has(s.id)) continue;
    // (plain steps only: nothing asks for the double, AUDIT-W3 finding 4)
    // (a climb's one drop is the walk off its shelf back down the vine's height, R-165.524: a walk, never a jump)
    const vine = s.pieces.find((x) => x.place.kind === 'climb');
    const up = vine ? s.pieces.findIndex((x) => x.place.kind === 'over') : Infinity;
    let drops = 0;
    s.pieces.forEach((p, i) => { if (p.place.kind === 'walk') for (const v of [p.place.dy ?? 0].flat() as number[]) {
      if (i > up && v > 60 && vine?.place.kind === 'climb') { drops++; assert.ok(v <= Number(vine.place.h) + 60, `${s.id}: ${p.key} drop, no deeper than the vine and a step`); }
      else assert.ok(Math.abs(v) <= 60, `${s.id}: ${p.key} step`);
    } });
    assert.ok(drops <= 1, `${s.id}: one drop, off the top`);
    if (vine) assert.equal(s.pieces.reduce((y, p) => y + (p.place.kind === 'walk' ? Number(p.place.dy ?? 0) : p.place.kind === 'over' && vine?.place.kind === 'climb' ? -Number(vine.place.h) : 0), 0), s.exitDy, `${s.id}: it leaves at its exitDy`);
    assert.ok(!s.pieces.some((p) => p.place.kind === 'jump' || p.place.kind === 'double'), `${s.id}: no jump piece (plain walks and steps)`);
  }
  // (the FLOATING bricks, R-165.629: the shelves stand free, so they are held to their own rule, never let off the ocelot one: content
  //  'floating', not the first ocelot's, ocelot sockets only and each on a floor of 240 px or more (its prowl), one walk drop into the
  //  cave and the exit within a step of the entry, every free ledge 'over' that floor at SHELF.first or more (out of the ocelot's 80 px sight) and no double; the free
  //  shelves and the exit out of the floor's reach on the BUILT stage are w3Shelves.test's)
  assert.ok(W3_FLOATS.length >= 1 && W3_FLOATS.every((s) => W3_LEVEL.includes(s)), 'the floating bricks are level bricks');
  for (const s of W3_FLOATS) {
    assert.equal(s.content, 'floating', s.id);
    assert.ok(!s.jobs?.includes('teach'), `${s.id}: the first ocelot is the build's (level.md rule 7)`);
    const foes = s.sockets.filter((q) => q.role === 'enemy');
    assert.ok(foes.length >= 1 && foes.every((q) => q.allow?.length === 1 && q.allow[0] === 'ocelot'), `${s.id}: ocelot sockets only`);
    // (built round the ocelot on its cave floor, so Easy's count cut never takes it (easy 'stay', types.ts): taken, the ask's top-up
    //  stood it again off the floor and the cut's order moved for every ocelot after it; 3-2 seed 3 Easy lost the C beat's, below)
    assert.ok(foes.every((q) => q.easy === 'stay'), `${s.id}: its ocelot stays on Easy`);
    for (const q of foes) { const p = s.pieces.find((x) => x.key === q.on)!; assert.ok(p.place.kind !== 'over' && (p.w as [number, number])[0] >= 240, `${s.id}: ${q.on} floor`); }
    assert.ok(s.sockets.some((q) => q.role === 'find'), `${s.id}: a find socket`);
    // (one walk DOWN into the cave, the floor in sight; every other walk a step; and the brick leaves within a step of where it came in,
    //  its exitDy, so a level stage's corridor holds it: KIT-W3b-f's first build climbed 220 px and was swapped out 'outside the corridor')
    let drops = 0;
    s.pieces.forEach((p) => { if (p.place.kind === 'walk') { const vs = [p.place.dy ?? 0].flat() as number[]; if (vs.some((v) => v > 60)) drops++; else for (const v of vs) assert.ok(Math.abs(v) <= 60, `${s.id}: ${p.key} step`); } });
    assert.ok(drops <= 1, `${s.id}: one drop, into the cave`);
    assert.ok(Math.abs(s.exitDy) <= 100, `${s.id}: leaves ${s.exitDy} px from its entry (a step at most)`);
    const free = s.pieces.filter((p) => p.place.kind === 'over');
    assert.ok(free.length >= 2, `${s.id}: free ledges`);
    for (const p of free) if (p.place.kind === 'over') for (const v of [p.place.dy].flat() as number[]) assert.ok(v <= -SHELF.first, `${s.id}: ${p.key} stands ${-v} px over the floor`);
    assert.ok(!s.pieces.some((p) => p.place.kind === 'double'), `${s.id}: nothing asks for the double`);
  }
});

test("3-2's C beat ('Cg1&>:&ocelot*2'): laid from World 3's ocelot ground, both ocelots on its own sockets, on every roll (planted reds)", () => {
  let red = 0;
  for (const seed of SEEDS) for (const d of BOTH) {
    const r = roll('3-2', CODE_32, W3_LEVEL, seed, d);
    assert.deepEqual(cRefusals(r), [], `seed ${seed} ${d}`);
    assert.ok(r.secs.length > 0 && r.secs.every((t) => LEVEL_IDS.has(t)), `seed ${seed} ${d}: C laid ${r.secs.join(', ')}`);
    if (d === 'normal') assert.equal(r.onSockets, 2, `seed ${seed} ${d}: ocelots on the bricks' sockets`);
    // (A LIVE HAZARD until R-165.640 lands: Easy's count cut (pipeline.ts, 'of each kind the first stays, then 60% of the rest', in
    //  stage order) takes asked animals too and the ask's top-up stands them again OFF their sockets, so WHICH beat keeps its socket
    //  ocelot on Easy turns on how many cuttable ocelot sockets stand before it. The shelves' socket is 'stay' (it no longer counts);
    //  any later ocelot brick laid before C can turn this red again, KIT-W3-SHARED-b probe/cut-s3e.txt. Never loosen it: fix the cut)
    else assert.ok(r.onSockets >= 1 && r.onSockets <= 2, `seed ${seed} ${d}: ${r.onSockets} on Easy`);
    // (planted red 1: the bricks' ocelot sockets taken out, the count on them drops to 0)
    assert.equal(roll('3-2', CODE_32, NO_SOCKETS, seed, d).onSockets, 0, `seed ${seed} ${d}: sockets removed`);
    // (planted red 2: no level bricks at all; World 1-2's stand-ins refuse the C beat on some rolls, AUDIT-W3 rolls/3-2-trim.txt)
    const none = roll('3-2', CODE_32, [], seed, d);
    assert.ok(none.secs.every((t) => !LEVEL_IDS.has(t)));
    if (cRefusals(none).length) red++;
  }
  assert.ok(red > 0, 'the planted red (no level bricks) refused the C beat on no roll');
});

/** the refusals that name 3-2's P(c) node (the climb beat with one ocelot, 'Pc1&<:&ocelot*1') or the pool's climb at it */
const PC_32 = CODE_32.split(' ').indexOf('Pc1&<:&ocelot*1');
const pcRefusals = (r: Rolled) => r.errors.filter((e) => new RegExp(`node ${r.node} "[^"]*": (threat ocelot|creatures|content 'c')|no climb section left|no section fits`).test(e));

test("3-2's climb beat P(c) ('Pc1&<:&ocelot*1'): laid from World 3's climb out, its ocelot on the brick's OWN foot socket, on every roll (planted red)", () => {
  for (const seed of SEEDS) for (const d of BOTH) {
    const r = roll('3-2', CODE_32, W3_LEVEL, seed, d, PC_32);
    assert.deepEqual(pcRefusals(r), [], `seed ${seed} ${d}`);
    assert.ok(r.secs.length > 0 && r.secs.every((t) => CLIMB_IDS.has(t)), `seed ${seed} ${d}: P(c) laid ${r.secs.join(', ')}`);
    // (Normal lays it on the brick's own socket. Easy's 60% cut may take a later ocelot off its socket, and the node's ask then stands it
    //  back on the node's main ground as a top-up, pipeline.ts 'a node whose code asks for creatures': at least one, the ask's Easy rule)
    if (d === 'normal') assert.equal(r.onSockets, 1, `seed ${seed} ${d}: the ocelot on the climb's foot socket`);
    else assert.ok(r.onSockets <= 1, `seed ${seed} ${d}: ${r.onSockets} on Easy`);
    // (planted red: the same bricks with their ocelot sockets stripped; the count on them drops to 0 on every roll)
    assert.equal(roll('3-2', CODE_32, NO_SOCKETS, seed, d, PC_32).onSockets, 0, `seed ${seed} ${d}: sockets removed`);
  }
});

/** 3-2's trimmed code in ENG-ASKS-b's form (AUDIT-W3 codes-trim.txt, the dark asked by node: '#dark') */
const CODE_32_DARK = 'A Tr1<:#dark Pg1> Pf1<:#dark Xc1&<:#dark:&ocelot*1 R Pg1< Wr1&>:#dark:&ocelot*1 R Pc1&<:&ocelot*1 Cg1&>:#dark:&ocelot*2 R Sr1&<:#dark:&ocelot*3 E';
const XC_32 = CODE_32_DARK.split(' ').indexOf('Xc1&<:#dark:&ocelot*1');
const xcRefusals = (r: Rolled) => r.errors.filter((e) => e.includes(`node ${r.node} "`) || /no climb section left|no section fits/.test(e));

test("3-2's dark climb X(c) ('Xc1&<:#dark:&ocelot*1'): laid from the climb out IN THE DARK, the dark zone over its span, its ocelot on the foot socket (planted reds)", () => {
  for (const seed of SEEDS) for (const d of BOTH) {
    const r = roll('3-2', CODE_32_DARK, W3_LEVEL, seed, d, XC_32);
    assert.deepEqual(xcRefusals(r), [], `seed ${seed} ${d}: X(c) laid ${r.secs.join(', ')}`);
    assert.ok(r.secs.length > 0 && r.secs.every((t) => CLIMB_IDS.has(t)) && r.secs.some((t) => DARK_CLIMB_IDS.has(t)), `seed ${seed} ${d}: X(c) laid ${r.secs.join(', ')}`);
    if (d === 'normal') assert.equal(r.onSockets, 1, `seed ${seed} ${d}: the ocelot on the dark climb's foot socket`);
    else assert.ok(r.onSockets <= 1, `seed ${seed} ${d}: ${r.onSockets} on Easy`);
    // (planted red 1: the sockets stripped, the count on them drops to 0)
    assert.equal(roll('3-2', CODE_32_DARK, NO_SOCKETS, seed, d, XC_32).onSockets, 0, `seed ${seed} ${d}: sockets removed`);
  }
  // (planted red 2: the dark climb with its dark ends taken out; X(c) is refused 'no dark zone in its span' or by the pool, by name)
  const unlit = W3_LEVEL.map((s) => ({ ...s, sockets: s.sockets.filter((q) => q.id !== 'darkFrom' && q.id !== 'darkTo'),
    // (a root's glowworm patches are lights of its dark: with the dark taken off they go too, or the root throws by name, dark.ts)
    pieces: s.pieces.map((x) => (x.place.kind === 'root' ? { ...x, place: { ...x.place, patches: [] } } : x)) }));
  const r = roll('3-2', CODE_32_DARK, unlit, 1, 'normal', XC_32);
  assert.ok(r.errors.some((e) => new RegExp(`node ${r.node} ".*#dark`).test(e) || /lays #dark/.test(e)), `no dark refusal: ${r.errors.slice(0, 3).join(' | ')}`);
});

test("3-2's dark C beat ('Cg1&>:#dark:&ocelot*2'): laid from the ocelot's ground in the dark, both ocelots on its sockets on Normal (planted red: no dark ends)", () => {
  const CG = CODE_32_DARK.split(' ').indexOf('Cg1&>:#dark:&ocelot*2');
  const DARK_IDS = new Set(W3_LEVEL.filter((q) => q.content === 'ground' && q.sockets.some((k) => k.id === 'darkFrom')).map((q) => q.id));
  assert.equal(DARK_IDS.size, 2);
  for (const seed of SEEDS) for (const d of BOTH) {
    const r = roll('3-2', CODE_32_DARK, W3_LEVEL, seed, d, CG);
    assert.deepEqual(r.errors.filter((e) => e.includes(`node ${r.node} "`)), [], `seed ${seed} ${d}: C laid ${r.secs.join(', ')}`);
    assert.ok(r.secs.some((t) => DARK_IDS.has(t)) && r.secs.every((t) => LEVEL_IDS.has(t)), `seed ${seed} ${d}: C laid ${r.secs.join(', ')}`);
    if (d === 'normal') assert.equal(r.onSockets, 2, `seed ${seed} ${d}`);
  }
  const unlit = W3_LEVEL.map((s) => ({ ...s, sockets: s.sockets.filter((q) => q.id !== 'darkFrom' && q.id !== 'darkTo'),
    // (a root's glowworm patches are lights of its dark: with the dark taken off they go too, or the root throws by name, dark.ts)
    pieces: s.pieces.map((x) => (x.place.kind === 'root' ? { ...x, place: { ...x.place, patches: [] } } : x)) }));
  const r = roll('3-2', CODE_32_DARK, unlit, 1, 'normal', CG);
  assert.ok(r.errors.some((e) => new RegExp(`node ${r.node} ".*#dark`).test(e) || /lays #dark/.test(e)), `no dark refusal: ${r.errors.slice(0, 3).join(' | ')}`);
});

/** the old rolled 3-3's purge count (its plan row before DIRECT-33G) */
const OLD_PURGE_33 = 16;
/** 3-3's trimmed code as the audit rolls it (KIT-W3b codes-trim-rolled.txt): a PURGE (targetCount 16) whose ground nodes name their threat */
const CODE_33 = 'A Tl1&<:&ocelot*1 Pf1> Pg1&<:&ocelot*1 Xl1&>:&ocelot*2 R Pc1^< Wg1&>:&ocelot*1 R Pf1< Cg1&>:&ocelot*2 R Sl1&<:&ocelot*3 E';
/** a node's token in the code names its threat count (nodeAsks.ts dials.threat: ':&kind*n') */
const DIALLED = /:&[a-z]*\*\d/;
/** one roll (the audit's wide pool, as roll() lays it): the purge's top-up animals ('topup' fills) by node, and every dialled node's
 *  animals against its count ('over': how many past the count its code names, summed over the stage) */
function topUps(stage: string, code: string, seed: number, d: (typeof BOTH)[number]): { over: number; undialled: number; lines: string[]; laid: number; lay: number; short: string[] } | null {
  // (3-3 is now the direct level direct/level33.ts and its plan row 'stealth' (DIRECT-33G, the lead's ruling 12-06). These tests keep the
  //  OLD rolled 3-3's purge tested, so its config is given here with its old objective, explicitly: purge, 16 (the plan row's count before
  //  the change, CHECKED: the first bot run on the new level read "goal 0 / need 16"). They go when the rolled 3-3 is deleted)
  const found = generateAllLevels().find((c) => c.id === stage && !c.secret)!;
  const config = stage === '3-3' ? { ...found, objectiveType: 'purge' as const, targetCount: OLD_PURGE_33 } : found;
  const out = new Set<string>();
  for (let tries = 0; tries < 60; tries++) {
    try {
      const k = rollKit(stage, code, W3_LEVEL);
      k.manifest.sections = k.manifest.sections.filter((q) => !out.has(q.id));
      // (rollKit's one graph is a stealth graph; a purge's budget draws only its own archetype's: the code is given the stage's)
      const G = k.manifest.graphs!;
      k.manifest.graphs = { ...G, list: G.list.map((q) => ({ ...q, archetype: planBudget(config, k.manifest, d).archetype })) };
      const st = buildGen2Stage({ config, kit: k, seed, difficulty: d });
      const g = (st as unknown as Built).gen2;
      // (a node's asks are its token in the CODE, by place (roll(): one laid node per token); the laid token carries no dials)
      const asked = code.split(' ');
      assert.equal(g.nodes.length, asked.length, 'one laid node per token of the code');
      const tokenOf = new Map(g.graph.nodes.map((n, i) => [n.id, asked[i]] as const));
      const nodeOf = new Map(g.sections.map((q) => [q.uid, q.node]));
      const inNode = new Map<string, number>();
      let undialled = 0;
      for (const f of g.fills) {
        if (f.role !== 'enemy') continue;
        const tok = tokenOf.get(nodeOf.get(f.section) ?? '') ?? '';
        if (DIALLED.test(tok)) inNode.set(tok, (inNode.get(tok) ?? 0) + 1);
        else if (f.socket === 'topup') undialled++;
      }
      let over = 0;
      const lines: string[] = [];
      // (a dialled node that lays SHORT of its dial: named for the kit lane, R-165.593; not the top-up's to fill, R-165.527)
      const short: string[] = [];
      for (const tok of asked.filter((t) => DIALLED.test(t))) {
        const n = inNode.get(tok) ?? 0;
        const count = [...tok.matchAll(/:&[a-z]*\*(\d+)/g)].reduce((a, m) => a + Number(m[1]), 0);
        if (n > count) { over += n - count; lines.push(`${tok}: laid ${n}`); }
        if (n < count) short.push(`${tok}: laid ${n}`);
      }
      // (every animal the stage stands, against the purge's lay count: budget.quota.lay, Normal the goal + 2, Easy round(0.6 x goal) + 2)
      return { over, undialled, lines, laid: st.enemies.length, lay: st.gen2.budget.quota.lay, short };
    } catch (e) {
      const m = String((e as Error).message);
      const w = /^gen2 section (w[12]-\S+?):? |section (w[12]-\S+) is \d+ px wide, wider than the tower/.exec(m);
      if (!w) return null;
      out.add(w[1] ?? w[2]);
    }
  }
  return null;
}

test("the purge's exact count (the lead's ruling, ENG-LURE-c): every animal 3-3 stands == its lay count (18 Normal, 12 Easy), 3 seeds x both settings; the top-up spends exactly what the dialled nodes left, never in a dialled node (planted RED before the fix: 17-19 on Normal)", () => {
  let built = 0;
  const bad: string[] = [], short: string[] = [];
  for (const seed of SEEDS) for (const d of BOTH) {
    const r = topUps('3-3', CODE_33, seed, d);
    if (!r) continue;
    built++;
    assert.equal(r.over, 0, `seed ${seed} ${d}: dialled nodes laid past their count (${r.lines.join(', ')})`);
    if (r.laid !== r.lay) bad.push(`seed ${seed} ${d}: laid ${r.laid} of ${r.lay}`);
    for (const l of r.short) short.push(`seed ${seed} ${d}: ${l}`);
  }
  console.log(`3-3 dialled nodes short of their dial (the kit lane's, R-165.593): ${short.join('; ') || 'none'}`);
  assert.equal(built, SEEDS.length * 2, `3-3 rolled ${built} of ${SEEDS.length * 2}`);
  assert.deepEqual(bad, [], 'every animal laid == the purge lay count');
});

test("R-165.527: a purge's top-up never lays a node past the threat count its code names; an undialled node still takes the top-up (planted RED before the fix: seed 1 Normal laid 5 top-up animals in dialled nodes)", () => {
  let built = 0, undialled = 0;
  for (const seed of SEEDS) for (const d of BOTH) {
    const r = topUps('3-3', CODE_33, seed, d);
    if (!r) continue;
    built++;
    undialled += r.undialled;
    assert.equal(r.over, 0, `seed ${seed} ${d}: dialled nodes laid past their count (${r.lines.join(', ')})`);
  }
  assert.ok(built >= 4, `3-3 rolled ${built} of ${SEEDS.length * 2}`);
  assert.ok(undialled > 0, `an undialled node still takes the purge's top-up (${undialled} over ${built} rolls)`);
});
