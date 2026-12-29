/** WHAT THE LEVEL CHECK KNOWS OF THE STICK (stickReach.ts; ENG-W6LEAF): 9-1 walked by it, both settings; what it says when something he needs is taken away; and that no throw it counts on is longer than the engine's own */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PEPPER as T } from './direct/level91.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { throwReach } from './climbView.ts';
import { STICK, riseOf, type BellyRow, type StickLaid } from './stick.ts';
import { stickTakes, stickThrows } from './stickReach.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { pepperToy } from '../../tools/difficulty/pepperHand.ts';
import { levelConfig } from './realPlay.ts';

const G = T.y, laid = (s: 'normal' | 'easy') => { setDifficulty(s); return generateStage(levelConfig('9-1'), s); };
/** the same level with its stick rows changed */
const but = (st: GeneratedStage, f: (q: StickLaid) => Partial<StickLaid>): string[] => validateStage({ ...st, stick: { ...st.stick!, ...f(st.stick!) } }).errors;
const lost = /exit platform \d+ is not reachable/;

for (const s of ['normal', 'easy'] as const) test(`9-1 (${s}): the level check gets to the door and to every petal; with the stick taken out, or one thing he needs, it says that he does not`, () => {
  const st = laid(s);
  assert.deepEqual(validateStage(st).errors, []);
  assert.match(validateStage({ ...st, stick: undefined }).errors.join('\n'), lost);
  assert.match(but(st, () => ({ stands: [{ x: 1e6, y: G }], soft: [], bellies: [], bellyIds: [] })).join('\n'), lost, 'no sticks');
  // (the last of the three lies a step short of a rock only a belly throws him over; and the wall in the field wants a tree, or a push on her who lies before it)
  const no = (gone: (q: BellyRow) => boolean) => (q: StickLaid): Partial<StickLaid> => ({ bellies: q.bellies!.filter((b) => !gone(b)), bellyIds: q.bellyIds.filter((_, i) => !gone(q.bellies![i])) });
  assert.match(but(st, no((b) => T.bellies.some((x) => x === b.x))).join('\n'), lost, 'the three before the rock');
  assert.match(but(st, (q) => ({ ...no((b) => b.x === T.inWay)(q), soft: q.soft.filter((b) => b.x0 < T.beds[2][0] || b.x0 > T.top[0]) })).join('\n'), lost, 'no earth before the wall, and nobody there');
});
test('a petal is his where a throw brings him by it, and nowhere else: over a flat as high as a whole stick pushed in; over the ride down as high as the fall before it gives', () => {
  const st = laid('normal'), over = (x: number, floor: number, up: number) => stickTakes(st, x, floor - up, false), top = Math.round(riseOf(1, true));
  assert.ok(over(T.stand + 40, G, top) && !over(T.stand + 40, G, top + 60));
  // (his feet at the top of each flight, as pepperHand.ts flies them: the petals hang lower, where a thumb that only holds comes by)
  const high = [2433, 2355, 2260, 2232, 2139, 2044, 1943, 1841, 1735, 1576]; assert.equal(high.length, T.tops.length);
  for (const [i, [x, up]] of T.tops.entries()) { assert.ok(up <= high[i] && stickTakes(st, x, G - up - 34, false), `${x}`); assert.ok(!stickTakes(st, x, G - high[i] - 260, false), `${x}, too high`); }
  assert.match(validateStage({ ...st, collectibles: [...st.collectibles, { ...st.collectibles.find((c) => c.type === 'flower')!, id: 9999, x: T.stand + 40, y: G - top - 90 }] }).errors.join('\n'), /flower #9999 .* is out of reach/);
});
test('no throw the check counts on is higher or longer than the engine throws him: a whole stick and one worn halfway, pushed in, over the flat', () => {
  for (const left of [STICK.hots, 4]) {
    const { sim, k } = pepperToy('normal'), rise = riseOf((left - 1) / (STICK.hots - 1), true); sim.frame({}); sim.frame({});
    sim.stand(620, G); k.run.has = true; k.run.left = left;
    // (up on it, a pull, and it goes deep: from there how high, and how far he is when he is back on the ground)
    let from = NaN, high = 0, far = 0, on = false;
    for (let i = 0; i < 200; i++) { sim.frame({ right: true, jump: true, press: i === 0, down: !on && sim.p.vy > 0 }); const d = k.log.some((l) => l.what === 'deep'); if (d && !on) { on = true; from = sim.p.x; } else if (on) { high = Math.max(high, G - sim.p.y); if (sim.p.grounded || k.run.touch > 0) { if (high > 40) { far = sim.p.x - from; break; } } } }
    assert.ok(high >= rise - 6, `${left}: ${high} of ${rise}`); assert.ok(far >= throwReach(rise, 0), `${left}: ${far} of ${throwReach(rise, 0)}`);
  }
});
test('a stick wears on the check\'s way too: at the end of the longest hot stretch it throws him less than at its start', () => {
  const st = laid('normal'), at = (x: number) => Math.max(...stickThrows(st, false).filter((t) => t.x0 <= x && t.x1 > x && t.y === G - T.wall).map((t) => t.rise));
  assert.ok(at(T.hotR[1] - 30) < at(T.hotR[0] + 30) - 30);
});
