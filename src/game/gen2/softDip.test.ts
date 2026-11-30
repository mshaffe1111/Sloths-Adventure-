// A SOFT DIP READS SOFT (R-165.609, ENG-FLAG-c): a node's hazard ask (`:#soft`, `:#hurt`; nodeAsks.ts hazardMiss) reads each fall on the
// route by what it ENDS in, the way the drops' look verdict does (verdicts.ts dropVerdicts): a life is its cause (water, void), a heart
// is 'hurt' (a hurt floor: World 1's thorn bed, World 3's beds on Normal), and every end that costs nothing (a put-back, a floor below to
// land on, a climb out) is 'soft'. Before, only a put-back read soft, so in a soft-pit world (manifest `pit: 'soft'` + `pitDepth`: a
// floor under each gap) every dip read 'hurt': 3-1's T refused '#soft: laid hurt' 16 of 16, and a `:#hurt` ask passed over a dip that
// hurts nobody. Proven on the legs fixture (toyTower's soft-pit world) on the pipeline's own path, every seed, both settings.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { buildGen2Stage } from './pipeline.ts';
import { towerCfg } from './toyTower.ts';
import { legsKit } from './toyLegs.ts';
import { fallHazard } from './verdicts.ts';
import { buildStage } from '../../../tools/engine/libstage.ts';
import type { Drop } from './verdicts.types.ts';
import type { WorldKit } from './types.ts';

const STAGE = '5-95';
const CFG = towerCfg(STAGE, 'sprint');
const SEEDS = 40;
const code = (ask: string) => `A P:${ask} /D D_ P D_ /R M R /U U^ C U^ /R X R S E`;
const roll = (ask: string, seed: number, easy: boolean) => buildGen2Stage({ config: CFG, kit: legsKit(STAGE, code(ask)), seed, difficulty: easy ? 'easy' : 'normal' });
const hazardLines = (st: ReturnType<typeof roll>) => st.gen2.errors.filter((e) => /hazard #/.test(e));
/** the ends of the falls on n2's route (a hole under the route is the earth's, never the node's: DropSite) */
const n2Ends = (st: ReturnType<typeof roll>) => {
  const secs = st.gen2.sections.filter((q) => q.node === 'n2');
  const x0 = Math.min(...secs.map((q) => q.x0)), x1 = Math.max(...secs.map((q) => q.x1));
  return (st.gen2.drops ?? []).filter((d) => !d.site && d.x0 < x1 && d.x1 > x0).map((d) => d.ends.kind);
};

test("a soft dip in a soft-pit world reads soft: ':#soft' over a pit hop with a floor under it is laid, on 40 seeds x both settings", () => {
  let laid = 0;
  for (let s = 1; s <= SEEDS; s++) for (const easy of [false, true]) {
    const st = roll('#soft', s, easy);
    const at = `seed ${s}${easy ? ' Easy' : ''}`;
    const ends = n2Ends(st);
    assert.ok(ends.length && ends.every((k) => k === 'floor'), `${at}: n2's falls are dips onto a floor (${ends.join(', ')})`);
    assert.deepEqual(hazardLines(st), [], `${at}: no hazard miss named`);
    laid++;
  }
  assert.equal(laid, SEEDS * 2);
});

test("a dip that costs nothing is not a hurt: ':#hurt' over the same floor dip is refused by name ('laid soft'), on 40 seeds x both settings", () => {
  for (let s = 1; s <= SEEDS; s++) for (const easy of [false, true]) {
    assert.match(hazardLines(roll('#hurt', s, easy)).join('\n'), /node n2 "[^"]*": hazard #hurt: laid soft/, `seed ${s}${easy ? ' Easy' : ''}`);
  }
});

test('every end reads as the verdicts read it: a life its cause, a heart (a hurt floor, a thorn bed) hurt, every end that costs nothing soft', () => {
  const at = { x0: 100, x1: 300, lipY: 700 };
  const d = (ends: Drop['ends']): Drop => ({ ...at, ends, look: 'ground' }) as Drop;
  assert.equal(fallHazard(d({ kind: 'heart', to: 'take-off' })), 'hurt');
  assert.equal(fallHazard(d({ kind: 'life', cause: 'water' })), 'water');
  assert.equal(fallHazard(d({ kind: 'life', cause: 'void' })), 'void');
  assert.equal(fallHazard(d({ kind: 'putback', to: 'take-off' })), 'soft');
  assert.equal(fallHazard(d({ kind: 'putback', to: 'last-still-ground' })), 'soft');
  assert.equal(fallHazard(d({ kind: 'floor', y: 820 })), 'soft');
  assert.equal(fallHazard(d({ kind: 'climb-out', y: 820 })), 'soft');
});

/** the legs fixture with every pit place marked `hurt` and a hurt-floor row: the thorn bed any world lays (a hurt place + the manifest's
 *  `hurtFloor`, hurtFloor.test.ts), the way World 3's beds are laid (R-165.604 (a)); clearStart 0, so n2's pits are beds too */
const BED = { lesson: 'jump', art: 'toy-thorn', depth: [120, 130] as [number, number], clearStart: 0 };
const bedKit = (ask: string): WorldKit => {
  const k = legsKit(STAGE, code(ask));
  const sections = k.manifest.sections.map((s) => ({ ...s, pieces: s.pieces.map((p) => (p.place.kind === 'pit' ? { ...p, place: { ...p.place, hurt: true } } : p)) }));
  return { ...k, manifest: { ...k.manifest, sections, hurtFloor: BED } } as WorldKit;
};

test("a thorn bed still reads hurt: ':#hurt' over a node that lays a hurt floor is laid, on 40 seeds x both settings", () => {
  for (let s = 1; s <= SEEDS; s++) for (const easy of [false, true]) {
    const st = buildGen2Stage({ config: CFG, kit: bedKit('#hurt'), seed: s, difficulty: easy ? 'easy' : 'normal' });
    const at = `seed ${s}${easy ? ' Easy' : ''}`;
    const ends = n2Ends(st);
    assert.ok(ends.includes('heart'), `${at}: n2 lays a hurt floor (${ends.join(', ')})`);
    assert.deepEqual(hazardLines(st), [], `${at}: no hazard miss named`);
  }
});

test("World 1's hurt pits still read hurt: on the real 1-2 (its thorn hollows) every heart fall reads hurt and every dip soft, seeds 1-2 x both settings", () => {
  for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
    const drops = (buildStage('1-2', seed, d).gen2.drops ?? []) as Drop[];
    const hearts = drops.filter((q) => q.ends.kind === 'heart');
    assert.ok(hearts.length > 0, `1-2 seed ${seed} ${d}: no thorn hollow laid`);
    for (const q of hearts) assert.equal(fallHazard(q), 'hurt', `1-2 seed ${seed} ${d}: the hollow at x ${q.x0} reads ${fallHazard(q)}`);
    for (const q of drops.filter((x) => x.ends.kind === 'floor')) assert.equal(fallHazard(q), 'soft', `1-2 seed ${seed} ${d}: the dip at x ${q.x0}`);
  }
});
