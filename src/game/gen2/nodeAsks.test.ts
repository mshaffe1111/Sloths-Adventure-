// The designer's asks (nodeAsks.ts, NODES.md §8.9, R-165.198): every mark and dial a node's code writes is LAID or the roll FAILS BY
// NAME, never dropped. Planted: each element asked and not laid is named; each element laid passes; no graph written before the long
// form asks anything, so nothing shipped moves.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { askMisses, asksOf, ELEMENTS, hazardMiss, hazardRegistry, sectionLays, type LaidNode, type NodeAsks } from './nodeAsks.ts';
import { JOB_OF, parseCode } from './nodeCode.ts';
import { legMarks } from './legs.ts';
import { buildGen2Stage } from './pipeline.ts';
import { SPRINT_CODES } from './graphs.ts';
import { ARC_12 } from './worlds/w1Arc12.ts';
import { ARC_CODE, towerCfg } from './toyTower.ts';
import { DOWN_CODE, MIXED_CODE, mixKit, UP_CODE } from './toyLegs.ts';
import { w1World } from './worlds/w1.ts';
import { readFileSync } from 'node:fs';

const asksOfCode = (code: string) => parseCode(legMarks(code).code).map((t) => asksOf(t, JOB_OF[t.job]));
const ask = (token: string): NodeAsks => asksOf(parseCode(token)[0], JOB_OF[parseCode(token)[0].job])!;
const node = (over: Partial<LaidNode> = {}): LaidNode => ({ id: 'n2', token: 'P', sections: [{ content: 'ground', double: false, dy: 0 }], enemies: [], finds: [], pickups: 0, ...over });
const CAST = [{ id: 'spider' }, { id: 'snake-asleep', tags: ['sleeper'] }];

test('node asks: no graph written before the long form asks anything (every shipped and fixture graph lays as it did)', () => {
  const codes = [...Object.values(SPRINT_CODES), ...Object.values(ARC_12), ARC_CODE, MIXED_CODE, UP_CODE, DOWN_CODE, ...(w1World().manifest.graphs?.list ?? []).map((g) => g.code)];
  for (const code of codes) assert.deepEqual(asksOfCode(code).filter(Boolean), [], code);
  // (a mark the job implies is no ask: a climb's ^, a descent's _)
  assert.equal(asksOf(parseCode('U^')[0], 'climb'), undefined);
  assert.equal(asksOf(parseCode('D_')[0], 'descent'), undefined);
  assert.deepEqual(ask('Pg2^+&&>:7'), { content: 'g', move: '2', shape: '^', find: true, creatures: true, formation: true, tempo: '>', dials: { rating: 7 } });
});

test('node asks (planted): each element asked and not laid is named; laid, it passes', () => {
  const m = (a: string, n: Partial<LaidNode> = {}, easy = false) => askMisses(ask(a), node(n), CAST, easy).join('; ');
  // content: every section the type, an untyped one too is a miss; a building block with no emitter here is Later, named
  assert.equal(m('Pg'), '');
  assert.match(m('Pf'), /content 'f' \(floating\): 1 of 1 sections are ground/);
  assert.match(m('Pg', { sections: [{ double: false, dy: 0 }] }), /1 of 1 sections are untyped/);
  for (const l of ['s', 'v', 't', 'x']) assert.match(m(`P${l}`), new RegExp(`content '${l}' .*Later`));
  // p (beat) is laid now, checked by its clock (G1, lead's ruling A): a 'p' node with no piece on a clock is named; with one it passes
  assert.match(m('Pp'), /content 'p' \(beat\): no piece on a clock laid/);
  assert.equal(m('Pp', { clocked: 1 }), '');
  // move, shape
  assert.match(m('Pg2'), /move 2 \(the double\): no section there asks for it/);
  assert.equal(m('Pg2', { sections: [{ content: 'ground', double: true, dy: 0 }] }), '');
  assert.match(m('Pg1', { sections: [{ content: 'ground', double: true, dy: 0 }] }), /move 1 \(plain jumps\)/);
  assert.match(m('P^'), /shape \^ \(rising\): its sections rise 0 px/);
  assert.equal(m('P^', { sections: [{ content: 'ground', double: false, dy: -90 }] }), '');
  assert.match(m('P_', { sections: [{ content: 'ground', double: false, dy: -90 }] }), /shape _ \(falling\)/);
  // find, creatures, formation
  assert.match(m('P+'), /find \(\+\): no find laid/);
  assert.equal(m('P+:+seed', { finds: ['seed'] }), '');
  assert.match(m('P&'), /creatures \(&\): no creature laid/);
  assert.match(m('P&&', { enemies: [{ kind: 'spider', asleep: false }] }), /formation \(&&\): 1 creature laid/);
  // threat: the count exactly on Normal, at most and at least one on Easy; only the kinds named; asleep where the world lays it so
  assert.match(m('P&:&spider*2', { enemies: [{ kind: 'spider', asleep: false }] }), /threat spider\*2: laid 1/);
  assert.equal(m('P&:&spider*2', { enemies: [{ kind: 'spider', asleep: false }] }, true), '');
  assert.match(m('P&:&spider', { enemies: [] }, true), /threat spider\*1: laid 0 on Easy/);
  assert.match(m('P&:&dragon'), /threat dragon: no creature of that id/);
  assert.match(m('P&:&spider', { enemies: [{ kind: 'spider', asleep: false }, { kind: 'snake-asleep', asleep: true }] }), /also laid snake-asleep/);
  assert.match(m('P&:&spider*1z', { enemies: [{ kind: 'spider', asleep: false }] }), /threat spider asleep: this world lays it awake/);
  assert.match(m('P&:&snake-asleep*1!', { enemies: [{ kind: 'snake-asleep', asleep: true }] }), /threat snake-asleep awake/);
  // reward, and the Later dials: always named
  assert.match(m('P+:+seed', { finds: ['mark'] }), /reward \+seed: laid mark/);
  assert.match(m('P:$8', { pickups: 6 }), /reward \$8: laid 6 pickups/);
  assert.equal(m('P:$3', { pickups: 3 }), '');
  assert.match(m('P:t0.9'), /beat t0.9: Later/);
  assert.match(m('P:p5'), /points p5: Later/);
  // hazard: an id or clock the world's registry does not hold is refused by name (ENG-ASKS; the toy rolls: hazardAsks.test.ts)
  const reg = hazardRegistry([{ id: 'dark', zone: 'dark', props: ['darkFrom'], clocks: { puff: { zone: 'spore', zones: ['spore'] } } }, { id: 'soft', clocks: { moon: { zone: 'moon', zones: ['moon'] } } }]);
  const hz = (c: string, zones: Array<{ x0: number; x1: number; kind: string }> = [], falls: Array<{ x0: number; x1: number; kind: string }> = []) =>
    hazardMiss(ask(c), 'n2', c, [100, 400], falls, reg, zones).join();
  assert.match(hazardMiss(ask('P:#pods@beat'), 'n2', 'P', [100, 400], []).join(), /hazard #pods@beat: #pods is not a registered hazard/);
  assert.match(hazardMiss(ask('P:#lava'), 'n2', 'P', [100, 400], []).join(), /hazard #lava: #lava is not a registered hazard/);
  assert.match(hz('P:#dark@doze'), /@doze is not a clock #dark runs on/);
  assert.match(hz('P:#water@moon'), /@moon is not a clock #water runs on/);
  assert.equal(hz('P:#dark', [{ x0: 300, x1: 900, kind: 'dark' }]), '');
  assert.match(hz('P:#dark', [{ x0: 500, x1: 900, kind: 'dark' }]), /hazard #dark: no dark zone in its span$/);
  assert.match(hz('P:#dark@puff', [{ x0: 300, x1: 900, kind: 'dark' }]), /hazard #dark@puff: no spore zone in its span \(laid dark\)/);
  assert.equal(hz('P:#dark@puff', [{ x0: 300, x1: 900, kind: 'dark' }, { x0: 150, x1: 200, kind: 'spore' }]), '');
  assert.equal(hz('P:#soft@moon', [{ x0: 150, x1: 200, kind: 'moon' }], [{ x0: 200, x1: 300, kind: 'soft' }]), '');
  assert.match(hz('P:#soft@moon', [], [{ x0: 200, x1: 300, kind: 'soft' }]), /hazard #soft@moon: no moon zone in its span/);
  assert.match(hazardMiss(ask('P:#dark'), 'n2', 'P', [100, 400], [], reg, [], [{ sockets: [] }]).join(), /no section in the pool lays #dark/);
  assert.equal(sectionLays({ sockets: [{ role: 'prop', allow: ['darkFrom'] }] }, { props: ['darkFrom'] }), true);
  assert.equal(sectionLays({ zones: [{ kind: 'spore' }], sockets: [] }, { zones: ['spore'] }), true);
  assert.equal(sectionLays({ sockets: [{ role: 'pickup', allow: ['darkFrom'] }] }, { props: ['darkFrom'] }), false);
  // hazard: a fall of that kind under the node's span
  assert.deepEqual(hazardMiss(ask('P:#water'), 'n2', 'P', [100, 400], [{ x0: 200, x1: 300, kind: 'water' }]), []);
  assert.match(hazardMiss(ask('P:#hurt'), 'n2', 'P', [100, 400], [{ x0: 200, x1: 300, kind: 'water' }]).join(), /hazard #hurt: laid water/);
  assert.match(hazardMiss(ask('P:#void'), 'n2', 'P', [100, 400], []).join(), /no fall in its span/);
});

const ID = '5-95';
const build = (code: string, seed = 1) => buildGen2Stage({ config: towerCfg(ID, 'sprint'), kit: mixKit(ID, code), seed, difficulty: 'normal' });
const asksIn = (code: string) => build(code).gen2.errors.filter((e) => e.startsWith('ask: '));

test('node asks: on a built roll, a threat is laid on the node and a Later element fails the roll by name', () => {
  // (the toy cast's spider on a run node: laid on its creature brick, nothing named)
  const st = build('A P Cg&:&spider*1 R S E');
  assert.deepEqual(st.gen2.errors.filter((e) => e.startsWith('ask: ')), []);
  const n = st.gen2.graph.nodes.find((q) => q.asked)!;
  assert.deepEqual(n.dials?.threat, [{ kind: 'spider', count: 1 }]);
  const span = st.gen2.sections.filter((q) => q.node === n.id);
  assert.equal(st.enemies.filter((e) => span.some((q) => e.x >= q.x0 && e.x <= q.x1)).length, 1);
  assert.match(asksIn('A P Cg:t0.9 R S E').join(), /ask: node n3 "Cg1.?.?": beat t0.9: Later/);
  assert.match(asksIn('A P Cs R S E').join(), /content 's' \(swing\): Later/);
});

test('node asks (planted): an ask the brief would drop, and marks inside a fork road, fail by name before the lay', () => {
  // (the toy brief ends quiet: the rest before the exit goes, and with it a rest that asks for pickups)
  assert.throws(() => build('A P M X R S R:$3 E'), /the brief drops node 7 \(rest\), which asks/);
  assert.doesNotThrow(() => build('A P F[P^+|P] R S E'));
  assert.throws(() => build('A P F[P^+|Pg] R S E'), /a fork's roads are laid as one two-road section; marks inside a road are not laid yet/);
  assert.throws(() => build('A P R ?[M|P] R S E'), /is a pick node, which is not laid yet/);
});

test("node asks: NODE-KEY.html's cards show each element's status from ELEMENTS (one source)", () => {
  const html = readFileSync(new URL('../../../reference/engine/NODE-KEY.html', import.meta.url), 'utf8');
  const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // (tools/engine/nodekey.ts writes them; a card out of step with the table fails here)
  for (const e of ELEMENTS) assert.ok(html.includes(`data-element="${esc(e.element)}" data-status="${e.status}"`), `NODE-KEY.html has no card for "${e.element}" at status ${e.status}: run tools/engine/nodekey.ts`);
});

test('node asks (planted, VARIETY): a shape that ONE type of the node\'s job lays is dealt that type, and its sections go the asked way', () => {
  // (the legs kit: a practise or a test rises or falls only in its ground sections. Dealt at random, the neighbour took ground and the
  // node a level floating section, or the bag drew a level section past the x20 weight: 14 of 16 seeds named the miss)
  const named = [1, 2, 3, 4, 5, 6, 7, 8].filter((s) => build('A P P^ R X_ R S E', s).gen2.errors.some((e) => /: shape /.test(e)));
  assert.deepEqual(named, [], `seeds whose shape ask is named: ${named}`);
  // (the node's type is the one that lays the shape)
  const st = build('A P P^ R X_ R S E', 3);
  for (const n of st.gen2.graph.nodes.filter((q) => q.asked?.shape)) assert.equal(n.content, 'ground', `${n.id} asks ${n.asked!.shape}`);
});

test('node asks (planted, VARIETY): where no section of the node\'s type goes the asked way, none that goes against it is drawn while a level one fits', () => {
  // (the legs kit's combine at the ground: falling would leave the corridor, so '_' cannot be laid there and is named; but its slots
  // never climb back up either: down, level, up was a net 0 that hid the fall the first slot made)
  for (const s of [1, 2, 3, 4]) {
    const st = build('A P C_ R X R S E', s);
    const n = st.gen2.graph.nodes.find((q) => q.asked?.shape === '_')!;
    const T = mixKit(ID, 'A P C_ R X R S E').manifest.sections;
    const rose = st.gen2.sections.filter((q) => q.node === n.id && (T.find((t) => t.id === q.template)?.exitDy ?? 0) < 0);
    assert.deepEqual(rose.map((q) => q.template), [], `seed ${s}: a section of the '_' node rises`);
  }
});
