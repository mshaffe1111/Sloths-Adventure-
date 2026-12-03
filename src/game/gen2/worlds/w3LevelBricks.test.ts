/**
 * w3LevelBricks.test — World 3's shared level bricks (KIT-W3-BRICKS, R-165.629 bounce, R-165.630 rising and falling climbs), each laid
 * by the real lay (pipeline.ts layLocal) and judged by what it lays, not by its labels:
 *   - every brick is in W3_LEVEL, lit and dark (the dark twin carries the glowworm's darkFrom), with a find socket and an ocelot socket on
 *     a floor the ocelot can prowl;
 *   - the bounce: World 3's cap stands on the floor before the lip; the lip stands LIP over that floor, past the double's rise (so the
 *     cap is the way) and inside the bounce's own reach (200-225 px, types.ts `block`); every other step is plain;
 *   - the rising climb leaves higher, inside the level swing (110 px), and its exit stands past a plain jump's rise over the vine's floor
 *     (the vine is the way); the falling climb leaves lower, inside the corridor's 60 px under the ground, down a vine as tall as its drop.
 * PLANTED RED: each rule is run on a broken copy (a lip a jump reaches, a rise that falls, a fall past the corridor, a brick with no find)
 * and must refuse it by name.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layLocal, planBudget } from '../pipeline.ts';
import { JUMP_RISE, DOUBLE_RISE } from '../../physics.ts';
import { generateAllLevels } from '../../worldsData.ts';
import type { SectionTemplate } from '../types.ts';
import { W3_LEVEL, W3_LEVEL_STAGES, w3World } from './w3.ts';
import { FALL, LIP, RISE, STEP, VINE_H, w3LevelBricks } from './w3LevelBricks.ts';

const BRICKS = w3LevelBricks(W3_LEVEL_STAGES);
const LEVEL_SWING = 110;
/** a level stage's corridor under the ground (w3.ts corridor bottom G + 60) */
const UNDER = 60;

/** what one lay of `s` puts down: each piece's box by key, and the exit's height over the entry's */
function laid(s: SectionTemplate, k: number) {
  const cfg = generateAllLevels().find((c) => c.id === '3-6')!;
  const budget = planBudget(cfg as never, w3World().manifest, 'normal');
  let n = 1 + k * 7919;
  const rng = () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
  const L = layLocal(s, budget, rng as never, false) as unknown as { pieces?: Array<{ key: string; x: number; y: number; w: number; h?: number }>; exit: { y: number }; entry?: { y: number } };
  return L;
}

/** the rules one brick breaks (empty: none), on what its lay puts down */
function breaks(s: SectionTemplate): string[] {
  const out: string[] = [];
  if (!s.sockets.some((q) => q.role === 'find')) out.push(`${s.id}: no find socket`);
  const foes = s.sockets.filter((q) => q.role === 'enemy');
  if (!foes.length || !foes.every((q) => q.allow?.length === 1 && q.allow[0] === 'ocelot')) out.push(`${s.id}: no ocelot socket`);
  const walks = s.pieces.filter((p) => p.place.kind === 'walk').map((p) => ({ key: p.key, dy: Number(p.place.kind === 'walk' ? p.place.dy : 0), p }));
  const vines = s.pieces.filter((p) => p.place.kind === 'climb');
  const net = s.pieces.reduce((y, p) => y + (p.place.kind === 'walk' ? Number(p.place.dy ?? 0) : p.place.kind === 'over' ? -Number(vines.find((v) => v.key === (p.place as { on: string }).on)?.place.kind === 'climb' ? (vines.find((v) => v.key === (p.place as { on: string }).on)!.place as { h: number }).h : 0) : 0), 0);
  if (net !== s.exitDy) out.push(`${s.id}: lays its exit at ${net}, says ${s.exitDy}`);
  if (s.content === 'bounce') {
    const cap = s.pieces.find((p) => p.shape === 'bouncy');
    const lip = s.pieces.find((p) => p.block === 'bounce');
    if (!cap || !lip || lip.from !== cap.key) out.push(`${s.id}: no lip reached from its cap`);
    else {
      const rise = -Number(lip.place.kind === 'walk' ? lip.place.dy : 0);
      if (!(rise > DOUBLE_RISE && rise >= 200 && rise <= 225)) out.push(`${s.id}: lip ${rise} px, not past the double (${Math.round(DOUBLE_RISE)}) inside the bounce (200-225)`);
      if ((cap.place as { on: string }).on !== (lip.place as { after: string }).after) out.push(`${s.id}: the cap is not on the lip's floor`);
    }
    for (const w of walks) if (w.p !== lip && !(Math.abs(w.dy) <= 60 || (w.dy > 0 && w.dy <= LIP && (w.p.place as { after: string }).after === lip?.key))) out.push(`${s.id}: ${w.key} step ${w.dy}`);
    if (s.exitDy !== 0) out.push(`${s.id}: a bounce brick leaves level`);
  } else if (s.content === 'climb') {
    if (!vines.length) out.push(`${s.id}: no vine`);
    const floorOf = (k: string) => s.pieces.find((p) => p.key === k)!;
    if (s.id.includes('rise')) {
      if (!(s.exitDy < 0 && -s.exitDy <= LEVEL_SWING)) out.push(`${s.id}: rises ${-s.exitDy}, not inside the level swing`);
      // (the exit stands past a plain jump over the vine's floor: the vine is the way)
      const v = vines[0];
      const foot = v && floorOf((v.place as { on: string }).on);
      const footY = foot ? walks.filter((w) => s.pieces.indexOf(w.p) <= s.pieces.indexOf(foot)).reduce((y, w) => y + w.dy, 0) : 0;
      if (!(footY - s.exitDy > JUMP_RISE)) out.push(`${s.id}: its exit ${footY - s.exitDy} px over the vine's floor, a plain jump reaches it`);
    } else {
      if (!(s.exitDy > 0 && s.exitDy <= UNDER)) out.push(`${s.id}: falls ${s.exitDy}, not inside the corridor's ${UNDER} px`);
      // (the first walk is the drop, a vine as tall as it on the floor it drops to)
      const drop = walks[0];
      const down = vines.find((v) => (v.place as { on: string }).on === drop?.key && Number((v.place as { h: number }).h) === drop.dy);
      if (!down) out.push(`${s.id}: its drop has no vine down it`);
      for (const w of walks.slice(1)) if (Math.abs(w.dy) > 60) out.push(`${s.id}: ${w.key} step ${w.dy}`);
    }
  } else out.push(`${s.id}: kind ${s.content}`);
  return out;
}

test("World 3's shared level bricks: lit and dark, each in W3_LEVEL, each with a find and an ocelot", () => {
  assert.equal(BRICKS.length, 12);
  const ids = new Set(W3_LEVEL.map((q) => q.id));
  for (const s of BRICKS) assert.ok(ids.has(s.id), `${s.id} in W3_LEVEL`);
  for (const s of BRICKS.filter((q) => !q.id.endsWith('-dark'))) {
    const d = BRICKS.find((q) => q.id === `${s.id}-dark`);
    assert.ok(d && d.sockets.some((q) => q.id === 'darkFrom'), `${s.id}: its dark twin lays the dark`);
  }
  assert.deepEqual([...new Set(BRICKS.map((q) => q.content))].sort(), ['bounce', 'climb']);
  assert.deepEqual(BRICKS.filter((q) => q.content === 'climb').map((q) => Math.sign(q.exitDy)).sort(), [-1, -1, -1, -1, 1, 1, 1, 1]);
});

test('each brick keeps its rules (the bounce is fair, the rise and the fall are the vine\'s), on its declared pieces', () => {
  for (const s of BRICKS) assert.deepEqual(breaks(s), [], s.id);
  assert.equal(LIP, 200); assert.equal(RISE, -(VINE_H - 2 * STEP)); assert.equal(FALL, STEP);
});

test('each brick lays where it says: the real lay leaves at its exitDy on three rolls', () => {
  for (const s of BRICKS) for (const k of [0, 1, 2]) {
    const L = laid(s, k);
    assert.ok(Math.abs(L.exit.y - s.exitDy) <= 1, `${s.id} roll ${k}: lays its exit at ${L.exit.y}, says ${s.exitDy}`);
  }
});

test('PLANTED RED: a broken brick is refused by name', () => {
  const [up, , riser, , faller] = BRICKS;
  const lowLip = { ...up, pieces: up.pieces.map((p) => (p.block === 'bounce' ? { ...p, place: { ...p.place, dy: -100 } } : p)) } as SectionTemplate;
  assert.ok(breaks(lowLip).some((e) => /lip 100 px/.test(e)), 'a lip a jump reaches');
  assert.ok(breaks({ ...riser, exitDy: 40 }).some((e) => /rises -40/.test(e)), 'a rise that falls');
  assert.ok(breaks({ ...faller, exitDy: 120 }).some((e) => /falls 120/.test(e)), 'a fall past the corridor');
  assert.ok(breaks({ ...up, sockets: up.sockets.filter((q) => q.role !== 'find') }).some((e) => /no find socket/.test(e)), 'a brick with no find');
  assert.ok(breaks({ ...up, sockets: up.sockets.filter((q) => q.role !== 'enemy') }).some((e) => /no ocelot socket/.test(e)), 'a brick with no ocelot');
});
