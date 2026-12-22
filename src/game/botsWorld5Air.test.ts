/**
 * THE BOTS' JUMPS AND LEAF FROM WORLD 5 ON (ENG-BOTS2, 12-22): what a person sees at a lip, and the bots did not. Bare toys in the real engine,
 * both ways round:
 *   - a bough one plain jump comes up onto, 50 px over his ledge and 75 out, is taken with ONE jump (5-1's first gap: read as a 570 px gap to the
 *     next bank at his height, he doubled right over it; ENG-W5C)
 *   - with the leaf in hand he keeps it shut where his jump comes down on the next footing, and opens it where it does not (5-4; ENG-WATCH3)
 *   - a step down across a gap that walking off does not cross is hopped (5-7; DIRECT-57 and ENG-WATCH3)
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { FirstTimerRun } from '../../tools/inspect/firsttimer.ts';
import type { Platform } from './types.ts';

const Y = 2000, W = 5000, DEEP = 2700;
type Box = readonly [x: number, y: number, w: number, h?: number];
interface Seen { touched: Set<number>; fell: boolean; leaf: number; end: number; /** his first jump, and whether he pressed twice in it */ first: string }
/** from a stand on the first box, the way along the boxes' tops; `world` as the bot reads it */
function run(bot: string, setting: 'normal' | 'easy', seed: number, boxes: readonly Box[], o: { knows: string[]; mirror?: boolean; world?: number }): Seen {
  const mx = (x: number, w = 0) => (o.mirror ? W - x - w : x);
  const plats = boxes.map(([x, y, w, h = 24], i) => ({ id: i + 2, x: mx(x, w), y, width: w, height: h, type: 'solid' }) as Platform);
  const bed = { id: 1, x: 0, y: DEEP, width: W, height: 200, type: 'solid' } as Platform;
  const route = boxes.flatMap(([x, y, w]) => Array.from({ length: Math.ceil(w / 24) }, (_, k) => ({ x: mx(x + 12 + k * 24), y })));
  const r = new FirstTimerRun('1-1', seed, CAST_BOTS[bot][setting]!, { route, cap: 25, rescueAfter: 1000, knows: o.knows });
  r.sim.bare([bed, ...plats], []);
  const st = r.sim.stage as unknown as { config: { worldIndex: number } };
  st.config = { ...st.config, worldIndex: o.world ?? 5 };
  const e = r.sim.e as unknown as { skills: { has(k: string): boolean }; glide?: { on?: boolean } };
  e.skills = Object.assign(new Set<string>([...(e.skills as unknown as Iterable<string>)]), {}) as never;
  if (o.knows.includes('glide')) (e.skills as unknown as Set<string>).add('glide');
  r.sim.stand(mx(boxes[0][0] + boxes[0][2] - 400), boxes[0][1]);
  r.prog.relocate(r.sim.p);
  const seen: Seen = { touched: new Set(), fell: false, leaf: 0, end: 0, first: '' };
  const last = boxes[boxes.length - 1], frame = r.sim.frame.bind(r.sim);
  r.sim.frame = (pad) => {
    frame(pad);
    const p = r.sim.p, x = o.mirror ? W - p.x : p.x;
    if (seen.fell || seen.end > last[0] + 150) return;
    seen.end = Math.max(seen.end, x);
    if (p.y > DEEP - 60) seen.fell = true;
    if (e.glide?.on) seen.leaf++;
    const j = (r as unknown as { jump: { kind: string; pressed2?: boolean } | null }).jump;
    if (j && !p.grounded && x < 1250) seen.first = j.pressed2 ? 'two presses' : seen.first || j.kind;
    if (p.grounded) boxes.forEach((b, i) => { if (Math.abs(p.y - b[1]) < 3 && x > b[0] - 16 && x < b[0] + b[2] + 16) seen.touched.add(i); });
  };
  r.play();
  return seen;
}
const all = (f: (bot: string, s: 'normal' | 'easy', seed: number, mirror: boolean) => string | null) => Object.keys(CAST_BOTS).flatMap((bot) => (['normal', 'easy'] as const).flatMap((s) => (CAST_BOTS[bot][s] ? [1, 2, 3, 4].flatMap((seed) => [false, true].flatMap((m) => { const q = f(bot, s, seed, m); return q ? [`${bot} ${s} ${seed}${m ? ' mirrored' : ''}: ${q}`] : []; })) : [])));

/** the kid and the adult (the tier bots fumble as their testers did: a weak tap, a press after the lip) */
const sure = (q: string) => /^(kid|adult) /.test(q);
const BOUGHS: Box[] = [[0, Y, 1000, 500], [1075, Y - 50, 110], [1255, Y - 100, 107], [1430, Y - 85, 140, 600], [1570, Y - 40, 900, 600]];
test('a bough one plain jump comes up onto is taken with one jump; in Worlds 1 to 4 he reads it as he was calibrated', () => {
  assert.deepEqual(all((b, s, k, m) => { const { first } = run(b, s, k, BOUGHS, { knows: ['double', 'jump'], mirror: m }); return first === 'single' ? null : first; }).filter(sure), []);
  assert.notEqual(run('adult', 'normal', 1, BOUGHS, { knows: ['double', 'jump'], world: 4 }).first, 'single');
});

const HOP: Box[] = [[0, Y, 1000, 500], [1110, Y, 1400, 60]], WIDE: Box[] = [[0, Y, 1000, 500], [1460, Y + 60, 1400, 60]];
test('the leaf in hand: shut where the jump comes down on the next ledge, open over a gap no two jumps cross', () => {
  // (a weak tap that falls short is caught with the leaf, as a person does: so some, never most. All but a few before)
  const with5 = all((b, s, k, m) => (run(b, s, k, HOP, { knows: ['double', 'jump', 'glide'], mirror: m }).leaf ? 'leaf' : null)).length;
  const with4 = all((b, s, k, m) => (run(b, s, k, HOP, { knows: ['double', 'jump', 'glide'], mirror: m, world: 4 }).leaf ? 'leaf' : null)).length;
  console.log(`# the leaf opened on a plain hop in ${with5} runs of 72 (${with4} without the rule)`);
  assert.ok(with5 <= 30 && with5 < with4 - 20, `${with5} of 72, ${with4} without the rule`);
  assert.deepEqual(all((b, s, k, m) => (run(b, s, k, WIDE, { knows: ['double', 'jump', 'glide'], mirror: m }).leaf ? null : 'the leaf never opened')), []);
});

const DOWN: Box[] = [[0, Y, 1000, 34], [1095, Y + 55, 1400, 34]];
test('a step down across a gap that walking off does not cross: he hops it', () => {
  assert.deepEqual(all((b, s, k, m) => { const r = run(b, s, k, DOWN, { knows: ['double', 'jump'], mirror: m }); return r.touched.has(1) && !r.fell ? null : 'fell under it'; }).filter(sure), []);
});

const STEP: Box[] = [[0, Y, 700, 500], [860, Y, 600, 60], [1547, Y, 92], [1800, Y - 30, 1200, 60]];
test('two jumps that flew right over a small step teach him one is enough there (5-3): never over it twice', () => {
  // (he comes to it having missed a wider gap short, so he gives it two)
  const over = all((b, s, k, m) => {
    let n = 0;
    const r = runFrom(b, s, k, STEP, m, () => n++);
    return n > 1 ? `over it ${n} times` : r ? null : 'never past it';
  }).filter(sure);
  assert.deepEqual(over, []);
});
/** put back a step in from the lip of the floor he left, as World 5's falls do; `over` is told each time he fell past the small step's far end */
function runFrom(bot: string, setting: 'normal' | 'easy', seed: number, boxes: readonly Box[], mirror: boolean, over: () => void): boolean {
  const mx = (x: number, w = 0) => (mirror ? W - x - w : x);
  const plats = boxes.map(([x, y, w, h = 24], i) => ({ id: i + 2, x: mx(x, w), y, width: w, height: h, type: 'solid' }) as Platform);
  const route = boxes.flatMap(([x, y, w]) => Array.from({ length: Math.ceil(w / 24) }, (_, k) => ({ x: mx(x + 12 + k * 24), y })));
  const r = new FirstTimerRun('1-1', seed, CAST_BOTS[bot][setting]!, { route, cap: 60, rescueAfter: 1000, knows: ['double', 'jump'] });
  r.sim.bare([{ id: 1, x: 0, y: DEEP, width: W, height: 200, type: 'solid' } as Platform, ...plats], []);
  const st = r.sim.stage as unknown as { config: { worldIndex: number } };
  st.config = { ...st.config, worldIndex: 5 };
  (r as unknown as { shortGap: number }).shortGap = 90;
  r.sim.stand(mx(1000), Y);
  r.prog.relocate(r.sim.p);
  let left = 1, past = false;
  const frame = r.sim.frame.bind(r.sim);
  r.sim.frame = (pad) => {
    frame(pad);
    const p = r.sim.p, x = mirror ? W - p.x : p.x;
    if (p.grounded && p.y < Y + 40) left = Math.max(1, boxes.findIndex((b) => Math.abs(b[1] - p.y) < 3 && x > b[0] - 16 && x < b[0] + b[2] + 16));
    if (left === 3) past = true;
    if (p.y > Y + 230) {
      if (left === 1 && x > boxes[2][0] + boxes[2][2]) over();
      const b = boxes[left];
      Object.assign(p, { x: mx(b[0] + b[2] - Math.min(90, b[2] / 2)), y: b[1], vx: 0, vy: 0, grounded: true, jumpsLeft: 2 });
    }
  };
  r.play();
  return past;
}

const NEXT: Box[] = [[0, Y, 1000, 34], [1095, Y + 55, 120, 34], [1300, Y + 35, 900, 34]];
test('a bough a step down and near, a floor at his height far behind it: one jump, onto the bough (5-7)', () => {
  assert.deepEqual(all((b, s, k, m) => { const { first } = run(b, s, k, NEXT, { knows: ['double', 'jump'], mirror: m }); return first === 'single' ? null : first; }).filter(sure), []);
});

test('out of a pit by its far side: he goes on, never back in for the stair he had picked (5-4, x 5,374)', () => {
  const far = (bot: string, setting: 'normal' | 'easy', world: number): number => {
    const box = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as Platform;
    const near = box(2, 0, Y, 1000, 700), stair = box(3, 1000, Y + 115, 90, 585), pit = box(4, 1090, Y + 230, 410, 470), bank = box(5, 1500, Y, 1500, 700);
    const route = Array.from({ length: 120 }, (_, i) => ({ x: 40 + i * 24, y: Y }));
    const r = new FirstTimerRun('1-1', 1, CAST_BOTS[bot][setting]!, { route, cap: 8, rescueAfter: 1000, knows: ['double', 'jump'] });
    r.sim.bare([near, stair, pit, bank], []);
    const st = r.sim.stage as unknown as { config: { worldIndex: number } };
    st.config = { ...st.config, worldIndex: world };
    r.sim.stand(1530, Y);
    r.prog.relocate(r.sim.p);
    const own = (id: number) => r.sim.platforms.find((q) => q.id === id)!;
    (r as unknown as { climbBack: unknown }).climbBack = { path: [own(4), own(3), own(2)], dir: -1, t: 0 };
    let least = Infinity;
    const frame = r.sim.frame.bind(r.sim);
    r.sim.frame = (pad) => { frame(pad); least = Math.min(least, r.sim.p.x); };
    r.play();
    return least;
  };
  for (const bot of Object.keys(CAST_BOTS)) for (const s of ['normal', 'easy'] as const) if (CAST_BOTS[bot][s]) assert.ok(far(bot, s, 5) > 1490, `${bot} ${s}: back to x ${Math.round(far(bot, s, 5))}`);
  assert.ok(far('middle', 'normal', 4) < 1490, 'in Worlds 1 to 4 the climb back stands as it was');
});
